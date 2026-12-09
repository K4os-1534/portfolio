/**
 * Content Security Policy builder.
 *
 * Pure: takes options, returns a header value. The same function feeds the
 * proxy, the header tests and the `/security` page's description of itself.
 *
 * Shape of the policy:
 *  - Scripts: a per-request nonce plus `strict-dynamic`. No `unsafe-inline`,
 *    ever, in any environment. `'self'` stays in the list only as the fallback
 *    for engines that predate `strict-dynamic`.
 *  - Styles: `<style>` elements need the nonce. Style *attributes* cannot
 *    carry a nonce, and React renders legitimate ones (fluid type, motion), so
 *    `style-src-attr` allows them. This is the one deliberate relaxation and
 *    is documented on `/security`. CSS cannot execute script.
 *  - Frames: nobody may frame this site (`frame-ancestors 'none'`), and the
 *    site embeds nothing unless a source is explicitly passed in.
 */

export interface CspOptions {
  /** Raw nonce (base64), generated fresh for every request. */
  readonly nonce: string;
  readonly development: boolean;
  /** Origins the browser may connect to with fetch/XHR (API and storage hosts). */
  readonly connectSources?: readonly string[];
  /** Origins a third-party script may be loaded from (e.g. a comment widget). */
  readonly scriptSources?: readonly string[];
  /** Origins allowed to be embedded in a frame. */
  readonly frameSources?: readonly string[];
}

/** Base64 characters only: nothing that could break out of the header. */
const NONCE_PATTERN = /^[A-Za-z0-9+/=_-]{16,}$/;

/** A plain origin such as `https://example.com` or `http://127.0.0.1:54321`. */
const ORIGIN_PATTERN = /^https?:\/\/[A-Za-z0-9.-]+(:\d{1,5})?$/;

function assertNonce(nonce: string): void {
  if (!NONCE_PATTERN.test(nonce)) {
    throw new Error("CSP nonce is malformed");
  }
}

function assertOrigins(sources: readonly string[]): readonly string[] {
  for (const source of sources) {
    if (!ORIGIN_PATTERN.test(source)) {
      throw new Error(`CSP source "${source}" is not a plain origin`);
    }
  }
  return sources;
}

export function buildCsp(options: CspOptions): string {
  const { nonce, development } = options;
  assertNonce(nonce);
  const connectSources = assertOrigins(options.connectSources ?? []);
  const scriptSources = assertOrigins(options.scriptSources ?? []);
  const frameSources = assertOrigins(options.frameSources ?? []);

  const directives: readonly (readonly [name: string, values: readonly string[]])[] = [
    ["default-src", ["'self'"]],
    [
      "script-src",
      [
        "'self'",
        `'nonce-${nonce}'`,
        "'strict-dynamic'",
        ...(development ? ["'unsafe-eval'"] : []),
        ...scriptSources,
      ],
    ],
    // A nonce and 'unsafe-inline' must never share a directive: when a nonce
    // is present browsers ignore 'unsafe-inline' entirely. So development,
    // where Turbopack injects styles without a nonce, drops the nonce here.
    ["style-src", development ? ["'self'", "'unsafe-inline'"] : ["'self'", `'nonce-${nonce}'`]],
    [
      "style-src-elem",
      development ? ["'self'", "'unsafe-inline'"] : ["'self'", `'nonce-${nonce}'`],
    ],
    ["style-src-attr", ["'unsafe-inline'"]],
    ["img-src", ["'self'", "blob:", "data:"]],
    ["font-src", ["'self'"]],
    // Development adds the HMR websocket.
    ["connect-src", ["'self'", ...(development ? ["ws:"] : []), ...connectSources]],
    ["worker-src", ["'self'", "blob:"]],
    ["frame-src", frameSources.length > 0 ? frameSources : ["'none'"]],
    ["object-src", ["'none'"]],
    ["base-uri", ["'self'"]],
    ["form-action", ["'self'"]],
    ["frame-ancestors", ["'none'"]],
  ];

  const lines = directives.map(([name, values]) => [name, ...values].join(" "));
  // Meaningless on a loopback development server; correct everywhere else.
  if (!development) lines.push("upgrade-insecure-requests");

  return lines.join("; ");
}

/** Parse a CSP header back into directives. Keys are lower-cased. */
export function parseCsp(header: string): Map<string, string[]> {
  const directives = new Map<string, string[]>();
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...values] = trimmed.split(/\s+/);
    if (name) directives.set(name.toLowerCase(), values);
  }
  return directives;
}

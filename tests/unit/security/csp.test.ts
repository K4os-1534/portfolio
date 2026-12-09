import { describe, expect, it } from "vitest";

import { buildCsp, parseCsp } from "@/lib/security/csp";

const NONCE = "kJxQvZ3mT8bY1cF0dR9wLpN4sHg2MaE7";
const production = (extra: Partial<Parameters<typeof buildCsp>[0]> = {}) =>
  buildCsp({ nonce: NONCE, development: false, ...extra });

describe("buildCsp", () => {
  it("emits every directive the policy promises, and nothing else", () => {
    const names = [...parseCsp(production()).keys()];
    expect(names).toEqual([
      "default-src",
      "script-src",
      "style-src",
      "style-src-elem",
      "style-src-attr",
      "img-src",
      "font-src",
      "connect-src",
      "worker-src",
      "frame-src",
      "object-src",
      "base-uri",
      "form-action",
      "frame-ancestors",
      "upgrade-insecure-requests",
    ]);
  });

  it("never allows inline scripts, in production or development", () => {
    for (const header of [production(), buildCsp({ nonce: NONCE, development: true })]) {
      const script = parseCsp(header).get("script-src") ?? [];
      expect(script).not.toContain("'unsafe-inline'");
      expect(script).toContain(`'nonce-${NONCE}'`);
      expect(script).toContain("'strict-dynamic'");
    }
  });

  it("uses the nonce it was given", () => {
    expect(production()).toContain(`script-src 'self' 'nonce-${NONCE}' 'strict-dynamic'`);
    expect(production()).toContain(`style-src 'self' 'nonce-${NONCE}'`);
    expect(production()).toContain(`style-src-elem 'self' 'nonce-${NONCE}'`);
  });

  it("never mixes a nonce with unsafe-inline in one directive", () => {
    // Browsers ignore 'unsafe-inline' as soon as a nonce is present, so the
    // combination would silently mean "nonce only".
    for (const header of [production(), buildCsp({ nonce: NONCE, development: true })]) {
      for (const [name, values] of parseCsp(header)) {
        const hasNonce = values.some((value) => value.startsWith("'nonce-"));
        if (hasNonce) expect(values, name).not.toContain("'unsafe-inline'");
      }
    }
  });

  it("defaults to the narrowest policy: self only, no frames, no plugins", () => {
    const csp = parseCsp(production());
    expect(csp.get("default-src")).toEqual(["'self'"]);
    expect(csp.get("frame-src")).toEqual(["'none'"]);
    expect(csp.get("object-src")).toEqual(["'none'"]);
    expect(csp.get("frame-ancestors")).toEqual(["'none'"]);
    expect(csp.get("base-uri")).toEqual(["'self'"]);
    expect(csp.get("form-action")).toEqual(["'self'"]);
    expect(csp.get("connect-src")).toEqual(["'self'"]);
    expect(csp.get("font-src")).toEqual(["'self'"]);
  });

  it("allows exactly one relaxation for styles: attributes, never elements", () => {
    const csp = parseCsp(production());
    expect(csp.get("style-src-attr")).toEqual(["'unsafe-inline'"]);
    // The element-side directives carry the nonce and no unsafe-inline.
    expect(csp.get("style-src-elem")).not.toContain("'unsafe-inline'");
    expect(csp.get("style-src")).not.toContain("'unsafe-inline'");
  });

  it("adds eval and inline style elements only in development", () => {
    const dev = parseCsp(buildCsp({ nonce: NONCE, development: true }));
    const prod = parseCsp(production());
    expect(dev.get("script-src")).toContain("'unsafe-eval'");
    expect(prod.get("script-src")).not.toContain("'unsafe-eval'");
    expect(dev.get("style-src-elem")).toEqual(["'self'", "'unsafe-inline'"]);
    expect(dev.get("style-src")).toEqual(["'self'", "'unsafe-inline'"]);
    expect(prod.get("style-src-elem")).toEqual(["'self'", `'nonce-${NONCE}'`]);
    expect(prod.get("style-src")).toEqual(["'self'", `'nonce-${NONCE}'`]);
    expect(dev.has("upgrade-insecure-requests")).toBe(false);
    expect(prod.has("upgrade-insecure-requests")).toBe(true);
  });

  it("does not upgrade requests on a loopback development server", () => {
    // upgrade-insecure-requests would send http://localhost traffic to https.
    expect(buildCsp({ nonce: NONCE, development: true })).not.toContain(
      "upgrade-insecure-requests",
    );
  });

  it("adds third-party origins only when they are passed in", () => {
    const withGiscus = parseCsp(
      production({
        scriptSources: ["https://giscus.app"],
        connectSources: ["https://giscus.app"],
        frameSources: ["https://giscus.app"],
      }),
    );
    expect(withGiscus.get("script-src")).toContain("https://giscus.app");
    expect(withGiscus.get("connect-src")).toEqual(["'self'", "https://giscus.app"]);
    expect(withGiscus.get("frame-src")).toEqual(["https://giscus.app"]);
    // And nothing leaks into the default policy.
    expect(parseCsp(production()).get("frame-src")).toEqual(["'none'"]);
  });

  it("refuses a nonce that could break out of the header", () => {
    for (const bad of [
      "",
      "abc",
      "abc\r\nX-Injected: 1",
      "abc; script-src *",
      "n o n c e",
      "'self'",
    ]) {
      expect(() => buildCsp({ nonce: bad, development: false }), JSON.stringify(bad)).toThrow(
        /malformed/,
      );
    }
  });

  it("refuses a source that is not a plain origin", () => {
    for (const bad of [
      "https://giscus.app/path",
      "https://user@giscus.app",
      "giscus.app",
      "*",
      "https://*.app",
      "javascript:alert(1)",
      "https://a b",
    ]) {
      expect(() => production({ scriptSources: [bad] }), bad).toThrow(/plain origin/);
      expect(() => production({ connectSources: [bad] }), bad).toThrow(/plain origin/);
      expect(() => production({ frameSources: [bad] }), bad).toThrow(/plain origin/);
    }
  });

  it("accepts loopback with a port, which the local stack needs", () => {
    const csp = parseCsp(production({ connectSources: ["http://127.0.0.1:54321"] }));
    expect(csp.get("connect-src")).toEqual(["'self'", "http://127.0.0.1:54321"]);
  });

  it("produces a single-line header value", () => {
    expect(production()).not.toMatch(/[\r\n]/);
  });
});

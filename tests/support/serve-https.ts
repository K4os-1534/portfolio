import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { get, request, type IncomingMessage, type ServerResponse } from "node:http";
import { createServer } from "node:https";
import { tmpdir } from "node:os";
import path from "node:path";

/**
 * The production build, served over HTTPS for the browser tests.
 *
 * `next start` speaks plain HTTP only, while visitors always get the site over
 * HTTPS, and the difference is not cosmetic: the Content Security Policy asks
 * browsers to upgrade insecure requests, and WebKit honours that even for a
 * loopback address, so over plain HTTP it turns every stylesheet, script and
 * font into a failed HTTPS request and renders nothing.
 *
 * So the tests get what production gets: a TLS-terminating proxy in front of an
 * ordinary `next start`, which is also how the site is deployed. The
 * certificate is thrown away after being read, is never trusted by anything,
 * and nothing is installed anywhere.
 */

const HOST = "127.0.0.1";
const PUBLIC_PORT = 3100;
const INTERNAL_PORT = 3101;
const STARTUP_TIMEOUT = 120_000;

/** A throwaway self-signed certificate for the loopback address. */
function createCertificate(): { key: Buffer; cert: Buffer } {
  const directory = mkdtempSync(path.join(tmpdir(), "k4os-browser-tests-"));
  const key = path.join(directory, "key.pem");
  const cert = path.join(directory, "cert.pem");
  try {
    execFileSync(
      "openssl",
      [
        "req",
        "-x509",
        "-newkey",
        "ec",
        "-pkeyopt",
        "ec_paramgen_curve:P-256",
        "-nodes",
        "-keyout",
        key,
        "-out",
        cert,
        "-days",
        "2",
        "-subj",
        `/CN=${HOST}`,
        "-addext",
        `subjectAltName=IP:${HOST},DNS:localhost`,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    return { key: readFileSync(key), cert: readFileSync(cert) };
  } catch (error) {
    const detail = error instanceof Error ? error.message.split("\n").at(-1) : String(error);
    throw new Error(
      `Could not create the browser tests' certificate. It is made with the openssl command; is it installed? (${detail})`,
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

/** Resolves once a server answers on `url`, with any status at all. */
function answered(url: string, timeout: number): Promise<void> {
  const deadline = Date.now() + timeout;
  return new Promise((resolve, reject) => {
    const attempt = () => {
      get(url, (response) => {
        response.resume();
        resolve();
      }).on("error", () => {
        if (Date.now() > deadline) {
          reject(new Error(`The site's server did not start on ${url}`));
        } else {
          setTimeout(attempt, 100);
        }
      });
    };
    attempt();
  });
}

/** Passes one request to the site's server and streams its answer back. */
function forward(incoming: IncomingMessage, outgoing: ServerResponse): void {
  // The headers a hosting platform's edge adds, so the app sees what it would
  // see in production: its public name, the scheme and the visitor's address.
  const headers = {
    ...incoming.headers,
    "x-forwarded-for": incoming.socket.remoteAddress ?? "",
    "x-forwarded-host": incoming.headers.host ?? "",
    "x-forwarded-proto": "https",
  };
  const upstream = request(
    { host: HOST, port: INTERNAL_PORT, method: incoming.method, path: incoming.url, headers },
    (response) => {
      outgoing.writeHead(response.statusCode ?? 502, response.headers);
      response.pipe(outgoing);
    },
  );
  upstream.on("error", (error) => {
    if (outgoing.headersSent) {
      outgoing.destroy(error);
      return;
    }
    outgoing.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
    outgoing.end(`The site's server did not answer: ${error.message}`);
  });
  incoming.pipe(upstream);
}

async function main(): Promise<void> {
  const next = path.resolve(__dirname, "../../node_modules/next/dist/bin/next");
  const server = createServer(createCertificate(), forward);
  const site: ChildProcess = spawn(
    process.execPath,
    [next, "start", "--hostname", HOST, "--port", String(INTERNAL_PORT)],
    { stdio: ["ignore", "inherit", "inherit"] },
  );

  // Whether the site's server was asked to stop. If it dies on its own, the
  // tests must not hang on a proxy with nothing behind it, so that is an error.
  let stopping = false;
  site.once("exit", (code) => {
    server.close();
    process.exit(stopping ? 0 : (code ?? 1));
  });
  const stop = () => {
    stopping = true;
    server.close();
    // A safety net, in case the site's server ignores the request to stop.
    setTimeout(() => site.kill("SIGKILL"), 5_000).unref();
    site.kill("SIGTERM");
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);

  await answered(`http://${HOST}:${INTERNAL_PORT}/`, STARTUP_TIMEOUT);
  server.listen(PUBLIC_PORT, HOST, () => {
    console.error(`Browser tests: the site is served at https://${HOST}:${PUBLIC_PORT}`);
  });
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

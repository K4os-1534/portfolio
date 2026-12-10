import { afterEach, describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { cleanImage, cleanPdf } from "@/lib/admin/uploads";
import { sessionEnvelope, unpackSession } from "@/lib/admin/session";
import { readBody, requireOrigin } from "@/lib/admin/request";
import { forms } from "@/lib/admin/forms";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("admin session and request validation", () => {
  it("encrypts the session, rejects tampering, and enforces its deadline", () => {
    vi.stubEnv("ADMIN_SESSION_KEY", "ab".repeat(32));
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-10T04:00Z"));
    const expires = Math.floor(Date.now() / 1000) + 7200;
    const envelope = sessionEnvelope({
      access_token: "test-token",
      refresh_token: "refresh-example",
      expires_at: expires,
    });
    expect(envelope.value).not.toContain("test-token");
    expect(unpackSession(envelope.value)?.access_token).toBe("test-token");
    const tamper = Buffer.from(envelope.value, "base64url");
    tamper[30] = tamper[30]! ^ 1;
    expect(unpackSession(tamper.toString("base64url"))).toBeNull();
    vi.setSystemTime(new Date("2026-12-10T05:00Z"));
    expect(unpackSession(envelope.value)).toBeNull();
  });
  it("requires the exact configured Origin and caps streaming bodies", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.example");
    expect(() =>
      requireOrigin(
        new Request("https://portfolio.example/api", {
          headers: { Origin: "https://portfolio.example" },
        }),
      ),
    ).not.toThrow();
    expect(() => requireOrigin(new Request("https://portfolio.example/api"))).toThrow("origin");
    expect(() =>
      requireOrigin(
        new Request("https://portfolio.example/api", {
          headers: { Origin: "https://sub.portfolio.example" },
        }),
      ),
    ).toThrow("origin");
    await expect(
      readBody(new Request("https://portfolio.example/api", { method: "POST", body: "abcd" }), 2),
    ).rejects.toThrow("too large");
  });
  it("rejects date ordering, missing alternative text, unsafe URLs, and unbounded ranks", () => {
    expect(
      forms.timeline_events.safeParse({
        semester: 1,
        title: "Test",
        description: "Example",
        first_seen: "2026-01-02",
        last_seen: "2026-01-01",
        sort_order: 0,
        is_public: false,
        is_sample: true,
      }).success,
    ).toBe(false);
    const sample = {
      name: "Test",
      issuer: "Verified",
      kind: "ctf",
      issued_on: null,
      verify_url: null,
      image_path: "uploads/test.webp",
      image_alt: null,
      event: null,
      platform: null,
      rank: null,
      event_year: null,
      sort_order: 0,
      is_public: false,
      is_sample: true,
    };
    expect(forms.certifications.safeParse(sample).success).toBe(false);
    expect(
      forms.certifications.safeParse({
        ...sample,
        image_alt: "Sample certificate",
        verify_url: "ftp://example.test",
      }).success,
    ).toBe(false);
    expect(
      forms.certifications.safeParse({ ...sample, image_alt: "Sample certificate", rank: 0 })
        .success,
    ).toBe(false);
    expect(
      forms.certifications.safeParse({
        ...sample,
        image_alt: "Sample certificate",
        verify_url: "https://example.test",
      }).success,
    ).toBe(true);
  });
});

describe("upload processing", () => {
  it("rejects unsuitable file types and removes JPEG metadata", async () => {
    await expect(cleanImage(Buffer.from("not a png"), "image/png")).rejects.toThrow(
      "matching file contents",
    );
    const input = await sharp({ create: { width: 2, height: 2, channels: 3, background: "white" } })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer();
    const output = await sharp(await cleanImage(input, "image/jpeg")).metadata();
    expect(output.format).toBe("webp");
    expect(output.exif).toBeUndefined();
  });
  it("strips PDF author metadata and refuses document actions", async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.setAuthor("SAMPLE");
    const bytes = await cleanPdf(Buffer.from(await doc.save()));
    expect((await PDFDocument.load(bytes, { updateMetadata: false })).getAuthor()).toBeUndefined();
    doc.addJavaScript("Sample", "void 0;");
    await expect(cleanPdf(Buffer.from(await doc.save()))).rejects.toThrow("Active PDF");
  });
});

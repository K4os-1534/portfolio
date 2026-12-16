import { describe, expect, it } from "vitest";
import { channels } from "@/lib/content/sample-data";
import { contactEmail, publicHandles } from "@/lib/site/contact";

describe("public contact details", () => {
  it("reconstructs a normalized fragment list without accepting injected addresses", () => {
    expect(contactEmail(["local+tag", "example.", "invalid"])).toBe("local+tag@example.invalid");
    for (const fragments of [
      null,
      ["local@example.invalid"],
      ["local", null],
      ["", "example.invalid"],
      ["a..b", "example.invalid"],
      ["x?bcc=other", "example.invalid"],
      ["local", "example.invalid\r\n"],
      ["local", "-example.invalid"],
      ["a".repeat(65), "example.invalid"],
    ]) {
      expect(contactEmail(fragments)).toBeUndefined();
    }
  });

  it("uses only supported HTTPS handles and retains the existing GitHub fallback", () => {
    expect(
      publicHandles([
        { kind: "discord", url: "https://discord.com.evil.invalid/profile" },
        { kind: "linkedin", url: "https://user@www.linkedin.com/in/review" },
        { kind: "github", url: "http://github.com/example" },
        { kind: "htb", url: "https://app.hackthebox.com/users/123" },
        { kind: "thm", url: "https://tryhackme.com/" },
      ]),
    ).toEqual([
      { kind: "github", url: channels.github },
      { kind: "htb", url: "https://app.hackthebox.com/users/123" },
    ]);
  });
});

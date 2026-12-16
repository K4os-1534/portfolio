export const WRITEUP_MOTIFS = ["notebook", "terminal", "lens"] as const;

const defaultHost = "k4os-1534.github.io";

export function writeupUrl(value: string): URL | undefined {
  if (value.length > 2048 || !/^https:\/\/[a-z\d.-]+\/\S+$/i.test(value) || value.includes("\\"))
    return;
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      url.pathname !== "/"
    )
      return url;
  } catch {
    return;
  }
}

export function allowedWriteupUrl(value: string, configured = process.env.BLOG_ALLOWED_HOSTS) {
  const url = writeupUrl(value);
  const hosts = (configured ?? defaultHost).split(",").map((host) => host.trim().toLowerCase());
  return url && hosts.includes(url.hostname) ? url.href : undefined;
}

export function showSampleBadges() {
  return process.env.SHOW_SAMPLE_BADGES !== "0";
}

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

// Match familiar topic names without changing the displayed tag or its filter.
export function blogScene(tag: string | null | undefined, motif: (typeof WRITEUP_MOTIFS)[number]) {
  const topic = tag
    ?.trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, " ");
  switch (topic) {
    case "htb":
    case "hack the box":
    case "hackthebox":
      return "gate";
    case "web":
    case "web exploitation":
    case "web security":
      return "library";
    case "ad":
    case "active directory":
      return "city";
    case "forensics":
    case "digital forensics":
    case "dfir":
      return "lens";
    case "osint":
      return "village";
    case "research":
      return "journal";
    default:
      return motif === "notebook" ? "journal" : motif;
  }
}

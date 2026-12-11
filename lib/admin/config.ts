const sections = [
  "profile",
  "skills",
  "certifications",
  "ctf_events",
  "tools",
  "campaigns",
  "posts",
  "timeline_events",
  "links",
  "cv",
  "audit",
  "backup",
] as const;
export const adminSections = sections;
export const adminScreens = ["login", "mfa", "dashboard", ...sections] as const;
const reservedRoutes = new Set([
  "blog",
  "work",
  "writeups",
  "about",
  "posts",
  "campaigns",
  "credentials",
  "tools",
  "security",
  "cv",
  "500",
  "design",
  "media",
  "api",
  "admin",
]);

export function adminArea() {
  const name = process.env.ADMIN_PATH?.replace(/^\/+|\/+$/g, "");
  return name && /^[a-z][a-z0-9-]{2,63}$/.test(name) && !reservedRoutes.has(name)
    ? name
    : undefined;
}
export function adminLink(area: string, screen: string) {
  return "/" + area + "?screen=" + screen;
}

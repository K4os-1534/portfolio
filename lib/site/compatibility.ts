export function redirectPath(pathname: string): string | undefined {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/blog" || path.startsWith("/blog/")) return "/writeups";
  if (path === "/security") return "/";
  if (path === "/tools") return "/work";
  const detail = /^\/(tools|campaigns)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
  if (detail) return `/work/${detail[1] === "tools" ? "tools" : "projects"}/${detail[2]}`;
}

const legacyPattern = /^\/posts\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/;

export function legacyPostPath(path: string) {
  return path.length <= 168 && legacyPattern.test(path) ? path.replace(/\/$/, "") + "/" : null;
}

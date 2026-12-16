/** Anything that can appear in a `class` list. Falsy values are skipped. */
export type ClassValue = string | false | null | undefined | readonly ClassValue[];

/**
 * Join class names. Nested arrays are flattened, falsy values dropped and
 * duplicates removed.
 *
 * There is deliberately no "last class wins" conflict resolution: components
 * expose variants for the things that may legitimately differ, so a caller
 * never needs to override a utility with a competing one.
 */
export function cn(...values: ClassValue[]): string {
  const classes = new Set<string>();
  const walk = (value: ClassValue): void => {
    if (!value) return;
    if (typeof value === "string") {
      for (const name of value.split(/\s+/)) if (name) classes.add(name);
      return;
    }
    for (const item of value) walk(item);
  };
  for (const value of values) walk(value);
  return [...classes].join(" ");
}

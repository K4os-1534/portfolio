import type { ComponentProps } from "react";

// Original silhouettes on a 24px grid. Keep the same round 1.75px stroke
// for navigation, controls, social handles and technical subjects.
export const ICON_PATHS = {
  home: "M2.5 11 11 3.6q1-.8 2 0l8.5 7.4M5 10v8q0 2 2 2h3v-5a2 2 0 0 1 4 0v5h3q2 0 2-2v-8M12 9v.2",
  work: "M5 8h14q2 0 2 2v8q0 2-2 2H5q-2 0-2-2v-8q0-2 2-2ZM8 8V6q0-2 2-2h4q2 0 2 2v2M3 12q9 4 18 0M12 13v3",
  award:
    "M18.5 9a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM9.5 9l1.7 1.8 3.5-3.5M7.5 14 6 21l6-3 6 3-1.5-7",
  book: "M12 7Q8 4 3 5v13q5-1 9 1.5 4-2.5 9-1.5V5q-5-1-9 2v12m4-14v7l2-1.5",
  about:
    "M15.7 8a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 0 1 7.4 0ZM5 20v-1.5c0-2.4 2-4.2 4.4-4.2h5.2c2.4 0 4.4 1.8 4.4 4.2V20",
  mail: "M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM4 7l7 5q1 .7 2 0l7-5M4 18l4-4m12 4-4-4",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v3q0 2 2 2h12q2 0 2-2v-3",
  external: "M13 4h7v7m0-7L10 14M9 5H6q-2 0-2 2v11q0 2 2 2h11q2 0 2-2v-3",
  arrowRight: "M4.5 12h14.8m-5.3-5.2 5.3 5.2-5.3 5.2",
  arrowLeft: "M19.5 12H4.7M10 6.8 4.7 12l5.3 5.2",
  chevron: "m7 9.5 5 5 5-5",
  close: "m6 6 12 12M18 6 6 18",
  menu: "M4.5 6.5h15M4.5 12h15m-15 5.5h15",
  filter: "M4 5.5h16l-6.2 7v5l-3.6 1v-6z",
  search: "M15.5 10a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Zm-1.6 3.9 5.6 5.6",
  copy: "M11 8h7q2 0 2 2v9q0 2-2 2h-7q-2 0-2-2v-9q0-2 2-2ZM5 16q-1 0-1-2V5q0-2 2-2h7q2 0 2 1",
  check: "m5 12 4.5 4.5L19 7",
  alert: "M12 3.5 21 19H3zM12 9v4m0 2.8v.2",
  info: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-1.5v5m0-8v.2",
  lock: "M5 10h14v10H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v2",
  terminal: "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm2 5 3 3-3 3m6 0h4",
  lens: "M4 4h16v16H4zM7 16l3.5-4.5 2.5 3 1.6-1.8 2.4 3.3M15 8.5h.1",
  network: "M12 5v5m-6 6v-3h12v3M10 3h4v4h-4zm-6 13h4v4H4zm12 0h4v4h-4z",
  fingerprint:
    "M7 10a5 5 0 1 1 10 0c0 3.8-.6 6.6-1.8 9M4.5 10a7.5 7.5 0 0 1 15 0c0 2-.2 4.7-.6 6.3M9.5 10a2.5 2.5 0 1 1 5 0c0 4.6-.6 7.8-2 10M12 10c0 4.2-.7 7.1-2 9m-3.4-1.7c.8-1.5 1.1-3.1 1.1-5.1",
  htb: "m12 3.5 7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7ZM4.5 7.7l7.5 4.2 7.5-4.2M12 12v8.5",
  thm: "M5 15a3.5 3.5 0 0 1 1.1-6.8 5.5 5.5 0 0 1 10.4 0A3.4 3.4 0 0 1 19 15h-4m-6 0H5m7-3v7m-2-2 2 2 2-2",
  github:
    "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49.99.1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.54 11.54 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.31c0 .32.22.7.83.58A12 12 0 0 0 12 0Z",
  linkedin: "M5 5h14v14H5zm3.5 6v5m0-7v.1m3 6.9v-5m0 2a1.9 1.9 0 0 1 3.8 0v3",
  discord:
    "M8 7c-1.5 0-3 .7-4 1.5l-1 7c1.2 1 2.5 1.6 4 1.8l1-1.8m8-8.5c1.5 0 3 .7 4 1.5l1 7c-1.2 1-2.5 1.6-4 1.8l-1-1.8M7.5 15a11 11 0 0 0 9 0m-7-3.2v.4m5-.4v.4M8 7l.6 1.2m7.4-1.2-.6 1.2",
  monitor: "M5 4h14q2 0 2 2v8q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm7 12v4m-5 0h10",
  moon: "M19.8 14A8 8 0 0 1 10 4.2a8 8 0 1 0 9.8 9.8ZM17 3v5m-2.5-2.5h5",
  sun: "M15.8 12a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 0 1 7.6 0ZM12 3v2m0 14v2m9-9h-2M5 12H3m15.5-6.5-1.4 1.4M6.9 17.1l-1.4 1.4m0-13 1.4 1.4m10.2 10.2 1.4 1.4",
  sparkle: "M10 4q1 8 8 9-7 1-8 8-1-7-8-8 7-1 8-9ZM19 2v6m-3-3h6",
} as const;

export type IconName = keyof typeof ICON_PATHS;

export function Icon({
  name,
  ...props
}: Omit<ComponentProps<"svg">, "children" | "name"> & { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill={name === "github" ? "currentColor" : "none"}
      stroke={name === "github" ? "none" : "currentColor"}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

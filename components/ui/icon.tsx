import type { ComponentProps } from "react";

// Original silhouettes on a 24px grid. Keep the same round 1.75px stroke
// for navigation, controls, social handles and technical subjects.
export const ICON_PATHS = {
  home: "M3.5 11.5 12 4l8.5 7.5M6 10v9h4v-5h4v5h4v-9",
  work: "M4 9h16v10H4zM8.5 9V6h7v3M4 13.5c5 1.8 11 1.8 16 0M12 13v3",
  award: "M12 3.5a5.7 5.7 0 1 0 0 11.4 5.7 5.7 0 0 0 0-11.4ZM9 14l-2 6 4-1.5M15 14l2 6-4-1.5",
  book: "M12 6.5C9.7 5 6.5 4.5 4 5v12.5c3-.5 5.6.1 8 1.5 2.4-1.4 5-2 8-1.5V5c-2.5-.5-5.7 0-8 1.5V19",
  about:
    "M15.7 8a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 0 1 7.4 0ZM5 20v-1.5c0-2.4 2-4.2 4.4-4.2h5.2c2.4 0 4.4 1.8 4.4 4.2V20",
  mail: "M4 6h16v12H4zM4.5 7l7.5 6 7.5-6",
  download: "M12 4v10m-4-4 4 4 4-4M5 15v4h14v-4",
  external: "M13 5h6v6m0-6-8 8m7 1v5H5V6h5",
  arrowRight: "M4.5 12h14.8m-5.3-5.2 5.3 5.2-5.3 5.2",
  arrowLeft: "M19.5 12H4.7M10 6.8 4.7 12l5.3 5.2",
  chevron: "m7 9.5 5 5 5-5",
  close: "m6 6 12 12M18 6 6 18",
  menu: "M4.5 6.5h15M4.5 12h15m-15 5.5h15",
  filter: "M4 5.5h16l-6.2 7v5l-3.6 1v-6z",
  search: "M15.5 10a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Zm-1.6 3.9 5.6 5.6",
  copy: "M9 9h10v10H9zM6 15H5V5h10v1",
  check: "m5 12 4.5 4.5L19 7",
  alert: "M12 3.5 21 19H3zM12 9v4m0 2.8v.2",
  info: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-1.5v5m0-8v.2",
  lock: "M5 10h14v10H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v2",
  terminal: "M4 5h16v14H4zm4 4 3 3-3 3m5 0h3",
  lens: "M4 4h16v16H4zM7 16l3.5-4.5 2.5 3 1.6-1.8 2.4 3.3M15 8.5h.1",
  network: "M12 5v5m-6 6v-3h12v3M10 3h4v4h-4zm-6 13h4v4H4zm12 0h4v4h-4z",
  fingerprint:
    "M7 10a5 5 0 1 1 10 0c0 3.8-.6 6.6-1.8 9M4.5 10a7.5 7.5 0 0 1 15 0c0 2-.2 4.7-.6 6.3M9.5 10a2.5 2.5 0 1 1 5 0c0 4.6-.6 7.8-2 10M12 10c0 4.2-.7 7.1-2 9m-3.4-1.7c.8-1.5 1.1-3.1 1.1-5.1",
  htb: "m12 3.5 7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7ZM4.5 7.7l7.5 4.2 7.5-4.2M12 12v8.5",
  thm: "M5 15a3.5 3.5 0 0 1 1.1-6.8 5.5 5.5 0 0 1 10.4 0A3.4 3.4 0 0 1 19 15h-4m-6 0H5m7-3v7m-2-2 2 2 2-2",
  github:
    "M8 20c-3-1-4.5-4-4.5-7.4 0-2.1.8-3.9 2.1-5.3L5.5 4l4 2a9.5 9.5 0 0 1 5 0l4-2-.1 3.3c1.3 1.4 2.1 3.2 2.1 5.3 0 3.4-1.5 6.4-4.5 7.4m-6 0v-2.2c0-1 .7-1.6 2-1.6s2 .6 2 1.6V20",
  linkedin: "M5 5h14v14H5zm3.5 6v5m0-7v.1m3 6.9v-5m0 2a1.9 1.9 0 0 1 3.8 0v3",
  discord:
    "M8 7c-1.5 0-3 .7-4 1.5l-1 7c1.2 1 2.5 1.6 4 1.8l1-1.8m8-8.5c1.5 0 3 .7 4 1.5l1 7c-1.2 1-2.5 1.6-4 1.8l-1-1.8M7.5 15a11 11 0 0 0 9 0m-7-3.2v.4m5-.4v.4M8 7l.6 1.2m7.4-1.2-.6 1.2",
  monitor: "M4 5h16v11H4zm8 11v3m-4 0h8",
  moon: "M19.8 14A8 8 0 0 1 10 4.2a8 8 0 1 0 9.8 9.8Z",
  sun: "M15.8 12a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 0 1 7.6 0ZM12 3v2m0 14v2m9-9h-2M5 12H3m15.5-6.5-1.4 1.4M6.9 17.1l-1.4 1.4m0-13 1.4 1.4m10.2 10.2 1.4 1.4",
  sparkle: "M12 4c.3 5.3 2.7 7.7 8 8-5.3.3-7.7 2.7-8 8-.3-5.3-2.7-7.7-8-8 5.3-.3 7.7-2.7 8-8Z",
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
      fill="none"
      stroke="currentColor"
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

/**
 * The homepage is one scrolling report. Its sections — their order, ids and
 * navigation labels — are defined here and nowhere else, so the navigation,
 * the scroll-spy and the sections themselves can never disagree.
 */

export interface SectionDefinition {
  /** Anchor id and the `#fragment` in a link. Lowercase letters, digits and dashes. */
  readonly id: string;
  /** Short label used in navigation. */
  readonly label: string;
  /** The serif title shown in the section header. */
  readonly title: string;
}

export const SECTIONS = [
  { id: "summary", label: "Executive Summary", title: "Executive Summary" },
  { id: "profile", label: "Profile", title: "Profile / Overview" },
  { id: "attribution", label: "Aliases & Attribution", title: "Aliases & Attribution" },
  { id: "motivation", label: "Motivation", title: "Motivation" },
  { id: "capabilities", label: "Capabilities", title: "Capabilities (TTPs)" },
  { id: "toolset", label: "Toolset", title: "Toolset" },
  { id: "campaigns", label: "Campaigns", title: "Campaigns" },
  { id: "credentials", label: "Credentials", title: "Credentials" },
  { id: "intel", label: "Intel Reports", title: "Intel Reports" },
  { id: "timeline", label: "Activity Timeline", title: "Activity Timeline" },
  { id: "off-duty", label: "Off-Duty Behavior", title: "Off-Duty Behavior" },
  { id: "contact", label: "Communication Channels", title: "Communication Channels" },
] as const satisfies readonly SectionDefinition[];

export type SectionId = (typeof SECTIONS)[number]["id"];

/** `#summary` for a section id. */
export function sectionHref(id: SectionId): `#${SectionId}` {
  return `#${id}`;
}

/** 1-based position in the report, formatted `01` … `12`. */
export function sectionNumber(index: number): string {
  const section = SECTIONS[index];
  if (!section) throw new RangeError(`There is no section at index ${index}`);
  return String(index + 1).padStart(2, "0");
}

/** The main content landmark every "skip to content" link targets. */
export const MAIN_CONTENT_ID = "main-content";

export const FOOTER = { id: "footer", label: "End of report", title: "End of dossier" } as const;
export const REPORT_ORDER = [...SECTIONS, FOOTER] as const;

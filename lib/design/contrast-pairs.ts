import type { TokenName } from "./tokens";

/**
 * Every text/background combination the site actually puts on screen.
 *
 * Nothing here is hypothetical: each entry names a real place in the UI, and
 * the components are expected to stay inside this list. A new pairing means a
 * new entry here, so it gets measured.
 */

export type ContrastRequirement = "text" | "ui" | "documented";

export interface ContrastPair {
  readonly id: string;
  readonly foreground: TokenName;
  /** A token, or an overlay composited on top of a base token. */
  readonly background: TokenName | { readonly overlay: TokenName; readonly base: TokenName };
  /**
   * `text`     → 4.5:1 (WCAG 1.4.3, body text)
   * `ui`       → 3:1   (WCAG 1.4.11, controls and meaningful graphics)
   * `documented` → no minimum; recorded so a decorative use is a stated decision
   */
  readonly requirement: ContrastRequirement;
  readonly where: string;
}

const text = (requirement: ContrastRequirement, where: string) => ({ requirement, where });

const SUBTLE_FILLS = ["ember-wash", "clay-subtle"] as const;
const STATUS_FILLS = ["info-subtle", "success-subtle", "warning-subtle", "danger-subtle"] as const;
const STATUS_INKS = ["info", "success", "warning", "danger"] as const;

const PANELS: readonly TokenName[] = ["bg", "surface", "surface-raised"];

export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  {
    id: "credentials-print",
    foreground: "print-ink",
    background: "print-paper",
    ...text("text", "Credentials print layout"),
  },
  // ---- Body and secondary text on every surface it is placed on (4.5:1) ----
  ...PANELS.flatMap((bg) => [
    {
      id: `text-on-${bg}`,
      foreground: "text",
      background: bg,
      ...text("text", "Body copy"),
    },
    {
      id: `text-muted-on-${bg}`,
      foreground: "text-muted",
      background: bg,
      ...text("text", "Secondary copy, captions, metadata"),
    },
  ]),
  ...SUBTLE_FILLS.map((bg) => ({
    id: `text-on-${bg}`,
    foreground: "text",
    background: bg,
    ...text("text", "Chips, table heads, inline code, soft buttons, highlights"),
  })),
  {
    id: "text-muted-on-clay-subtle",
    foreground: "text-muted",
    background: "clay-subtle",
    ...text("text", "Secondary copy inside clay highlights"),
  },
  ...STATUS_FILLS.flatMap((bg) => [
    {
      id: `text-on-${bg}`,
      foreground: "text",
      background: bg,
      ...text("text", "Callout body copy"),
    },
    {
      id: `text-muted-on-${bg}`,
      foreground: "text-muted",
      background: bg,
      ...text("text", "Callout secondary copy"),
    },
  ]),

  // ---- Links (4.5:1) ----
  ...PANELS.map((bg) => ({
    id: `ember-ink-on-${bg}`,
    foreground: "ember-ink",
    background: bg,
    ...text("text", "Links and tooltip triggers"),
  })),

  {
    id: "ember-wash-ink-on-ember-wash",
    foreground: "ember-wash-ink",
    background: "ember-wash",
    ...text("text", "Chips, active navigation and brand hover"),
  },
  {
    id: "sage-ink-on-surface",
    foreground: "sage-ink",
    background: "surface",
    ...text("text", "Supporting evidence and credential details"),
  },
  {
    id: "text-on-selection",
    foreground: "selection-text",
    background: "selection-bg",
    ...text("text", "Selected text"),
  },

  // ---- Accent text (4.5:1). The clay accent itself is 2.3:1 on sand, so it is
  //      never used as text; this darker derivation is. ----
  ...["bg", "surface", "surface-raised", "clay-subtle"].flatMap((bg) => ({
    id: `clay-ink-on-${bg}`,
    foreground: "clay-ink",
    background: bg,
    ...text("text", "Accent text: dates, report fields, highlights"),
  })),

  // ---- Callout titles and icons (4.5:1) ----
  ...STATUS_INKS.flatMap((ink) => [
    {
      id: `${ink}-on-surface`,
      foreground: ink,
      background: "surface",
      ...text("text", "Callout title on a card"),
    },
    {
      id: `${ink}-on-${ink}-subtle`,
      foreground: ink,
      background: `${ink}-subtle`,
      ...text("text", "Callout title and icon on its own fill"),
    },
  ]),

  // ---- Primary button label in every state (4.5:1) ----
  ...["ember", "ember-hover", "ember-pressed"].map((state) => ({
    id: `on-ember-on-${state}`,
    foreground: "on-ember",
    background: state,
    ...text("text", "Primary button label"),
  })),

  // ---- The cursor light may pass under text; it must not push it under AA ----
  ...(["text", "text-muted"] as const).map((fg) => ({
    id: `${fg}-under-cursor-light`,
    foreground: fg,
    background: { overlay: "cursor-light", base: "bg" },
    ...text("text", "Copy with the ambient cursor light underneath"),
  })),

  // ---- Controls, focus and meaningful graphics (3:1) ----
  ...PANELS.map((bg) => ({
    id: `border-strong-on-${bg}`,
    foreground: "border-strong",
    background: bg,
    ...text("ui", "Form control edge"),
  })),
  ...["bg", "surface", "surface-raised", "ember-wash", "clay-subtle"].map((bg) => ({
    id: `focus-ring-on-${bg}`,
    foreground: "focus-ring",
    background: bg,
    ...text("ui", "Focus ring"),
  })),
  {
    id: "confidence-bar-fill-on-track",
    foreground: "sage-ink",
    background: "surface-raised",
    ...text("ui", "Confidence bar fill against its track"),
  },
  {
    id: "accent-marker-on-highlight",
    foreground: "clay-ink",
    background: "clay-subtle",
    ...text("ui", "Accent marker against its highlight"),
  },

  // ---- Decorative uses, recorded on purpose (no minimum) ----
  ...["bg", "surface"].map((bg) => ({
    id: `border-on-${bg}`,
    foreground: "border",
    background: bg,
    ...text("documented", "Decorative card and divider borders"),
  })),
  {
    id: "sage-on-bg",
    foreground: "sage",
    background: "bg",
    ...text("documented", "Decorative fills only; never carries or is information on its own"),
  },
  {
    id: "clay-on-bg",
    foreground: "clay",
    background: "bg",
    ...text("documented", "Decorative accent strokes only; never text (2.3:1 on sand)"),
  },
];

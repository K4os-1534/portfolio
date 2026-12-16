import { useId, type ReactNode } from "react";
import type { WRITEUP_MOTIFS } from "@/lib/site/writeups";

function PaintedCover({ children, name }: { children: ReactNode; name: string }) {
  const sky = useId();
  return (
    <svg
      viewBox="0 0 320 140"
      className="block aspect-16/7 w-full"
      aria-hidden="true"
      data-illustration={name}
    >
      <defs>
        <linearGradient id={sky} x2=".85" y2="1">
          <stop stopColor="var(--art-sky)" />
          <stop offset=".62" stopColor="var(--art-wall-light)" />
          <stop offset="1" stopColor="var(--art-wood-light)" />
        </linearGradient>
      </defs>
      <path d="M0 0h320v140H0Z" fill={`url(#${sky})`} />
      <circle cx="259" cy="38" r="26" fill="var(--art-sun)" />
      <path d="M0 78 44 45 87 76 210 62 264 33 320 71V140H0Z" fill="var(--art-clay)" opacity=".5" />
      <path d="M240 46 264 33l29 20-25-10-8 5-1-6Z" fill="var(--art-petal-light)" />
      <path d="M0 108q71 2 135-30 88-47 185-23v85H0Z" fill="var(--art-wall)" opacity=".81" />
      <path d="M0 34Q61 12 98 0h107Q95 46 17 87L0 82Z" fill="var(--art-sun)" opacity=".21" />
      <path
        d="M27 34q26-15 65-10m126 91q38-11 72-6"
        fill="none"
        stroke="var(--art-wood-light)"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity=".62"
      />
      <path d="M0 121q68-7 133-5t187-16v40H0Z" fill="var(--art-wood)" opacity=".53" />
      <path
        d="M0 125Q38 100 24 64q-15 10-9 36Q11 78 0 80Zm19-5q34 4 41-36-36 5-41 36m301-38q-23 3-25 35-8-20-30-18 11 30 55 28Z"
        fill="var(--art-leaf)"
      />
      <path
        d="m5 124 16-33m1 29 27-26m249 27 18-31"
        fill="none"
        stroke="var(--art-leaf-light)"
        strokeWidth="2"
      />
      {children}
    </svg>
  );
}

function TerminalPainting() {
  return (
    <g transform="translate(73 29)">
      <path d="M12 66 153 56l41 36Q96 103 12 86Z" fill="var(--art-bark)" opacity=".23" />
      <path d="M4 4Q63-1 152 3l2 69Q72 80 6 73Z" fill="var(--art-ink)" />
      <path d="M11 10q58-3 135-1v54q-65 5-133 1Z" fill="var(--art-screen)" />
      <path d="M14 11h132v13H14Z" fill="var(--art-clay)" opacity=".72" />
      <path
        d="m28 35 12 8-12 8m21 1h17"
        fill="none"
        stroke="var(--art-ink)"
        strokeWidth="3.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M93 34h40m-30 11h30m-37 10h18"
        stroke="var(--art-bark)"
        strokeWidth="2.8"
        opacity=".65"
        strokeLinecap="round"
      />
      <path d="M3 69q81 3 151-3l12 9q-88 13-164 4Z" fill="var(--art-wood)" />
      <path d="m67 72 27-1 5 5-36 1Z" fill="var(--art-ink)" opacity=".5" />
      <path d="M80 10h18L70 64H52Z" fill="var(--art-petal-light)" opacity=".3" />
      <circle cx="25" cy="17" r="2.8" fill="var(--art-sun)" />
      <circle cx="34" cy="17" r="2.4" fill="var(--art-petal-light)" />
    </g>
  );
}

function LensPainting() {
  return (
    <g transform="translate(88 22)">
      <path d="M15 15 113 3l26 86L31 104Z" fill="var(--art-bark)" opacity=".25" />
      <path d="M0 13 107 0l13 88L11 100Z" fill="var(--art-petal-light)" />
      <path d="m11 23 87-11 9 58-87 11Z" fill="var(--art-screen)" />
      <path d="M15 61q13-7 22-23l24 15 17-16 25 19 4 14-87 11Z" fill="var(--art-leaf)" />
      <circle cx="42" cy="35" r="9" fill="var(--art-sun)" />
      <path d="m22 89 43-6m5-1 17-2" stroke="var(--art-clay)" strokeWidth="2" />
      <path d="M112 66l34 28q12 8 6 14-5 6-13-1l-34-32Z" fill="var(--art-clay)" />
      <circle
        cx="97"
        cy="50"
        r="31"
        fill="var(--art-screen)"
        fillOpacity=".32"
        stroke="var(--art-ink)"
        strokeWidth="7"
      />
      <path
        d="M80 49q2-16 18-18"
        fill="none"
        stroke="var(--art-petal-light)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}

function NotebookPainting({ project = false }: { project?: boolean }) {
  return (
    <g transform="translate(89 22)">
      <path d="M12 20 119 13l37 72Q72 111 17 103Z" fill="var(--art-bark)" opacity=".24" />
      <path d="M0 16q53-9 100-1l17 72Q68 97 9 92Z" fill="var(--art-clay)" />
      <path d="M5 11q51-10 95-3l13 74Q63 91 10 87Z" fill="var(--art-petal-light)" />
      <path
        d="M17 30q28-5 65-4m-64 15q23-3 59-4m-58 15 56-5m-55 15 37-3"
        stroke="var(--art-bark)"
        strokeWidth="2.2"
        opacity=".43"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M15 5v11m13-13v11m13-12v11M54 2v11M67 2v11M80 2v11M93 3v11"
        stroke="var(--art-ink)"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path d="M95 86l41-61 7 5-40 59-11 5Z" fill="var(--art-ember)" />
      <path d="m95 86 8 3-11 5Z" fill="var(--art-wood)" />
      {project && (
        <g transform="translate(52 40) rotate(-9)">
          <path d="M0 0h52l-2 36H1Z" fill="var(--art-wood-light)" />
          <path d="M7 7h17v12H7Zm21 0h17v12H28Z" fill="var(--art-leaf)" />
          <path d="M8 26h32" stroke="var(--art-bark)" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

export function ToolCover({ kind }: { kind: "terminal" | "lens" }) {
  return (
    <PaintedCover name={`tool-${kind}`}>
      {kind === "terminal" ? <TerminalPainting /> : <LensPainting />}
    </PaintedCover>
  );
}

export function ProjectCover() {
  return (
    <PaintedCover name="project">
      <NotebookPainting project />
    </PaintedCover>
  );
}

export function WriteupMotif({ motif }: { motif: (typeof WRITEUP_MOTIFS)[number] }) {
  return (
    <PaintedCover name={`writeup-${motif}`}>
      {motif === "terminal" ? (
        <TerminalPainting />
      ) : motif === "lens" ? (
        <LensPainting />
      ) : (
        <NotebookPainting />
      )}
    </PaintedCover>
  );
}

export function SkillArt({ kind }: { kind: "mapping" | "evidence" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      className="size-14"
      data-illustration={`skill-${kind}`}
    >
      <path d="M8 29Q8 13 27 8q30-7 44 12t-1 40q-15 17-39 12T8 29Z" fill="var(--art-wall)" />
      <circle
        cx="40"
        cy="40"
        r="29"
        fill="none"
        stroke="var(--art-wood-light)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      {kind === "mapping" ? (
        <>
          <path
            d="m40 39-19-14m19 14 18-13M40 39l3 20"
            stroke="var(--art-bark)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="40" cy="39" r="8" fill="var(--art-clay)" />
          <circle cx="40" cy="39" r="4" fill="var(--art-sun)" />
          <path
            d="M17 21q5-5 10 0t0 8q-7 4-11-1Zm35 0q5-6 12 0l1 8q-7 6-12 0Zm-16 35q6-6 13 0l1 8q-8 6-13-1Z"
            fill="var(--art-petal-light)"
          />
        </>
      ) : (
        <>
          <path d="m23 16 34-4 7 46-33 7Z" fill="var(--art-wood)" opacity=".6" />
          <path d="M19 19q16-4 33-5l7 43q-16 5-34 7Z" fill="var(--art-petal-light)" />
          <path
            d="m28 31 17-3m-15 12 17-3m-15 11 10-2"
            stroke="var(--art-bark)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="m45 56 7 5 11-15"
            stroke="var(--art-ember)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}

export function CptsArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 144 144" className="size-28" data-illustration="cpts">
      <path
        d="M25 34Q38 10 74 10q35 1 49 27t-1 59q-15 27-56 25T20 82q-8-22 5-48Z"
        fill="var(--art-wall)"
      />
      <path
        d="M40 101Q8 86 8 49q15 6 13 26-1-13 7-18 6 10 0 24 0-7 7-11l5 31m64 0q32-15 32-52-15 6-13 26 1-13-7-18-6 10 0 24 0-7-7-11Z"
        fill="var(--art-leaf)"
      />
      <path d="m48 88-8 34 24-8 12 15 9-32m1-11 14 31-24-5-15 9" fill="var(--art-clay)" />
      <path
        d="M73 21q11 4 19 11l18 8q2 11 1 22l-4 24-20 15-17 5-22-10L34 78l-3-24 8-16 15-8Z"
        fill="var(--art-wood)"
      />
      <path d="M73 26q17 12 31 17v23q-5 23-17 28l-17 8q-25-10-32-29l-2-27Z" fill="var(--art-sun)" />
      <path d="M72 39q11 8 23 11-1 27-23 39-22-12-24-36 11-4 24-14Z" fill="var(--art-leaf)" />
      <path d="M72 39v50q22-12 23-39Z" fill="var(--art-leaf-dark)" opacity=".6" />
      <path
        d="m61 64 7 7 16-16"
        fill="none"
        stroke="var(--art-petal-light)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M47 47q-5 10-3 18"
        stroke="var(--art-petal-light)"
        strokeWidth="2.5"
        opacity=".75"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

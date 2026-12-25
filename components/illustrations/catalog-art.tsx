import { blogScene, type WRITEUP_MOTIFS } from "@/lib/site/writeups";
import { Painting, Trail, Valley } from "./countryside";
import { Study } from "./study";

export function ToolCover({ kind }: { kind: "terminal" | "lens" }) {
  return (
    <Painting name={`tool-${kind}`}>
      <Study scene={kind === "terminal" ? "terminal" : "photos"} />
    </Painting>
  );
}

export function ProjectCover() {
  return (
    <Painting name="project">
      <Study scene="map" />
    </Painting>
  );
}

export function EmptyCover({ scene }: { scene: "vacant" | "pressed" }) {
  return (
    <Painting name={scene}>
      <Study scene={scene} />
    </Painting>
  );
}

export function WriteupMotif({
  motif,
  tag,
}: {
  motif: (typeof WRITEUP_MOTIFS)[number];
  tag?: string | null;
}) {
  const scene = blogScene(tag, motif);
  if (scene === "gate") return <Trail gate />;
  return (
    <Painting name={`writeup-${scene}`}>
      {scene === "city" || scene === "village" ? (
        <Valley city={scene === "city"} />
      ) : (
        <Study scene={scene} />
      )}
    </Painting>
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

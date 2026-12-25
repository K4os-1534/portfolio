import type { ReactNode } from "react";
import { CptsArt } from "./academy";
import { Hillside, Trail } from "./countryside";
import { EmptyCover, ProjectCover, SkillArt, ToolCover, WriteupMotif } from "./catalog-art";
import { RoomArt } from "./room-art";
import { RoomWindow } from "./room-window";
import { Cup, Lamp, Monitor, Plant, SakuraBranch } from "./room-props";

function Prop({ viewBox, children }: { viewBox: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} aria-hidden="true" className="h-32 w-full">
      {children}
    </svg>
  );
}

export function ArtSpecimens() {
  const room = [
    [
      "Window",
      <Prop key="window" viewBox="0 0 400 405">
        <RoomWindow />
      </Prop>,
    ],
    [
      "Sakura branch",
      <Prop key="branch" viewBox="0 0 289 248">
        <SakuraBranch />
      </Prop>,
    ],
    [
      "Monitor",
      <Prop key="monitor" viewBox="-5 -18 243 163">
        <Monitor />
      </Prop>,
    ],
    [
      "Lamp",
      <Prop key="lamp" viewBox="-10 -5 162 190">
        <Lamp />
      </Prop>,
    ],
    [
      "Cup and steam",
      <Prop key="cup" viewBox="0 0 108 110">
        <Cup />
      </Prop>,
    ],
    [
      "Plant",
      <Prop key="plant" viewBox="0 0 128 162">
        <Plant />
      </Prop>,
    ],
  ] as const;
  const catalog = [
    ["Field Index cover", <ToolCover key="tool-terminal" kind="terminal" />],
    ["Contact Sheet cover", <ToolCover key="tool-lens" kind="lens" />],
    ["Paper Trail cover", <ProjectCover key="project" />],
    ["Notebook motif", <WriteupMotif key="motif-notebook" motif="notebook" />],
    ["Terminal motif", <WriteupMotif key="motif-terminal" motif="terminal" />],
    ["Lens motif", <WriteupMotif key="motif-lens" motif="lens" />],
    ...["HTB", "Web", "Active Directory", "Forensics", "OSINT", "Research"].map(
      (tag) => [tag, <WriteupMotif key={tag} tag={tag} motif="notebook" />] as const,
    ),
    ["Empty Work", <EmptyCover key="vacant" scene="vacant" />],
    ["Empty Blog", <EmptyCover key="pressed" scene="pressed" />],
    ["About hillside", <Hillside key="hillside" />],
    ["Lost trail", <Trail key="trail" />],
    ["Asset mapping tile", <SkillArt key="skill-mapping" kind="mapping" />],
    ["Evidence tile", <SkillArt key="skill-evidence" kind="evidence" />],
    ["CPTS badge", <CptsArt key="cpts" />],
  ] as const;
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className="overflow-hidden rounded-md border border-line bg-surface [&>svg]:h-auto [&>svg]:w-full">
          <RoomArt format="wide" layer="back" />
          <figcaption className="p-3 text-sm">Wall, window and light</figcaption>
        </figure>
        <figure className="overflow-hidden rounded-md border border-line bg-surface [&>svg]:h-auto [&>svg]:w-full">
          <RoomArt format="wide" layer="desk" />
          <figcaption className="p-3 text-sm">Desk foreground</figcaption>
        </figure>
      </div>
      {[room, catalog].map((group) => (
        <div className="grid gap-3 sm:grid-cols-3" key={group[0][0]}>
          {group.map(([caption, art]) => (
            <figure
              key={caption}
              className="overflow-hidden rounded-md border border-line bg-surface [&>svg]:h-auto [&>svg]:w-full"
            >
              <div className="grid min-h-28 place-items-center">{art}</div>
              <figcaption className="p-3 text-sm">{caption}</figcaption>
            </figure>
          ))}
        </div>
      ))}
    </>
  );
}

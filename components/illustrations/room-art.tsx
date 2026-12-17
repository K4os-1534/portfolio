import { useId } from "react";
import { DeskArtwork } from "./room-furniture";
import { RoomWindow } from "./room-window";

export const ROOM_SIZES = { wide: [1200, 640], portrait: [440, 720] } as const;
export type RoomFormat = keyof typeof ROOM_SIZES;
export type RoomLayer = "back" | "desk";

const windowPosition = (portrait: boolean) =>
  portrait ? "translate(-9 -10) scale(.56)" : "translate(-15 -8)";

function RoomBackdrop({ portrait, split }: { portrait: boolean; split: boolean }) {
  const id = useId();
  return (
    <>
      <defs>
        <radialGradient id={id + "wall"} cx="20%" cy="38%" r="102%">
          <stop stopColor="var(--art-wall-light)" />
          <stop offset=".16" stopColor="var(--art-wall-light)" />
          <stop offset=".78" stopColor="var(--art-plaster)" />
          <stop offset="1" stopColor="var(--art-timber)" />
        </radialGradient>
        <linearGradient id={id + "rays"} x2=".86" y2=".5">
          <stop stopColor="var(--art-sun)" stopOpacity=".36" />
          <stop offset="1" stopColor="var(--art-page)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + "shade"} x2="0" y2="1">
          <stop stopColor="var(--art-ink)" stopOpacity=".14" />
          <stop offset=".21" stopColor="var(--art-ink)" stopOpacity="0" />
          <stop offset=".64" stopColor="var(--art-ink)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--art-ink)" stopOpacity=".19" />
        </linearGradient>
        <filter
          id={id + "soft"}
          x="-20%"
          y="-35%"
          width="140%"
          height="170%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}wall)`} />
      <rect width="100%" height="100%" fill={`url(#${id}shade)`} />
      <g transform={windowPosition(portrait)}>
        <g opacity="var(--art-ray)" filter={`url(#${id}soft)`} fill={`url(#${id}rays)`}>
          <path d="M161 134 312 110 789 427 614 437Z" />
          <path d="M122 321 304 311 665 525 493 513Z" />
          <path d="M-24 383 113 378 390 516 148 514Z" />
        </g>
        {!split && <RoomWindow />}
      </g>
    </>
  );
}

export function RoomArt({
  format,
  layer,
  split = false,
}: {
  format: RoomFormat;
  layer: RoomLayer;
  split?: boolean;
}) {
  const [width, height] = ROOM_SIZES[format];
  const portrait = format === "portrait";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      data-room-layer={layer}
    >
      {layer === "back" ? (
        <RoomBackdrop portrait={portrait} split={split} />
      ) : (
        <DeskArtwork portrait={portrait} split={split} />
      )}
    </svg>
  );
}

export function RoomWindowLayer({ format }: { format: RoomFormat }) {
  const [width, height] = ROOM_SIZES[format];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
      data-room-moving={format}
    >
      <g transform={windowPosition(format === "portrait")}>
        <RoomWindow />
      </g>
    </svg>
  );
}

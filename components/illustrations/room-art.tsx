import { useId } from "react";
import { Cup, Lamp, Monitor, Plant, SakuraBranch } from "./room-props";

export const ROOM_SIZES = { wide: [1200, 640], portrait: [440, 720] } as const;
export type RoomFormat = keyof typeof ROOM_SIZES;
export type RoomLayer = "back" | "desk";

const windowPosition = (portrait: boolean) =>
  portrait ? "translate(-17 24) scale(.66)" : "translate(70 56) scale(1.03)";
const cupPosition = (portrait: boolean) =>
  portrait ? "translate(100 615) scale(.62)" : "translate(755 508) scale(.86)";

const dust = [
  [194, 80, 2],
  [262, 107, 3],
  [311, 152, 2],
  [244, 157, 2],
  [159, 191, 3],
  [299, 193, 3],
  [323, 226, 2],
  [203, 223, 2],
  [272, 274, 3],
  [383, 271, 2],
  [356, 304, 2],
] as const;

export function RoomWindow({ branch = true }: { branch?: boolean } = {}) {
  const id = useId();
  return (
    <g data-room-prop="window">
      <defs>
        <clipPath id={id + "-pane"}>
          <rect x="12" y="12" width="266" height="180" rx="62" />
        </clipPath>
        <linearGradient id={id + "-sky"} x2="0%" y2="100%">
          <stop stopColor="var(--art-sky)" />
          <stop offset="1" stopColor="var(--art-sun)" />
        </linearGradient>
      </defs>
      <rect x="9" y="11" width="292" height="209" rx="73" fill="var(--art-bark)" opacity=".17" />
      <rect width="291" height="205" rx="71" fill="var(--art-wood-light)" />
      <g clipPath={`url(#${id}-pane)`}>
        <rect x="12" y="12" width="266" height="180" fill={`url(#${id}-sky)`} />
        <circle cx="208" cy="71" r="35" fill="var(--art-petal-light)" opacity=".83" />
        <path d="M7 135q53-16 93 8t96-5 100-8v68H7Z" fill="var(--art-clay)" opacity=".46" />
        <path
          d="M4 151q64-4 100 13 40 18 98-10 47-20 91-12v54H4Z"
          fill="var(--art-screen)"
          opacity=".82"
        />
        {branch && <SakuraBranch />}
        <path
          d="M149 8v191M9 111h280"
          stroke="var(--art-wood-light)"
          strokeWidth="7"
          opacity=".87"
        />
      </g>
      <path d="M3 186q135 4 285 0l13 13H-10Z" fill="var(--art-wood-light)" />
      <path d="M-10 199h311l-5 9H-5Z" fill="var(--art-wood)" />
      <path
        d="M14 70Q26 19 75 12"
        fill="none"
        stroke="var(--art-petal-light)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".56"
      />
    </g>
  );
}

function RoomBackdrop({ portrait, split }: { portrait: boolean; split: boolean }) {
  const id = useId();
  return (
    <>
      <defs>
        <radialGradient id={id + "-wall"} cx="18%" cy="14%" r="88%">
          <stop stopColor="var(--art-wall-light)" />
          <stop offset="1" stopColor="var(--art-wall)" />
        </radialGradient>
        <filter
          id={id + "-soft-edge"}
          x="-15%"
          y="-15%"
          width="130%"
          height="130%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <linearGradient id={id + "-light"} x2="100%" y2="85%">
          <stop stopColor="var(--art-sun)" stopOpacity=".58" />
          <stop offset="1" stopColor="var(--art-sun)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-wall)`} />
      <g transform={windowPosition(portrait)}>
        <g filter={`url(#${id}-soft-edge)`}>
          <path d="M91 93l153-44L786 462 624 470Z" fill={`url(#${id}-light)`} opacity=".61" />
          <path d="M124 118l111-37 457 500-79 19Z" fill={`url(#${id}-light)`} opacity=".29" />
        </g>
        <RoomWindow branch={!split} />
        <g
          transform="translate(105 0)"
          fill="var(--art-petal-light)"
          opacity=".72"
          data-room-prop="dust"
        >
          {dust.map(([cx, cy, r]) => (
            <circle key={cx} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      </g>
      <g fill="var(--art-petal)" opacity=".8">
        <path
          transform={portrait ? "translate(197 185)" : "translate(410 201)"}
          d="M0 0q8-9 15 0Q7 12 0 0Z"
        />
        <path
          transform={portrait ? "translate(362 101) scale(.7)" : "translate(879 160)"}
          d="M0 0q2-10 13-8Q15 3 0 0Z"
        />
        <path
          transform={portrait ? "translate(44 289) scale(.63)" : "translate(299 295)"}
          d="M0 0q-1-11 12-10Q15 2 0 0Z"
        />
      </g>
    </>
  );
}

function DeskArtwork({ portrait, split }: { portrait: boolean; split: boolean }) {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id + "-desk"} x2="94%" y2="44%">
          <stop stopColor="var(--art-wood-light)" />
          <stop offset="1" stopColor="var(--art-wood)" />
        </linearGradient>
      </defs>
      <path
        d={
          portrait
            ? "M0 646Q110 640 217 646T440 643V720H0Z"
            : "M0 554Q314 546 627 554T1200 551V640H0Z"
        }
        fill={`url(#${id}-desk)`}
        data-room-prop="desk"
      />
      <path
        d={portrait ? "M0 690q139-8 246 0t194-4v34H0Z" : "M0 608q289-10 572-1t628-4v37H0Z"}
        fill="var(--art-bark)"
        opacity=".39"
      />
      <path
        d={
          portrait
            ? "M3 670q87-5 158-3m105 9q92-5 164-5"
            : "M13 586q199-10 378-3m143 13q168-9 424-11m75-6 150-4"
        }
        stroke="var(--art-bark)"
        opacity=".28"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <g transform={portrait ? "translate(18 533) scale(.89)" : "translate(78 444) scale(.91)"}>
        <Plant />
      </g>
      <g transform={portrait ? "translate(141 560) scale(.79)" : "translate(836 453) scale(.98)"}>
        <Monitor />
      </g>
      <g transform={portrait ? "translate(324 536) scale(.71)" : "translate(1034 409) scale(.95)"}>
        <Lamp />
      </g>
      <g transform={cupPosition(portrait)}>
        <Cup steam={!split} />
      </g>
      <path
        transform={portrait ? "translate(386 620) scale(.64)" : "translate(750 528)"}
        d="M0 0q10-8 17-3Q12 10 0 0Z"
        fill="var(--art-petal-light)"
      />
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
        <RoomBackdrop portrait={format === "portrait"} split={split} />
      ) : (
        <DeskArtwork portrait={format === "portrait"} split={split} />
      )}
    </svg>
  );
}

/** Clip the swaying branch to the four panes in the corresponding room painting. */
export function RoomBranch({ format }: { format: RoomFormat }) {
  const id = useId();
  const [width, height] = ROOM_SIZES[format];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      data-room-moving={format}
    >
      <g transform={windowPosition(format === "portrait")}>
        <defs>
          <clipPath id={id + "-pane"}>
            <rect x="12" y="12" width="266" height="180" rx="62" />
          </clipPath>
          <clipPath id={id + "-panels"}>
            <path d="M12 12h133.5v95.5H12zM152.5 12H278v95.5H152.5zM12 114.5h133.5V192H12zM152.5 114.5H278V192H152.5z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-pane)`}>
          <g clipPath={`url(#${id}-panels)`}>
            <SakuraBranch />
          </g>
        </g>
      </g>
    </svg>
  );
}

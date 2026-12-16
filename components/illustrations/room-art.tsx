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
        <circle cx="208" cy="71" r="59" fill="var(--art-sun)" opacity=".32" />
        <circle cx="208" cy="71" r="33" fill="var(--art-petal-light)" />
        <path
          d="M164 60q9-8 24-5t14 5zm62 19q12-11 21-7 10-10 39 3v4zM78 92q25-15 46-5l32 5Z"
          fill="var(--art-petal-light)"
          opacity=".68"
        />
        <path
          d="M0 134 85 93l48 32 61-39 19 9 20-6 52 39v57H0Z"
          fill="var(--art-clay)"
          opacity=".48"
        />
        <path d="m155 111 39-25 19 9 20-6 24 19-24-11-12 6-24-8-8 7-3-4Z" fill="var(--art-sun)" />
        <path d="M0 126q32-13 68 8t88 7q32-4 74-22t61-3v64H0Z" fill="var(--art-wood)" />
        <path d="M0 145q77-5 145 4t155-4v55H0Z" fill="var(--art-screen)" />
        <path
          d="M179 154h56l-38 4 29 3-45 2 32 3-19 7 25 2-15 9-5-12 4-13Z"
          fill="var(--art-sun)"
        />
        <path
          d="M9 139q70-1 104 25l38 5-74 3 45 9-60 16H8Zm271-9-47 17 29 3-32 8 56-2Z"
          fill="var(--art-leaf-dark)"
          opacity=".79"
        />
        <path
          d="M92 162v-25h24v25m-31-23q13-3 19-16 6 12 20 16l-3 3H88Zm3 11q11-3 16-11 6 8 17 11-15 5-33 0Z"
          fill="var(--art-ink)"
        />
        <path d="M99 145v3m9-3v3m-9 7v5m9-5v5" stroke="var(--art-sun)" strokeWidth="3" />
        <path
          d="M20 13h67l-61 180H8ZM110 11h13L61 193H48Z"
          fill="var(--art-petal-light)"
          opacity=".16"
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

function WallShelf() {
  return (
    <g transform="translate(935 154)">
      <path d="M0 122h221l52 48H62Z" fill="var(--art-bark)" opacity=".14" />
      <g transform="rotate(-4 62 115)">
        <rect x="20" y="4" width="91" height="116" rx="3" fill="var(--art-wood)" />
        <path d="M25 9h81v105H25Z" fill="var(--art-petal-light)" />
        <path d="M32 16h67v89H32Z" fill="var(--art-sky)" />
        <circle cx="64" cy="48" r="20" fill="var(--art-sun)" />
        <path d="m32 78 42-32 25 24v35H32Z" fill="var(--art-clay)" />
        <path d="m54 61 20-15 14 14-13-5-5 6-1-6Z" fill="var(--art-petal-light)" />
        <path d="M32 70q22 2 38 17l29-13v31H32Z" fill="var(--art-leaf-dark)" />
        <path d="M32 91q41 6 67-4v18H32Z" fill="var(--art-screen)" />
        <path d="M45 96h18m-4 5h16" stroke="var(--art-wood-light)" strokeWidth="2" />
      </g>
      <path d="M132 115V46h13v69m3 0V61h11v54" fill="var(--art-clay)" />
      <path d="M134 53h9m-9 54h9m7-40h7m-7 33h7" stroke="var(--art-sun)" strokeWidth="3" />
      <path d="M-2 113h226v10H-2Z" fill="var(--art-wood)" />
      <path d="M-2 113h226" stroke="var(--art-wood-light)" strokeWidth="4" />
      <path d="M169 76h47l-8 33q-17 6-31 0Z" fill="var(--art-screen)" />
      <path d="M170 82h44" stroke="var(--art-clay)" strokeWidth="4" />
      <path
        d="M183 75q-10-39 23-52-1 31-23 52m11 0q18-37 40-23-10 26-40 23m-8 1q-22-1-26-33 25 8 26 33"
        fill="var(--art-leaf-dark)"
      />
      <path
        d="M183 75Q231 55 225 118t-26 74"
        stroke="var(--art-leaf)"
        fill="none"
        strokeWidth="3"
      />
      {[0, 1, 2, 3, 4].map((index) => (
        <path
          key={index}
          transform={`translate(${222 - (index - 1) ** 2 * 1.9} ${91 + index * 21}) rotate(${index * 8})`}
          d="M0 1Q-29-14-20 14-8 13 0 1Q3-18 22-15 18 3 0 1Z"
          fill={index % 2 ? "var(--art-leaf-dark)" : "var(--art-leaf)"}
        />
      ))}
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
      <g transform={portrait ? "translate(-12 18) scale(.66)" : "translate(70 56) scale(1.03)"}>
        <path
          d="M-85 195 355 460H196L-85 259ZM-85 283l265 177H98L-85 331Z"
          fill="var(--art-sun)"
          opacity=".22"
        />
      </g>
      {!portrait && <WallShelf />}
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
      <path
        d={portrait ? "M0 646h54l83 42H68Z" : "M0 554h186l160 51H115ZM218 554h58l155 51h-56Z"}
        fill="var(--art-sun)"
        opacity=".36"
      />
      <g transform={portrait ? "translate(9 696) scale(.43)" : "translate(195 584)"}>
        <ellipse cx="97" cy="-3" rx="97" ry="7" fill="var(--art-bark)" opacity=".32" />
        {["var(--art-leaf-dark)", "var(--art-clay)", "var(--art-ink)"].map((color, index) => (
          <g
            key={color}
            transform={`translate(${index === 1 ? 2 : 12} ${-18 * (index + 1)}) scale(${1 - index * 0.09} 1)`}
          >
            <path
              d="M150 0H8Q-2 8 8 17h142"
              fill="var(--art-screen)"
              stroke={color}
              strokeWidth="3"
            />
            <path d="M12 0h17v17H12Z" fill={color} />
            <path d="M36 5h110M41 11h101" stroke="var(--art-wood-light)" />
          </g>
        ))}
        <path d="M87-34h12l-4 25-6-6-7 4Z" fill="var(--art-ember)" />
      </g>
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

import { useId } from "react";
import { SakuraBranch } from "./room-props";

const farRidge =
  "M0 253Q45 241 72 226L103 216Q140 201 158 206Q195 214 209 226L229 231Q268 251 348 255";
const nearRidge = "M0 292Q73 255 113 256Q180 264 246 242T350 207";

export function RoomWindow() {
  const id = useId();
  return (
    <g data-room-prop="window">
      <defs>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor="var(--art-sky)" />
          <stop offset=".49" stopColor="var(--art-haze)" />
          <stop offset=".70" stopColor="var(--art-sky-peach)" />
          <stop offset="1" stopColor="var(--art-page)" />
        </linearGradient>
        <radialGradient id={id + "sun"}>
          <stop stopColor="var(--art-sun)" />
          <stop offset=".44" stopColor="var(--art-screen)" stopOpacity=".66" />
          <stop offset="1" stopColor="var(--art-screen)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "mist"} x2="0" y2="1">
          <stop stopColor="var(--art-page)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--art-page)" stopOpacity=".65" />
        </linearGradient>
        <clipPath id={id + "horizon"}>
          <path d={farRidge + "V0H0Z"} />
        </clipPath>
        <clipPath id={id + "foothills"}>
          <path d={nearRidge + "V0H0Z"} />
        </clipPath>
        <clipPath id={id + "view"}>
          <path d="M0 0H342V344H0Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}view)`}>
        <path d="M0 0H342V344H0Z" fill={`url(#${id}sky)`} />
        <g clipPath={`url(#${id}horizon)`}>
          <g data-sun-disc="" clipPath={`url(#${id}foothills)`}>
            <circle
              cx="230"
              cy="206"
              style={{ cy: "var(--art-sun-y)" }}
              r="150"
              fill={`url(#${id}sun)`}
            />
            <circle
              cx="230"
              cy="206"
              style={{ cy: "var(--art-sun-y)" }}
              r="39"
              fill="var(--art-gold)"
            />
          </g>
        </g>
        <path
          d="M0 180q71-10 111-5l48 3-89 3Zm261-27 93-10v6Z"
          fill="var(--art-petal-light)"
          opacity=".43"
        />
        <path d={farRidge + "V345H0Z"} fill="var(--art-shore)" opacity=".49" />
        <path d={nearRidge + "V345H0Z"} fill="var(--art-ridge)" opacity=".76" />
        <path d="M0 192H342V345H0Z" fill={`url(#${id}mist)`} />
        <path
          d="M0 243Q55 253 85 270T167 293Q229 306 284 285Q316 275 348 253V350H0Z"
          fill="var(--art-distant)"
          opacity=".81"
        />
        <SakuraBranch />
      </g>
      <g fill="var(--art-wood)">
        <path d="M0 0H352V8H0ZM101 0h8v344h-8ZM342 0h14v350h-14ZM0 343h356v13H0Z" />
        <path d="M0 369h379v10H0Z" />
      </g>
      <path
        d="M109 0v343M342 0v343H0"
        stroke="var(--art-page)"
        strokeWidth="2"
        fill="none"
        opacity=".76"
      />
      <path d="M356 0h12v363l-12-7ZM0 356h356l23 13H0Z" fill="var(--art-wood-light)" />
      <path d="M0 356h320l25 13H0Z" fill="var(--art-page)" opacity=".78" />
      <path d="M0 379h367l15 13H0Z" fill="var(--art-bark)" opacity=".14" />
    </g>
  );
}

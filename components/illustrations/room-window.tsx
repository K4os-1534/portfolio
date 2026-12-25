import { useId } from "react";
import { SakuraBranch } from "./room-props";

const farRidge =
  "M0 248L39 232 62 230 81 214 91 212 122 190 132 193 147 186 158 196 166 196 176 205 192 209 213 225 240 231 266 222 280 223 319 199 348 190";
const nearRidge =
  "M0 286Q60 241 99 253L138 256 162 252 190 254 207 249 231 248 273 234 287 227 304 226 319 220 350 212";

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
        <linearGradient id={id + "grain"} x2="1" y2=".1">
          <stop stopColor="var(--art-wood-light)" />
          <stop offset=".46" stopColor="var(--art-wood)" />
          <stop offset="1" stopColor="var(--art-timber)" />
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
          opacity="var(--art-dusk)"
          fill="var(--art-gold)"
          d="M213 119l1-4 1 4 4 1-4 1-1 4-1-4-4-1ZM301 48h2v2h-2ZM268 86h2v2h-2ZM282 136h2v2h-2ZM131 129h2v2h-2Z"
        />
        <g fill="var(--art-sun)">
          <path
            d="M0 172q52-7 60-12l-12 5 49-1 14 4 39 1-45 4 12 2-117 3ZM224 150l54-6-9-2q29 1 73-9v13l-28-1-47 6 9-3Z"
            opacity=".37"
          />
          <path
            opacity=".65"
            d="M52 180l96-6-24 4 44-2-59 5 4-2ZM254 158l68-8-6 3 36-1-45 5 7-2ZM171 154l30-2-22 3Z"
          />
        </g>
        <path d={farRidge + "V345H0Z"} fill="var(--art-shore)" opacity=".6" />
        <path
          fill="var(--art-page)"
          opacity=".62"
          d="M81 214l41-24 10 3 15-7 15 14-14-6-4 10-6-4-22 14 6-10-17 2-11 7Z"
        />
        <path
          fill="var(--art-ridge)"
          opacity=".53"
          d="M137 225l10-28 7 8-2-7 39 18 13 15-42-12 7 8-9-3-8-11ZM0 248l48-16 42-4 16 5 45-3 22 12 26 10-191 29Z"
        />
        <path
          fill="var(--art-page)"
          opacity=".48"
          d="M80 242l64-5-16 5 63 1-31 4ZM228 231l57-8-20 6Z"
        />
        <path d={nearRidge + "V345H0Z"} fill="var(--art-ridge)" opacity=".86" />
        <path d="M0 192H342V345H0Z" fill={`url(#${id}mist)`} />
        <path
          d="M0 274l49-12 14 4 12-1 54 18 57 10 53-18 15-2 54-22 45-5v97H0Z"
          fill="var(--art-distant)"
          opacity=".54"
        />
        <path
          d="M0 264q60 18 90 18l80 22 25-4 51-5 16-6 22 1 66-30v90H0Z"
          fill="var(--art-distant)"
          opacity=".93"
        />
        <path
          fill="var(--art-bark)"
          opacity=".52"
          d="M0 281l24 9 4-9 2 12 6 2 2-5 3 7 49 18 25 2 83 27H0ZM226 344l62-26 7-9 1 7 9-6 4-14 4 11 3-7 2 4 9-4 3-12 4 8 9-7v55Z"
        />
        <SakuraBranch />
      </g>
      <g fill={`url(#${id}grain)`}>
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
      <path
        fill="var(--art-bark)"
        opacity=".46"
        d="M102 44q5 56 1 102l3-21-2 73ZM345 117q4-59 0-93l5 36ZM351 199q-6 37 1 97l-2-11ZM27 346l52 2 51-2-28 4ZM151 352l95-4 63 2-52 1-74 2ZM194 373l123 1 31-2-18 4Z"
      />
      <path
        fill="var(--art-screen)"
        opacity=".64"
        d="M103 188l2 84-2 23ZM345 300l1-48 2 29ZM83 367l159-5-23 3 84 1-175 2ZM7 371l70-1-16 2Z"
      />
      <path d="M0 379h367l15 13H0Z" fill="var(--art-bark)" opacity=".14" />
    </g>
  );
}

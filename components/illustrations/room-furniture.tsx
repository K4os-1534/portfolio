import { useId } from "react";
import { Cup, Lamp, Monitor, Plant } from "./room-props";

export function DeskArtwork({ portrait, split }: { portrait: boolean; split: boolean }) {
  const id = useId();
  const top = portrait ? 638 : 528;
  const width = portrait ? 440 : 1200;
  return (
    <>
      <defs>
        <linearGradient id={id + "desk"} x2=".94" y2=".22">
          <stop stopColor="var(--art-wood-light)" />
          <stop offset=".56" stopColor="var(--art-wood)" />
          <stop offset=".83" stopColor="var(--art-timber)" />
          <stop offset="1" stopColor="var(--art-wood)" />
        </linearGradient>
        <linearGradient id={id + "shine"} x2=".9" y2=".45">
          <stop stopColor="var(--art-sun)" stopOpacity=".46" />
          <stop offset="1" stopColor="var(--art-sky-horizon)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id + "pool"}>
          <stop stopColor="var(--art-lamp)" stopOpacity=".71" />
          <stop offset="1" stopColor="var(--art-lamp)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g
        data-room-prop="desk"
        transform={`translate(0 ${top}) scale(${width / 1200} ${portrait ? 0.74 : 1})`}
      >
        <path d="M0 0H1200V120H0Z" fill={`url(#${id}desk)`} />
        <path
          opacity="var(--art-daylight)"
          d="M0 0H110L352 86H0ZM150 0H310L640 86H410Z"
          fill={`url(#${id}shine)`}
        />
        <ellipse
          data-lamplight=""
          opacity="var(--art-lamp-on)"
          cx="990"
          cy="39"
          rx="290"
          ry="46"
          fill={`url(#${id}pool)`}
        />
        <path
          d="M0 47Q491 53 1200 46M40 74q88-4 162 0m168-54q138-6 322 0m161 52q110-4 207-2"
          stroke="var(--art-bark)"
          strokeWidth="2"
          opacity=".28"
          fill="none"
        />
        <path
          fill="var(--art-bark)"
          opacity=".32"
          d="M0 12q86-5 160 2l-49-1 54 5-95-5ZM312 14q46-6 110 1l86-1-79 4q-46-6-117-4ZM613 27l151-5-27 3 93 1-62 2ZM942 10q85 5 192-2l-87 6ZM38 55q64-5 144 1l-87 1ZM336 69q73 4 110-2l-18 4-64 1ZM538 57q71-7 145 0l-48-1 15 2ZM819 72l107-4 16-3-7 4 77 4-65-1-30-2ZM45 105l257-4 27 3-63-1Z"
        />
        <path
          fill="var(--art-page)"
          opacity=".27"
          d="M9 42l202 6-70-4ZM251 25l96 1-24 2ZM391 53l145-4-62 4ZM500 13l42-1 29 2ZM634 76l95-4-28 3ZM965 49l88-2 23-3 85 3-93 1ZM1030 60l105-3-54 4ZM211 80l263 2-200-4Z"
        />
        <path d="M0 84Q546 81 1200 83V120H0Z" fill="var(--art-bark)" />
        <path d="M0 86Q546 83 1200 85" fill="none" stroke="var(--art-wood-light)" strokeWidth="5" />
        <path d="M0 95Q800 89 1200 94" stroke="var(--art-ink)" strokeWidth="3" opacity=".6" />
      </g>
      <g transform={portrait ? "translate(12 565) scale(.65)" : "translate(74 412) scale(.98)"}>
        <path
          opacity="var(--art-daylight)"
          fill="var(--art-bark)"
          fillOpacity=".24"
          d="M37 143 78 140 193 170 144 170Z"
        />
        <Plant />
      </g>
      <g transform={portrait ? "translate(168 571) scale(.68)" : "translate(838 428) scale(1.02)"}>
        <Monitor />
      </g>
      <g transform={portrait ? "translate(324 536) scale(.76)" : "translate(1038 368) scale(1.07)"}>
        <Lamp />
      </g>
      <g transform={portrait ? "translate(100 615) scale(.62)" : "translate(755 508) scale(.86)"}>
        <Cup steam={!split} />
      </g>
    </>
  );
}

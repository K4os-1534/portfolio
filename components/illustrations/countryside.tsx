import { useId, type ReactNode } from "react";
import { TextureHint } from "./texture-hint";

// Shared 400-unit canvas. The sky and foothills meet the meadow at y=122.
export function Painting({
  name,
  children,
  height = 175,
}: {
  name: string;
  children: ReactNode;
  height?: number;
}) {
  return (
    <span className="painting">
      <TextureHint />
      <svg
        viewBox={`0 0 400 ${height}`}
        className="block w-full"
        aria-hidden="true"
        data-illustration={name}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  );
}

export function Horizon() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x2=".12" y2="1">
          <stop stopColor="var(--art-sky)" />
          <stop offset=".47" stopColor="var(--art-haze)" />
          <stop offset=".75" stopColor="var(--art-sky-peach)" />
          <stop offset="1" stopColor="var(--art-gold)" />
        </linearGradient>
        <radialGradient id={id + "sun"}>
          <stop stopColor="var(--art-gold)" />
          <stop offset="1" stopColor="var(--art-page)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill={`url(#${id})`} d="M0 0H400V136H0Z" />
      <circle cx="102" cy="64" r="88" fill={`url(#${id}sun)`} />
      <circle cx="102" cy="64" r="20" fill="var(--art-sun)" />
      <path
        fill="var(--art-petal-light)"
        opacity=".66"
        d="M-4 41l40-5-8-1q14-6 28-1l38 3-39 2 8 2-49 2ZM138 53l38-7-5-2 23-1 10-5 11 3 24-1 43 5-72 1-21 5ZM241 33l47-4-19-2 22-3 12-7 11 3q13-4 21 2l26 2 39-8v9l-52 4 9 2-51-1Z"
      />
      <path fill="var(--art-sun)" d="M38 48l62-5-12 3ZM140 56l46-4-15 3ZM262 36l74-4-19 4Z" />
      <path
        opacity="var(--art-dusk)"
        fill="var(--art-gold)"
        d="M154 18l1-4 1 4 3 1-3 1-1 4-1-4-4-1ZM47 12h2v2h-2ZM264 11h2v2h-2ZM22 24h1v1h-1ZM208 27h2v2h-2ZM286 46h2v2h-2Z"
      />
      <path
        fill="var(--art-ridge)"
        opacity=".66"
        d="M0 67l22-9 12 2 14-9 9 2 32 26 35-11 19 2 30-14 18 6 29-17 13 3 13-6 24 19 20 6 34-17 12 5 26-11 39 13v76H0Z"
      />
      <path
        fill="var(--art-page)"
        opacity=".67"
        d="M18 65l30-14 23 14-17-6-7 1 1-5-15 12 2-5ZM190 63l30-18 13 3 13-6 13 11-12-4-3 6-15-3-10 9 1-10-15 10 4-6Z"
      />
      <path
        fill="var(--art-shore)"
        opacity=".62"
        d="M0 71l39 9 15-5 28 9 24 1 26-6 21 4 53-9 10 2 42-16 36 13 61-11 45-14v80H0Z"
      />
      <path
        fill="var(--art-page)"
        opacity=".52"
        d="M27 84l63 4 23-2 60-1-56 7 10 2-38-1ZM209 81l63-7 37 3-50 1-21 4Z"
      />
      <path
        fill="var(--art-distant)"
        opacity=".73"
        d="M0 75q25 3 55 16l51 8 56-4 16-6 51-4 37-5 27-11 22 3 27-6 15 1 43-21v91H0Z"
      />
      <path fill="var(--art-screen)" opacity=".38" d="M0 101q108-6 180-2t220-14v37H0Z" />
      <path
        stroke="var(--art-bark)"
        strokeWidth="1.2"
        fill="none"
        d="M127 35q4 0 5 3 1-4 5-5m6-5q3 0 4 2 0-2 3-3m-4 14q3-1 4 1 1-3 4-3"
      />
    </>
  );
}

// Loose groups of sunlit leaves painted over a single shadow mass.
export function Canopy() {
  return (
    <>
      <path
        fill="var(--art-leaf-dark)"
        d="M0 35q-4-6 4-8-2-9 10-10l-2-4 10-1q4-9 17-7 8-9 16-3l9-2 9 6q17-2 20 9 13 1 11 10l9 5-5 3 4 6-14-1q-3 7-17 5l-3 5-15-4q-6 9-21 1l-5 4-17-8Q5 46 0 35Z"
      />
      <path
        fill="var(--art-leaf)"
        d="M0 29l7-4q-1-9 10-8l-4-4 9 1Q25 4 39 6L46 1l11 3 8-3 12 8q14-2 15 8l-15-3 3 4-18 3-8-3-3 6-10-1-2 6-12-2-4 8-6-5-7 4ZM66 30l7-3 8 1 2-5 15-1 7 8-13-2-6 7-6-3-9 3Z"
      />
      <path
        fill="var(--art-leaf-light)"
        d="M7 23l7-7 6 2 5-8 5 2 7-6 3 3 12-7 5 4 10-2 9 7-15-1-3 3-10-4-6 5-5-2-9 7-6-1-5 6ZM27 24l6-4 5 2 8-6 7 3-9 2-6 5ZM78 12l11 2 3 5ZM4 28l6-2 3 3Z"
      />
      <path
        fill="var(--art-page)"
        opacity=".75"
        d="M15 15l8-3-4 4ZM34 8l5-5 5 2ZM47 5l5-5 5 3ZM24 20l6-3-2 3ZM68 6l8 1-2 3Z"
      />
    </>
  );
}

export function Tree() {
  const id = useId();
  return (
    <g>
      <defs>
        <g id={id}>
          <Canopy />
        </g>
      </defs>
      <path
        fill="var(--art-timber)"
        d="M68 133q10-21 4-52L38 60 13 61l24-5L21 35l24 23 25 10-5-21-20-23 27 21 7 21 19-24 3-9 1 12-17 30 25-14 18-19-11 19 30-2-30 7-32 20q-2 32 10 47Z"
      />
      <path fill="var(--art-wood-light)" d="M72 129q7-28 1-51L50 65l26 10-5-19 9 17-2 21 3 13Z" />
      <use href={`#${id}`} transform="translate(60 22) scale(.98)" />
      <use href={`#${id}`} transform="translate(7 13) scale(.84 1.1)" />
      <use href={`#${id}`} transform="translate(33 -3) scale(.94 1.05)" />
      <use href={`#${id}`} transform="translate(-2 43) scale(.52 .56)" />
      <use href={`#${id}`} transform="translate(79 44) scale(.66 .48)" />
    </g>
  );
}

export function Meadow() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x2=".18" y2=".86">
          <stop stopColor="var(--art-leaf-light)" />
          <stop offset=".48" stopColor="var(--art-leaf)" />
          <stop offset="1" stopColor="var(--art-leaf-dark)" />
        </linearGradient>
        <g id={id + "sprig"}>
          <path
            fill="var(--art-leaf-light)"
            d="M0 0q-9-12-17-10Q-9-3 0 0q1-14 8-16ZM13 1l6-9 5 1Z"
          />
          <path
            fill="none"
            stroke="var(--art-petal-light)"
            strokeWidth="4"
            d="M-7-10h1M2-16h1M17-7h1"
          />
          <path fill="none" stroke="var(--art-page)" strokeWidth="3" d="M-13-5h1M9-9h1M-14-14h1" />
        </g>
      </defs>
      <path fill="var(--art-leaf)" d="M0 100q68-7 126 14 66-3 132-19l142-8v102H0Z" />
      <path
        fill="var(--art-leaf-light)"
        d="M0 100q59-11 144 15l-51-3-27 5-66-4ZM182 115l62-16 96-4-56 14Z"
      />
      <path fill={`url(#${id})`} d="M0 129q85 6 194-14t206-1v90H0Z" />
      <path
        fill="var(--art-gold)"
        opacity=".56"
        d="M0 107l82 1-27 3ZM132 129l83-18 44 1-49 3ZM260 122l89-13-42 9ZM25 141l86-11-22 6Z"
      />
      <path
        fill="var(--art-leaf-dark)"
        d="M0 142l5 3-3-9 11 10 10-1 49 12 18-4-6 5 23 1 6-4-1 5 57 15h118l33-20 28-2 8-8 2 4 6-12 2 7 17-8 3-7 5 4 9-6v96H0Z"
      />
      {[
        [25, 157, 1],
        [59, 160, 0.66],
        [85, 172, 1.1],
        [123, 152, 0.45],
        [277, 158, 0.56],
        [321, 161, 0.83],
        [386, 149, 1.2],
        [354, 170, 1],
        [203, 171, 0.59],
      ].map(([x, y, s]) => (
        <use key={x} href={`#${id}sprig`} transform={`translate(${x} ${y}) scale(${s})`} />
      ))}
    </>
  );
}

export function Valley({ city = false }: { city?: boolean }) {
  const id = useId();
  return (
    <>
      <Horizon />
      <defs>
        <g id={id}>
          <path fill="var(--art-page)" d="M0 0V-15L9-25 19-15H32V0Z" />
          <path fill="var(--art-wood)" d="M-4-14L8-27H23L35-14H17L8-22 1-14Z" />
          <path fill="var(--art-shore)" d="M8-26h15l11 10H18Z" />
          <path fill="var(--art-ink)" opacity=".42" d="M15-14h17V0H15ZM6-13h5v5H6ZM5 0v-6h5v6Z" />
          <path fill="var(--art-gold)" d="M19-11h3v5h-3Zm6 0h3v5h-3Z" />
        </g>
      </defs>
      <g transform={city ? "translate(61 4) scale(1.06)" : "translate(54 34) scale(.66)"}>
        <path fill="var(--art-plaster)" d="M42 115V79H56V51h11v25h21V62h14v27h42V48h15v50h18v22Z" />
        <path
          fill="var(--art-bark)"
          d="M52 52l9-27 10 27ZM84 63l11-29 11 29ZM141 48l11-38 11 38Z"
        />
        <path fill="var(--art-distant)" d="M61 51h6v45h-6ZM96 62h6v34h-6ZM151 48h8v50h-8Z" />
        {city && (
          <>
            <path fill="var(--art-page)" d="M109 99V41h24v57Zm68 13V76h13V63h11v45Z" />
            <path
              fill="var(--art-wood)"
              d="M105 43l16-36 16 36ZM186 65l10-22 9 22ZM121 7V0l16 3-14 2v2Z"
            />
            <path fill="var(--art-shore)" d="M121 10l-3 30h-8Z" />
            <path
              fill="var(--art-timber)"
              d="M115 55v-8h3v8Zm7 0v-8h3v8Zm6 0v-8h3v8ZM47 72q43 18 99-3v7q-55 16-99 2ZM133 53q16 8 46 16l-2 4-44-15Z"
            />
          </>
        )}
        <path fill="var(--art-sun)" d="M59 56h3v7h-3ZM93 67h3v7h-3ZM148 53h3v8h-3Z" />
        {[
          [68, 98],
          [101, 91],
          [134, 97],
          [32, 109],
          [78, 113],
          [117, 116],
          [164, 110],
          [54, 123],
          [143, 124],
        ].map(([x, y]) => (
          <use key={x} href={`#${id}`} x={x} y={y} />
        ))}
      </g>
      <Meadow />
      <path
        fill="var(--art-screen)"
        opacity=".78"
        d="M154 113q28 0 35 6t-15 15q-13 6 7 11t53 30h-40q-11-16-33-22t9-24q31-11-16-16Z"
      />
      <g transform={city ? "translate(334 31) scale(.85)" : "translate(228 9)"}>
        <Tree />
      </g>
      <path opacity=".48" fill="var(--art-leaf-dark)" d="M292 139l108 4v11l-98-10Z" />
    </>
  );
}

export function Hillside() {
  return (
    <Painting name="hillside" height={240}>
      <g transform="translate(-58 -3) scale(1.35)">
        <Horizon />
      </g>
      <g transform="translate(0 58)">
        <Meadow />
      </g>
      <path fill="var(--art-leaf-dark)" d="M281 195l52-7 67 9v15l-74-18Z" />
      <g transform="translate(217 38) scale(1.17)">
        <Tree />
      </g>
      <ellipse cx="156" cy="212" rx="51" ry="7" fill="var(--art-leaf-dark)" opacity=".7" />
    </Painting>
  );
}

function StoneGate() {
  return (
    <>
      <path
        fill="var(--art-ink)"
        d="M125 141V77a75 69 0 0 1 150 0v64h-32V76a43 43 0 0 0-86 0v65Z"
      />
      <path
        fill="var(--art-distant)"
        d="M117 136V75a75 69 0 0 1 150 0v61h-25V76a50 47 0 0 0-100 0v60Z"
      />
      <path
        fill="var(--art-ridge)"
        d="M118 71Q124 7 192 7q59 0 72 53l-13-16-6 2-14-10-12 4q-40-24-69 10l-12 22ZM118 81h12v20l6 3v22h-18Zm126-3h17v16h-12l-5 8Z"
      />
      <path
        fill="var(--art-screen)"
        d="M116 71q0-29 33-54l18-7 1 5-18 7-21 33-6 15Zm43-42 27-15-4 8Zm84 38q-9-34-41-38 35 0 46 38Zm0 14h4v40h-4ZM117 82h4v31h-4Z"
      />
      <path
        stroke="var(--art-bark)"
        strokeWidth="2"
        fill="none"
        d="M119 102l23 1m103-2 29-1M124 48l20 10m-1-35 16 16M176 9l6 22m26-24-5 23m33-10-14 18m39 6-21 13"
      />
      <path
        fill="var(--art-distant)"
        stroke="var(--art-ink)"
        d="M111 70h36l-1 10h-34Zm126 0h35l9 5-1 7-42-2ZM111 122h38v15h-38Zm126 0h36v16h-36Z"
      />
      <path
        fill="var(--art-page)"
        d="M111 70h36l-8 3h-28ZM237 70h36l-17 3h-19ZM111 122h38l-22 2ZM237 122h36l-25 2Z"
      />
      <path fill="var(--art-gold)" d="M180 6l25-1-5 27-7 6-7-6Z" />
      <path fill="var(--art-bark)" d="M187 21l6-10 6 10-6 10Z" />
      <path fill="var(--art-sun)" d="M193 14l2 6 3 1-4 1-1 6-1-6-3-1 3-1Z" />
      <path
        fill="var(--art-leaf-dark)"
        d="M108 73l6-12 6-2 1-18 11-9 3-11 11-2 6-9 12 1 3-6 14-1-5 15-11 4-2 10-10 3-3 17-7-12-4 19-6-7-1 23-6 15-3-18ZM207 9l10-6 18 7 7 8 9 2 11 23-11-5-1 13-10-20-4 5-4-13-9 6-1-11-13 4Z"
      />
      <path
        fill="var(--art-leaf-light)"
        d="M115 65l8-23 10-9-1 9-6-1-4 18ZM135 28l4-10 13-2 1-8 13 1 2-5 13 1-13 11-10-3-3 7-11 1ZM216 10l3-7 19 8 8 11-16-9Z"
      />
      <path
        fill="var(--art-leaf)"
        d="M73 138q13-16 26-10l-4-14 12 7 1-23 10 22 10-5-5 14q20-7 28 11l-32-4-34 10ZM227 142l12-11 12 1-3-18 13 11 7-17 4 12 12-14 1 17 16-4-10 22Z"
      />
    </>
  );
}

export function Trail({ gate = false }: { gate?: boolean }) {
  const id = useId();
  return (
    <Painting name={gate ? "stone-gate" : "crossroads"}>
      <Horizon />
      <Meadow />
      <path
        fill="var(--art-screen)"
        d="M177 111q50 0 48 9t-20 14q-33 8 33 41h-78q-16-26 36-46t-19-18Z"
      />
      {!gate && (
        <>
          <path fill="var(--art-screen)" d="M291 114q-80 5-91 24l-18-3q25-21 109-21Z" />
          <path fill="var(--art-leaf-dark)" d="M138 146l55-6 26 3-18 5Z" />
          <path fill="var(--art-timber)" d="M142 47l12-1-3 99-11 1Z" />
          <path fill="var(--art-wood-light)" d="M141 46h5l-4 98-3 2Z" />
          <path
            fill="var(--art-wood)"
            stroke="var(--art-bark)"
            strokeWidth="2"
            d="M109 60l88-6 13 9-12 11-89 6ZM92 88l83 5-2 18-84-5-12-10Z"
          />
          <path
            fill="var(--art-screen)"
            d="M110 60l86-6 9 6-11-3-84 6ZM85 93l7-6 82 6-1 2-79-4ZM112 96l34 5-24-1ZM166 66l24-3-9 3Z"
          />
          <ellipse cx="238" cy="152" rx="34" ry="6" fill="var(--art-bark)" opacity=".55" />
          <image href="/brand/k4os-avatar.svg" x="194" y="75" width="88" height="88" />
        </>
      )}
      {gate && <StoneGate />}
      <defs>
        <g id={id}>
          <path fill="var(--art-bark)" d="M0 0h60L47 41 99 8l-8 19-47 28-3 57 15 26 27 14-83-9Z" />
          <path
            fill="var(--art-wood)"
            d="M39 53L25 99l2 27 22 11-14-23ZM9 63l5 41 4-56ZM43 48L83 23 55 36Z"
          />
          <g transform="translate(-51 -25) scale(1.6)">
            <Canopy />
          </g>
          <g transform="translate(34 -18) scale(.84)">
            <Canopy />
          </g>
          <g transform="translate(-22 105) scale(.9 .73)">
            <Canopy />
          </g>
        </g>
      </defs>
      <use href={`#${id}`} />
      <use href={`#${id}`} transform="translate(400 -10) scale(-1.14 1.06)" />
    </Painting>
  );
}

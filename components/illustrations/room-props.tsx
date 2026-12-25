import { useId } from "react";

function Blossom({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g transform={`rotate(${x % 72})`}>
        {[0, 72, 144, 216, 288].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d="M0 2C-7-2-11-13-3-17L0-14 3-17C11-14 7-2 0 2" fill="var(--art-petal)" />
            <path
              d="M0 0Q-10-10-3-16L0-13 3-16Q8-12 4-7L1-4Z"
              fill="var(--art-petal-light)"
              opacity=".87"
            />
            <path d="M0 0 1-7" stroke="var(--art-ember)" strokeWidth=".85" />
            <circle cx="1" cy="-7" r="1.2" fill="var(--art-sun)" />
          </g>
        ))}
        <circle r="2.6" fill="var(--art-ember)" />
      </g>
    </g>
  );
}

// Individual flowers, side views and unopened buds along the forks.
const flowers = [
  [23, 54, 0.7, 15],
  [40, 67, 0.98, -15],
  [61, 51, 0.64, 33],
  [75, 33, 0.82, 22],
  [51, 105, 0.74, -10],
  [69, 121, 0.92, 33],
  [84, 136, 0.54, 12],
  [123, 67, 0.83, -14],
  [139, 52, 0.6, 18],
  [155, 98, 0.74, -20],
  [175, 109, 0.56, 30],
  [184, 41, 0.85, 16],
  [202, 24, 0.62, -12],
  [219, 46, 0.58, 28],
  [242, 34, 0.38, 4],
] as const;

export function SakuraBranch() {
  const id = useId();
  return (
    <g data-room-prop="sakura">
      <defs>
        <g id={id}>
          <path
            fill="var(--art-petal)"
            d="M-3 0Q-20 1-14-9L-11-8Q-10-14-5-9Q-4-18 2-17L4-14Q14-15 6-4Q15-11 17-3L15-1Q17 6 6 5Q12 12 5 15L2 13Q-4 17-4 6Q-9 15-14 9L-13 7Q-19 3-3 0"
          />
          <path
            fill="var(--art-petal-light)"
            d="M-2-3Q-13-1-14-8L-11-7Q-9-13-2-5Q-5-14 2-17L4-13Q12-14 3-2Q14-10 16-3L14-1Q17 4 5 3L2 2Q10 8 6 12L2 11Q-3 14-2 4Q-13 11-13 5Q-13 2-4 1Z"
          />
          <path
            fill="var(--art-ember)"
            opacity=".8"
            d="M0 1-6-5-1-2 2-9 2-2 9-3 3 1 5 7 0 3-8 5Z"
          />
          <path
            d="M-3-3h.2M2-5h.1M5 1h.3M-2 3h.3"
            fill="none"
            stroke="var(--art-gold)"
            strokeLinecap="round"
            strokeWidth="2"
          />
        </g>
        <g id={id + "bud"}>
          <path fill="var(--art-ember)" d="M0 0Q-9-5-5-13L5-12Q7-4 0 0" />
          <path fill="var(--art-petal)" d="M0-3Q-11-12-5-16L-2-15Q0-21 4-15Q11-15 0-3" />
          <path fill="var(--art-petal-light)" d="M2-6Q2-17 6-14Q9-12 2-6" />
        </g>
      </defs>
      <path
        fill="var(--art-bark)"
        d="M-10 29Q11 46 24 51L26 49 34 58Q54 70 76 72L94 72 109 66Q128 65 151 53L163 53 182 44Q201 39 215 42L247 32 225 42Q216 46 205 45L181 50 158 60Q137 64 119 76L100 81Q82 93 66 88L49 87 41 91 38 85Q9 79-10 63Z"
      />
      <path
        fill="var(--art-wood)"
        d="M-8 34Q23 62 52 70L83 78 55 78 61 82 33 74 39 79 10 66ZM88 77 125 66 117 71 96 78ZM129 66 160 55 150 60Z"
      />
      <path
        fill="var(--art-wood-light)"
        opacity=".75"
        d="M12 45L41 62 27 57ZM36 62Q63 72 81 73L62 75ZM73 84 88 82 79 85ZM107 68 137 61 122 67ZM154 54 179 46 165 53ZM25 67 34 70 25 69Z"
      />
      <path
        fill="var(--art-bark)"
        d="M47 77 54 53 74 31 77 13 77 32 92 25 76 35 60 53 56 76ZM41 82Q48 109 66 119L81 135 113 147 84 139 85 152 78 136 62 121Q43 111 36 82ZM119 72 146 86 155 97 177 107 198 104 179 110 188 119 153 100 143 89 124 82 138 94 113 74ZM169 52 186 33 201 24 220 18 203 26 189 35 178 51ZM208 44 236 56 249 55 235 58 214 51Z"
      />
      <path
        fill="var(--art-leaf-dark)"
        d="M52 68Q27 47 39 29Q52 44 52 68ZM61 104Q82 108 85 120Q71 122 61 104ZM129 64Q121 43 136 34L137 47ZM160 99Q178 84 185 93Q177 100 160 99ZM205 43Q210 31 225 34Q219 42 205 43ZM77 74Q98 52 98 59L94 69Z"
      />
      <path
        fill="var(--art-leaf)"
        d="M39 29 48 58 40 49ZM66 108 85 120 80 112ZM129 64 136 34 128 46ZM161 99 184 92 173 92Z"
      />
      {(
        [
          [75, 27, 8],
          [85, 29, 61],
          [85, 142, 179],
          [102, 143, 114],
          [135, 91, 141],
          [188, 117, 131],
          [192, 105, 72],
          [213, 20, 52],
          [236, 56, 106],
          [242, 34, 56],
          [44, 96, -69],
        ] as const
      ).map(([x, y, angle]) => (
        <use
          key={x + ":" + y}
          href={`#${id}bud`}
          transform={`translate(${x} ${y}) rotate(${angle}) scale(.72)`}
        />
      ))}
      {flowers.map(([x, y, size, angle]) => (
        <use
          key={x}
          href={`#${id}`}
          transform={`translate(${x} ${y}) rotate(${angle}) scale(${size} ${size * (x % 2 ? 0.96 : 0.7)})`}
        />
      ))}
    </g>
  );
}

export function Monitor() {
  const id = useId();
  return (
    <g data-room-prop="monitor" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id={id + "aura"}>
          <stop stopColor="var(--art-petal-light)" stopOpacity=".32" />
          <stop offset="1" stopColor="var(--art-clay)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id} x2=".14" y2="1">
          <stop stopColor="var(--art-terminal)" />
          <stop offset=".63" stopColor="var(--art-haze)" />
          <stop offset="1" stopColor="var(--art-screen)" />
        </linearGradient>
      </defs>
      <g opacity="var(--art-dusk)">
        <ellipse cx="103" cy="37.5" rx="180" ry="115" fill={`url(#${id}aura)`} />
        <ellipse cx="93" cy="131" rx="148" ry="24" fill={`url(#${id}aura)`} />
      </g>
      <path d="M18 130Q92 114 236 122L205 136 37 137Z" fill="var(--art-ink)" opacity=".43" />
      <path d="M91 88h24l5 30 33 8-2 5H58v-5l30-8Z" fill="var(--art-ink)" />
      <path d="M92 96h21l-1 24H89ZM61 126l26-6h31l29 6Z" fill="var(--art-timber)" />
      <path d="M63 126h79m-49-28-2 19" stroke="var(--art-wood-light)" strokeWidth="2" />
      <g transform="translate(0 -14.14) scale(1 1.07)">
        <rect
          x="1"
          y="2"
          width="207"
          height="100"
          rx="7"
          fill="var(--art-ink)"
          stroke="var(--art-bark)"
          strokeWidth="2"
        />
        <path d="M3 91V9Q3 3 9 3H197" stroke="var(--art-wood-light)" strokeWidth="2" fill="none" />
        <rect x="8" y="9" width="192" height="81" rx="3" fill={`url(#${id})`} />
        <circle cx="132" cy="55" r="11" fill="var(--art-page)" />
        <path
          fill="var(--art-gold)"
          opacity=".65"
          d="M29 42l36-3-5-1 26 2-35 3ZM126 37l26-2 15 1-30 2ZM159 29l25-2-16 3Z"
        />
        <path
          d="M8 65 52 52 77 39 91 45 96 44 123 58 145 61 178 47 200 49V85H8Z"
          fill="var(--art-ridge)"
        />
        <path
          d="M52 52l25-13 14 6 5-1 9 6-15-2-9-4-6 5-2-3Z"
          fill="var(--art-page)"
          opacity=".63"
        />
        <path d="M8 67l31-8 36 5 18-2 32 3 49-11 26-2V83H8Z" fill="var(--art-distant)" />
        <path fill="var(--art-shore)" d="M8 69H200V86H8Z" />
        <path fill="var(--art-screen)" d="M104 69h45l-33 2Zm15 4h22l-19 2Zm4 5h10l-6 1Z" />
        <path
          d="M8 59L32 66 36 59 38 67 43 65 51 69 74 73 61 76 98 81 147 77 167 69 193 62 200 62V87Q200 90 197 90H11Q8 90 8 87Z"
          fill="var(--art-ink)"
          opacity=".86"
        />
        <g data-reflection="" opacity="var(--art-daylight)">
          <path d="M39 12h25L30 87H13V69Zm29 0h37L72 87H34Z" fill="var(--art-gold)" opacity=".12" />
          <path d="M11 88V13h177" fill="none" stroke="var(--art-screen)" opacity=".33" />
        </g>
        <path
          d="M198 11q2 40 0 76"
          stroke="var(--art-lamp)"
          strokeWidth="1.5"
          opacity="var(--art-lamp-on)"
          data-lamplight=""
          fill="none"
        />
        <circle cx="193" cy="96" r="1.8" fill="var(--art-screen)" />
      </g>
      <path d="M51 132Q97 126 164 132L139 136H73Z" fill="var(--art-ink)" opacity=".52" />
    </g>
  );
}

export function Lamp() {
  const id = useId();
  return (
    <g data-room-prop="lamp">
      <defs>
        <radialGradient id={id + "glow"}>
          <stop stopColor="var(--art-sun)" stopOpacity=".67" />
          <stop offset=".35" stopColor="var(--art-lamp)" stopOpacity=".39" />
          <stop offset="1" stopColor="var(--art-lamp)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "shade"}>
          <stop stopColor="var(--art-clay)" />
          <stop offset=".47" stopColor="var(--art-ember)" />
          <stop offset="1" stopColor="var(--art-bark)" />
        </linearGradient>
      </defs>
      <g data-lamplight="" opacity="var(--art-lamp-on)">
        <ellipse cx="38" cy="78" rx="196" ry="172" fill={`url(#${id}glow)`} />
        <ellipse cx="17" cy="176" rx="138" ry="28" fill={`url(#${id}glow)`} />
        <g data-lamp-dust="" fill="var(--art-gold)">
          <circle cx="24" cy="103" r="1.2" />
          <circle cx="45" cy="125" r=".9" />
          <circle cx="5" cy="142" r="1" />
        </g>
      </g>
      <path d="M52 170q35-14 104-2l-28 8H61Z" fill="var(--art-ink)" opacity=".5" />
      <path
        d="M92 156l32-76-52-52m32 128 28-78-54-55"
        fill="none"
        stroke="var(--art-ink)"
        strokeWidth="5"
      />
      <path d="M90 154l32-73-50-50" fill="none" stroke="var(--art-wood-light)" strokeWidth="2" />
      <path
        d="M52 168q0-16 37-16t39 16Z"
        fill={`url(#${id}shade)`}
        stroke="var(--art-bark)"
        strokeWidth="2"
      />
      <path d="M61 160q12-6 29-5" stroke="var(--art-page)" strokeWidth="2" fill="none" />
      {[
        [127, 79],
        [97, 151],
        [74, 26],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="6"
          fill="var(--art-wood-light)"
          stroke="var(--art-bark)"
          strokeWidth="3"
        />
      ))}
      <ellipse cx="91" cy="169" rx="39" ry="3" opacity=".54" fill="var(--art-ink)" />
      <g data-lamp-shade="" transform="rotate(22 56 49)">
        <rect x="49" y="3" width="17" height="25" rx="5" fill="var(--art-bark)" />
        <path
          d="M18 58Q26 14 57 15T96 58Z"
          fill={`url(#${id}shade)`}
          stroke="var(--art-timber)"
          strokeWidth="2"
        />
        <path
          opacity="var(--art-daylight)"
          d="M29 48q7-21 24-26"
          stroke="var(--art-page)"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M22 49Q62 44 92 50M34 43l10-14M36 46l8-11M54 18q10 0 13 2"
          stroke="var(--art-page)"
          opacity=".45"
          strokeWidth="1.2"
          fill="none"
        />
        <path d="M58 16q20 3 28 34l7 4q-9-35-35-38Z" fill="var(--art-bark)" opacity=".33" />
        <ellipse
          cx="57"
          cy="58"
          rx="39"
          ry="8"
          fill="var(--art-timber)"
          stroke="var(--art-wood)"
          strokeWidth="2"
        />
        <circle cx="57" cy="61" r="10" fill="var(--art-petal-light)" opacity=".77" />
        <path d="M22 59q34-7 70-1" stroke="var(--art-page)" strokeWidth="2" fill="none" />
        <g data-lamp-bulb="" data-lamplight="" opacity="var(--art-lamp-on)">
          <ellipse cx="57" cy="58" rx="39" ry="8" fill="var(--art-screen)" />
          <circle cx="57" cy="61" r="10" fill="var(--art-sun)" />
          <ellipse cx="57" cy="63" rx="52" ry="31" fill={`url(#${id}glow)`} />
        </g>
      </g>
    </g>
  );
}

export function Steam() {
  const id = useId();
  return (
    <g data-room-prop="steam" fill="none" stroke={`url(#${id})`} strokeLinecap="round">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="51" y2="10">
          <stop stopColor="var(--art-gold)" stopOpacity=".25" />
          <stop offset=".25" stopColor="var(--art-gold)" stopOpacity=".85" />
          <stop offset=".6" stopColor="var(--art-sun)" stopOpacity=".54" />
          <stop offset="1" stopColor="var(--art-sun)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M40 51C38 39 51 37 41 28S37 17 42 10" strokeWidth="2.8" />
      <path d="M51 51C55 40 44 35 53 26S56 16 51 10" strokeWidth="1.9" opacity=".74" />
    </g>
  );
}

export function Cup({ steam = true }: { steam?: boolean } = {}) {
  const id = useId();
  return (
    <g data-room-prop="cup">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="var(--art-petal-light)" />
          <stop offset=".48" stopColor="var(--art-screen)" />
          <stop offset=".92" stopColor="var(--art-wood-light)" />
        </linearGradient>
      </defs>
      <ellipse cx="46" cy="98" rx="23" ry="4" opacity=".64" fill="var(--art-ink)" />
      <path d="M13 96Q22 88 67 91L105 99Q60 109 13 96" fill="var(--art-bark)" opacity=".55" />
      <path
        d="M65 63C95 46 91 83 67 82"
        stroke="var(--art-wood-light)"
        strokeWidth="9"
        fill="none"
      />
      <path d="M66 61C92 48 90 81 65 80" stroke="var(--art-screen)" strokeWidth="3" fill="none" />
      <path
        d="M20 54H70Q71 86 63 94Q46 103 26 94Q20 89 20 54"
        fill={`url(#${id})`}
        stroke="var(--art-wood)"
        strokeWidth="1.4"
      />
      <path
        opacity="var(--art-daylight)"
        d="M25 63q-1 10 2 18"
        fill="none"
        stroke="var(--art-sun)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse
        cx="45"
        cy="55"
        rx="24"
        ry="6"
        fill="var(--art-bark)"
        stroke="var(--art-sun)"
        strokeWidth="2"
      />
      <path d="M27 56q7-5 28-2" fill="none" stroke="var(--art-wood-light)" strokeWidth="1.8" />
      <g data-lamplight="" opacity="var(--art-lamp-on)">
        <path
          d="M66 61Q66 84 61 91M39 50Q52 48 67 54"
          fill="none"
          stroke="var(--art-gold)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M73 60Q91 53 84 72" stroke="var(--art-sun)" strokeWidth="2" fill="none" />
      </g>
      <path
        fill="none"
        d="M22 62q21 6 47 0M27 92q17 5 37 0"
        stroke="var(--art-wood)"
        opacity=".48"
        strokeWidth="1.6"
      />
      <path
        fill="var(--art-leaf)"
        d="M39 82q-11-6-8-9 7 1 8 9M49 74q0-9 10-8-3 8-10 8M50 84q7-3 11 3-7 4-11-3"
      />
      <Blossom x={44} y={79} scale={0.5} />
      {steam && <Steam />}
    </g>
  );
}

export function Plant() {
  const id = useId();
  return (
    <g data-room-prop="plant">
      <defs>
        <linearGradient id={id + "green"} x1=".13" y1=".12" x2=".8" y2=".9">
          <stop stopColor="var(--art-leaf-light)" />
          <stop offset=".38" stopColor="var(--art-leaf)" />
          <stop offset="1" stopColor="var(--art-leaf-dark)" />
        </linearGradient>
        <linearGradient id={id + "clay"}>
          <stop stopColor="var(--art-wood-light)" />
          <stop offset=".24" stopColor="var(--art-screen)" />
          <stop offset=".66" stopColor="var(--art-wood-light)" />
          <stop offset="1" stopColor="var(--art-wood)" />
        </linearGradient>
      </defs>
      <path d="M19 146Q46 136 85 140L145 151Q64 159 19 146" fill="var(--art-ink)" opacity=".38" />
      <ellipse cx="59" cy="145" rx="26" ry="4" fill="var(--art-ink)" opacity=".7" />
      <path
        d="M28 100H90L81 141Q74 148 37 142Z"
        fill={`url(#${id}clay)`}
        stroke="var(--art-wood)"
        strokeWidth="2"
      />
      <path
        d="M29 104Q71 107 89 102L87 111 69 117 51 143 37 142Z"
        fill="var(--art-ember)"
        opacity=".47"
      />
      <path
        d="M33 118Q57 123 85 118M34 122Q58 127 84 122"
        stroke="var(--art-page)"
        strokeWidth="1.5"
        opacity=".8"
        fill="none"
      />
      <path d="M26 98H92L90 107Q63 115 27 107Z" fill={`url(#${id}clay)`} />
      <ellipse cx="59" cy="98" rx="33" ry="5.5" fill="var(--art-page)" />
      <ellipse cx="59" cy="98" rx="29" ry="3.8" fill="var(--art-timber)" />
      <g data-room-leaf="">
        <g>
          <path
            d="M56 99Q50 54 22 43M56 99Q52 60 60 27M61 99Q67 50 97 36M63 99Q81 67 97 69M54 99Q40 68 19 77"
            fill="none"
            stroke="var(--art-leaf-dark)"
            strokeWidth="2.6"
          />
          <path
            fill="var(--art-leaf-dark)"
            d="M48 66C18 68 21 44 4 34Q42 28 48 66M69 71C68 45 80 28 116 30C100 37 104 67 69 71M65 95Q54 72 79 63Q84 91 65 95"
          />
          <path
            fill={`url(#${id}green)`}
            d="M57 55C38 42 53 18 73 6C66 25 82 41 57 55M7 34Q39 30 48 66Q37 43 7 34M69 71Q70 31 114 30Q82 38 69 71M70 92C77 67 112 56 126 80C106 72 95 101 70 92M47 90Q31 58 1 80C22 79 21 107 47 90"
          />
          <path
            fill="var(--art-leaf)"
            d="M55 81C34 75 20 49 35 52Q57 54 55 81M80 87Q102 65 125 80Q110 70 80 87"
          />
          <path
            fill="var(--art-leaf-light)"
            opacity=".82"
            d="M56 56Q53 30 73 6Q60 28 56 56M4 34Q22 31 32 41L21 38ZM69 71Q78 37 112 30Q82 43 69 71M1 80Q22 61 40 80Q23 67 1 80M71 91Q88 67 110 71Q89 73 71 91"
          />
          <path
            fill="var(--art-leaf-dark)"
            d="M52 98C31 99 20 89 13 108Q11 94 20 87C33 77 48 87 52 98M64 88Q80 78 93 95L104 104Q81 110 64 88"
          />
          <path
            fill={`url(#${id}green)`}
            d="M57 96C42 80 40 64 50 45C52 60 78 70 57 96M13 108Q14 76 43 88Q24 87 13 108M63 91Q80 74 95 97Q79 86 63 91"
          />
          <path
            d="M58 96Q59 72 50 49M51 98Q33 80 19 96M66 87Q77 82 90 92M60 43 66 32M88 48 99 45M36 51 32 41"
            fill="none"
            stroke="var(--art-leaf-light)"
            strokeWidth="1.35"
            opacity=".72"
          />
          <path
            fill="var(--art-gold)"
            opacity=".62"
            d="M52 27 57 20 55 26ZM17 35 23 36 25 38 21 37ZM80 44 85 39 83 44ZM91 73 100 70 97 73ZM25 86 32 85 29 87Z"
          />
        </g>
      </g>
    </g>
  );
}

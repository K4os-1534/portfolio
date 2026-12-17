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

const sprays = [
  [35, 107, 0.87],
  [53, 142, 0.71],
  [81, 159, 0.52],
  [56, 65, 0.88],
  [85, 48, 0.57],
  [125, 75, 0.8],
  [151, 111, 0.68],
  [184, 124, 0.48],
  [168, 48, 0.76],
  [202, 32, 0.53],
  [230, 42, 0.44],
] as const;

export function SakuraBranch() {
  const id = useId();
  return (
    <g data-room-prop="sakura">
      <path
        d="M-13 30Q42 93 90 77Q162 48 248 39Q187 50 164 60L94 89Q36 108-13 63Z"
        fill="var(--art-bark)"
      />
      <path
        d="M42 94Q39 131 85 161M54 86Q49 63 85 45M118 74Q138 84 151 112L189 127M178 54L207 29"
        stroke="var(--art-timber)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <defs>
        <g id={id}>
          <Blossom x={0} y={0} />
        </g>
        <g id={id + "spray"}>
          <path d="M0 0q-7-22-28-21Q-25-6 0 0" fill="var(--art-leaf-dark)" />
          <path d="M-3 2Q-9-13-26-20" stroke="var(--art-leaf-light)" fill="none" />
          <use href={`#${id}`} transform="translate(11 -11) rotate(21) scale(.73)" />
          <use href={`#${id}`} />
          <path d="M15 8q10-6 8 5-9 3-8-5" fill="var(--art-petal)" />
        </g>
      </defs>
      {sprays.map(([x, y, size]) => (
        <use
          key={x}
          href={`#${id}spray`}
          transform={`translate(${x} ${y}) rotate(${x * 7}) scale(${size})`}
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
        <linearGradient id={id} x2=".7" y2="1">
          <stop stopColor="var(--art-terminal)" />
          <stop offset="1" stopColor="var(--art-clay)" />
        </linearGradient>
      </defs>
      <g opacity="var(--art-dusk)">
        <ellipse cx="103" cy="48" rx="180" ry="115" fill={`url(#${id}aura)`} />
        <ellipse cx="93" cy="131" rx="148" ry="24" fill={`url(#${id}aura)`} />
      </g>
      <path d="M18 130Q92 114 236 122L205 136 37 137Z" fill="var(--art-ink)" opacity=".43" />
      <path d="M91 95h24l5 23 33 8-2 5H58v-5l30-8Z" fill="var(--art-ink)" />
      <path d="M92 103h21l-1 17H89ZM61 126l26-6h31l29 6Z" fill="var(--art-timber)" />
      <path d="M63 126h79m-49-21-2 12" stroke="var(--art-wood-light)" strokeWidth="2" />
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
      <path
        d="M8 70Q42 43 82 60T152 67Q177 53 200 49V87Q200 90 197 90H11Q8 90 8 87Z"
        fill="var(--art-ridge)"
        opacity=".42"
      />
      <path
        d="M8 81Q65 77 86 69T132 61Q159 61 200 78V87Q200 90 197 90H11Q8 90 8 87Z"
        fill="var(--art-ink)"
        opacity=".5"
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
      <path d="M51 132Q97 126 164 132L139 136H73Z" fill="var(--art-ink)" opacity=".52" />
      <circle cx="193" cy="96" r="1.8" fill="var(--art-screen)" />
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
  return (
    <g data-room-prop="steam" fill="none" stroke="var(--art-sun)" strokeLinecap="round">
      <path d="M43 47C24 31 64 29 33 9" strokeWidth="3" opacity=".65" />
      <path d="M50 44C60 30 41 30 59 18" strokeWidth="2" opacity=".44" />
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
      <Blossom x={43} y={78} scale={0.57} />
      {steam && <Steam />}
    </g>
  );
}

function Leaf() {
  return (
    <g>
      <path d="M0 0C-19-4-27-30-13-54Q-9-43 1-39C17-32 16-10 0 0" fill="currentColor" />
      <path
        d="M0 0Q8-24-13-54Q-9-43 1-39C17-32 16-10 0 0"
        fill="var(--art-leaf-light)"
        opacity=".42"
      />
      <path
        d="M0 0Q5-24-10-45M1-14l6-11M0-23l-9-7"
        stroke="var(--art-leaf-light)"
        fill="none"
        strokeWidth="1.2"
      />
    </g>
  );
}

export function Plant() {
  return (
    <g data-room-prop="plant">
      <ellipse cx="58" cy="146" rx="26" ry="4" fill="var(--art-ink)" opacity=".58" />
      <path d="M20 147Q49 137 85 141L145 151Q64 159 20 147Z" fill="var(--art-ink)" opacity=".4" />
      <path
        d="M57 115Q55 61 26 47M61 111Q73 58 95 43M59 110Q51 70 65 28M61 111Q37 66 22 84M63 114Q74 81 102 85"
        fill="none"
        stroke="var(--art-leaf-dark)"
        strokeWidth="3"
      />
      {[
        "translate(42 65) rotate(-35)",
        "translate(57 54) rotate(21)",
        "translate(71 68) rotate(49) scale(1.1)",
        "translate(50 92) rotate(-61) scale(.9)",
        "translate(71 92) rotate(91) scale(.85)",
        "translate(55 101) rotate(3) scale(.74)",
      ].map((transform, index) => (
        <g
          data-room-leaf=""
          key={transform}
          transform={transform}
          color={index % 2 ? "var(--art-leaf)" : "var(--art-leaf-dark)"}
        >
          <Leaf />
        </g>
      ))}
      <path
        d="M28 100h61l-9 41q-21 10-44 0Z"
        fill="var(--art-wood-light)"
        stroke="var(--art-bark)"
        strokeWidth="2"
      />
      <path d="m59 102 30 1-9 38q-14 5-21 4Z" fill="var(--art-ember)" opacity=".6" />
      <path d="M25 98q34-5 67 0v10q-34 5-67 0Z" fill="var(--art-screen)" />
      <path
        d="M34 117q21 5 51 0m-50 6q26 5 49-1"
        stroke="var(--art-sun)"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}

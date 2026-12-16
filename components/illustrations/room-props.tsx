import { useId } from "react";

export function Blossom({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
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

const flowers = [
  [62, 93, 0.65],
  [87, 101, 0.48],
  [225, 152, 0.64],
  [137, 36, 0.44],
  [48, 52, 0.76],
  [89, 43, 0.9],
  [118, 23, 0.64],
  [117, 77, 1.03],
  [152, 65, 0.65],
  [173, 52, 0.72],
  [154, 116, 0.59],
  [185, 119, 0.91],
  [225, 99, 0.72],
  [248, 81, 0.62],
] as const;

export function SakuraBranch() {
  const flower = useId();
  return (
    <g data-room-prop="sakura">
      <path
        d="M-15 36Q46 44 103 77T252 117L253 122Q173 132 104 89Q40 58-15 55Z"
        fill="var(--art-bark)"
      />
      <path
        d="M48 62Q85 55 119 19Q103 53 66 71M99 78Q139 74 169 52Q151 77 118 88M132 99Q159 120 178 147Q149 125 119 96M186 115Q222 106 243 83Q233 110 211 122"
        fill="var(--art-bark)"
      />
      <path
        d="M22 54Q65 57 111 82T228 116"
        fill="none"
        stroke="var(--art-wood-light)"
        opacity=".65"
      />
      <path
        d="M69 60q-16-16-6-36 12 17 6 36m8-6q-3-16 6-26 7 12-6 26m44 28q-12-20 5-33 5 23-5 33m81 30q5-25 22-32-2 22-22 32m-66-10q-6 23 13 33 3-20-13-33"
        fill="var(--art-leaf)"
      />
      <path
        d="M80 64Q66 78 61 96M109 79q-9 19-23 25m101 12q29 20 38 38m-95-74q15-21 7-43"
        fill="none"
        stroke="var(--art-bark)"
        strokeWidth="2"
      />
      <defs>
        <g id={flower}>
          <Blossom x={0} y={0} />
        </g>
      </defs>
      {flowers.map(([x, y, scale]) => (
        <use
          key={x}
          href={`#${flower}`}
          transform={`translate(${x} ${y}) scale(${scale}) rotate(${x % 72})`}
        />
      ))}
    </g>
  );
}

export function Monitor() {
  return (
    <g data-room-prop="monitor">
      <ellipse cx="127" cy="125" rx="105" ry="12" fill="var(--art-bark)" opacity=".27" />
      <path d="M91 87h29l8 31H84ZM65 116q41-8 82 0l8 8H60Z" fill="var(--art-ink)" />
      <path
        d="M95 97l-6 17m-18 5q24-5 53-3"
        stroke="var(--art-wood)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M7 3Q95-2 196 4q7 0 7 9l-1 78q0 8-9 9H9q-10 0-10-10L0 13Q0 5 7 3Z"
        fill="var(--art-ink)"
      />
      <path d="M9 10h181q5 0 5 5v64q0 5-5 5H11q-5 0-5-6V17q0-6 3-7Z" fill="var(--art-screen)" />
      <path
        d="M6 59q32-25 54-15 22 17 49 4t86 5v24q0 7-5 7H12q-6 0-6-6Z"
        fill="var(--art-clay)"
        opacity=".51"
      />
      <circle cx="51" cy="32" r="14" fill="var(--art-sun)" opacity=".87" />
      <path
        d="M6 73 31 61l13 5 37-24 39 25 37-10 38 11v12q0 4-6 4H12q-6 0-6-6Z"
        fill="var(--art-wood)"
      />
      <path d="M61 55 81 42l22 14-20-6-6 4-2-3Z" fill="var(--art-petal-light)" />
      <path d="M11 84q44-22 78-9 40 8 89-13l17 4v13q0 5-6 5Z" fill="var(--art-leaf-dark)" />
      <path d="M34 10h32L31 84H10Zm43 0h9L50 84h-9Z" fill="var(--art-petal-light)" opacity=".18" />
      <path d="M119 26h46v4h-46Zm0 11h32v3h-32Z" fill="var(--art-bark)" opacity=".32" />
      <path
        d="M16 92h49"
        stroke="var(--art-wood-light)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".67"
      />
      <circle cx="185" cy="91" r="2.5" fill="var(--art-sun)" />
    </g>
  );
}

export function Lamp() {
  return (
    <g data-room-prop="lamp">
      <path d="M51 61q28-8 44 0l38 101q-66 14-139-3Z" fill="var(--art-sun)" opacity=".12" />
      <ellipse cx="105" cy="166" rx="48" ry="9" fill="var(--art-bark)" opacity=".3" />
      <path
        d="M91 155c13-20 12-68 10-93S88 28 78 24"
        stroke="var(--art-wood)"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M69 156q24-9 47 0l7 9H63Z" fill="var(--art-ink)" />
      <path d="M34 53q9-30 31-38 30-6 46 28Q76 56 34 53Z" fill="var(--art-clay)" />
      <path d="M81 17q13 10 14 30l16-4q-14-24-30-26" fill="var(--art-bark)" opacity=".42" />
      <circle cx="71" cy="58" r="10" fill="var(--art-petal-light)" />
      <path d="M34 53q40 1 77-10 4 8-7 11-33 12-64 7-7-1-6-8Z" fill="var(--art-sun)" />
      <path
        d="M44 49q5-16 17-23"
        fill="none"
        stroke="var(--art-petal-light)"
        strokeWidth="3"
        opacity=".75"
        strokeLinecap="round"
      />
    </g>
  );
}

export function Steam() {
  return (
    <path
      data-room-prop="steam"
      d="M38 43c-16-13 13-14 1-30m13 32c13-12-9-17 5-31"
      fill="none"
      stroke="var(--art-petal-light)"
      strokeWidth="3"
      strokeLinecap="round"
      opacity=".78"
    />
  );
}

export function Cup({ steam = true }: { steam?: boolean } = {}) {
  return (
    <g data-room-prop="cup">
      <ellipse cx="54" cy="95" rx="42" ry="8" fill="var(--art-bark)" opacity=".34" />
      <path d="M67 61c28-13 28 24-2 22" fill="none" stroke="var(--art-clay)" strokeWidth="8" />
      <path d="M21 54q22-7 49 1l-5 32q-4 12-22 11-18-2-20-12Z" fill="var(--art-petal-light)" />
      <path d="M53 58h16l-4 28q-5 10-16 10Z" fill="var(--art-clay)" opacity=".39" />
      <ellipse cx="45" cy="55" rx="24" ry="6" fill="var(--art-clay)" />
      <ellipse cx="45" cy="56" rx="19" ry="3.5" fill="var(--art-bark)" />
      <Blossom x={42} y={78} scale={0.67} />
      {steam && <Steam />}
    </g>
  );
}

export function Plant() {
  return (
    <g data-room-prop="plant">
      <ellipse cx="66" cy="147" rx="44" ry="9" fill="var(--art-bark)" opacity=".33" />
      <path
        d="M54 105Q56 63 42 32M61 104Q70 76 90 59M62 107Q51 81 25 62M58 111Q61 87 65 36"
        stroke="var(--art-leaf-dark)"
        fill="none"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M43 48Q20 43 22 12q25 5 21 36Zm16 9q-4-32 19-45 8 30-19 45Zm16 19q3-27 32-28-2 22-32 28Zm-29 6Q18 86 11 53q25-2 35 29Zm19 16q14-20 43-11-22 18-43 11Z"
        fill="var(--art-leaf)"
      />
      <path
        d="M37 42q-11-9-12-23m39 27q7-11 10-23m7 49 19-17M38 77 19 60"
        fill="none"
        stroke="var(--art-leaf-light)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M33 105h51l-6 34q-2 8-20 8-18-1-20-8Z" fill="var(--art-clay)" />
      <path
        d="m36 117 11 9 11-9 12 9 12-9m-44 14q23 5 42 0"
        stroke="var(--art-sun)"
        strokeWidth="2"
        fill="none"
      />
      <path d="M69 106h15l-6 33q-3 8-15 8Z" fill="var(--art-bark)" opacity=".24" />
      <path d="M32 102q27-6 54 0v8q-27 6-54 0Z" fill="var(--art-wood-light)" />
    </g>
  );
}

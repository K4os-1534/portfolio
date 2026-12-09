// Original static illustrations. Each SVG is an independent replacement slot.
export function Hillside() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 560 180"
      preserveAspectRatio="xMidYMid slice"
      className="block h-28 w-full rounded-md sm:h-40"
    >
      <defs>
        <linearGradient id="evening" x2="0" y2="1">
          <stop stopColor="var(--sage-subtle)" />
          <stop offset="1" stopColor="var(--clay-subtle)" />
        </linearGradient>
      </defs>
      <rect width="560" height="180" fill="url(#evening)" />
      <circle cx="422" cy="49" r="26" fill="var(--clay)" opacity=".51" />
      <g fill="var(--surface-raised)" opacity=".75">
        <path d="M43 37q19-14 40-7 15-19 36-4 33-3 44 9zM274 54q22-16 42-9 19-13 36 0 16 0 28 9z" />
      </g>
      <path
        d="M0 98Q72 39 140 76T268 82Q325 40 394 76T560 57v123H0"
        fill="var(--sage)"
        opacity=".44"
      />
      <path d="M0 93q68-32 156 19t180-13q119-60 224-2v83H0" fill="var(--sage)" opacity=".83" />
      <path d="M0 125q85-35 195 5t180-8q96-43 185-3v61H0" fill="var(--sage-ink)" opacity=".65" />
      <path d="M0 153q128-21 229 3t177-5q82-26 154-13v42H0" fill="var(--sage-ink)" />
      <g transform="translate(327 94)">
        <path d="M0 3l23-16 21 15v22L0 28z" fill="var(--surface)" />
        <path d="M-5 5l26-21 33 3 16 16-28 3-20-13L0 8z" fill="var(--clay-ink)" />
        <path d="M43 6l24-2v17l-24 3z" fill="var(--clay)" />
        <path d="M9 11l7-1v9l-7 1zm19-2 6-1v14l-6 1z" fill="var(--sage-ink)" />
      </g>
      <g fill="var(--sage-ink)">
        {[22, 43, 61, 82, 477, 497, 521, 545].map((x, i) => (
          <path
            key={x}
            transform={`translate(${x} ${113 + (i % 3) * 8}) scale(${0.7 + (i % 3) * 0.13})`}
            d="M0-39l-10 22 5-2-12 23 8-3-13 22h18v9h7v-9h18L9 1l8 3L5-19l6 2z"
          />
        ))}
      </g>
    </svg>
  );
}

export function TeaCup() {
  return (
    <svg aria-hidden="true" viewBox="0 0 140 90" className="w-32 shrink-0">
      <ellipse cx="68" cy="77" rx="47" ry="5" fill="var(--sage)" opacity=".45" />
      <path d="M89 39q35-8 22 15-6 9-21 7" fill="none" stroke="var(--clay-ink)" strokeWidth="5" />
      <path d="M30 35q3 38 20 40h26q19-6 20-40z" fill="var(--clay)" />
      <ellipse cx="63" cy="35" rx="33" ry="6" fill="var(--clay-ink)" />
      <path
        d="M52 25q-9-8-2-16m15 16q9-8 2-18m10 15q-3-5 1-10"
        fill="none"
        stroke="var(--text-muted)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SleepingCat() {
  return (
    <svg aria-hidden="true" viewBox="0 0 150 72" className="w-36">
      <ellipse cx="76" cy="63" rx="61" ry="5" fill="var(--sage)" opacity=".45" />
      <path d="M25 58q-3-32 28-38 38-11 59 21 15 18-4 21H37z" fill="var(--clay)" />
      <path d="M81 47l2-22 13 9q9-4 16 0l14-9-1 24q2 15-18 15-20 0-26-17z" fill="var(--clay)" />
      <g fill="none" stroke="var(--clay-ink)" strokeLinecap="round">
        <path d="M42 35q-23 9-12 19 10 10 44 2" strokeWidth="7" />
        <path d="M92 48q3 4 7 0m10 0q4 4 8-1m-14 7 2 1 2-2" strokeWidth="2" />
      </g>
    </svg>
  );
}

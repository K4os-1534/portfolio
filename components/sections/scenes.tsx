import { MotionTarget } from "@/components/motion/target";

// Original static illustrations. Each SVG is an independent replacement slot.
export function Hillside() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 560 180"
        preserveAspectRatio="xMidYMid slice"
        className="block size-full"
      >
        <path
          d="M0 98Q72 39 140 76T268 82Q325 40 394 76T560 57v123H0"
          fill="var(--sky-hill)"
          opacity=".44"
        />
        <path
          d="M0 93q68-32 156 19t180-13q119-60 224-2v83H0"
          fill="var(--sky-hill)"
          opacity=".83"
        />
        <path
          d="M0 125q85-35 195 5t180-8q96-43 185-3v61H0"
          fill="var(--sky-forest)"
          opacity=".65"
        />
        <path d="M0 153q128-21 229 3t177-5q82-26 154-13v42H0" fill="var(--sky-forest)" />
        <g transform="translate(327 94)">
          <path d="M0 3l23-16 21 15v22L0 28z" fill="var(--surface)" />
          <path d="M-5 5l26-21 33 3 16 16-28 3-20-13L0 8z" fill="var(--clay-ink)" />
          <path d="M43 6l24-2v17l-24 3z" fill="var(--clay)" />
          <path d="M9 11l7-1v9l-7 1zm19-2 6-1v14l-6 1z" fill="var(--sky-forest)" />
        </g>
        <g fill="var(--sky-forest)">
          {[22, 43, 61, 82, 477, 497, 521, 545].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${113 + (i % 3) * 8}) scale(${0.7 + (i % 3) * 0.13})`}
              d="M0-39l-10 22 5-2-12 23 8-3-13 22h18v9h7v-9h18L9 1l8 3L5-19l6 2z"
            />
          ))}
        </g>
      </svg>
      <div
        aria-hidden="true"
        data-sky-stars
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
      >
        <svg
          viewBox="0 0 560 75"
          className="size-full"
          preserveAspectRatio="none"
          fill="var(--sky-stars)"
        >
          <circle cx="35" cy="25" r="1.2" />
          <circle cx="98" cy="48" r="1.3" />
          <circle cx="164" cy="27" r="1" />
          <circle cx="221" cy="14" r="1.35" />
          <circle cx="317" cy="39" r="1.2" />
          <circle cx="375" cy="20" r="1.5" />
          <circle cx="480" cy="28" r="1.35" />
          <circle cx="529" cy="41" r="1" />
        </svg>
      </div>
      <svg
        aria-hidden="true"
        data-sky-sun
        viewBox="0 0 30 30"
        className="pointer-events-none absolute top-[8%] left-[72%] h-2/5 w-10 sm:w-16"
      >
        <circle cx="15" cy="15" r="14" fill="var(--sky-sun)" opacity=".68" />
      </svg>
      <div aria-hidden="true" data-cloud-parallax className="pointer-events-none absolute inset-0">
        <div data-sky-cloud="near" className="absolute top-[15%] left-[9%] h-[20%] w-[23%]">
          <svg viewBox="0 0 112 27" className="size-full" preserveAspectRatio="none">
            <path
              fill="var(--surface-raised)"
              opacity=".68"
              d="M0 23c8-10 21-12 30-7 9-12 22-15 36-3 13-2 30 1 44 10-40 3-75 4-110 0Z"
            />
          </svg>
        </div>
      </div>
      <div
        aria-hidden="true"
        data-cloud-parallax="far"
        className="pointer-events-none absolute inset-0"
      >
        <div data-sky-cloud="far" className="absolute top-[8%] left-[44%] h-[16%] w-[17%]">
          <svg viewBox="0 0 108 25" className="size-full" preserveAspectRatio="none">
            <path
              fill="var(--surface-raised)"
              opacity=".48"
              d="M0 20c10-9 21-11 33-6 10-12 29-14 39-2 14-3 28 1 36 8-36 5-72 4-108 0Z"
            />
          </svg>
        </div>
        <div data-sky-cloud="extra" className="absolute top-[22%] left-[76%] h-[12%] w-[17%]">
          <svg viewBox="0 0 108 25" className="size-full" preserveAspectRatio="none">
            <path
              fill="var(--surface-raised)"
              opacity=".53"
              d="M0 20q17-14 31-8 18-16 38-4 20-7 39 12-48 6-108 0Z"
            />
          </svg>
        </div>
      </div>
      <div aria-hidden="true" data-sky-rays className="pointer-events-none absolute inset-0">
        <svg
          viewBox="0 0 560 180"
          className="size-full"
          preserveAspectRatio="none"
          fill="var(--sky-sun)"
        >
          <path d="M444 13h13L306 180h-40zM470 8h6L385 179h-25zM495 21h11L448 179h-18z" />
        </svg>
      </div>
    </>
  );
}

export function TeaCup() {
  return (
    <MotionTarget
      as="svg"
      aria-hidden="true"
      data-ambient="steam"
      viewBox="0 0 140 90"
      className="w-32 shrink-0"
    >
      <ellipse cx="68" cy="77" rx="47" ry="5" fill="var(--sage)" opacity=".45" />
      <path d="M89 39q35-8 22 15-6 9-21 7" fill="none" stroke="var(--clay-ink)" strokeWidth="5" />
      <path d="M30 35q3 38 20 40h26q19-6 20-40z" fill="var(--clay)" />
      <ellipse cx="63" cy="35" rx="33" ry="6" fill="var(--clay-ink)" />
      <path
        data-steam
        d="M52 25q-9-8-2-16m15 16q9-8 2-18m10 15q-3-5 1-10"
        fill="none"
        stroke="var(--text-muted)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </MotionTarget>
  );
}

export function SleepingCat() {
  return (
    <MotionTarget
      as="svg"
      aria-hidden="true"
      data-ambient="cat"
      viewBox="0 0 150 72"
      className="w-36"
    >
      <ellipse cx="76" cy="63" rx="61" ry="5" fill="var(--sage)" opacity=".45" />
      <path data-cat-breath d="M25 58q-3-32 28-38 38-11 59 21 15 18-4 21H37z" fill="var(--clay)" />
      <path d="M81 47l2-22 13 9q9-4 16 0l14-9-1 24q2 15-18 15-20 0-26-17z" fill="var(--clay)" />
      <text data-cat-zzz x="96" y="18" fill="var(--text-muted)">
        zzz
      </text>
      <g fill="none" stroke="var(--clay-ink)" strokeLinecap="round">
        <path d="M42 35q-23 9-12 19 10 10 44 2" strokeWidth="7" />
        <path d="M92 48q3 4 7 0m10 0q4 4 8-1m-14 7 2 1 2-2" strokeWidth="2" />
      </g>
    </MotionTarget>
  );
}

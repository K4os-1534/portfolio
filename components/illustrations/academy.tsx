function Laurel() {
  return (
    <g>
      <path stroke="var(--art-leaf)" strokeWidth="2" fill="none" d="M60 121Q16 109 13 58" />
      <path
        fill="var(--art-leaf-dark)"
        d="M25 100Q5 99 4 86q15 2 21 14ZM16 82Q2 77 3 64q14 4 13 18M14 66Q2 51 15 36q5 14-1 30M37 112q-22 0-26-10 15-2 26 10ZM59 122q-22 6-31-4 17-5 31 4Z"
      />
      <path
        fill="var(--art-leaf)"
        d="M16 81q-3-16 10-23 4 11-10 23ZM24 99q-7-14 5-25 4 18-5 25ZM38 111q-9-6-4-21 9 6 4 21ZM54 120q-11-4-9-17 10 6 9 17Z"
      />
      <path
        fill="var(--art-leaf-light)"
        d="M14 60q-7-12 1-24ZM6 89l16 8-6-7ZM18 74l8-16-6 4ZM34 90l4 15 1-9Z"
      />
      <path
        stroke="var(--art-clay)"
        strokeWidth="6"
        strokeLinecap="round"
        d="M8 80h.1M25 108h.1M39 119h.1"
      />
    </g>
  );
}

export function CptsArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 144 144"
      className="size-32"
      data-illustration="cpts"
      strokeLinejoin="round"
    >
      <Laurel />
      <g transform="translate(144 0) scale(-1 1)">
        <Laurel />
      </g>
      <path fill="var(--art-ember)" d="M56 88l-9 49 14-9 6 11 5-32 8 31 7-11 14 8-14-46Z" />
      <path fill="var(--art-clay)" d="M55 130l8-31 4 2-6 25Zm39-3-12-29-4 2 9 24Z" />
      <path
        fill="var(--art-screen)"
        stroke="var(--art-wood)"
        strokeWidth="3"
        d="M72 10Q50 26 27 25l4 40q2 27 41 48 39-21 41-48l4-40Q94 26 72 10Z"
      />
      <path
        fill="var(--art-leaf-dark)"
        d="M72 17Q53 30 34 31l3 33q3 25 35 42 32-17 35-42l3-33q-19-1-38-14Z"
      />
      <path fill="var(--art-leaf)" d="M72 18Q54 30 35 31l3 32q3 25 34 42Z" />
      <path
        fill="none"
        stroke="var(--art-screen)"
        d="M72 22Q54 34 39 34l3 31q5 22 30 36 25-14 30-36l3-31Q90 34 72 22Z"
      />
      <path
        fill="var(--art-gold)"
        d="M72 29q3 15 14 17-11 1-14 16-3-14-14-16 12-2 14-17M51 42l2 5 4 1-4 2-2 5-1-5-4-2 4-1Zm41-4 2 5 4 1-4 2-2 5-1-5-4-2 4-1ZM49 58q13 0 21 8v15q-8-7-19-6ZM95 58q-13 0-21 8v15q8-7 19-6Z"
      />
      <path fill="none" stroke="var(--art-screen)" strokeWidth="2" d="M49 79q15 1 23 9 8-8 23-9" />
    </svg>
  );
}

export function BorderSprig() {
  return (
    <svg
      viewBox="0 0 104 80"
      data-credential-art
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 w-20 opacity-70 sm:w-24"
    >
      <path stroke="var(--art-leaf)" fill="none" d="M10 9Q82 8 82 21T95 70" />
      <path
        fill="var(--art-leaf)"
        d="M93 59Q76 57 76 44q12 1 17 15ZM86 40Q71 39 65 26q17 0 21 14ZM83 24Q71 14 85 5q5 10-2 19ZM58 12Q42 23 33 13q9-6 25-1Z"
      />
      <path
        fill="var(--art-leaf-light)"
        d="M91 53q-6-19 8-30 2 19-8 30ZM71 16Q52 34 49 24q5-8 22-8ZM36 9q-15 9-24 2Z"
      />
      <path
        stroke="var(--art-clay)"
        strokeWidth="5"
        strokeLinecap="round"
        d="M66 12h.1M74 22h.1M89 33h.1"
      />
    </svg>
  );
}

export function WaxSeal() {
  return (
    <svg
      aria-hidden="true"
      data-credential-art
      viewBox="0 0 40 48"
      className="ml-auto h-9 w-8 shrink-0"
    >
      <path d="M11 26L4 46l8-5 5 6 4-19 5 18 4-7 7 4-9-20Z" fill="var(--art-wood-light)" />
      <path
        d="M20 1q7 3 11 4t6 11-3 13-12 6-14-3-6-14T10 5Z"
        fill="var(--art-ember)"
        stroke="var(--art-wood)"
      />
      <circle cx="20" cy="18" r="12" fill="none" stroke="var(--art-clay)" strokeWidth="2" />
      <path fill="var(--art-screen)" d="M20 8q2 8 9 10-7 1-9 10-2-9-9-10 7-2 9-10" />
    </svg>
  );
}

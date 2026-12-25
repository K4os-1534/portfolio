import { useId } from "react";
import { Canopy, Horizon, Meadow } from "./countryside";

export type StudyScene =
  "terminal" | "photos" | "map" | "library" | "lens" | "journal" | "vacant" | "pressed";

function Shelf() {
  return (
    <g>
      <path fill="var(--art-timber)" d="M0 0H225V120H0Z" />
      <path fill="var(--art-ink)" d="M9 0H220V48H9ZM9 56H220V107H9Z" />
      <path fill="var(--art-wood-light)" d="M0 50H225V53H0ZM0 105H225V109H0Z" />
      {[0, 59].map((y) => (
        <g key={y} transform={`translate(${y ? 6 : 0} ${y})`}>
          <path
            fill="var(--art-leaf)"
            d="M10 7h14v40H10Zm31-9h13v49H41ZM98 4h10v43H98Zm36-6h9v49h-9Z"
          />
          <path
            fill="var(--art-shore)"
            d="M26-3h12v50H26Zm31 8h8v42h-8Zm53-4h20v46h-20Zm43 6h10v40h-10Z"
          />
          <path
            fill="var(--art-wood-light)"
            d="M67 12h12v35H67Zm15-12 13-2 5 44-10 3ZM161 4l15-5 14 42-14 5Z"
          />
          <path
            fill="var(--art-page)"
            opacity=".8"
            d="M11 11h12v2H11Zm0 5h12v1H11ZM26 5h12v2H26Zm0 34h12v3H26Zm16-9h11v4H42ZM68 19h10v2H68Zm32 0h7v1h-7Zm11-11h17v3h-17Zm0 5h17v1h-17Zm0 25h17v2h-17Zm24-5h7v3h-7Zm0 5h7v1h-7Zm32-20 13-4 1 3-13 4Z"
          />
        </g>
      ))}
    </g>
  );
}

function ReadingDesk({ scene }: { scene: StudyScene }) {
  const library = scene === "library" || scene === "journal";
  const empty = scene === "vacant";
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x2=".92" y2=".6">
          <stop stopColor="var(--art-page)" />
          <stop offset=".45" stopColor="var(--art-wood-light)" />
          <stop offset="1" stopColor="var(--art-timber)" />
        </linearGradient>
      </defs>
      <g
        transform={
          scene === "map" || scene === "journal"
            ? "translate(400 -22) scale(-1 1)"
            : "translate(0 -34)"
        }
      >
        <Horizon />
        {empty && <Meadow />}
        {!empty && (
          <>
            <g transform="translate(-24 69) scale(.9)">
              <Canopy />
            </g>
            <g transform="translate(112 94) scale(.96 .65)">
              <Canopy />
            </g>
          </>
        )}
      </g>
      <path
        fill="var(--art-timber)"
        d="M52 0h7v96h-7Zm90 0h7v96h-7Zm91 0h7v96h-7ZM0 39h260v5H0ZM0 90H400V120H0Z"
      />
      <path
        fill="var(--art-screen)"
        d="M50 0h2v91h-2Zm90 0h2v91h-2Zm92 0h2v91h-2ZM0 92H280V96H0Z"
      />
      <g transform={library ? "translate(159 -8) scale(1.2)" : "translate(254 -3)"}>
        <Shelf />
      </g>
      <path fill={`url(#${id})`} d="M0 105Q205 102 400 105V180H0Z" />
      <path
        fill="var(--art-bark)"
        d="M0 134l145-2 133 3-179-1ZM0 162l400-3v2ZM122 120q46-7 114 0l-81-2ZM285 145l83-2-16 2ZM9 115l68 1-28 2Z"
        opacity=".42"
      />
      <path
        fill="var(--art-page)"
        opacity=".31"
        d="M0 105h39l96 70H65ZM64 105H132L276 175H157ZM21 0H91l154 105h-85Z"
      />
      <path fill="var(--art-ink)" d="M316 132l82-3 12 11-63 4Z" opacity=".5" />
      <path fill="var(--art-wood)" d="M319 92h48l-6 36q-12 8-36 1Z" />
      <path fill="var(--art-wood-light)" d="M317 92h39l-6 39-25-2Z" />
      <path
        fill="var(--art-page)"
        d="M315 90q29-4 56 0v8q-24 5-55 0Zm8 19q20 4 41 0v3q-19 5-40 0Z"
      />
      <path
        fill="var(--art-leaf-dark)"
        d="M343 92Q306 91 297 62q28-5 46 30m0 0q7-40 45-36-16 31-45 36M340 87q-30-22-10-51 24 24 10 51"
      />
      <path
        fill="var(--art-leaf)"
        d="M341 90Q319 80 297 62q31 2 44 28M341 90Q354 54 388 56q-19 5-47 34M342 81l-12-45q21 18 12 45"
      />
      <path fill="var(--art-leaf-light)" d="M352 78q3-38 29-50-3 28-29 50M313 71l15 7-5-6Z" />
    </>
  );
}

function Screen() {
  return (
    <g>
      <path fill="var(--art-ink)" opacity=".36" d="M66 145l166-32 121 27-132 20Z" />
      <path fill="var(--art-ink)" d="M79 23q0-6 6-6h172q5 0 5 6v99H78Z" />
      <path fill="var(--art-terminal)" d="M85 24h169v90H85Z" />
      <path fill="var(--art-ink)" opacity=".48" d="M114 25h139v89H86V72Z" />
      <path
        fill="var(--art-clay)"
        d="M92 30h4v4h-4ZM115 46h25v3h-25ZM130 69h24v3h-24ZM170 82h37v3h-37Z"
      />
      <path
        fill="var(--art-leaf-light)"
        d="M99 30h4v4h-4ZM147 46h52v3h-52ZM132 54h26v3h-26ZM129 61h31v3h-31ZM158 69h28v3h-28ZM114 82h49v3h-49Z"
      />
      <path
        fill="var(--art-page)"
        d="M106 30h4v4h-4ZM163 54h17v3h-17ZM166 61h54v3h-54ZM114 98h8v3h-8Z"
      />
      <path fill="none" stroke="var(--art-page)" strokeWidth="2" d="M99 43l6 5-6 4m0 40 6 5-6 4" />
      <path fill="var(--art-sun)" opacity=".1" d="M86 25h56l-56 80ZM153 25h19l-60 89H92Z" />
      <path fill="var(--art-bark)" d="M78 120h184l32 26v5H50v-5Z" />
      <path fill="var(--art-distant)" d="M80 120h179l35 26H50Z" />
      <path fill="var(--art-ink)" d="M87 123h165l15 12H73Zm51 15h62l7 6h-76Z" />
      <path
        fill="none"
        stroke="var(--art-shore)"
        strokeWidth="1.4"
        strokeDasharray="8 3"
        d="M87 126h162M83 130h173M78 133h182"
      />
      <path fill="var(--art-page)" d="M77 123l-24 24h80l-74-2Z" />
    </g>
  );
}

function Journal({ scene }: { scene: "pressed" | "library" | "journal" }) {
  const closed = scene === "pressed";
  return (
    <g transform="translate(0 -2)">
      <path fill="var(--art-ink)" opacity=".47" d="M44 146l260-50 86 53-161 22Z" />
      {closed ? (
        <g transform="rotate(-9 181 102)">
          <rect x="79" y="65" width="200" height="88" rx="7" fill="var(--art-bark)" />
          <rect x="86" y="68" width="191" height="80" rx="5" fill="var(--art-page)" />
          <rect x="79" y="50" width="201" height="87" rx="5" fill="var(--art-leaf-dark)" />
          <path
            d="M99 56h174v75H99ZM107 60h163v67H107ZM182 74l21 18-21 19-21-19Z"
            stroke="var(--art-screen)"
            opacity=".72"
            fill="none"
          />
          <path fill="var(--art-ember)" d="M232 51h10v109l-5-7-5 7Z" />
        </g>
      ) : (
        <>
          <path fill="var(--art-wood)" d="M74 90l103 14 124-12 34 59-134 11-156-12Z" />
          <path fill="var(--art-screen)" d="M77 85l121 14 101-14 30 60-117 8-11 6-14-5-139-8Z" />
          <path
            fill="var(--art-page)"
            d="M51 139l26-60q51-5 119 11 40-14 97-11l33 61q-80-6-124 14-63-20-151-15Z"
          />
          <path
            fill="var(--art-gold)"
            opacity=".73"
            d="M55 135l27-58q63-4 111 13l7 60q-65-20-145-15Z"
          />
          <path
            d="M204 95q37-12 72-9m-68 17q37-12 73-9m-70 18q37-12 74-10m-81 18q44-12 87-11m-59 14q27-8 52-7M84 89l41 1m-45 5 44 1m-49 6 35 1m-38 5 52 1m-55 7 39 1"
            stroke="var(--art-wood)"
            opacity=".55"
            strokeWidth="2"
            fill="none"
          />
          <path fill="var(--art-ember)" d="M193 91l6 1 9 69-5-4-4 8Z" />
          <path d="M246 140l79-41-8 11-67 31-11 1Z" fill="var(--art-timber)" />
          <path fill="var(--art-wood-light)" d="M245 140l57-27-3 4Z" />
        </>
      )}
      {scene === "library" ? (
        <g transform="rotate(7 159 104)">
          <path fill="var(--art-ember)" d="M132 89h47v38h-47Z" />
          <path
            fill="none"
            stroke="var(--art-gold)"
            strokeWidth="1.5"
            d="M135 92h41v32h-41Zm7 17 13-13 13 13-13 12Z"
          />
          <path fill="var(--art-screen)" d="M155 99l3 7 6 3-7 2-2 7-3-7-6-2 6-3Z" />
        </g>
      ) : (
        <g transform={closed ? "translate(177 117) rotate(-24) scale(1.5)" : "translate(139 131)"}>
          <path
            d="M0 0Q21-29 21-43M9-14Q-6-13-11-30Q2-29 9-14M14-23Q19-33 35-27Q23-17 14-23"
            fill="var(--art-leaf)"
            stroke="var(--art-leaf-dark)"
            strokeWidth="1.3"
          />
          <path
            fill="var(--art-petal)"
            d="M21-43q-23 1-14-10 5-2 11 6-6-18 4-16 6 1 2 16 14-14 16-4 0 6-14 8 19 6 9 11-7 2-12-9-11 15-15 7-1-6 13-9"
          />
          <circle cx="22" cy="-44" r="3.8" fill="var(--art-screen)" />
        </g>
      )}
    </g>
  );
}

function Compass() {
  return (
    <g transform="translate(254 106) rotate(23)">
      <circle cy="6" r="38" fill="var(--art-timber)" />
      <circle cy="-42" r="8" stroke="var(--art-screen)" strokeWidth="4" fill="none" />
      <circle r="38" fill="var(--art-screen)" />
      <circle r="34" fill="var(--art-leaf-dark)" />
      <circle
        r="29"
        stroke="var(--art-page)"
        strokeWidth="3"
        strokeDasharray="1 6.59"
        fill="none"
      />
      <path fill="var(--art-page)" d="M0-28l5 23 18 5-18 5-5 23-5-23-18-5 18-5Z" />
      <path fill="var(--art-ember)" d="M0-28L6 0H-6Z" />
      <circle r="4" fill="var(--art-screen)" />
    </g>
  );
}

function Evidence({ scene }: { scene: "map" | "photos" | "lens" }) {
  return (
    <>
      <path fill="var(--art-ink)" opacity=".44" d="M31 131l242-56 115 65-157 25Z" />
      {scene === "photos" ? (
        <g transform="rotate(-12 132 92)">
          <path fill="var(--art-page)" d="M54 40h145v110H54Z" />
          <path fill="var(--art-sky)" d="M61 47h131v78H61Z" />
          <path fill="var(--art-distant)" d="M61 94l39-41 46 43 46-32v61H61Z" />
          <path fill="var(--art-gold)" d="M79 75l21-22 19 18-16-5-6 7-3-6Z" />
          <path fill="var(--art-leaf-dark)" d="M61 106l71-20 60 21v18H61Z" />
          <path fill="var(--art-wood)" d="M64 136h40v2H64Zm42 0h12v2h-12Z" />
        </g>
      ) : (
        <g transform="rotate(-9 183 98)">
          <path
            fill="var(--art-screen)"
            d="M48 51l51 2 74-9 44 8 61-1 14 95-84 2-37-7-80 6-52-3Z"
          />
          <path
            fill="var(--art-page)"
            d="M48 51l51 2 74-9 2 89-83 9-50-4ZM213 50l60 2 9 89-65 3Z"
          />
          <path
            fill="var(--art-leaf)"
            opacity=".76"
            d="M57 60l32-2 26 15-13 17-25-3-19 14-6-10ZM147 55l38 5-8 20-24 11-21-10ZM98 120l34-18 5 10 37-10-16 20-58 10Z"
          />
          <path
            fill="none"
            stroke="var(--art-wood)"
            strokeWidth="1.8"
            opacity=".75"
            d="M66 78l12-8 5 5 7-11 12 15M143 73l12-8 4 8 5-9 7 8M201 70h60m-56 5h36m-39 48h62m-56 6h43"
          />
          <path
            fill="none"
            stroke="var(--art-ember)"
            strokeWidth="2"
            strokeDasharray="4 5"
            d="M67 119Q121 95 116 84T139 90Q148 108 185 91L212 80"
          />
          <path
            d="M60 114l13 12m-13 0 13-12M205 74l14 11m-13 2 11-16"
            stroke="var(--art-ember)"
            strokeWidth="3"
          />
        </g>
      )}
      {scene === "map" ? (
        <Compass />
      ) : scene === "photos" ? (
        <>
          <g transform="rotate(9 222 89)">
            <path d="M146 32h155v110H146Z" fill="var(--art-gold)" />
            <path d="M153 39h141v80H153Z" fill="var(--art-haze)" />
            <circle cx="207" cy="73" r="21" fill="var(--art-sun)" />
            <path d="M153 91l88-29 53 25v32H153Z" fill="var(--art-ridge)" />
            <path d="M153 96l42-11 39 17 60-13v30H153Z" fill="var(--art-leaf-dark)" />
            <path
              stroke="var(--art-wood)"
              fill="none"
              strokeWidth="3"
              d="M269 44V21q0-8 6-8t6 8v33q-1 5-6 2V34"
            />
          </g>
          <path d="M82 149l107-29 15 2-12 5-110 30Z" fill="var(--art-bark)" />
        </>
      ) : (
        <g transform="translate(184 82)">
          <path d="M29 22l80 56" stroke="var(--art-wood)" strokeWidth="15" />
          <path d="M34 21l73 54" stroke="var(--art-wood-light)" strokeWidth="5" />
          <circle r="45" fill="var(--art-bark)" />
          <circle r="42" fill="var(--art-page)" stroke="var(--art-screen)" strokeWidth="3" />
          <path
            fill="none"
            stroke="var(--art-wood-light)"
            strokeWidth="2"
            d="M-32 6q1-34 29-34 27 0 31 24M-32 19q6-45 32-41 29 6 22 48M-29 26q7-50 30-42 21 6 15 42M-23 27q8-42 25-36t6 41M-15 27Q0-22 2 17L-2 32"
          />
          <path
            d="M-34-6Q-30-29-8-33M-29 4l2-5"
            stroke="var(--art-gold)"
            strokeWidth="5"
            fill="none"
          />
        </g>
      )}
    </>
  );
}

export function Study({ scene }: { scene: StudyScene }) {
  const glow = useId();
  return (
    <>
      <ReadingDesk scene={scene} />
      {scene === "terminal" && <Screen />}
      {(scene === "map" || scene === "lens" || scene === "photos") && <Evidence scene={scene} />}
      {(scene === "library" || scene === "journal" || scene === "pressed") && (
        <Journal scene={scene} />
      )}
      {scene === "journal" && (
        <g transform="translate(49 117)">
          <defs>
            <radialGradient id={glow}>
              <stop stopColor="var(--art-sun)" />
              <stop offset="1" stopColor="var(--art-lamp)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="0" cy="2" rx="29" ry="6" fill="var(--art-wood)" />
          <path d="M-12 0v-54q8 4 24 0V0q-14 4-24 0Z" fill="var(--art-gold)" />
          <path d="M2-51h10V0H2Z" fill="var(--art-screen)" />
          <circle cy="-63" r="57" fill={`url(#${glow})`} />
          <path d="M0-54q-15-6 3-28-3 16 3 17 4 9-6 11" fill="var(--art-sun)" />
        </g>
      )}
    </>
  );
}

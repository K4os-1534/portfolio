import { AVATAR_BOX, AVATAR_PATHS } from "./avatar-paths";

type AvatarPose = "idle" | "blink" | "curious" | "shrug";

export function Avatar({
  pose = "idle",
  className,
  label,
}: {
  pose?: AvatarPose;
  className?: string;
  label?: string;
}) {
  const blinking = pose === "blink";
  const layers = (
    <>
      <g data-avatar-layer="body" transform={pose === "shrug" ? "translate(40 -15)" : undefined}>
        <path d={AVATAR_PATHS.bodyPaper} fill="var(--avatar-paper)" />
        <path d={AVATAR_PATHS.body} fill="var(--avatar-outline)" fillRule="evenodd" />
      </g>
      <path data-avatar-layer="head" d={AVATAR_PATHS.head} fill="var(--avatar-paper)" />
      <path data-avatar-layer="outline" d={AVATAR_PATHS.outline} fill="var(--avatar-outline)" />
      <path data-avatar-layer="stripes" d={AVATAR_PATHS.stripes} fill="var(--avatar-stripes)" />
      <g data-avatar-layer="eyes">
        <g
          transform={
            blinking ? "translate(718 1026) scale(.78 .09) translate(-718 -1026)" : undefined
          }
        >
          <path d={AVATAR_PATHS.leftEye} fill="var(--avatar-eye)" />
          <path
            data-avatar-layer="pupils"
            d={AVATAR_PATHS.leftPupil}
            fill="var(--avatar-left-pupil)"
            opacity={blinking ? 0 : 1}
          />
        </g>
        <g
          transform={
            blinking ? "translate(1403 1080) scale(.78 .09) translate(-1403 -1080)" : undefined
          }
        >
          <path d={AVATAR_PATHS.rightEye} fill="var(--avatar-eye)" />
          <path
            data-avatar-layer="pupils"
            d={AVATAR_PATHS.rightPupil}
            fill="var(--avatar-right-pupil)"
            opacity={blinking ? 0 : 1}
          />
        </g>
      </g>
      <path data-avatar-layer="blush" d={AVATAR_PATHS.blush} fill="var(--avatar-blush)" />
    </>
  );
  const tilt =
    pose === "curious" ? "rotate(-7 1032 1024)" : pose === "shrug" ? "rotate(5 1032 1024)" : null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={AVATAR_BOX}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-avatar-pose={pose}
    >
      {tilt ? <g transform={tilt}>{layers}</g> : layers}
    </svg>
  );
}

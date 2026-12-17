import type { CSSProperties } from "react";

const roomPetals = [
  [9, 0, 15, 18, -5],
  [76, 0, 12, 22, -3],
  [25, 0, 12, 23, -17],
  [6, 0, 13, 21, -11],
  [92, 0, 16, 17, -10],
  [12, 0, 17, 16, -13],
] as const;

export function Petals() {
  return (
    <div aria-hidden="true" data-petal-field="room">
      {(["back", "front"] as const).map((plane) => (
        <div data-petal-plane={plane} key={plane}>
          {(plane === "back" ? roomPetals.slice(0, 4) : roomPetals.slice(4)).map(
            ([x, y, size, duration, delay], index) => (
              <span
                key={x + ":" + y}
                data-petal
                data-landing={(plane === "front" && index === 1) || undefined}
                data-from-window={(plane === "back" && x < 15) || undefined}
                data-petal-extra={index >= (plane === "back" ? 2 : 1) || undefined}
                style={
                  {
                    "--petal-x": `${x}%`,
                    "--petal-y": `${y}%`,
                    "--petal-size": `${size}px`,
                    "--petal-duration": `${duration}s`,
                    "--petal-delay": `${delay}s`,
                    "--petal-drift": x < 50 ? "1" : "-1",
                  } as CSSProperties
                }
              >
                <i />
              </span>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

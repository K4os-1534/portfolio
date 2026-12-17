import type { CSSProperties } from "react";

const roomPetals = [
  [9, 0, 15, 18, -5],
  [76, 0, 12, 22, -3],
  [25, 0, 12, 23, -17],
  [6, 0, 13, 21, -11],
  [92, 0, 16, 17, -10],
  [12, 0, 17, 16, -13],
] as const;

const pagePetals = [
  [0.4, 12, 5, 24, -17],
  [98.5, 38, 6, 21, -8],
  [0.5, 62, 5, 25, -5],
  [98.5, 70, 5, 23, -9],
  [0.4, 34, 5, 20, -13],
  [98.8, 21, 5, 22, -7],
] as const;

export function Petals({ room = false }: { room?: boolean }) {
  const petals = room ? roomPetals : pagePetals;
  return (
    <div aria-hidden="true" data-petal-field={room ? "room" : "page"}>
      {(["back", "front"] as const).map((plane) => (
        <div data-petal-plane={plane} key={plane}>
          {(plane === "back" ? petals.slice(0, 4) : petals.slice(4)).map(
            ([x, y, size, duration, delay], index) => (
              <span
                key={x + ":" + y}
                data-petal
                data-landing={(room && plane === "front" && index === 1) || undefined}
                data-from-window={(room && plane === "back" && x < 15) || undefined}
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

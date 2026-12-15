import type { CSSProperties } from "react";

const roomPetals = [
  [17, 24, 8, 17, -8],
  [83, 38, 7, 21, -12],
  [28, 75, 6, 19, -4],
  [58, 16, 6, 24, -15],
  [68, 68, 9, 23, -10],
  [8, 57, 6, 20, -17],
  [88, 60, 8, 18, -7],
  [42, 28, 5, 22, -11],
  [90, 35, 7, 22, -13],
  [5, 52, 8, 19, -7],
  [8, 72, 6, 20, -9],
  [91, 80, 6, 24, -4],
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
  const split = room ? 8 : 4;
  return (
    <div aria-hidden="true" data-petal-field={room ? "room" : "page"}>
      {(["back", "front"] as const).map((plane) => (
        <div data-petal-plane={plane} key={plane}>
          {(plane === "back" ? petals.slice(0, split) : petals.slice(split)).map(
            ([x, y, size, duration, delay], index) => (
              <span
                key={x + ":" + y}
                data-petal
                data-petal-extra={index >= (plane === "back" ? (room ? 4 : 2) : 1) || undefined}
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

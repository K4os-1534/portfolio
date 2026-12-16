import type { CSSProperties } from "react";

const roomPetals = [
  [12, 0, 15, 12, -4],
  [79, 0, 13, 14, -9],
  [29, 0, 12, 16, -12],
  [60, 0, 15, 13, -2],
  [69, 0, 12, 15, -7],
  [4, 0, 13, 14, -11],
  [87, 0, 16, 12, -3],
  [42, 0, 12, 17, -6],
  [94, 0, 20, 10, -5],
  [5, 0, 18, 11, -2],
  [14, 0, 19, 9, -6],
  [91, 0, 17, 11, -9],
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

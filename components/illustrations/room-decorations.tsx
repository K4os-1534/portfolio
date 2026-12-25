import { RoomArt, type RoomLayer } from "./room-art";
import { RoomWindow } from "./room-window";
import { Steam } from "./room-props";
import { LampSwitch } from "./lamp-switch";

export function RoomDecorations({ layer }: { layer: RoomLayer }) {
  return (
    <div data-room-scenery={layer}>
      <div data-room-format="portrait">
        <RoomArt layer={layer} format="portrait" split />
      </div>
      <div data-room-format="wide">
        <RoomArt layer={layer} format="wide" split />
      </div>
      {layer === "back" ? (
        <>
          <span data-room-light />
          <svg data-room-moving="" viewBox="15 8 380 390" aria-hidden="true">
            <RoomWindow />
          </svg>
          <span data-room-motes />
        </>
      ) : (
        <>
          <span data-room-steam>
            <svg
              viewBox="20 10 48 38"
              overflow="visible"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <Steam />
            </svg>
          </span>
          <LampSwitch />
        </>
      )}
    </div>
  );
}

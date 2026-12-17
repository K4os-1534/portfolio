import { RoomArt, RoomWindowLayer, type RoomLayer } from "./room-art";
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
          <RoomWindowLayer format="portrait" />
          <RoomWindowLayer format="wide" />
          <span data-room-motes />
        </>
      ) : (
        <>
          <span data-room-steam>
            <span data-room-steam-rise>
              <svg viewBox="20 10 48 38" preserveAspectRatio="none" aria-hidden="true">
                <Steam />
              </svg>
            </span>
          </span>
          <LampSwitch />
        </>
      )}
    </div>
  );
}

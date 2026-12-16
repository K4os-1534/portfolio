import { RoomArt, RoomBranch } from "./room-art";
import { Steam } from "./room-props";

export function RoomDecorations() {
  return (["back", "desk"] as const).map((layer) => (
    <div data-room-scenery={layer} aria-hidden="true" key={layer}>
      <div data-room-format="portrait">
        <RoomArt layer={layer} format="portrait" split />
      </div>
      <div data-room-format="wide">
        <RoomArt layer={layer} format="wide" split />
      </div>
      {layer === "back" ? (
        <>
          <span data-room-light />
          <RoomBranch format="portrait" />
          <RoomBranch format="wide" />
          <span data-room-motes />
        </>
      ) : (
        <span data-room-steam>
          <span data-room-steam-rise>
            <svg viewBox="20 10 48 38" preserveAspectRatio="none" aria-hidden="true">
              <Steam />
            </svg>
          </span>
        </span>
      )}
    </div>
  ));
}

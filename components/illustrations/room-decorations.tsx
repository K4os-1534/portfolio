"use client";

import { useEffect, useState } from "react";
import { RoomBranch, type RoomLayer } from "./room-art";
import { Steam } from "./room-props";

function RoomLayerImage({ layer, theme }: { layer: RoomLayer; theme: "light" | "dark" }) {
  return (
    <picture data-room-layer={layer} data-room-palette={theme}>
      <source
        media="(min-width: 64rem)"
        srcSet={`/illustrations/room-${theme}-wide-${layer}.svg`}
      />
      <img
        src={`/illustrations/room-${theme}-portrait-${layer}.svg`}
        alt=""
        width={440}
        height={720}
        loading="lazy"
        decoding="async"
        fetchPriority="low"
      />
    </picture>
  );
}

function Layers() {
  return (["back", "desk"] as const).map((layer) => (
    <div data-room-scenery={layer} aria-hidden="true" key={layer}>
      <RoomLayerImage layer={layer} theme="light" />
      <RoomLayerImage layer={layer} theme="dark" />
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

export function RoomDecorations() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Let the heading, avatar and actions paint before requesting the scenery.
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, []);

  return (
    <>
      {ready && <Layers />}
      <noscript>
        <Layers />
      </noscript>
    </>
  );
}

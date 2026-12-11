"use client";

import { useEffect, useState } from "react";
import type { RoomLayer } from "./room-art";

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
  return (
    <>
      <RoomLayerImage layer="back" theme="light" />
      <RoomLayerImage layer="back" theme="dark" />
      <RoomLayerImage layer="desk" theme="light" />
      <RoomLayerImage layer="desk" theme="dark" />
    </>
  );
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

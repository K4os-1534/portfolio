import type { ReactNode } from "react";
import { RoomPause } from "@/components/motion/room-pause";
import { Petals } from "@/components/motion/petals";
import { RoomDecorations } from "./room-decorations";

export function RoomScene({ children }: { children: ReactNode }) {
  return (
    <section data-room-hero aria-labelledby="room-title">
      <div data-room-subject>{children}</div>
      <RoomDecorations layer="back" />
      <Petals />
      <RoomDecorations layer="desk" />
      <RoomPause />
      <div data-room-chat-slot hidden />
    </section>
  );
}

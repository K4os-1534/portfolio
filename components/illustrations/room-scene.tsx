import type { ReactNode } from "react";
import { Petals } from "@/components/motion/petals";
import { RoomDecorations } from "./room-decorations";

export function RoomScene({ children }: { children: ReactNode }) {
  return (
    <section data-room-hero aria-labelledby="room-title">
      <RoomDecorations layer="back" />
      <Petals room />
      <div data-room-subject>{children}</div>
      <RoomDecorations layer="desk" />
      <div data-room-chat-slot hidden />
    </section>
  );
}

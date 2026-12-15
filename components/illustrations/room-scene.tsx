import type { ReactNode } from "react";
import { Petals } from "@/components/motion/petals";
import { RoomDecorations } from "./room-decorations";

export function RoomScene({ children, stats }: { children: ReactNode; stats?: ReactNode }) {
  return (
    <section data-room-hero aria-labelledby="room-title">
      <RoomDecorations />
      <Petals room />
      {stats}
      <div data-room-subject>{children}</div>
      <div data-room-chat-slot hidden />
    </section>
  );
}

import type { ReactNode } from "react";
import { RoomDecorations } from "./room-decorations";

export function RoomScene({ children, stats }: { children: ReactNode; stats?: ReactNode }) {
  return (
    <section data-room-hero aria-labelledby="room-title">
      <RoomDecorations />
      {stats}
      <div data-room-subject>{children}</div>
      <div data-room-chat-slot hidden />
    </section>
  );
}

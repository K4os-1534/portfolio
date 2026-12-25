"use client";

import type { ReactNode } from "react";
import { Avatar } from "@/components/brand/avatar";
import { Petals } from "@/components/motion/petals";
import { RoomDecorations } from "./room-decorations";

export function RoomScene({ children }: { children: ReactNode }) {
  return (
    <section data-room-hero aria-labelledby="room-title">
      <div data-room-subject>
        <Avatar label="K4os, a white cat with red pupils" />
        {children}
      </div>
      <RoomDecorations layer="back" />
      <Petals />
      <RoomDecorations layer="desk" />
      <div data-room-chat-slot hidden />
    </section>
  );
}

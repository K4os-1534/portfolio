import type { WRITEUP_MOTIFS } from "@/lib/site/writeups";

export interface WriteupCard {
  id: string;
  title: string;
  description: string;
  url: string;
  tag: string | null;
  motif: (typeof WRITEUP_MOTIFS)[number];
  cover_path: string | null;
  sort_order: number;
  published: boolean;
  is_sample: boolean;
}

export const sampleWriteups: WriteupCard[] = [
  {
    id: "cap-machine",
    title: "Cap",
    description: "Notes from a Hack The Box practice machine.",
    url: "https://k4os-1534.github.io/posts/cap-machine/",
    tag: "Hack The Box",
    motif: "terminal",
    cover_path: null,
    sort_order: 1,
    published: true,
    is_sample: true,
  },
];

import { ImageResponse } from "next/og";
import { publicPosts } from "@/lib/blog/source";
import { TOKENS } from "@/lib/design/tokens.generated";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/blog/[slug]/opengraph-image.png">,
) {
  const { slug } = await params;
  const post = (await publicPosts()).find((row) => row.slug === slug);
  if (!post) return new Response("Report unavailable.", { status: 404 });
  const theme = TOKENS.light;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
        gap: 32,
        padding: 80,
        background: theme["--bg"],
        color: theme["--text"],
      }}
    >
      <span style={{ fontSize: 34, color: theme["--ember-ink"] }}>
        K4os / {post.is_sample !== false ? "SAMPLE / " : ""}Intel report
      </span>
      <span style={{ fontSize: 68, lineHeight: 1.15, fontWeight: 700 }}>{post.title}</span>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=60" } },
  );
}

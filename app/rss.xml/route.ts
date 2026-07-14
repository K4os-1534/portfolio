import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const allPosts = await db.post.findMany({
    where: { status: "published" },
    orderBy: { publishedAt: "desc" },
    select: { title: true, slug: true, excerpt: true, publishedAt: true, type: true },
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yourdomain.com";
  const now = new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>0xismxil — Cybersecurity Blog</title>
    <link>${siteUrl}</link>
    <description>Red team operator in training. Writing on pentesting, CTFs, security research, and career development.</description>
    <language>en-US</language>
    <lastBuildDate>${now}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml"/>
    ${allPosts
      .map((post) => {
        const path = post.type === "writeup" ? "writeups" : "blog";
        const pubDate = post.publishedAt ? post.publishedAt.toUTCString() : now;
        return `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${siteUrl}/${path}/${post.slug}</link>
      <guid>${siteUrl}/${path}/${post.slug}</guid>
      <pubDate>${pubDate}</pubDate>
      <description><![CDATA[${post.excerpt ?? ""}]]></description>
    </item>`;
      })
      .join("")}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}

import { getAllPosts } from "@/lib/mdx";
import { NextResponse } from "next/server";

export async function GET() {
  const blogPosts = getAllPosts("blog");
  const writeups = getAllPosts("writeups");
  const allPosts = [...blogPosts, ...writeups].sort(
    (a, b) =>
      new Date(b.frontmatter.date).getTime() -
      new Date(a.frontmatter.date).getTime()
  );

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
        const isWriteup = writeups.some((w) => w.slug === post.slug);
        const path = isWriteup ? "writeups" : "blog";
        return `
    <item>
      <title><![CDATA[${post.frontmatter.title}]]></title>
      <link>${siteUrl}/${path}/${post.slug}</link>
      <guid>${siteUrl}/${path}/${post.slug}</guid>
      <pubDate>${new Date(post.frontmatter.date).toUTCString()}</pubDate>
      <description><![CDATA[${post.frontmatter.excerpt ?? ""}]]></description>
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

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";

export interface PostFrontmatter {
  title: string;
  date: string;
  excerpt?: string;
  tags?: string[];
  event?: string;
  category?: string[];
  difficulty?: string;
  solved?: boolean;
  published?: boolean;
}

export interface Post {
  slug: string;
  frontmatter: PostFrontmatter;
  readTime: string;
  content: string;
}

function getPostsDirectory(type: "blog" | "writeups") {
  return path.join(process.cwd(), "content", type);
}

export function getAllPosts(type: "blog" | "writeups"): Post[] {
  const dir = getPostsDirectory(type);

  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"));

  const posts: Post[] = files.map((filename) => {
    const slug = filename.replace(/\.mdx$/, "");
    const filePath = path.join(dir, filename);
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(fileContent);
    const rt = readingTime(content);

    return {
      slug,
      frontmatter: data as PostFrontmatter,
      readTime: rt.text,
      content,
    };
  });

  return posts
    .filter((p) => p.frontmatter.published !== false)
    .sort(
      (a, b) =>
        new Date(b.frontmatter.date).getTime() -
        new Date(a.frontmatter.date).getTime()
    );
}

export function getPostBySlug(
  type: "blog" | "writeups",
  slug: string
): Post | null {
  const dir = getPostsDirectory(type);
  const filePath = path.join(dir, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) return null;

  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContent);
  const rt = readingTime(content);

  return {
    slug,
    frontmatter: data as PostFrontmatter,
    readTime: rt.text,
    content,
  };
}

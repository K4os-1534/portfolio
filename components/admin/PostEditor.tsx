"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Save,
  Globe,
  Eye,
  Edit,
  Columns2,
  Upload,
  Plus,
  X,
  AlertTriangle,
} from "lucide-react";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });
const MDPreview = dynamic(() => import("@uiw/react-md-editor").then((m) => m.default.Markdown), { ssr: false });

type ViewMode = "split" | "editor" | "preview";
type PostType = "blog" | "writeup";
type PostStatus = "draft" | "published";

interface FrontmatterData {
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  status: PostStatus;
  publishedAt: string;
  // Writeup-specific
  event?: string;
  categories?: string[];
  difficulty?: string;
  solved?: boolean;
}

interface PostEditorProps {
  type: PostType;
  initialPost?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    tags: string[];
    status: string;
    publishedAt: string | null;
    event?: string | null;
    categories?: string[];
    difficulty?: string | null;
    solved?: boolean | null;
  };
}

const WRITEUP_CATEGORIES = [
  "Web", "Pwn", "Reverse Engineering", "Forensics",
  "Crypto", "OSINT", "Misc", "Privilege Escalation", "Active Directory",
];

function slugify(str: string) {
  return str.toLowerCase().trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function PostEditor({ type, initialPost }: PostEditorProps) {
  const router = useRouter();
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedContent = useRef<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [view, setView] = useState<ViewMode>("split");
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [uploading, setUploading] = useState(false);

  const [fm, setFm] = useState<FrontmatterData>({
    title: initialPost?.title ?? "",
    slug: initialPost?.slug ?? "",
    excerpt: initialPost?.excerpt ?? "",
    tags: initialPost?.tags ?? [],
    status: (initialPost?.status as PostStatus) ?? "draft",
    publishedAt: initialPost?.publishedAt
      ? initialPost.publishedAt.slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    event: initialPost?.event ?? "",
    categories: initialPost?.categories ?? [],
    difficulty: initialPost?.difficulty ?? "",
    solved: initialPost?.solved ?? false,
  });

  // Auto-generate slug from title on new posts
  useEffect(() => {
    if (!initialPost && fm.title) {
      setFm((prev) => ({ ...prev, slug: slugify(fm.title) }));
    }
  }, [fm.title, initialPost]);

  // Autosave every 30 seconds if content changed
  useEffect(() => {
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      if (content !== lastSavedContent.current && initialPost?.id) {
        handleSave("draft", true);
      }
    }, 30000);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [content, fm]);

  // Warn on unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (content !== lastSavedContent.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [content]);

  const checkSlug = useCallback(async () => {
    if (!fm.slug) return;
    const res = await fetch(
      `/api/admin/posts/check-slug?slug=${fm.slug}${initialPost?.id ? `&excludeId=${initialPost.id}` : ""}`
    );
    const data = await res.json();
    setSlugError(data.available ? null : "This slug is already taken");
  }, [fm.slug, initialPost?.id]);

  const handleSave = async (status: PostStatus, isAutosave = false) => {
    if (slugError) { toast.error("Fix the slug error before saving"); return; }
    setSaving(true);
    try {
      const payload = {
        title: fm.title,
        slug: fm.slug,
        excerpt: fm.excerpt,
        content,
        tags: fm.tags,
        status,
        publishedAt: fm.publishedAt,
        type,
        event: fm.event,
        categories: fm.categories,
        difficulty: fm.difficulty,
        solved: fm.solved,
      };

      let res: Response;
      if (initialPost?.id) {
        res = await fetch(`/api/admin/posts/${initialPost.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/admin/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Save failed");
      }

      const saved = await res.json();
      lastSavedContent.current = content;
      setLastSaved(new Date());

      if (!isAutosave) {
        if (status === "published") {
          toast.success("Post published!");
          if (type === "blog") {
            toast("Update your timeline?", {
              description: "You just published a blog post. Add it to your timeline?",
              action: {
                label: "Add Entry",
                onClick: () => router.push("/admin/timeline"),
              },
            });
          }
        } else {
          toast.success("Draft saved");
        }
      } else {
        toast.info("Autosaved", { duration: 1500 });
      }

      // Redirect to edit page if new post
      if (!initialPost?.id && saved.id) {
        router.replace(`/admin/${type === "blog" ? "blog" : "writeups"}/${saved.id}/edit`);
      }
    } catch (e: any) {
      toast.error(e.message ?? "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be under 5MB"); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "blog");

    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);

    if (!res.ok) { toast.error(data.error ?? "Upload failed"); return; }
    const insertMd = `![image](${data.url})`;
    setContent((prev) => prev + "\n" + insertMd);
    toast.success("Image inserted");
  };

  const insertSnippet = (snippet: string) => {
    setContent((prev) => prev + "\n" + snippet + "\n");
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase().replace(/,/g, "");
    if (tag && !fm.tags.includes(tag)) {
      setFm((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setFm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const readTime = Math.max(1, Math.ceil(wordCount(content) / 200));

  return (
    <div className="flex flex-col h-full gap-0" data-color-mode="dark">
      {/* Top toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1a1a1a] bg-[#0a0a0a] flex-shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={() => setView("editor")} title="Editor only"
            className={`p-1.5 rounded text-xs ${view === "editor" ? "bg-[#CB2957]/20 text-[#CB2957]" : "text-[#DDDDDD]/50 hover:text-[#DDDDDD]"}`}>
            <Edit size={14} />
          </button>
          <button onClick={() => setView("split")} title="Split view"
            className={`p-1.5 rounded text-xs ${view === "split" ? "bg-[#CB2957]/20 text-[#CB2957]" : "text-[#DDDDDD]/50 hover:text-[#DDDDDD]"}`}>
            <Columns2 size={14} />
          </button>
          <button onClick={() => setView("preview")} title="Preview only"
            className={`p-1.5 rounded text-xs ${view === "preview" ? "bg-[#CB2957]/20 text-[#CB2957]" : "text-[#DDDDDD]/50 hover:text-[#DDDDDD]"}`}>
            <Eye size={14} />
          </button>
          <div className="w-px h-4 bg-[#1a1a1a] mx-1" />
          {/* MDX inserters */}
          <button onClick={() => insertSnippet('<Callout type="tip">Your text here</Callout>')}
            className="px-2 py-1 rounded font-mono text-xs text-[#DDDDDD]/50 hover:text-[#DDDDDD] hover:bg-[#1a1a1a]">
            Callout
          </button>
          <button onClick={() => insertSnippet("<TerminalOutput>command output here</TerminalOutput>")}
            className="px-2 py-1 rounded font-mono text-xs text-[#DDDDDD]/50 hover:text-[#DDDDDD] hover:bg-[#1a1a1a]">
            Terminal
          </button>
          <button onClick={() => insertSnippet('<MitreTechnique id="T1059" />')}
            className="px-2 py-1 rounded font-mono text-xs text-[#DDDDDD]/50 hover:text-[#DDDDDD] hover:bg-[#1a1a1a]">
            MITRE
          </button>
          <button onClick={() => insertSnippet('<Spoiler label="Show answer">hidden content</Spoiler>')}
            className="px-2 py-1 rounded font-mono text-xs text-[#DDDDDD]/50 hover:text-[#DDDDDD] hover:bg-[#1a1a1a]">
            Spoiler
          </button>
          <div className="w-px h-4 bg-[#1a1a1a] mx-1" />
          <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
            className="flex items-center gap-1 px-2 py-1 rounded font-mono text-xs text-[#DDDDDD]/50 hover:text-[#DDDDDD] hover:bg-[#1a1a1a]">
            <Upload size={12} /> {uploading ? "Uploading…" : "Image"}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
        </div>
        <div className="flex items-center gap-3">
          {lastSaved && (
            <span className="font-mono text-xs text-[#DDDDDD]/30">
              Saved {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <span className="font-mono text-xs text-[#DDDDDD]/30">{readTime} min read</span>
        </div>
      </div>

      {/* Editor + Frontmatter */}
      <div className="flex flex-1 min-h-0 gap-0">
        {/* Frontmatter panel */}
        <div className="w-72 flex-shrink-0 border-r border-[#1a1a1a] overflow-y-auto bg-[#070707] p-4 space-y-4">
          <div className="space-y-1">
            <label className="block font-mono text-xs text-[#DDDDDD]/50">Title *</label>
            <input
              value={fm.title}
              onChange={(e) => setFm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Post title"
              className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
            />
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-xs text-[#DDDDDD]/50">Slug *</label>
            <input
              value={fm.slug}
              onChange={(e) => setFm((p) => ({ ...p, slug: e.target.value }))}
              onBlur={checkSlug}
              placeholder="url-slug"
              className={`w-full bg-[#0d0d0d] border rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none ${slugError ? "border-red-500/60 focus:border-red-500" : "border-[#1a1a1a] focus:border-[#CB2957]/50"}`}
            />
            {slugError && (
              <p className="flex items-center gap-1 font-mono text-xs text-red-400">
                <AlertTriangle size={10} /> {slugError}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-xs text-[#DDDDDD]/50">
              Excerpt <span className="text-[#DDDDDD]/30">({fm.excerpt.length}/200)</span>
            </label>
            <textarea
              value={fm.excerpt}
              onChange={(e) => setFm((p) => ({ ...p, excerpt: e.target.value.slice(0, 200) }))}
              rows={3}
              placeholder="Short description…"
              className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50 resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-xs text-[#DDDDDD]/50">Tags</label>
            <div className="flex gap-1">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === ",") && (e.preventDefault(), addTag())}
                placeholder="tag, press Enter"
                className="flex-1 bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-1.5 font-mono text-xs text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
              />
              <button onClick={addTag} className="px-2 py-1.5 rounded bg-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE]">
                <Plus size={12} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              {fm.tags.map((tag) => (
                <span key={tag} className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#1a1a1a] font-mono text-xs text-[#DDDDDD]/70">
                  {tag}
                  <button onClick={() => removeTag(tag)} className="hover:text-red-400"><X size={10} /></button>
                </span>
              ))}
            </div>
          </div>

          {type === "writeup" && (
            <>
              <div className="space-y-1">
                <label className="block font-mono text-xs text-[#DDDDDD]/50">Event</label>
                <input
                  value={fm.event ?? ""}
                  onChange={(e) => setFm((p) => ({ ...p, event: e.target.value }))}
                  placeholder="e.g. Hack The Box"
                  className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-xs text-[#DDDDDD]/50">Difficulty</label>
                <select
                  value={fm.difficulty ?? ""}
                  onChange={(e) => setFm((p) => ({ ...p, difficulty: e.target.value }))}
                  className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
                >
                  <option value="">Select difficulty</option>
                  {["Easy", "Medium", "Hard", "Insane"].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-xs text-[#DDDDDD]/50">Categories</label>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {WRITEUP_CATEGORIES.map((cat) => (
                    <label key={cat} className="flex items-center gap-2 font-mono text-xs text-[#DDDDDD]/70 cursor-pointer hover:text-[#EEEEEE]">
                      <input
                        type="checkbox"
                        checked={fm.categories?.includes(cat) ?? false}
                        onChange={(e) => {
                          setFm((p) => ({
                            ...p,
                            categories: e.target.checked
                              ? [...(p.categories ?? []), cat]
                              : (p.categories ?? []).filter((c) => c !== cat),
                          }));
                        }}
                        className="accent-[#CB2957]"
                      />
                      {cat}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="flex items-center gap-2 font-mono text-xs text-[#DDDDDD]/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fm.solved ?? false}
                    onChange={(e) => setFm((p) => ({ ...p, solved: e.target.checked }))}
                    className="accent-[#CB2957]"
                  />
                  Solved
                </label>
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="block font-mono text-xs text-[#DDDDDD]/50">Status</label>
            <select
              value={fm.status}
              onChange={(e) => setFm((p) => ({ ...p, status: e.target.value as PostStatus }))}
              className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-xs text-[#DDDDDD]/50">Publish Date</label>
            <input
              type="date"
              value={fm.publishedAt}
              onChange={(e) => setFm((p) => ({ ...p, publishedAt: e.target.value }))}
              className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
            />
          </div>
        </div>

        {/* Editor / Preview area */}
        <div className={`flex-1 min-h-0 flex ${view === "split" ? "flex-row" : "flex-col"}`}>
          {(view === "split" || view === "editor") && (
            <div className={view === "split" ? "flex-1 overflow-hidden" : "flex-1 overflow-hidden"}>
              <MDEditor
                value={content}
                onChange={(val) => setContent(val ?? "")}
                height="100%"
                preview="edit"
                hideToolbar
                visibleDragbar={false}
                style={{
                  background: "#070707",
                  height: "100%",
                  fontFamily: "JetBrains Mono, Fira Code, monospace",
                }}
              />
            </div>
          )}
          {(view === "split" || view === "preview") && (
            <div className={`overflow-y-auto p-6 prose prose-invert max-w-none ${view === "split" ? "flex-1 border-l border-[#1a1a1a]" : "flex-1"}`}
              style={{ background: "#000" }}>
              <MDPreview source={content} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom save bar */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-[#1a1a1a] bg-[#0a0a0a] flex-shrink-0">
        <div className="flex items-center gap-2">
          {initialPost?.id && (
            <a
              href={`/${type === "blog" ? "blog" : "writeups"}/${fm.slug}?preview=true`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 rounded font-mono text-xs text-[#DDDDDD]/50 hover:text-[#EEEEEE] border border-[#1a1a1a] hover:border-[#DDDDDD]/20 transition-all"
            >
              <Eye size={12} /> Preview ↗
            </a>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSave("draft")}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-1.5 rounded font-mono text-sm text-[#DDDDDD]/70 border border-[#1a1a1a] hover:border-[#DDDDDD]/30 hover:text-[#EEEEEE] transition-all disabled:opacity-50"
          >
            <Save size={14} /> Save Draft
          </button>
          <button
            onClick={() => handleSave("published")}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-1.5 rounded font-mono text-sm text-white bg-[#CB2957] hover:bg-[#CB2957]/80 transition-all disabled:opacity-50"
          >
            <Globe size={14} /> {saving ? "Saving…" : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}

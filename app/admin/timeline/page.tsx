"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Calendar } from "lucide-react";
import useSWR, { mutate } from "swr";
import ConfirmModal from "@/components/admin/ConfirmModal";

const KEY = "/api/admin/timeline";
const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface TimelineEntry {
  id: string;
  date: string;
  category: string;
  title: string;
  description?: string;
  link?: string;
  linkLabel?: string;
}

const CATEGORY_COLOR: Record<string, string> = {
  cert: "bg-[#CB2957]",
  blog: "bg-blue-500",
  ctf: "bg-orange-500",
  internship: "bg-yellow-500",
  milestone: "bg-[#EEEEEE]",
};

const EMPTY_FORM = {
  date: new Date().toISOString().slice(0, 10),
  category: "milestone",
  title: "",
  description: "",
  link: "",
  linkLabel: "",
};

export default function AdminTimelinePage() {
  const { data: entries, isLoading } = useSWR<TimelineEntry[]>(KEY, fetcher);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TimelineEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TimelineEntry | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openNew = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (entry: TimelineEntry) => {
    setEditing(entry);
    setForm({
      date: entry.date.slice(0, 10),
      category: entry.category,
      title: entry.title,
      description: entry.description ?? "",
      link: entry.link ?? "",
      linkLabel: entry.linkLabel ?? "",
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.date) { toast.error("Title and date are required"); return; }
    setSaving(true);
    const res = editing
      ? await fetch(`/api/admin/timeline/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        })
      : await fetch("/api/admin/timeline", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });

    setSaving(false);
    if (res.ok) {
      toast.success(editing ? "Entry updated" : "Entry added");
      mutate(KEY);
      setShowForm(false);
    } else {
      toast.error("Save failed");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/timeline/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Entry deleted"); mutate(KEY); }
    else toast.error("Delete failed");
    setDeleteTarget(null);
  };

  return (
    <div>
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete timeline entry?"
        message={`"${deleteTarget?.title}" will be permanently deleted.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-mono text-xl font-bold text-[#EEEEEE]">Timeline</h1>
          <p className="font-mono text-xs text-[#DDDDDD]/40 mt-1">{entries?.length ?? 0} entries</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2 rounded font-mono text-sm text-white bg-[#CB2957] hover:bg-[#CB2957]/80 transition-all">
          <Plus size={14} /> Add Entry
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={() => setShowForm(false)} />
          <div className="relative w-full max-w-lg bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg p-6 shadow-xl">
            <h2 className="font-mono text-sm font-bold text-[#EEEEEE] mb-4">
              {editing ? "Edit Entry" : "Add Entry"}
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Date *</label>
                  <input type="date" value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50" />
                </div>
                <div>
                  <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50">
                    {["cert", "blog", "ctf", "internship", "milestone"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Title *</label>
                <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Title"
                  className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50" />
              </div>
              <div>
                <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  rows={2} placeholder="Optional subtitle / context"
                  className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Link URL</label>
                  <input value={form.link} onChange={(e) => setForm((p) => ({ ...p, link: e.target.value }))}
                    placeholder="https://…"
                    className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50" />
                </div>
                <div>
                  <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Link Label</label>
                  <input value={form.linkLabel} onChange={(e) => setForm((p) => ({ ...p, linkLabel: e.target.value }))}
                    placeholder="e.g. View Certificate"
                    className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50" />
                </div>
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-6">
              <button onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded font-mono text-sm text-[#DDDDDD]/60 border border-[#1a1a1a] hover:text-[#EEEEEE] hover:border-[#DDDDDD]/20 transition-all">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-4 py-2 rounded font-mono text-sm text-white bg-[#CB2957] hover:bg-[#CB2957]/80 disabled:opacity-50 transition-all">
                {saving ? "Saving…" : editing ? "Update" : "Add Entry"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => <div key={i} className="h-12 rounded bg-[#0d0d0d] animate-pulse" />)}
        </div>
      )}

      {!isLoading && entries?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[#1a1a1a] rounded-lg">
          <Calendar size={32} className="text-[#DDDDDD]/20 mb-3" />
          <p className="font-mono text-sm text-[#DDDDDD]/40">No timeline entries yet</p>
        </div>
      )}

      {!isLoading && entries && entries.length > 0 && (
        <div className="space-y-1">
          {entries.map((entry) => (
            <div key={entry.id}
              className="flex items-center gap-4 px-4 py-3 rounded border border-[#1a1a1a] hover:bg-[#0d0d0d] transition-colors group">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${CATEGORY_COLOR[entry.category] ?? "bg-[#DDDDDD]"}`} />
              <span className="font-mono text-xs text-[#DDDDDD]/40 w-20 flex-shrink-0">
                {new Date(entry.date).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}
              </span>
              <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#1a1a1a] text-[#DDDDDD]/50 w-24 flex-shrink-0 capitalize">
                {entry.category}
              </span>
              <span className="font-mono text-sm text-[#EEEEEE] flex-1 truncate">{entry.title}</span>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(entry)} className="p-1.5 rounded text-[#DDDDDD]/40 hover:text-[#EEEEEE] hover:bg-[#1a1a1a]">
                  <Pencil size={13} />
                </button>
                <button onClick={() => setDeleteTarget(entry)} className="p-1.5 rounded text-[#DDDDDD]/40 hover:text-red-400 hover:bg-red-500/10">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

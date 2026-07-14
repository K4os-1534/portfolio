"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Trophy, Star } from "lucide-react";
import useSWR, { mutate } from "swr";
import ConfirmModal from "@/components/admin/ConfirmModal";

const KEY = "/api/admin/certs";
const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Cert {
  id: string;
  name: string;
  issuer: string;
  tab: string;
  dateEarned: string;
  isGold: boolean;
  placement?: string;
  ctfCategories: string[];
}

const EMPTY_FORM = {
  name: "", issuer: "", tab: "professional", dateEarned: "",
  verifyUrl: "", isGold: false, whatILearned: "", imageUrl: "",
  placement: "", teamName: "", ctfCategories: [] as string[], ctftimeUrl: "",
};

const CTF_CATEGORIES = ["Web", "Pwn", "Forensics", "Crypto", "Misc", "OSINT"];

export default function AdminHoFPage() {
  const { data: certs, isLoading } = useSWR<Cert[]>(KEY, fetcher);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Cert | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Cert | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (cert: Cert) => {
    setEditing(cert);
    setForm({ ...EMPTY_FORM, ...cert, dateEarned: cert.dateEarned?.slice(0, 10) ?? "" });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.issuer || !form.dateEarned) {
      toast.error("Name, Issuer and Date are required");
      return;
    }
    setSaving(true);
    let imageUrl = form.imageUrl;

    if (imageFile) {
      const fd = new FormData();
      fd.append("file", imageFile);
      fd.append("folder", "certs");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error ?? "Upload failed"); setSaving(false); return; }
      imageUrl = data.url;
    }

    const payload = { ...form, imageUrl };
    const res = editing
      ? await fetch(`/api/admin/certs/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/admin/certs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    setSaving(false);
    if (res.ok) {
      toast.success(editing ? "Certificate updated" : "Certificate added");
      mutate(KEY);
      setShowForm(false);
    } else {
      const err = await res.json();
      toast.error(err.error ?? "Save failed");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/certs/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Certificate deleted"); mutate(KEY); }
    else toast.error("Delete failed");
    setDeleteTarget(null);
  };

  const tabLabel = (tab: string) => ({ professional: "Professional", course: "Course", ctf: "CTF Award" }[tab] ?? tab);

  return (
    <div>
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete certificate?"
        message={`"${deleteTarget?.name}" will be permanently deleted.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-mono text-xl font-bold text-[#EEEEEE]">Hall of Fame</h1>
          <p className="font-mono text-xs text-[#DDDDDD]/40 mt-1">{certs?.length ?? 0} certificates</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2 rounded font-mono text-sm text-white bg-[#CB2957] hover:bg-[#CB2957]/80 transition-all">
          <Plus size={14} /> Add Certificate
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={() => setShowForm(false)} />
          <div className="relative w-full max-w-xl bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg p-6 shadow-xl overflow-y-auto max-h-[90vh]">
            <h2 className="font-mono text-sm font-bold text-[#EEEEEE] mb-4">
              {editing ? "Edit Certificate" : "Add Certificate"}
            </h2>

            <div className="space-y-3">
              {[
                { key: "name", label: "Certificate Name *", placeholder: "e.g. OSCP" },
                { key: "issuer", label: "Issuer *", placeholder: "e.g. OffSec" },
                { key: "verifyUrl", label: "Verify URL", placeholder: "https://..." },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">{label}</label>
                  <input
                    value={(form as any)[key]}
                    onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
                  />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Tab *</label>
                  <select value={form.tab} onChange={(e) => setForm((p) => ({ ...p, tab: e.target.value }))}
                    className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50">
                    <option value="professional">Professional</option>
                    <option value="course">Course</option>
                    <option value="ctf">CTF Award</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Date Earned *</label>
                  <input type="date" value={form.dateEarned}
                    onChange={(e) => setForm((p) => ({ ...p, dateEarned: e.target.value }))}
                    className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50" />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">
                  What I Learned <span className="text-[#DDDDDD]/30">({form.whatILearned.length}/300)</span>
                </label>
                <textarea
                  value={form.whatILearned}
                  onChange={(e) => setForm((p) => ({ ...p, whatILearned: e.target.value.slice(0, 300) }))}
                  rows={3} placeholder="Key takeaways…"
                  className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50 resize-none" />
              </div>

              <div>
                <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Certificate Image (PNG/JPG/WebP, max 3MB)</label>
                <input type="file" accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  className="w-full font-mono text-xs text-[#DDDDDD]/50 file:mr-3 file:px-3 file:py-1.5 file:rounded file:border-0 file:bg-[#1a1a1a] file:text-[#DDDDDD]/70 file:font-mono file:text-xs hover:file:bg-[#2a2a2a]" />
                {form.imageUrl && <p className="font-mono text-xs text-[#DDDDDD]/30 mt-1">Current: {form.imageUrl}</p>}
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isGold} onChange={(e) => setForm((p) => ({ ...p, isGold: e.target.checked }))} className="accent-[#CB2957]" />
                <span className="font-mono text-xs text-[#DDDDDD]/70 flex items-center gap-1"><Star size={12} className="text-yellow-400" /> Gold border (featured/top-tier)</span>
              </label>

              {form.tab === "ctf" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Placement</label>
                      <input value={form.placement} onChange={(e) => setForm((p) => ({ ...p, placement: e.target.value }))}
                        placeholder="e.g. 1st Place"
                        className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50" />
                    </div>
                    <div>
                      <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Team Name</label>
                      <input value={form.teamName} onChange={(e) => setForm((p) => ({ ...p, teamName: e.target.value }))}
                        placeholder="Optional"
                        className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">Categories</label>
                    <div className="flex flex-wrap gap-2">
                      {CTF_CATEGORIES.map((cat) => (
                        <label key={cat} className="flex items-center gap-1 font-mono text-xs text-[#DDDDDD]/70 cursor-pointer">
                          <input type="checkbox" checked={form.ctfCategories.includes(cat)}
                            onChange={(e) => setForm((p) => ({
                              ...p,
                              ctfCategories: e.target.checked
                                ? [...p.ctfCategories, cat]
                                : p.ctfCategories.filter((c) => c !== cat),
                            }))} className="accent-[#CB2957]" />
                          {cat}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#DDDDDD]/50 mb-1">CTFtime URL</label>
                    <input value={form.ctftimeUrl} onChange={(e) => setForm((p) => ({ ...p, ctftimeUrl: e.target.value }))}
                      placeholder="https://ctftime.org/event/…"
                      className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50" />
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-2 justify-end mt-6">
              <button onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded font-mono text-sm text-[#DDDDDD]/60 border border-[#1a1a1a] hover:text-[#EEEEEE] hover:border-[#DDDDDD]/20 transition-all">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-4 py-2 rounded font-mono text-sm text-white bg-[#CB2957] hover:bg-[#CB2957]/80 transition-all disabled:opacity-50">
                {saving ? "Saving…" : editing ? "Update" : "Add Certificate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => <div key={i} className="h-14 rounded bg-[#0d0d0d] animate-pulse" />)}
        </div>
      )}

      {!isLoading && certs?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[#1a1a1a] rounded-lg">
          <Trophy size={32} className="text-[#DDDDDD]/20 mb-3" />
          <p className="font-mono text-sm text-[#DDDDDD]/40">No certificates yet</p>
        </div>
      )}

      {!isLoading && certs && certs.length > 0 && (
        <div className="border border-[#1a1a1a] rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-[#0a0a0a] border-b border-[#1a1a1a]">
                {["Name", "Issuer", "Tab", "Date", "Gold", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-mono text-xs text-[#DDDDDD]/40">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a1a1a]">
              {certs.map((cert) => (
                <tr key={cert.id} className="hover:bg-[#0d0d0d] transition-colors">
                  <td className="px-4 py-3 font-mono text-sm text-[#EEEEEE]">{cert.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#DDDDDD]/60">{cert.issuer}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-[#1a1a1a] font-mono text-xs text-[#DDDDDD]/60">{tabLabel(cert.tab)}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#DDDDDD]/50">
                    {new Date(cert.dateEarned).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3">
                    {cert.isGold && <Star size={14} className="text-yellow-400" />}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(cert)} className="p-1.5 rounded text-[#DDDDDD]/40 hover:text-[#EEEEEE] hover:bg-[#1a1a1a]"><Pencil size={14} /></button>
                      <button onClick={() => setDeleteTarget(cert)} className="p-1.5 rounded text-[#DDDDDD]/40 hover:text-red-400 hover:bg-red-500/10"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

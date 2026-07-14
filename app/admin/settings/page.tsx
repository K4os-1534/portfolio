"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import useSWR, { mutate } from "swr";

const KEY = "/api/admin/settings";
const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Settings {
  id: string;
  openToWork: boolean;
  currentlyStudying: string | null;
  footerTagline: string | null;
}

export default function AdminSettingsPage() {
  const { data: settings, isLoading } = useSWR<Settings>(KEY, fetcher);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<Settings>>({});

  const merged = { ...settings, ...form };

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch(KEY, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(merged),
    });
    setSaving(false);
    if (res.ok) {
      toast.success("Settings saved");
      mutate(KEY);
      setForm({});
    } else {
      toast.error("Save failed");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-lg">
        {[...Array(3)].map((_, i) => <div key={i} className="h-12 rounded bg-[#0d0d0d] animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <h1 className="font-mono text-xl font-bold text-[#EEEEEE]">Settings</h1>
        <p className="font-mono text-xs text-[#DDDDDD]/40 mt-1">Site-wide configuration</p>
      </div>

      <div className="space-y-6">
        {/* Open to opportunities */}
        <div className="p-4 rounded border border-[#1a1a1a] bg-[#0a0a0a]">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-sm text-[#EEEEEE]">Open to Opportunities</p>
              <p className="font-mono text-xs text-[#DDDDDD]/40 mt-0.5">
                Controls the pulsing green dot in the navbar
              </p>
            </div>
            <button
              onClick={() => setForm((p) => ({ ...p, openToWork: !(merged.openToWork ?? true) }))}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                merged.openToWork ? "bg-[#CB2957]" : "bg-[#1a1a1a]"
              }`}
            >
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                merged.openToWork ? "left-6" : "left-1"
              }`} />
            </button>
          </div>
        </div>

        {/* Currently studying */}
        <div className="space-y-1">
          <label className="block font-mono text-xs text-[#DDDDDD]/50">Currently Studying</label>
          <input
            value={merged.currentlyStudying ?? ""}
            onChange={(e) => setForm((p) => ({ ...p, currentlyStudying: e.target.value }))}
            placeholder="e.g. CPTS Labs — Module 14/28"
            className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
          />
          <p className="font-mono text-xs text-[#DDDDDD]/30">
            Shown in the "Currently Studying" widget on the homepage
          </p>
        </div>

        {/* Footer tagline */}
        <div className="space-y-1">
          <label className="block font-mono text-xs text-[#DDDDDD]/50">Footer Tagline</label>
          <input
            value={merged.footerTagline ?? ""}
            onChange={(e) => setForm((p) => ({ ...p, footerTagline: e.target.value }))}
            placeholder="// Breaking things systematically."
            className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#EEEEEE] focus:outline-none focus:border-[#CB2957]/50"
          />
          <p className="font-mono text-xs text-[#DDDDDD]/30">
            Short line shown at the bottom of every page
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded font-mono text-sm text-white bg-[#CB2957] hover:bg-[#CB2957]/80 transition-all disabled:opacity-50"
        >
          <Save size={14} /> {saving ? "Saving…" : "Save Settings"}
        </button>
      </div>
    </div>
  );
}

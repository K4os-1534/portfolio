"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { adminRequest, uploadFile, fieldClass } from "./api";
import type { Tables } from "@/supabase/types/database";

export function CvVersions({ versions }: { versions: Tables<"cv_versions">[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("");
  async function select(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    event.currentTarget.value = "";
    setPending(true);
    setError("");
    setMessage("");
    try {
      await uploadFile(file, "cv");
      setMessage("CV version uploaded.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed.");
    } finally {
      setPending(false);
    }
  }
  async function publish() {
    setPending(true);
    setError("");
    setMessage("");
    try {
      await adminRequest("publish-cv", { id: selected });
      setSelected("");
      setMessage("CV version published.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to publish.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="flex flex-col gap-5">
      <p>
        Upload a reviewed PDF of up to 5 MiB. Publish a version after checking it for personal
        information.
      </p>
      <label className="flex flex-col gap-2">
        Upload CV PDF
        <input
          className={fieldClass}
          type="file"
          accept="application/pdf"
          onChange={select}
          disabled={pending}
        />
      </label>
      {pending && <p role="status">Working…</p>}
      {message && <p role="status">{message}</p>}
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      {versions.length === 0 ? (
        <EmptyState
          title="No CV versions yet"
          description="Upload a PDF to create the first version."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {versions.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-line bg-surface p-4"
            >
              <div>
                <p className="font-medium">{row.label}</p>
                <p className="text-sm text-ink-muted">
                  {row.active ? "Public version" : "Private version"} ·{" "}
                  {new Date(row.updated_at).toISOString().slice(0, 10)}
                </p>
              </div>
              {!row.active && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelected(row.id)}
                  disabled={pending}
                >
                  Select version
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {selected && (
        <div
          role="group"
          aria-label="Confirm CV publication"
          className="flex flex-wrap items-center gap-3"
        >
          <p>Replace the public download with this version?</p>
          <Button type="button" onClick={publish} loading={pending}>
            Publish selected CV
          </Button>
          <Button variant="secondary" onClick={() => setSelected("")}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}

export function BackupDownload() {
  const [pending, setPending] = useState(false);
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  async function run() {
    setPending(true);
    setText("");
    setFailed(false);
    try {
      const response = await fetch("/api/admin/backup", { method: "POST" });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Backup unavailable.");
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "K4os-portfolio-backup.zip";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setText("Backup downloaded.");
    } catch (cause) {
      setFailed(true);
      setText(cause instanceof Error ? cause.message : "Backup unavailable.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="flex flex-col items-start gap-4">
      <p>
        The ZIP contains portfolio records and files, including unpublished media and private CV
        versions.
      </p>
      <Button onClick={run} loading={pending}>
        Download backup
      </Button>
      {text && <p role={failed ? "alert" : "status"}>{text}</p>}
    </div>
  );
}

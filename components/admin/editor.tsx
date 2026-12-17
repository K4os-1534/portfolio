"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { WriteupCard } from "@/components/sections/writeup-card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/feedback";
import { allowedWriteupUrl, WRITEUP_MOTIFS } from "@/lib/site/writeups";
import { storagePath } from "@/lib/site/request";
import { Button } from "@/components/ui/button";
import {
  assetFields,
  booleanFields,
  dateFields,
  defaultsFor,
  entityLabels,
  forms,
  listFields,
  longFields,
  numberFields,
  selectFields,
  type AdminRecord,
  type EditorValue,
  type Entity,
} from "@/lib/admin/forms";
import { adminRequest, fieldClass, uploadFile } from "./api";

type References = {
  tools: { id: string; label: string }[];
  cards: { id: string; label: string }[];
};
type CampaignLinks = Record<string, { tools: string[]; cards: string[] }>;
const labels: Record<string, string> = {
  long_description_md: "Long description",
  is_public: "Public visibility",
  is_sample: "Sample content",
  published: "Published",
  image_alt: "Image alternative text",
  url: "URL",
  repo_url: "Repository URL",
  verify_url: "Verification URL",
  writeup_blog_card_id: "Linked blog post",
  feature: "Features",
  email_fragments: "Encoded email fragments",
};
function label(name: string) {
  return labels[name] ?? name.replaceAll("_", " ").replace(/^[a-z]/, (char) => char.toUpperCase());
}
function valuesOf(entity: Entity, row: AdminRecord | null) {
  const fields = defaultsFor(entity);
  if (row) for (const key of Object.keys(fields)) fields[key] = row[key] ?? null;
  return fields;
}
function title(row: AdminRecord) {
  return String(row.title ?? row.name ?? row.label ?? row.tagline ?? row.id);
}
export function AdminEditor({
  entity,
  initial,
  refs,
  campaignLinks,
  blogHosts,
}: {
  entity: Entity;
  initial: AdminRecord[];
  refs: References;
  campaignLinks: CampaignLinks;
  blogHosts?: string;
}) {
  const first = initial[0] ?? null;
  const [rows, setRows] = useState(initial);
  const [version, setVersion] = useState<AdminRecord | null>(first);
  const [fields, setFields] = useState(() => valuesOf(entity, first));
  const [selectedLinks, setSelectedLinks] = useState(
    () => campaignLinks[first?.id ?? ""] ?? { tools: [], cards: [] },
  );
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [issues, setIssues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  // Drag events can arrive before a React render. Keep the source synchronous.
  const dragged = useRef<string | null>(null);
  const flight = useRef(false);
  const draftVersion = useRef(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const cancelDelete = useRef<HTMLButtonElement>(null);
  const writeups = entity === "blog_cards";
  const orderable = writeups || entity === "certifications";
  const canReorder = orderable && rows.length <= 1000 && filter === "all";
  const visible = rows.filter(
    (row) => filter === "all" || (row.is_sample === true) === (filter === "samples"),
  );
  const editable = Object.keys(forms[entity].shape);
  const previewUrl = writeups
    ? allowedWriteupUrl(String(fields.url ?? "").trim(), blogHosts)
    : undefined;
  const cover = storagePath.safeParse(String(fields.cover_path ?? "").split("/"));
  const previewCover =
    cover.success && cover.data[0] !== "drafts"
      ? "/media/" + cover.data.map(encodeURIComponent).join("/")
      : undefined;
  const motif = WRITEUP_MOTIFS.find((item) => item === fields.motif) ?? "notebook";

  useEffect(() => {
    if (!dirty) return;
    const listener = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", listener);
    const signedOut = () => window.removeEventListener("beforeunload", listener);
    window.addEventListener("admin-signed-out", signedOut);
    return () => {
      signedOut();
      window.removeEventListener("admin-signed-out", signedOut);
    };
  }, [dirty]);

  function edit(name: string, value: EditorValue) {
    draftVersion.current++;
    setFields((old) => ({ ...old, [name]: value }));
    setDirty(true);
    setIssues((previous) =>
      Object.fromEntries(Object.entries(previous).filter(([key]) => key !== name)),
    );
  }
  function select(row: AdminRecord | null) {
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setVersion(row);
    const values = valuesOf(entity, row);
    if (writeups && !row && rows.length)
      values.sort_order = Math.min(1_000_000, Number(rows.at(-1)?.sort_order ?? 0) + 1);
    setFields(values);
    setDirty(false);
    setIssues({});
    setError("");
    setStatus("");
    setSelectedLinks(campaignLinks[row?.id ?? ""] ?? { tools: [], cards: [] });
    titleRef.current?.focus();
  }
  const save = useCallback(
    async (auto = false) => {
      if (flight.current) return;
      const validated = forms[entity].safeParse(fields);
      if (!validated.success) {
        if (!auto)
          setIssues(
            Object.fromEntries(
              validated.error.issues.map((issue) => [
                String(issue.path[0] ?? "form"),
                issue.message,
              ]),
            ),
          );
        return;
      }
      flight.current = true;
      setPending(true);
      setError("");
      setStatus("");
      const submitted = draftVersion.current;
      try {
        const result = await adminRequest<{ row?: AdminRecord }>("save", {
          entity,
          id: version?.id,
          updatedAt: version?.updated_at,
          fields,
        });
        if (result.issues) {
          setIssues(result.issues);
          return;
        }
        if (!result.row) throw new Error("Could not save the record.");
        const row = result.row;
        setRows((old) => {
          const updated = old.some((item) => item.id === row.id)
            ? old.map((item) => (item.id === row.id ? row : item))
            : [row, ...old];
          return entity === "blog_cards"
            ? updated.sort(
                (a, b) => Number(a.sort_order) - Number(b.sort_order) || a.id.localeCompare(b.id),
              )
            : updated;
        });
        setVersion(row);
        if (submitted === draftVersion.current) {
          setDirty(false);
          setFields(valuesOf(entity, row));
        }
        setIssues({});
        setStatus(auto ? "Draft autosaved." : "Record saved.");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to save.");
      } finally {
        flight.current = false;
        setPending(false);
      }
    },
    [entity, fields, version],
  );
  useEffect(() => {
    if (!writeups || fields.published !== false || version?.published === true || !dirty) return;
    const timer = setTimeout(() => {
      void save(true);
    }, 2200);
    return () => clearTimeout(timer);
  }, [dirty, writeups, fields.published, version?.published, save]);

  async function remove() {
    if (!version || flight.current) return;
    flight.current = true;
    setPending(true);
    setError("");
    try {
      await adminRequest("delete", { entity, id: version.id, updatedAt: version.updated_at });
      const next = rows.filter((row) => row.id !== version.id);
      setRows(next);
      setVersion(next[0] ?? null);
      setFields(valuesOf(entity, next[0] ?? null));
      setStatus("Record deleted.");
      setDirty(false);
      setIssues({});
      deleteDialog.current?.close();
      titleRef.current?.focus();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete.");
    } finally {
      flight.current = false;
      setPending(false);
    }
  }
  async function sendFile(name: string, file: File) {
    if (flight.current) return;
    flight.current = true;
    setPending(true);
    setError("");
    setStatus("");
    try {
      const result = await uploadFile(file, visibility);
      if (!result.path) throw new Error("Storage returned no object path.");
      edit(name, result.path);
      setStatus("File uploaded.");
    } catch (cause) {
      setIssues((old) => ({
        ...old,
        [name]: cause instanceof Error ? cause.message : "Upload failed.",
      }));
    } finally {
      flight.current = false;
      setPending(false);
    }
  }
  async function reorder(from: string, to: string) {
    if (from === to || flight.current || dirty || !canReorder) return;
    const next = [...rows];
    const fromIndex = next.findIndex((row) => row.id === from),
      toIndex = next.findIndex((row) => row.id === to);
    if (fromIndex < 0 || toIndex < 0) return;
    next.splice(toIndex, 0, next.splice(fromIndex, 1)[0]!);
    flight.current = true;
    setPending(true);
    setError("");
    setStatus("");
    try {
      if (writeups) {
        const { rows: ordered } = await adminRequest<{ rows: AdminRecord[] }>("reorder-writeups", {
          order: next.map(({ id, updated_at }) => ({ id, updatedAt: updated_at })),
        });
        const selected = ordered.find((row) => row.id === version?.id) ?? null;
        setRows(ordered);
        setVersion(selected);
        setFields(valuesOf(entity, selected));
        setStatus("Blog order saved.");
      } else {
        await adminRequest("reorder", { ids: next.map((row) => row.id) });
        window.location.reload();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the order.");
    } finally {
      flight.current = false;
      setPending(false);
      dragged.current = null;
    }
  }

  async function relationships() {
    if (!version || pending) return;
    setPending(true);
    setError("");
    setStatus("");
    try {
      await adminRequest("relationships", { id: version.id, ...selectedLinks });
      setStatus("Campaign links saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save campaign links.");
    } finally {
      setPending(false);
    }
  }

  function editor(name: string) {
    const value = fields[name];
    const invalid = Boolean(issues[name]);
    const onEdit = (next: EditorValue) => edit(name, next);
    const fieldId = "field-" + name;
    const common = {
      id: fieldId,
      className: fieldClass,
      "aria-invalid": invalid,
      "aria-describedby":
        [
          invalid && "issue-" + name,
          writeups && (name === "title" || name === "description") && "count-" + name,
        ]
          .filter(Boolean)
          .join(" ") || undefined,
    };
    const options =
      name === "kind"
        ? entity === "certifications"
          ? ["ctf", "professional"]
          : ["github", "linkedin", "htb", "thm", "discord", "blog", "rss", "email", "other"]
        : selectFields[name];
    if (booleanFields.has(name))
      return (
        <input
          id={fieldId}
          type="checkbox"
          className="size-6 accent-ember"
          checked={value === true}
          onChange={(event) => onEdit(event.target.checked)}
        />
      );
    if (options)
      return (
        <select
          {...common}
          value={String(value ?? "")}
          onChange={(event) => onEdit(event.target.value)}
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      );
    if (name === "writeup_blog_card_id")
      return (
        <select
          {...common}
          value={String(value ?? "")}
          onChange={(event) => onEdit(event.target.value || null)}
        >
          <option value="">No blog post</option>
          {refs.cards.map((post) => (
            <option key={post.id} value={post.id}>
              {post.label}
            </option>
          ))}
        </select>
      );
    if (listFields.has(name))
      return (
        <ListInput
          key={version?.id ?? "new"}
          {...common}
          value={Array.isArray(value) ? value : []}
          change={(arr) => onEdit(arr.length || name !== "email_fragments" ? arr : null)}
        />
      );
    if (longFields.has(name))
      return (
        <textarea
          {...common}
          value={String(value ?? "")}
          rows={3}
          maxLength={writeups && name === "description" ? 160 : undefined}
          onChange={(event) => onEdit(event.target.value || null)}
        />
      );
    return (
      <input
        {...common}
        value={String(value ?? "")}
        maxLength={
          writeups && name === "title" ? 80 : writeups && name === "url" ? 2048 : undefined
        }
        onBlur={
          writeups && name === "url"
            ? () => {
                if (fields.url && !previewUrl)
                  setIssues((old) => ({
                    ...old,
                    url: "Use an HTTPS article URL on an approved blog host.",
                  }));
              }
            : undefined
        }
        min={name === "confidence" ? 1 : undefined}
        max={name === "confidence" ? 5 : undefined}
        type={numberFields.has(name) ? "number" : dateFields.has(name) ? "date" : "text"}
        onChange={(event) =>
          onEdit(
            event.target.value === ""
              ? null
              : numberFields.has(name)
                ? Number(event.target.value)
                : event.target.value,
          )
        }
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
      <section aria-label="Records" className="flex min-w-0 flex-col items-start gap-3">
        {(entity !== "profile" || !rows.length) && (
          <Button size="sm" variant="secondary" onClick={() => select(null)} disabled={pending}>
            New record
          </Button>
        )}
        <label className="flex w-full flex-col gap-1 text-sm font-medium">
          Sample filter
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className={fieldClass}
          >
            <option value="all">All records</option>
            <option value="samples">Sample records</option>
            <option value="owner">Owner records</option>
          </select>
        </label>
        {orderable && filter !== "all" && (
          <p className="text-sm text-ink-muted">Show all records to change their order.</p>
        )}
        {orderable && rows.length > 1000 && (
          <p className="text-sm text-ink-muted">
            Use the sort order field for catalogs over 1,000 records.
          </p>
        )}
        {visible.length === 0 && (
          <EmptyState
            title={rows.length ? "No matching records" : "No records yet"}
            description={
              rows.length
                ? "Choose a different sample filter to see more records."
                : "Add a record to start this collection."
            }
          />
        )}
        <ul className="flex w-full flex-col gap-2">
          {visible.map((row, index) => (
            <li
              className="flex flex-col items-start gap-1 rounded-sm border border-line bg-surface p-2 wrap-anywhere"
              key={row.id}
              draggable={canReorder && !dirty && !pending}
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", row.id);
                event.dataTransfer.effectAllowed = "move";
                dragged.current = row.id;
              }}
              onDragEnd={() => {
                dragged.current = null;
              }}
              onDragOver={(event) => {
                if (dragged.current) event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragged.current) void reorder(dragged.current, row.id);
              }}
            >
              <Button
                size="sm"
                variant={version?.id === row.id ? "primary" : "ghost"}
                aria-pressed={version?.id === row.id}
                disabled={pending}
                onClick={() => select(row)}
              >
                {title(row)}
              </Button>
              <div className="flex flex-wrap items-center gap-1.5 px-1.5">
                <Chip>
                  {(writeups ? row.published : row.is_public) === true ? "Published" : "Draft"}
                </Chip>
                {row.is_sample && <Chip tone="ember">Sample</Chip>}
              </div>
              {canReorder && (
                <div className="flex flex-wrap gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={pending || dirty || index === 0}
                    onClick={() => void reorder(row.id, rows[index - 1]!.id)}
                    aria-label={"Move " + title(row) + " up"}
                  >
                    Up
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={pending || dirty || index === rows.length - 1}
                    onClick={() => void reorder(row.id, rows[index + 1]!.id)}
                    aria-label={"Move " + title(row) + " down"}
                  >
                    Down
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
      <div className="flex min-w-0 flex-col gap-6">
        <div
          className={
            writeups ? "grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.84fr)]" : ""
          }
        >
          <form
            data-admin-unsaved={dirty || undefined}
            onSubmit={(event: FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              void save();
            }}
            className="flex min-w-0 flex-col items-start gap-5"
          >
            <h2 ref={titleRef} tabIndex={-1} className="font-serif text-2xl">
              {version ? "Edit record" : "New record"}
            </h2>
            {dirty && <p className="text-sm text-ink-muted">Unsaved changes</p>}
            {editable.some((name) => assetFields.has(name)) && (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-6 accent-ember"
                  checked={visibility === "public"}
                  onChange={(event) => setVisibility(event.target.checked ? "public" : "private")}
                />{" "}
                Upload media to the public bucket
              </label>
            )}
            <fieldset className="grid w-full min-w-0 gap-4">
              <legend className="sr-only">{entityLabels[entity]} fields</legend>
              {editable.map((name) => (
                <div className="flex min-w-0 flex-col gap-1" key={name}>
                  <label className="font-medium" htmlFor={"field-" + name}>
                    {label(name)}
                  </label>
                  {editor(name)}
                  {writeups && (name === "title" || name === "description") && (
                    <p id={"count-" + name} className="text-sm text-ink-muted">
                      {String(fields[name] ?? "").length} / {name === "title" ? 80 : 160} characters
                    </p>
                  )}
                  {assetFields.has(name) && (
                    <div
                      className="rounded-sm border border-line p-3"
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        const file = event.dataTransfer.files[0];
                        if (file) void sendFile(name, file);
                      }}
                    >
                      <label className="flex flex-col gap-2 text-sm">
                        Upload or drop {label(name).toLowerCase()}
                        <input
                          className={fieldClass}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,video/mp4"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = "";
                            if (file) void sendFile(name, file);
                          }}
                        />
                      </label>
                    </div>
                  )}
                  {issues[name] && (
                    <p id={"issue-" + name} role="alert" className="text-sm text-danger">
                      {issues[name]}
                    </p>
                  )}
                </div>
              ))}
            </fieldset>
            {issues.form && (
              <p role="alert" className="text-danger">
                {issues.form}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" loading={pending}>
                Save record
              </Button>
              {version && (
                <Button
                  variant="secondary"
                  disabled={pending}
                  aria-haspopup="dialog"
                  onClick={() => {
                    setError("");
                    deleteDialog.current?.showModal();
                    cancelDelete.current?.focus();
                  }}
                >
                  Delete record
                </Button>
              )}
            </div>
          </form>
          {writeups && (
            <section
              aria-label="Card preview"
              className="flex min-w-0 flex-col gap-3 xl:sticky xl:top-5"
            >
              <h2 className="font-serif text-xl">Card preview</h2>
              <p className="text-sm text-ink-muted">
                {fields.published ? "Published" : "Draft"}
                {dirty ? " · Unsaved changes" : ""}
              </p>
              <WriteupCard
                preview
                title={String(fields.title ?? "") || "Blog post title"}
                description={
                  String(fields.description ?? "") || "The article summary appears here."
                }
                cover={previewCover}
                motif={motif}
                tag={typeof fields.tag === "string" ? fields.tag : null}
                url={previewUrl}
                sample={fields.is_sample === true}
              />
              {cover.success && cover.data[0] === "drafts" && (
                <p className="text-sm text-ink-muted">
                  This cover is private. The preview shows the selected motif.
                </p>
              )}
            </section>
          )}
        </div>
        <dialog
          ref={deleteDialog}
          aria-label="Confirm deletion"
          aria-describedby="delete-record-description"
          className="m-auto w-[min(90vw,24rem)] rounded-md border border-line-strong bg-surface p-5 text-ink shadow-lg backdrop:bg-overlay"
          onCancel={(event) => {
            if (pending) event.preventDefault();
          }}
        >
          <div className="flex flex-col gap-3">
            <p id="delete-record-description">Delete this record permanently?</p>
            <div className="flex flex-wrap gap-3">
              <Button
                ref={cancelDelete}
                variant="secondary"
                disabled={pending}
                onClick={() => deleteDialog.current?.close()}
              >
                Cancel
              </Button>
              <Button onClick={remove} loading={pending}>
                Confirm deletion
              </Button>
            </div>
            {error && (
              <p role="alert" className="text-danger">
                {error}
              </p>
            )}
          </div>
        </dialog>
        {status && <p role="status">{status}</p>}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        {entity === "campaigns" && version && (
          <div className="flex flex-col items-start gap-3">
            <h2 className="font-serif text-xl">Campaign links</h2>
            {(["tools", "cards"] as const).map((key) => (
              <label key={key} className="w-full">
                {key === "tools" ? "Related tools" : "Related blog posts"}
                <select
                  className={fieldClass}
                  multiple
                  value={selectedLinks[key]}
                  onChange={(event) => {
                    const selected = Array.from(event.target.selectedOptions, (item) => item.value);
                    setSelectedLinks((old) => ({ ...old, [key]: selected }));
                  }}
                >
                  {refs[key].map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <Button size="sm" variant="secondary" onClick={relationships} loading={pending}>
              Save campaign links
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ListInput({
  value,
  change,
  ...props
}: { value: string[]; change: (items: string[]) => void } & React.ComponentProps<"textarea">) {
  const [raw, setRaw] = useState(() => value.join("\n"));
  return (
    <textarea
      {...props}
      rows={3}
      value={raw}
      onChange={(event) => {
        setRaw(event.target.value);
        change(
          event.target.value
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}

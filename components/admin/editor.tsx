"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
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
  posts: { id: string; label: string }[];
};
type CampaignLinks = Record<string, { tools: string[]; posts: string[] }>;
const labels: Record<string, string> = {
  content_md: "Markdown",
  long_description_md: "Long description",
  is_public: "Public visibility",
  is_sample: "Sample content",
  published_at: "Publication time (UTC)",
  image_alt: "Image alternative text",
  url: "URL",
  repo_url: "Repository URL",
  verify_url: "Verification URL",
  writeup_post_id: "Linked writeup",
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
function dateValue(value: EditorValue | undefined) {
  if (!value || typeof value !== "string") return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 16);
}
function TimeField({
  value,
  edit,
  invalid,
  id,
}: {
  value: EditorValue | undefined;
  edit: (value: EditorValue) => void;
  invalid: boolean;
  id: string;
}) {
  return (
    <input
      className={fieldClass}
      id={id}
      aria-describedby={invalid ? "issue-published_at" : undefined}
      type="datetime-local"
      value={dateValue(value)}
      aria-invalid={invalid}
      onChange={(event) =>
        edit(event.target.value ? new Date(event.target.value + "Z").toISOString() : null)
      }
    />
  );
}

export function AdminEditor({
  entity,
  initial,
  refs,
  campaignLinks,
}: {
  entity: Entity;
  initial: AdminRecord[];
  refs: References;
  campaignLinks: CampaignLinks;
}) {
  const first = initial[0] ?? null;
  const [rows, setRows] = useState(initial);
  const [version, setVersion] = useState<AdminRecord | null>(first);
  const [fields, setFields] = useState(() => valuesOf(entity, first));
  const [selectedLinks, setSelectedLinks] = useState(
    () => campaignLinks[first?.id ?? ""] ?? { tools: [], posts: [] },
  );
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [issues, setIssues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [dragged, setDragged] = useState<string | null>(null);
  const flight = useRef(false);
  const draftVersion = useRef(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const cancelDelete = useRef<HTMLButtonElement>(null);
  const editable = Object.keys(forms[entity].shape);

  useEffect(() => {
    if (!dirty) return;
    const listener = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", listener);
    return () => window.removeEventListener("beforeunload", listener);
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
    setFields(valuesOf(entity, row));
    setDirty(false);
    setIssues({});
    setError("");
    setStatus("");
    setSelectedLinks(campaignLinks[row?.id ?? ""] ?? { tools: [], posts: [] });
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
        setRows((old) =>
          old.some((item) => item.id === row.id)
            ? old.map((item) => (item.id === row.id ? row : item))
            : [row, ...old],
        );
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
    if (entity !== "posts" || fields.status !== "draft" || !dirty) return;
    const timer = setTimeout(() => {
      void save(true);
    }, 2200);
    return () => clearTimeout(timer);
  }, [dirty, entity, fields.status, save]);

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
    if (from === to || flight.current) return;
    const next = [...rows];
    const fromIndex = next.findIndex((row) => row.id === from),
      toIndex = next.findIndex((row) => row.id === to);
    if (fromIndex < 0 || toIndex < 0) return;
    next.splice(toIndex, 0, next.splice(fromIndex, 1)[0]!);
    flight.current = true;
    setPending(true);
    setError("");
    try {
      await adminRequest("reorder", { ids: next.map((row) => row.id) });
      setRows(next);
      setStatus("Certificate order saved.");
      window.location.reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reorder the certificates.");
    } finally {
      flight.current = false;
      setPending(false);
      setDragged(null);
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
      "aria-describedby": invalid ? "issue-" + name : undefined,
    };
    const options =
      name === "kind"
        ? entity === "certifications"
          ? ["ctf", "professional"]
          : ["github", "linkedin", "htb", "thm", "discord", "blog", "rss", "email", "other"]
        : name === "status" && entity !== "posts"
          ? undefined
          : selectFields[name];
    if (booleanFields.has(name))
      return (
        <input
          id={fieldId}
          type="checkbox"
          className="size-6"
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
    if (name === "published_at")
      return <TimeField id={fieldId} value={value} edit={onEdit} invalid={invalid} />;
    if (name === "writeup_post_id")
      return (
        <select
          {...common}
          value={String(value ?? "")}
          onChange={(event) => onEdit(event.target.value || null)}
        >
          <option value="">No writeup</option>
          {refs.posts.map((post) => (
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
          rows={name === "content_md" ? 12 : 3}
          onChange={(event) => onEdit(event.target.value || null)}
        />
      );
    return (
      <input
        {...common}
        value={String(value ?? "")}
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
        {rows.length === 0 && <p>No records yet.</p>}
        <ul className="flex w-full flex-col gap-2">
          {rows.map((row, index) => (
            <li
              className="flex flex-col items-start gap-1 rounded-sm border border-line bg-surface p-2 wrap-anywhere"
              key={row.id}
              draggable={entity === "certifications" && !dirty}
              onDragStart={() => setDragged(row.id)}
              onDragOver={(event) => {
                if (dragged) event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragged) void reorder(dragged, row.id);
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
              {entity === "certifications" && (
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
        <form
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
                className="size-6"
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
        {entity === "posts" && (
          <section
            aria-label="Live Markdown preview"
            className="w-full rounded-md border border-line bg-surface p-5 wrap-anywhere"
          >
            <h2 className="font-serif text-xl">Live Markdown preview</h2>
            <div className="max-w-[68ch]">
              <ReactMarkdown
                skipHtml
                remarkPlugins={[remarkGfm]}
                components={{ img: ({ alt }) => <span>{alt ?? "Image"}</span> }}
              >
                {String(fields.content_md ?? "")}
              </ReactMarkdown>
            </div>
          </section>
        )}
        {entity === "campaigns" && version && (
          <div className="flex flex-col items-start gap-3">
            <h2 className="font-serif text-xl">Campaign links</h2>
            {(["tools", "posts"] as const).map((key) => (
              <label key={key} className="w-full">
                {key === "tools" ? "Related tools" : "Related posts"}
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

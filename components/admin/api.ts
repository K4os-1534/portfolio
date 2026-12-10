export interface Reply {
  error?: string;
  issues?: Record<string, string>;
}
export async function adminRequest<T>(operation: string, payload: unknown = {}) {
  const response = await fetch("/api/admin/" + operation, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = (await response.json()) as T & Reply;
  if (!response.ok) throw new Error(result.error ?? "The request could not be completed.");
  return result;
}
export async function uploadFile(file: File, visibility: "public" | "private" | "cv") {
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "X-Asset-Visibility": visibility,
    },
    body: file,
  });
  const data = (await response.json()) as Reply & { path?: string };
  if (!response.ok) throw new Error(data.error ?? "The file could not be uploaded.");
  return data;
}
export const fieldClass =
  "tab-target w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-ink";

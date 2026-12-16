import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import { PDFDocument, PDFDict, PDFArray, PDFName, PDFRef, type PDFObject } from "pdf-lib";
import { InputError, readBody } from "./request";
import { type AdminClient, invalidatePublic } from "./content";

const megabyte = 1024 * 1024;
const bannedPdf = new Set([
  "/OpenAction",
  "/AA",
  "/JS",
  "/JavaScript",
  "/Launch",
  "/EmbeddedFiles",
  "/EmbeddedFile",
  "/SubmitForm",
  "/RichMedia",
  "/XFA",
]);
function inspectPdf(object: PDFObject, seen: Set<PDFObject>) {
  if (seen.has(object) || object instanceof PDFRef) return;
  seen.add(object);
  if (object instanceof PDFName && bannedPdf.has(object.asString()))
    throw new InputError("Active PDF content is not accepted.", 415);
  if (object instanceof PDFDict)
    for (const [name, value] of object.entries()) {
      inspectPdf(name, seen);
      inspectPdf(value, seen);
    }
  if (object instanceof PDFArray)
    for (let i = 0; i < object.size(); i++) {
      const child = object.get(i);
      if (child) inspectPdf(child, seen);
    }
}

export async function cleanPdf(input: Buffer) {
  if (input.length > 5 * megabyte) throw new InputError("PDF exceeds 5 MiB.", 413);
  if (input.subarray(0, 5).toString() !== "%PDF-")
    throw new InputError("The file is not a PDF.", 415);
  try {
    const source = await PDFDocument.load(input, {
      updateMetadata: false,
      throwOnInvalidObject: true,
    });
    if (source.getPageCount() < 1 || source.getPageCount() > 25)
      throw new InputError("A CV must have 1–25 pages.");
    const seen = new Set<PDFObject>();
    for (const [, object] of source.context.enumerateIndirectObjects()) inspectPdf(object, seen);
    const result = await PDFDocument.create({ updateMetadata: false });
    for (const page of source.getPages()) page.node.delete(PDFName.of("Annots"));
    for (const page of await result.copyPages(source, source.getPageIndices()))
      result.addPage(page);
    const output = Buffer.from(
      await result.save({ addDefaultPage: false, updateFieldAppearances: false }),
    );
    if (output.length > 5 * megabyte) throw new InputError("Processed PDF exceeds 5 MiB.", 413);
    return output;
  } catch (error) {
    if (error instanceof InputError) throw error;
    throw new InputError("The PDF could not be safely opened.", 415);
  }
}

export async function cleanImage(input: Buffer, mime: string) {
  if (input.length > 10 * megabyte) throw new InputError("Image exceeds 10 MiB.", 413);
  const png = input.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = input[0] === 255 && input[1] === 216 && input[2] === 255;
  const webp =
    input.toString("ascii", 0, 4) === "RIFF" && input.toString("ascii", 8, 12) === "WEBP";
  if (!(
    (mime === "image/png" && png) ||
    (mime === "image/jpeg" && jpeg) ||
    (mime === "image/webp" && webp)
  ))
    throw new InputError("Use a PNG, JPEG or WebP image with matching file contents.", 415);
  try {
    return await sharp(input, { limitInputPixels: 24_000_000, failOn: "error" })
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    throw new InputError("The image could not be decoded.", 415);
  }
}

export async function upload(client: AdminClient, request: Request) {
  const mime = request.headers.get("content-type")?.split(";")[0];
  const visibility = request.headers.get("x-asset-visibility");
  if (visibility !== "private" && visibility !== "public" && visibility !== "cv")
    throw new InputError("Choose the type of upload.");
  const id = randomUUID();
  if (visibility === "cv") {
    if (mime !== "application/pdf") throw new InputError("Use a PDF.", 415);
    const bytes = await cleanPdf(await readBody(request, 5 * megabyte));
    const path = "versions/" + id + ".pdf";
    const bucket = client.storage.from("portfolio-cv");
    const uploaded = await bucket.upload(path, bytes, { contentType: "application/pdf" });
    if (uploaded.error) throw new InputError("The CV could not be stored.", 503);
    const { data, error } = await client
      .from("cv_versions")
      .insert({
        id,
        label: "CV version " + new Date().toISOString().slice(0, 16).replace("T", " "),
        object_path: path,
        sha256: createHash("sha256").update(bytes).digest("hex"),
      })
      .select("*")
      .single();
    if (error) {
      await bucket.remove([path]);
      throw new InputError("The CV version could not be saved.", 503);
    }
    return { version: data };
  }
  const input = await readBody(request, 10 * megabyte);
  const video =
    mime === "video/mp4" && input.length >= 16 && input.toString("ascii", 4, 8) === "ftyp";
  const bytes = video ? input : await cleanImage(input, mime ?? "");
  const directory = visibility === "public" ? "uploads" : "drafts";
  const path = directory + "/" + id + (video ? ".mp4" : ".webp");
  const bucket = visibility === "public" ? "portfolio-public" : "portfolio-drafts";
  const result = await client.storage
    .from(bucket)
    .upload(path, bytes, { contentType: video ? "video/mp4" : "image/webp" });
  if (result.error) throw new InputError("The media file could not be stored.", 503);
  if (visibility === "public") invalidatePublic();
  return { path };
}

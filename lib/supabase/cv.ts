import { cacheLife, cacheTag } from "next/cache";
import { serviceClient } from "@/lib/admin/session";
import { PUBLIC_CONTENT_TAG, sampleMode } from "./public";

export async function getCvSource() {
  if (process.env.SUPABASE_SECRET_KEY && !sampleMode()) {
    const { data, error } = await serviceClient()
      .from("cv_versions")
      .select("object_path,sha256")
      .eq("active", true)
      .maybeSingle();
    if (error) throw new Error("CV unavailable.");
    if (data) return { key: data.object_path, checksum: data.sha256 };
  }
  return {
    key: process.env.PORTFOLIO_PUBLIC_CV_PATH,
    checksum: process.env.PORTFOLIO_PUBLIC_CV_SHA256,
  };
}

export async function hasSampleCv() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(PUBLIC_CONTENT_TAG);
  try {
    return !(await getCvSource()).key;
  } catch {
    return false;
  }
}

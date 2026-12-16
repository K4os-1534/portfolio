import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../supabase/types/database";

/** Public-key client. Authenticated requests use the signed-in user's session and RLS. */
export function createPortfolioClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("The public Supabase URL and publishable key are required.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

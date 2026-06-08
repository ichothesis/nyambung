import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client using the service-role key. Service role bypasses
 * RLS, so this must NEVER be imported into client components. We only read
 * today's published puzzle through it (see getTodayPuzzle), never exposing
 * arbitrary/future rows to the browser.
 *
 * Returns null when env vars are absent so the app can fall back to the local
 * sample puzzle (frictionless local dev with no Supabase project).
 */
export function getServerSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

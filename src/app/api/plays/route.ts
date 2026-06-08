import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Log an anonymous play result. No PII — just the puzzle date, win/loss, and
 * mistake count. Uses the anon key so the insert is governed by the
 * "anon can insert plays" RLS policy. Returns 200 even on failure so the
 * client's fire-and-forget call never surfaces an error.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { puzzle_date, won, mistakes } = (body ?? {}) as Record<string, unknown>;

  const valid =
    typeof puzzle_date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(puzzle_date) &&
    typeof won === "boolean" &&
    typeof mistakes === "number" &&
    Number.isFinite(mistakes) &&
    mistakes >= 0 &&
    mistakes <= 4;

  if (!valid) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    // Analytics disabled (no Supabase configured) — silently accept.
    return NextResponse.json({ logged: false });
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false },
  });

  const { error } = await supabase.from("plays").insert({
    puzzle_date,
    won,
    mistakes: Math.round(mistakes as number),
  });

  if (error) {
    console.error("[/api/plays] insert failed:", error.message);
    return NextResponse.json({ logged: false });
  }
  return NextResponse.json({ logged: true });
}

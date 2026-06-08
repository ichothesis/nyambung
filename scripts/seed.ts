/**
 * Seed puzzles into Supabase from a local JSON file.
 *
 *   npm run seed                 # uses scripts/puzzles.json
 *   npm run seed path/to.json    # custom file
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import WebSocket from "ws";

// supabase-js spins up a Realtime client that needs a global WebSocket; Node < 22
// has none. We don't use realtime, but the client constructs one — so polyfill it.
(globalThis as unknown as { WebSocket?: unknown }).WebSocket ??= WebSocket;

config({ path: ".env.local" });

interface SeedGroup {
  difficulty: number;
  name: string;
  words: string[];
}
interface SeedPuzzle {
  puzzle_date: string;
  is_published?: boolean;
  groups: SeedGroup[];
}

function fail(msg: string): never {
  console.error(`\x1b[31m✗ ${msg}\x1b[0m`);
  process.exit(1);
}

function validate(puzzles: SeedPuzzle[]) {
  if (!Array.isArray(puzzles)) fail("Top-level JSON must be an array of puzzles.");
  const seenDates = new Set<string>();
  puzzles.forEach((p, i) => {
    const tag = `puzzle[${i}] (${p.puzzle_date ?? "?"})`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.puzzle_date))
      fail(`${tag}: puzzle_date must be "YYYY-MM-DD".`);
    if (seenDates.has(p.puzzle_date)) fail(`${tag}: duplicate puzzle_date.`);
    seenDates.add(p.puzzle_date);
    if (!Array.isArray(p.groups) || p.groups.length !== 4)
      fail(`${tag}: must have exactly 4 groups.`);
    const diffs = new Set<number>();
    const words = new Set<string>();
    for (const g of p.groups) {
      if (![1, 2, 3, 4].includes(g.difficulty))
        fail(`${tag}: difficulty must be 1–4 (got ${g.difficulty}).`);
      if (diffs.has(g.difficulty))
        fail(`${tag}: difficulty ${g.difficulty} used more than once.`);
      diffs.add(g.difficulty);
      if (!g.name || typeof g.name !== "string")
        fail(`${tag}: group missing a name.`);
      if (!Array.isArray(g.words) || g.words.length !== 4)
        fail(`${tag}: "${g.name}" must have exactly 4 words.`);
      for (const w of g.words) {
        if (words.has(w)) fail(`${tag}: word "${w}" appears more than once.`);
        words.add(w);
      }
    }
  });
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey)
    fail(
      "Missing env. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local."
    );

  const file = process.argv[2] ?? "scripts/puzzles.json";
  let puzzles: SeedPuzzle[];
  try {
    puzzles = JSON.parse(readFileSync(resolve(file), "utf8"));
  } catch (e) {
    fail(`Could not read/parse ${file}: ${(e as Error).message}`);
  }

  validate(puzzles!);

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  const rows = puzzles!.map((p) => ({
    puzzle_date: p.puzzle_date,
    groups: p.groups,
    is_published: p.is_published ?? false,
  }));

  const { data, error } = await supabase
    .from("puzzles")
    .upsert(rows, { onConflict: "puzzle_date" })
    .select("puzzle_date, is_published");

  if (error) fail(`Upsert failed: ${error.message}`);

  console.log(`\x1b[32m✓ Seeded ${data?.length ?? 0} puzzle(s):\x1b[0m`);
  for (const r of data ?? []) {
    const flag = r.is_published ? "published" : "draft";
    console.log(`  • ${r.puzzle_date}  [${flag}]`);
  }
}

main().catch((e) => fail(e.message));

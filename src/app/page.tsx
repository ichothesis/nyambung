import GameClient from "@/components/GameClient";
import { getTodayPuzzle } from "@/lib/puzzle-server";

// Today's puzzle depends on the current WIB date, so render per-request
// (never statically cache across the midnight boundary).
export const dynamic = "force-dynamic";

export default async function Home() {
  const puzzle = await getTodayPuzzle();
  return <GameClient puzzle={puzzle} />;
}

/**
 * Runs once on server startup (Next.js instrumentation hook).
 * supabase-js constructs a Realtime client that needs a global WebSocket;
 * Node < 22 doesn't provide one, so polyfill it before any Supabase call.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const g = globalThis as unknown as { WebSocket?: unknown };
  if (typeof g.WebSocket === "undefined") {
    const { default: WebSocket } = await import("ws");
    g.WebSocket = WebSocket;
  }
}

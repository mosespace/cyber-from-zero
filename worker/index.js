// The site is plain static files. This Worker serves them and adds one small thing: a live count of
// how many people have the site open right now. It needs no accounts and stores nothing about anyone.
//
// How it works: each open page connects a WebSocket to /api/presence. A single Durable Object
// (the "room") counts the open connections and tells everyone the number. When a page closes, the
// connection ends and the count drops. There is no database, no cookie and no user id.
import { DurableObject } from "cloudflare:workers";

const ROOM = "global";
const MAX_PER_VISITOR = 4; // a person with many tabs, or someone trying to inflate the number, stops counting here
const SHARE_EVERY_MS = 2000; // the count is shared at most every 2 seconds, however many people come and go

/** A short one-way fingerprint of the network address, kept only in memory while the page is open. */
async function fingerprint(ip) {
  const bytes = new TextEncoder().encode(`cfz-presence:${ip}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)]
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export class Presence extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Answer heartbeats without waking the object up, which keeps it cheap.
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  /** Only connections that are really open. One that is closing may still be listed for a moment. */
  open() {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === WebSocket.OPEN);
  }

  count() {
    return this.open().length;
  }

  async fetch(request) {
    const visitor = request.headers.get("x-visitor") ?? "unknown";
    const same = this.open().filter((ws) => ws.deserializeAttachment()?.visitor === visitor).length;
    if (same >= MAX_PER_VISITOR) return new Response("Too many open pages", { status: 429 });

    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ visitor });
    server.send(JSON.stringify({ type: "count", n: this.count() })); // the newcomer hears the number straight away
    await this.scheduleShare();
    return new Response(null, { status: 101, webSocket: client });
  }

  async scheduleShare() {
    if ((await this.ctx.storage.getAlarm()) === null)
      await this.ctx.storage.setAlarm(Date.now() + SHARE_EVERY_MS);
  }

  async alarm() {
    const message = JSON.stringify({ type: "count", n: this.count() });
    for (const ws of this.open()) {
      try {
        ws.send(message);
      } catch {}
    }
  }

  async webSocketClose(ws, code) {
    try {
      ws.close(code && code !== 1005 ? code : 1000, "bye"); // 1005 means "no code" and cannot be sent back
    } catch {}
    await this.scheduleShare();
  }

  async webSocketError() {
    await this.scheduleShare();
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/presence") return env.ASSETS.fetch(request); // everything else is a normal file

    if (request.headers.get("Upgrade") !== "websocket")
      return new Response("This address is for live connections only.", { status: 426 });
    const origin = request.headers.get("Origin");
    if (origin && new URL(origin).host !== url.host)
      return new Response("Not allowed", { status: 403 });

    const headers = new Headers(request.headers);
    headers.set(
      "x-visitor",
      await fingerprint(request.headers.get("CF-Connecting-IP") ?? "unknown"),
    );
    const room = env.PRESENCE.get(env.PRESENCE.idFromName(ROOM));
    return room.fetch(new Request(request, { headers }));
  },
};

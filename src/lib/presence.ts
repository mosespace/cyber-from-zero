"use client";

import { useSyncExternalStore } from "react";

/**
 * A live count of how many people have the site open, with no accounts and no tracking.
 * One connection is shared by everything on the page. It only stays open while the tab is visible,
 * so a tab left in the background does not count. If the count is not available (development,
 * offline, or the server is down) the value stays null and nothing is shown. We never invent a number.
 */

let count: number | null = null;
let socket: WebSocket | null = null;
let retry: ReturnType<typeof setTimeout> | undefined;
let beat: ReturnType<typeof setInterval> | undefined;
let failures = 0;
let started = false;
const listeners = new Set<() => void>();

const set = (n: number | null) => {
  if (n === count) return;
  count = n;
  listeners.forEach((l) => l());
};

function open() {
  if (socket || document.visibilityState !== "visible" || !navigator.onLine) return;
  const url = `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/presence`;
  const ws = new WebSocket(url);
  socket = ws;
  ws.onopen = () => {
    failures = 0;
    beat = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send("ping"), 30_000);
  };
  ws.onmessage = (e) => {
    try {
      const m = JSON.parse(e.data);
      if (m.type === "count" && Number.isInteger(m.n)) set(m.n);
    } catch {} // "pong" replies are not JSON
  };
  ws.onclose = () => {
    clearInterval(beat);
    if (socket === ws) socket = null;
    set(null);
    if (document.visibilityState !== "visible" || failures >= 6) return; // give up quietly
    // wait a little longer after each failure: 2s, 4s, 8s ... up to a minute
    retry = setTimeout(open, Math.min(60_000, 2000 * 2 ** failures++));
  };
}

function close() {
  clearTimeout(retry);
  const ws = socket;
  socket = null;
  clearInterval(beat);
  ws?.close();
  set(null);
}

function start() {
  if (started || process.env.NODE_ENV !== "production") return;
  started = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      failures = 0;
      open();
    } else close();
  });
  window.addEventListener("online", open);
  window.addEventListener("pagehide", close);
  open();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  start();
  return () => listeners.delete(cb);
}

/** How many people have the site open right now, or null when we do not know. */
export function useLiveCount(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => count,
    () => null,
  );
}

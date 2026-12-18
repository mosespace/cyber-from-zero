"use client";

import { useEffect, useState } from "react";

type Progress = { done: number; total: number; failed: number };

/** Saves every lesson, lab and cheat sheet in the browser so the course works without internet. */
export default function OfflineDownload({ urls }: { urls: string[] }) {
  const [supported, setSupported] = useState(true);
  const [p, setP] = useState<Progress | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return setSupported(false);
    const on = (e: MessageEvent) => {
      if (e.data?.type === "CACHE_PROGRESS") setP(e.data);
    };
    navigator.serviceWorker.addEventListener("message", on);
    return () => navigator.serviceWorker.removeEventListener("message", on);
  }, []);

  async function start() {
    const reg = await navigator.serviceWorker.ready;
    setP({ done: 0, total: urls.length, failed: 0 });
    reg.active?.postMessage({ type: "CACHE_URLS", urls });
  }

  const running = p !== null && p.done < p.total;
  const finished = p !== null && p.done >= p.total;

  if (!supported)
    return <p className="backup-note">This browser cannot save the course for offline use.</p>;
  if (process.env.NODE_ENV !== "production")
    return <p className="backup-note">Offline mode is only active in the production build.</p>;

  return (
    <>
      <p className="backup-note">
        Save all lessons, labs and cheat sheets in this browser, so you can read them without
        internet. Narration audio still needs a connection.
      </p>
      <button className="btn small" onClick={start} disabled={running}>
        {running
          ? `Saving… ${p.done}/${p.total}`
          : finished
            ? "Update offline copy"
            : "Download for offline"}
      </button>
      <p role="status" className="backup-note">
        {finished &&
          (p.failed
            ? `Saved ${p.total - p.failed} of ${p.total} pages. Try again when you are online.`
            : `Done. All ${p.total} pages are ready offline.`)}
      </p>
    </>
  );
}

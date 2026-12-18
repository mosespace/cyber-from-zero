"use client";

import { useLiveCount } from "@/lib/presence";

/** A small calm "N learning now" note. Shows nothing until the count is known. */
export default function LivePill({ className = "" }: { className?: string }) {
  const n = useLiveCount();
  if (n === null) return null;
  return (
    <span className={`live-pill ${className}`} title="People with this site open right now">
      <i aria-hidden />
      <b>{n.toLocaleString()}</b> learning now
    </span>
  );
}

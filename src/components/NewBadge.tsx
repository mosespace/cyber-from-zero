"use client";

import { useSyncExternalStore } from "react";

const DAYS = 30;
const none = () => () => {};

/** A small "New" tag for content added in the last 30 days. Set it with `added: YYYY-MM-DD` in the front matter. */
export default function NewBadge({ added }: { added?: string }) {
  // The server renders nothing, so a stale build never shows an old "New". The browser decides using today's date.
  const isNew = useSyncExternalStore(
    none,
    () => {
      const t = added ? Date.parse(added) : NaN;
      return !Number.isNaN(t) && Date.now() - t < DAYS * 86_400_000;
    },
    () => false,
  );
  return isNew ? <span className="new-tag">New</span> : null;
}

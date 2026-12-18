"use client";

import { useEffect, useState } from "react";
import { setNote, toggleSaved, useStore } from "@/lib/store";

/** Save-for-later button and a private notes box for one lesson. Stored only in this browser. */
export default function LessonTools({ id }: { id: string }) {
  const { notes, saved } = useStore();
  const isSaved = saved.includes(id);
  const stored = notes[id] ?? "";
  const [text, setText] = useState(stored);
  const [status, setStatus] = useState("");

  // Pick up the saved note once the browser data has loaded (or after a restore).
  useEffect(() => setText(stored), [stored]);

  // Save a moment after the learner stops typing.
  useEffect(() => {
    if (text === stored) return;
    const t = setTimeout(() => {
      setNote(id, text);
      setStatus("Saved");
    }, 600);
    return () => clearTimeout(t);
  }, [text, stored, id]);

  return (
    <section className="lesson-tools pop" aria-label="Your notes">
      <div className="lt-head">
        <h2>My notes</h2>
        <button
          className={`btn small ${isSaved ? "sun" : ""}`}
          onClick={() => toggleSaved(id)}
          aria-pressed={isSaved}
        >
          {isSaved ? "★ Saved for later" : "☆ Save for later"}
        </button>
      </div>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setStatus("");
        }}
        maxLength={5000}
        rows={4}
        placeholder="Write what you want to remember, in your own words."
        aria-label="Your notes for this lesson"
      />
      <small role="status">{status || "Only saved in this browser."}</small>
    </section>
  );
}

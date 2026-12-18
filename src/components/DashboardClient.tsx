"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  computeBadges,
  exportProgress,
  importProgress,
  levelOf,
  rememberBadges,
  resetAll,
  streakOf,
  todayKey,
  useStore,
  XP_PER_LEVEL,
  type ModuleIds,
} from "@/lib/store";
import { Circle, Flame, Square, Star, Triangle } from "./shapes";
import ModuleIcon from "./ModuleIcon";
import OfflineDownload from "./OfflineDownload";
import ProgressBar from "./ProgressBar";

const SHAPES = { circle: Circle, star: Star, tri: Triangle, square: Square };

export default function DashboardClient({
  modules,
  titles,
  offlineUrls,
}: {
  modules: ModuleIds[];
  titles: Record<string, string>;
  offlineUrls: string[];
}) {
  const s = useStore();
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const noted = Object.keys(s.notes).filter((id) => titles[id]);
  const mine = [...new Set([...s.saved, ...noted])].filter((id) => titles[id]);

  function download() {
    const url = URL.createObjectURL(new Blob([exportProgress()], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `cyber-from-zero-backup-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg("Backup downloaded.");
  }
  async function restore(file?: File) {
    if (!file) return;
    const err = file.size > 1_000_000 ? "That file is too big." : importProgress(await file.text());
    setMsg(err ?? "Progress restored.");
    if (fileRef.current) fileRef.current.value = "";
  }
  const { level, into } = levelOf(s.xp);
  const streak = streakOf(s.days);
  const badges = computeBadges(s, modules);
  const everyId = new Set(modules.flatMap((m) => m.ids));
  const doneCount = s.done.filter((id) => everyId.has(id)).length;
  const earnedKey = badges
    .filter((b) => b.earned)
    .map((b) => b.id)
    .join();
  // Keep a record of badges won, so they are never lost when new lessons are added.
  useEffect(() => {
    if (earnedKey) rememberBadges(earnedKey.split(","));
  }, [earnedKey]);
  const known = Object.values(s.cards).filter((b) => b >= 1).length;

  const R = 74,
    C = 2 * Math.PI * R;
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return {
      key,
      label: d.toLocaleDateString("en", { weekday: "short" }).slice(0, 2),
      on: s.days.includes(key),
    };
  });

  return (
    <>
      <div className="dash-top">
        <div className="level pop">
          <svg viewBox="0 0 190 190" aria-label={`Level ${level}`}>
            <circle cx="95" cy="95" r={R} fill="#fff" stroke="#16162b" strokeWidth="3" />
            <circle cx="95" cy="95" r={R - 2} fill="none" stroke="#e6dcc4" strokeWidth="16" />
            <circle
              cx="95"
              cy="95"
              r={R - 2}
              fill="none"
              stroke="#FF6B57"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={`${(into / XP_PER_LEVEL) * (C - 12)} ${C}`}
              transform="rotate(-90 95 95)"
            />
            <text
              x="95"
              y="92"
              textAnchor="middle"
              style={{ font: "800 48px var(--font-display)", fill: "#16162b" }}
            >
              {level}
            </text>
            <text
              x="95"
              y="118"
              textAnchor="middle"
              style={{ font: "700 14px var(--font-body)", fill: "#5b5b78", letterSpacing: ".1em" }}
            >
              LEVEL
            </text>
          </svg>
          <h2>{s.xp} XP</h2>
          <p style={{ margin: "4px 0 0" }}>
            {XP_PER_LEVEL - into} XP to level {level + 1}
          </p>
        </div>
        <div>
          <div className="tiles">
            <div className="tile-stat pop">
              <b>
                {streak}
                <Flame size={30} />
              </b>
              <span>day streak</span>
            </div>
            <div className="tile-stat pop">
              <b>{doneCount}</b>
              <span>lessons done</span>
            </div>
            <div className="tile-stat pop">
              <b>{known}</b>
              <span>flashcards learned</span>
            </div>
            <div className="tile-stat pop">
              <span>This week</span>
              <div className="week">
                {week.map((d) => (
                  <div
                    key={d.key}
                    className={d.on ? "on" : ""}
                    title={d.key === todayKey() ? "Today" : d.key}
                  >
                    <i />
                    {d.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <h2 className="section-title" style={{ marginTop: 56 }}>
        Badges
      </h2>
      <div className="badges">
        {badges.map((b) => {
          const Shape = SHAPES[b.shape];
          return (
            <div key={b.id} className={`badge pop ${b.earned ? "" : "locked"}`}>
              <Shape size={64} color={b.color} />
              <b>{b.title}</b>
              <small>{b.desc}</small>
            </div>
          );
        })}
      </div>
      <h2 className="section-title" style={{ marginTop: 56 }}>
        Module progress
      </h2>
      <div className="prog-list">
        {modules.map((m) => (
          <Link
            key={m.slug}
            href={`/modules/${m.slug}`}
            className="prog-row pop"
            style={{ ["--c" as string]: m.color }}
          >
            <span className="tile">
              <ModuleIcon slug={m.slug} size={34} />
            </span>
            <span>
              <b style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>{m.title}</b>
              <ProgressBar ids={m.ids} color={m.color} label />
            </span>
          </Link>
        ))}
      </div>
      {mine.length > 0 && (
        <>
          <h2 className="section-title" style={{ marginTop: 56 }}>
            Saved lessons and notes
          </h2>
          <div className="saved-list">
            {mine.map((id) => (
              <Link key={id} href={`/learn/${id}`} className="item pop">
                <b>
                  {s.saved.includes(id) ? "★ " : ""}
                  {titles[id]}
                </b>
                {s.notes[id] && <p>{s.notes[id]}</p>}
              </Link>
            ))}
          </div>
        </>
      )}
      <h2 className="section-title" style={{ marginTop: 56 }}>
        Backup
      </h2>
      <p className="backup-note">
        Your progress lives in this browser. Download a file to keep it safe or move to another
        device.
      </p>
      <button className="btn small" onClick={download}>
        Download backup
      </button>{" "}
      <button className="btn small" onClick={() => fileRef.current?.click()}>
        Restore from file
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => restore(e.target.files?.[0])}
      />
      <p role="status" className="backup-note">
        {msg}
      </p>
      <h2 className="section-title" style={{ marginTop: 56 }}>
        Offline
      </h2>
      <OfflineDownload urls={offlineUrls} />
      <div style={{ marginTop: 40 }}>
        {confirm ? (
          <>
            <b>Delete all progress in this browser? </b>
            <button
              className="btn small"
              onClick={() => {
                resetAll();
                setConfirm(false);
              }}
            >
              Yes, reset
            </button>{" "}
            <button className="btn small" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </>
        ) : (
          <button className="btn small" onClick={() => setConfirm(true)}>
            Reset my progress
          </button>
        )}
        <p style={{ color: "var(--muted)", fontSize: 14 }}>
          Your progress is saved only in this browser. There are no accounts.
        </p>
      </div>
    </>
  );
}

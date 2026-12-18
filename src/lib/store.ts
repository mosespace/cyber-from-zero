"use client";

import { useSyncExternalStore } from "react";

export type State = {
  done: string[]; // lesson ids like "networking/the-osi-model"
  xp: number;
  days: string[]; // dates (YYYY-MM-DD) with any activity
  quiz: Record<string, number>; // best score per quiz key
  cards: Record<string, number>; // flashcard box 0-4 per term
  awarded: string[]; // one-time XP rewards already given
  notes: Record<string, string>; // your own notes per lesson id
  saved: string[]; // lessons bookmarked for later
  earned: string[]; // badges won once. New lessons never take a badge away
};

const KEY = "cfz-v2";
const EMPTY: State = {
  done: [],
  xp: 0,
  days: [],
  quiz: {},
  cards: {},
  awarded: [],
  notes: {},
  saved: [],
  earned: [],
};

let cache: { raw: string | null; state: State } | null = null;
const listeners = new Set<() => void>();

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (cache && cache.raw === raw) return cache.state;
    let state = EMPTY;
    if (raw) state = { ...EMPTY, ...JSON.parse(raw) };
    else {
      // bring over progress saved by the first version of the site
      const old = JSON.parse(localStorage.getItem("cfz-progress") ?? "[]");
      if (Array.isArray(old) && old.length) state = { ...EMPTY, done: old, xp: old.length * 20 };
    }
    cache = { raw, state };
    return state;
  } catch {
    return EMPTY;
  }
}

function save(next: State) {
  try {
    const raw = JSON.stringify(next);
    localStorage.setItem(KEY, raw);
    cache = { raw, state: next };
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useStore(): State {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function touch(s: State): State {
  const t = todayKey();
  return s.days.includes(t) ? s : { ...s, days: [...s.days, t] };
}

function award(s: State, key: string, xp: number): State {
  return s.awarded.includes(key) ? s : { ...s, xp: s.xp + xp, awarded: [...s.awarded, key] };
}

/** Returns true when this completion gave new XP. */
export function completeLesson(id: string) {
  const s = load();
  if (s.done.includes(id)) return false;
  const fresh = !s.awarded.includes(`lesson:${id}`);
  save(touch(award({ ...s, done: [...s.done, id] }, `lesson:${id}`, 20)));
  return fresh;
}

export function uncompleteLesson(id: string) {
  const s = load();
  save({ ...s, done: s.done.filter((x) => x !== id) });
}

/** Gives 5 XP for each answer better than your previous best. Returns XP earned. */
export function recordQuiz(key: string, score: number) {
  const s = load();
  const best = s.quiz[key] ?? 0;
  const gain = Math.max(0, score - best) * 5;
  save(touch({ ...s, xp: s.xp + gain, quiz: { ...s.quiz, [key]: Math.max(best, score) } }));
  return gain;
}

export function reviewCard(term: string, known: boolean) {
  const s = load();
  const box = known ? Math.min((s.cards[term] ?? 0) + 1, 4) : 0;
  save(touch(award({ ...s, cards: { ...s.cards, [term]: box } }, `card:${term}`, known ? 2 : 0)));
}

/** Saves a note for a lesson. An empty note removes it. */
export function setNote(id: string, text: string) {
  const s = load();
  const notes = { ...s.notes };
  if (text.trim()) notes[id] = text.slice(0, 5000);
  else delete notes[id];
  save({ ...s, notes });
}

export function toggleSaved(id: string) {
  const s = load();
  save({ ...s, saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] });
}

const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
const isNumberMap = (v: unknown): v is Record<string, number> =>
  !!v && typeof v === "object" && Object.values(v).every((x) => typeof x === "number");
const isStringMap = (v: unknown): v is Record<string, string> =>
  !!v && typeof v === "object" && Object.values(v).every((x) => typeof x === "string");

/** The progress backup file as text. */
export function exportProgress() {
  return JSON.stringify({ app: "cyber-from-zero", version: 2, ...load() }, null, 2);
}

/** Restores a backup. Returns an error message, or null when it worked. */
export function importProgress(text: string): string | null {
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(text);
  } catch {
    return "That file is not a valid backup.";
  }
  if (d?.app !== "cyber-from-zero") return "That file is not a Cyber From Zero backup.";
  if (
    !isStrings(d.done) ||
    !isStrings(d.days) ||
    !isStrings(d.awarded) ||
    !isNumberMap(d.quiz) ||
    !isNumberMap(d.cards) ||
    typeof d.xp !== "number"
  )
    return "The backup file is damaged.";
  save({
    done: d.done,
    days: d.days,
    awarded: d.awarded,
    quiz: d.quiz,
    cards: d.cards,
    xp: d.xp,
    notes: isStringMap(d.notes) ? d.notes : {},
    saved: isStrings(d.saved) ? d.saved : [],
    earned: isStrings(d.earned) ? d.earned : [],
  });
  return null;
}

/** Remembers badges the learner has won, so adding lessons to the course later never takes them away. */
export function rememberBadges(ids: string[]) {
  const s = load();
  const fresh = ids.filter((id) => !s.earned.includes(id));
  if (fresh.length) save({ ...s, earned: [...s.earned, ...fresh] });
}

/**
 * The lesson to suggest next: the first unfinished one AFTER the furthest lesson the learner has done.
 * A lesson added earlier in the course later on does not steal their place. If nothing is left ahead,
 * we go back to the first one they skipped.
 */
export function nextLessonId(ids: string[], done: string[]) {
  const doneSet = new Set(done);
  const last = ids.reduce((at, id, i) => (doneSet.has(id) ? i : at), -1);
  return ids.slice(last + 1).find((id) => !doneSet.has(id)) ?? ids.find((id) => !doneSet.has(id));
}

export function resetAll() {
  save(EMPTY);
}

export const XP_PER_LEVEL = 100;
export const levelOf = (xp: number) => ({
  level: Math.floor(xp / XP_PER_LEVEL) + 1,
  into: xp % XP_PER_LEVEL,
});

export function streakOf(days: string[]) {
  const set = new Set(days);
  const d = new Date();
  const fmt = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!set.has(fmt(d))) d.setDate(d.getDate() - 1); // a streak is still alive until the day ends
  let n = 0;
  while (set.has(fmt(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export type ModuleIds = { slug: string; title: string; color: string; ids: string[] };

export function computeBadges(s: State, mods: ModuleIds[]) {
  const total = mods.reduce((n, m) => n + m.ids.length, 0);
  const every = new Set(mods.flatMap((m) => m.ids));
  const lessons = s.done.filter((id) => every.has(id)).length; // ignore lessons that were removed or renamed
  const known = Object.values(s.cards).filter((b) => b >= 1).length;
  const perfect = Object.entries(s.quiz).some(([k, v]) => k.startsWith("quiz:") && v >= 5);
  const finished = mods.filter((m) => m.ids.every((id) => s.done.includes(id)));
  const streak = streakOf(s.days);
  const list = [
    {
      id: "first",
      title: "First step",
      desc: "Finish your first lesson",
      color: "#7CCBFF",
      shape: "circle",
      earned: lessons >= 1,
    },
    {
      id: "five",
      title: "On a roll",
      desc: "Finish 5 lessons",
      color: "#FFC93C",
      shape: "star",
      earned: lessons >= 5,
    },
    {
      id: "half",
      title: "Halfway there",
      desc: "Finish half of the course",
      color: "#B9A2FF",
      shape: "tri",
      earned: total > 0 && lessons >= total / 2,
    },
    {
      id: "module",
      title: "Module master",
      desc: "Complete a whole module",
      color: "#27D3A2",
      shape: "square",
      earned: finished.length >= 1,
    },
    {
      id: "ace",
      title: "Quiz ace",
      desc: "Get 5 out of 5 in a module quiz",
      color: "#FF9BC9",
      shape: "star",
      earned: perfect,
    },
    {
      id: "cards",
      title: "Card shark",
      desc: "Learn 20 flashcards",
      color: "#FF8A6B",
      shape: "circle",
      earned: known >= 20,
    },
    {
      id: "streak",
      title: "Three in a row",
      desc: "Learn 3 days in a row",
      color: "#FFA23C",
      shape: "tri",
      earned: streak >= 3,
    },
    {
      id: "all",
      title: "Graduate",
      desc: "Finish every lesson",
      color: "#8BE04E",
      shape: "square",
      earned: total > 0 && lessons >= total,
    },
  ] as const;
  // A badge stays won, even if lessons are added later and the live numbers no longer reach it.
  return list.map((b) => ({ ...b, earned: b.earned || s.earned.includes(b.id) }));
}

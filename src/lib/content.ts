import fs from "node:fs";
import path from "node:path";
import { slugify } from "./slug.ts";
import { lessonMinutes, quizMinutes } from "./duration.ts";

const ROOT = path.join(process.cwd(), "content", "modules");

export type Lesson = {
  slug: string;
  moduleSlug: string;
  order: number;
  title: string;
  summary: string;
  minutes: number;
  body: string;
  plain: string;
  headings: { id: string; text: string }[];
  remember: string[];
  added?: string; // YYYY-MM-DD, set on new content so it can be marked "New"
};

export type QuizQuestion = {
  q: string;
  options: string[];
  answer: number;
  why: string;
};

export type Module = {
  slug: string;
  order: number;
  title: string;
  color: string;
  level: string;
  minutes: number; // lessons plus the quiz, worked out from the content
  blurb: string;
  added?: string;
  overview: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
};

function parseFrontmatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {} as Record<string, string>, body: raw };
  const data: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    const value = line
      .slice(i + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    data[key] = value;
  }
  return { data, body: m[2].trim() };
}

/** Turn lesson Markdown into text that sounds natural when read aloud. */
export function toPlainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .split("\n")
    .filter((l) => !/^\s*\|?\s*[-:| ]+\|?\s*$/.test(l) || !l.includes("|"))
    .map((l) =>
      l.includes("|")
        ? l
            .split("|")
            .map((c) => c.trim())
            .filter(Boolean)
            .join(": ") + "."
        : l,
    )
    .join("\n")
    .replace(/^#+\s*/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/[*_`]/g, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function num(name: string) {
  return parseInt(name.match(/^(\d+)/)?.[1] ?? "0", 10);
}

/** Pulls the closing "Remember" bullets out so the page can show them as a takeaway card. */
function splitRemember(body: string) {
  const i = body.search(/^## Remember\s*$/m);
  const main = i === -1 ? body : body.slice(0, i).trimEnd();
  const tail = i === -1 ? "" : body.slice(i);
  const remember = tail
    .split("\n")
    .filter((l) => /^\s*[-*]\s+/.test(l))
    .map((l) => l.replace(/^\s*[-*]\s+/, "").replace(/\*\*/g, ""));
  const headings = [...main.matchAll(/^## (.+)$/gm)].map((m) => ({
    text: m[1].trim(),
    id: slugify(m[1]),
  }));
  return { body: main, headings, remember };
}

let cache: Module[] | null = null;

export function getModules(): Module[] {
  if (cache) return cache;
  const dirs = fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  cache = dirs.map((dir) => {
    const base = path.join(ROOT, dir);
    const index = parseFrontmatter(fs.readFileSync(path.join(base, "index.md"), "utf8"));
    const slug = dir.replace(/^\d+-/, "");

    const lessons: Lesson[] = fs
      .readdirSync(base)
      .filter((f) => /^\d+-.*\.md$/.test(f))
      .sort()
      .map((f) => {
        const { data, body } = parseFrontmatter(fs.readFileSync(path.join(base, f), "utf8"));
        return {
          slug: f.replace(/^\d+-/, "").replace(/\.md$/, ""),
          moduleSlug: slug,
          order: 0, // set below, once the lessons are sorted
          added: data.added || undefined,
          title: data.title ?? f,
          summary: data.summary ?? "",
          minutes: lessonMinutes(body),
          plain: `${data.title}. ${toPlainText(body)}`,
          ...splitRemember(body),
        };
      });

    const quizPath = path.join(base, "quiz.json");
    const quiz: QuizQuestion[] = fs.existsSync(quizPath)
      ? JSON.parse(fs.readFileSync(quizPath, "utf8"))
      : [];

    const minutes = lessons.reduce((n, l) => n + l.minutes, 0) + quizMinutes(quiz.length);

    lessons.forEach((l, i) => (l.order = i + 1));

    return {
      slug,
      order: num(dir), // folder number, only used for sorting below
      title: index.data.title ?? slug,
      color: index.data.color ?? "#38bdf8",
      level: index.data.level ?? "Beginner",
      minutes,
      blurb: index.data.blurb ?? "",
      added: index.data.added || undefined,
      overview: index.body,
      lessons,
      quiz,
    };
  });
  // Beginner modules come first, then Intermediate, then Advanced. Inside a level, the folder number
  // decides. So a new Beginner module joins the Beginner group instead of landing after the advanced ones.
  cache.sort((a, b) => levelRank(a.level) - levelRank(b.level) || a.order - b.order);
  cache.forEach((m, i) => (m.order = i + 1)); // "Module 4" means the 4th one shown, whatever its folder number
  return cache;
}

export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const levelRank = (level: string) => {
  const i = LEVELS.findIndex((l) => l.toLowerCase() === level.toLowerCase());
  return i === -1 ? LEVELS.length : i;
};

export function getModule(slug: string) {
  return getModules().find((m) => m.slug === slug);
}

export function getLesson(moduleSlug: string, lessonSlug: string) {
  const mod = getModule(moduleSlug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  return mod && lesson ? { mod, lesson } : undefined;
}

/** Previous and next lesson across module boundaries. */
export function getNeighbours(moduleSlug: string, lessonSlug: string) {
  const flat = getModules().flatMap((m) => m.lessons);
  const i = flat.findIndex((l) => l.moduleSlug === moduleSlug && l.slug === lessonSlug);
  return { prev: flat[i - 1], next: flat[i + 1] };
}

export function totals() {
  const mods = getModules();
  return {
    modules: mods.length,
    lessons: mods.reduce((n, m) => n + m.lessons.length, 0),
    minutes: mods.reduce((n, m) => n + m.minutes, 0),
  };
}

/**
 * How long things take, worked out from the content itself.
 * Authors never type a time: it is calculated here, so it cannot drift away from the text.
 *
 * The numbers are deliberately plain so they are easy to tune:
 *  - Reading: 150 words a minute. That is a relaxed pace for new learners and matches the narration.
 *  - Labs: reading time, plus time to do each step, run each command and finish each list item.
 */

const WORDS_PER_MINUTE = 150;

const FENCE = /^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm;
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/gm;

/** Counts the words a learner reads. Code blocks and Markdown symbols are not words. */
export function countWords(markdown: string): number {
  const prose = markdown.replace(FENCE, " ").replace(/[|#*`>_~-]/g, " ");
  return (prose.match(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu) ?? []).length;
}

const blocks = (markdown: string) => [...markdown.matchAll(FENCE)].map((m) => m[0]);

/** A lesson: reading time, plus a few seconds for each table, diagram and code sample. */
export function lessonMinutes(markdown: string): number {
  const all = blocks(markdown);
  const visuals = all.filter((b) => /^```(chart|widget):/.test(b)).length; // diagrams and widgets
  const code = all.length - visuals;
  const tables = (markdown.replace(FENCE, "").match(TABLE_SEPARATOR) ?? []).length;
  const minutes =
    countWords(markdown) / WORDS_PER_MINUTE + tables * 0.25 + visuals * 0.5 + code * 0.25;
  return Math.max(1, Math.round(minutes));
}

/** A lab: reading, plus doing. Rounded to 5 minutes because nobody works to the minute. */
export function labMinutes(markdown: string): number {
  const body = markdown.replace(FENCE, "");
  const sections = (body.match(/^## (?!Checkpoint|Remember|What you need|Goal)/gm) ?? []).length;
  const listItems = (body.match(/^\s*\d+\.\s+/gm) ?? []).length;
  const commands = blocks(markdown).filter((b) => !/^```(chart|widget):/.test(b)).length;
  const minutes =
    countWords(markdown) / WORDS_PER_MINUTE + sections * 3 + commands * 1 + listItems * 1;
  return Math.max(5, Math.round(minutes / 5) * 5);
}

/** Reading a quiz is quick: about half a minute a question. */
export const quizMinutes = (questions: number) => Math.ceil(questions * 0.5);

/** "6 min", "1 h" or "1 h 15 min". */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// Records which modules and lessons have been released: `pnpm run content:lock`.
// Maintainers run this when a release goes out. It only ever ADDS entries.
//
// Why: a learner's progress is saved against each lesson's slug (the file name without its number).
// If a released lesson is renamed or deleted, everyone who finished it silently loses that progress.
// `pnpm run check:content` compares the content with content/released.json and fails on any removal.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const file = path.join(root, "content", "released.json");
const modulesDir = path.join(root, "content", "modules");

const current = {};
for (const dir of fs
  .readdirSync(modulesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort()) {
  current[dir.replace(/^\d+-/, "")] = fs
    .readdirSync(path.join(modulesDir, dir))
    .filter((f) => /^\d+-.*\.md$/.test(f))
    .sort()
    .map((f) => f.replace(/^\d+-/, "").replace(/\.md$/, ""));
}

const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).modules : {};
const modules = { ...old };
let added = 0;
for (const [slug, lessons] of Object.entries(current)) {
  const before = new Set(modules[slug] ?? []);
  const merged = [...(modules[slug] ?? [])];
  for (const l of lessons)
    if (!before.has(l)) {
      merged.push(l);
      added++;
    }
  modules[slug] = merged;
}

fs.writeFileSync(
  file,
  JSON.stringify(
    {
      note: "Released modules and lessons. Never rename or delete these: learners' progress is saved against them. Update with `pnpm run content:lock`.",
      modules,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `content/released.json updated (${added} new lesson${added === 1 ? "" : "s"} recorded).`,
);

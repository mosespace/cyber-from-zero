import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { getModules, LEVELS, totals } from "@/lib/content";
import { getCheatsheets, getLabs } from "@/lib/extras";
import { formatMinutes } from "@/lib/duration";
import LivePill from "@/components/LivePill";
import PasswordMeter from "@/components/widgets/PasswordMeter";
import { glossary } from "@/data/glossary";
import ModuleCard from "@/components/ModuleCard";
import ContinueCard from "@/components/ContinueCard";
import {
  Blob,
  Circle,
  Dots,
  Half,
  HeroArt,
  Plus,
  Ring,
  Squiggle,
  Star,
  Triangle,
  Square,
  Wave,
} from "@/components/shapes";

const features = [
  {
    t: "Learning path",
    d: "A winding trail that shows exactly what to learn next.",
    href: "/path",
    c: "#7CCBFF",
    s: <Circle size={34} color="#fff" />,
  },
  {
    t: "Audio lessons",
    d: "Press play and listen like a podcast, so you can learn on the go.",
    href: "/modules/digital-world",
    c: "#FF9BC9",
    s: <Ring size={36} color="#fff" />,
  },
  {
    t: "Quizzes",
    d: "Short quizzes after every module. Earn XP for each win.",
    href: "/practice",
    c: "#27D3A2",
    s: <Star size={36} color="#fff" />,
  },
  {
    t: "Flashcards",
    d: "50+ key words to flip, learn and remember.",
    href: "/flashcards",
    c: "#B9A2FF",
    s: <Square size={34} color="#fff" />,
  },
  {
    t: "Streaks and badges",
    d: "Come back each day, grow your streak, collect badges.",
    href: "/me",
    c: "#FF8A6B",
    s: <Triangle size={34} color="#fff" />,
  },
  {
    t: "Glossary",
    d: "Look up any security word in plain English.",
    href: "/glossary",
    c: "#8BE04E",
    s: <Plus size={34} color="#fff" />,
  },
];

/** Counts the narration files that really exist, so the page never promises recordings it does not have. */
function countAudio(dir = path.join(process.cwd(), "public", "audio")): number {
  if (!fs.existsSync(dir)) return 0;
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .reduce(
      (n, e) =>
        n +
        (e.isDirectory() ? countAudio(path.join(dir, e.name)) : e.name.endsWith(".mp3") ? 1 : 0),
      0,
    );
}

const levelBlurb: Record<string, string> = {
  Beginner: "No experience needed. Start here and take your time.",
  Intermediate: "You know the basics. Now see how attacks and defences really work.",
  Advanced: "Respond to incidents and plan your career.",
};

const faq = [
  {
    q: "Do I need any experience?",
    a: "No. The course starts with “what is a computer?” and explains every new word the first time it appears.",
  },
  {
    q: "Is it really free? Do I need an account?",
    a: "It is free and there are no accounts. Your XP, streak, notes and progress are saved in your own browser. You can download a backup file from the progress page.",
  },
  {
    q: "Is it legal to practise what I learn?",
    a: "Yes, if you only test things you own or have written permission to test. Every lab uses your own computer or a target that allows it, and the course repeats this often.",
  },
  {
    q: "Can I use it without internet?",
    a: "Yes. Open Your progress and press “Download for offline”. Lessons, labs and cheat sheets then work without a connection. Audio needs internet.",
  },
  {
    q: "What happens when new lessons are added?",
    a: "New content gets a “New” tag for 30 days. Your finished lessons and badges stay yours, and “Continue” keeps picking up after the last lesson you did.",
  },
  {
    q: "Can I help improve it?",
    a: "Please do. Most contributions are just Markdown files. Fixing a typo or adding a quiz question is a great first step.",
  },
];

/** Shown after the last level, so its row of cards is never left half empty. */
const nextSteps = [
  {
    t: "Test yourself",
    d: "A mixed 10-question challenge from every module. Earn XP for each win.",
    href: "/practice",
    c: "#27D3A2",
    k: "Next step",
  },
  {
    t: "Flip some flashcards",
    d: "The words you miss come back first, so they finally stick.",
    href: "/flashcards",
    c: "#B9A2FF",
    k: "Next step",
  },
];

const topics = [
  "Networking",
  "Linux",
  "Encryption",
  "Phishing",
  "Malware",
  "Web security",
  "Firewalls",
  "Ethical hacking",
  "Incident response",
  "Careers",
];

export default function Home() {
  const mods = getModules();
  const t = totals();
  const lessonTimes = getModules().flatMap((m) => m.lessons.map((l) => l.minutes));
  const [shortest, longest] = [Math.min(...lessonTimes), Math.max(...lessonTimes)];
  const first = getModules()[0]?.lessons[0]?.minutes ?? 1;
  const labs = getLabs();
  const sheets = getCheatsheets();
  const groups = [
    ...LEVELS.map((level) => ({ level, items: mods.filter((m) => m.level === level) })),
    { level: "More", items: mods.filter((m) => !(LEVELS as readonly string[]).includes(m.level)) },
  ].filter((g) => g.items.length);
  const flat = mods.flatMap((m) =>
    m.lessons.map((l) => ({
      id: `${m.slug}/${l.slug}`,
      href: `/learn/${m.slug}/${l.slug}`,
      title: l.title,
      moduleSlug: m.slug,
      moduleTitle: m.title,
      color: m.color,
    })),
  );

  return (
    <>
      <section className="hero">
        <div className="container">
          <div>
            <span className="eyebrow">
              <i /> Free · No experience needed
            </span>
            <LivePill className="in-hero" />
            <h1>
              Learn cyber&shy;security <span className="hl">from zero.</span>
            </h1>
            <p className="lede">
              Short lessons in simple English, read-aloud audio, quizzes and flashcards. Go from
              “what is a computer?” to ethical hacking, one small step a day.
            </p>
            <div className="cta-row">
              <Link href="/path" className="btn blue">
                Start learning →
              </Link>
              <Link href="/practice" className="btn">
                Try a quiz
              </Link>
            </div>
            <div className="hero-facts">
              <div>
                <b>{t.modules}</b>
                <span>modules</span>
              </div>
              <div>
                <b>{t.lessons}</b>
                <span>lessons</span>
              </div>
              <div>
                <b>{countAudio()}</b>
                <span>audio narrations</span>
              </div>
              <div>
                <b>{glossary.length}</b>
                <span>flashcards</span>
              </div>
            </div>
            <ContinueCard lessons={flat} />
          </div>
          <HeroArt />
        </div>
      </section>

      <div style={{ overflow: "hidden", padding: "6px 0 10px" }}>
        <div className="marquee" aria-hidden>
          <div className="marquee-track">
            {[0, 1].map((k) => (
              <span key={k}>
                {topics.map((x) => (
                  <span key={x} style={{ gap: 26 }}>
                    {x}
                    <Star size={22} points={6} color="#FFC93C" outline={false} />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="section container">
        <h2 className="section-title">How it works</h2>
        <p className="lede">
          Three simple habits. Do them for ten minutes a day and you will be surprised how fast you
          grow.
        </p>
        <div className="how-grid">
          <div className="how pop">
            <span className="num">1</span>
            <Square size={46} color="#7CCBFF" />
            <h3>Read or listen</h3>
            <p>
              Each lesson takes {shortest === longest ? shortest : `${shortest} to ${longest}`}{" "}
              minutes. Read it, or press play and listen like a podcast.
            </p>
          </div>
          <div className="how pop">
            <span className="num">2</span>
            <Triangle size={46} color="#FF9BC9" />
            <h3>Play with it</h3>
            <p>
              Try the little widgets, flip flashcards and answer quick questions. Doing beats
              reading.
            </p>
          </div>
          <div className="how pop">
            <span className="num">3</span>
            <Circle size={46} color="#27D3A2" />
            <h3>Level up</h3>
            <p>Earn XP, keep your streak and collect badges as you climb the path.</p>
          </div>
        </div>
      </section>

      <section className="section container" id="modules">
        <h2 className="section-title">{mods.length} modules, basics to pro</h2>
        <p className="lede">
          Follow them in order, or jump to what you are curious about. New modules join the level
          they belong to, so the course always reads from easy to hard.
        </p>
        {groups.map((g) => (
          <div key={g.level} className="level-group">
            <h3 className="level-title">
              {g.level}
              <span>
                {g.items.length} {g.items.length === 1 ? "module" : "modules"} ·{" "}
                {formatMinutes(g.items.reduce((n, m) => n + m.minutes, 0))}
              </span>
            </h3>
            {levelBlurb[g.level] && <p className="level-blurb">{levelBlurb[g.level]}</p>}
            <div className="mod-grid">
              {g.items.map((m) => (
                <ModuleCard key={m.slug} mod={m} />
              ))}
              {g === groups[groups.length - 1] &&
                g.items.length % 3 !== 0 &&
                nextSteps.slice(0, 3 - (g.items.length % 3)).map((n) => (
                  <Link
                    key={n.t}
                    href={n.href}
                    className="mod-card next-card pop"
                    style={{ ["--c" as string]: n.c }}
                  >
                    <span className="pill">{n.k}</span>
                    <h3>{n.t}</h3>
                    <p>{n.d}</p>
                    <b className="go">Let’s go →</b>
                  </Link>
                ))}
            </div>
          </div>
        ))}
      </section>

      <section className="band">
        <Blob
          className="float"
          color="#FF9BC9"
          variant={2}
          style={{ left: -60, top: 30, width: 190 }}
        />
        <Half color="#27D3A2" style={{ right: 40, bottom: -4, width: 160 }} />
        <Dots style={{ right: "8%", top: 30, width: 80, opacity: 0.5 }} />
        <div className="container" style={{ position: "relative" }}>
          <h2 className="section-title">More than just reading</h2>
          <p className="lede" style={{ color: "#3d3200" }}>
            Everything you need to actually remember what you learn.
          </p>
          <div className="feat-grid">
            {features.map((f) => (
              <Link key={f.t} href={f.href} className="feat pop">
                <span className="ft" style={{ ["--c" as string]: f.c }}>
                  {f.s}
                </span>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section container" id="try">
        <div className="split">
          <div>
            <h2 className="section-title">Try a lesson idea right now</h2>
            <p className="lede">
              How long would it take to guess your password? Type one in the box. It never leaves
              your browser.
            </p>
            <ul className="tips">
              <li>
                <b>Length beats tricks.</b> Every extra character multiplies the work for an
                attacker.
              </li>
              <li>
                <b>Use a passphrase.</b> Four random words are strong and easy to remember.
              </li>
              <li>
                <b>Never reuse one.</b> A password manager remembers them all for you.
              </li>
            </ul>
            <Link href="/modules/cryptography" className="btn">
              Open the Passwords module →
            </Link>
          </div>
          <div className="try-card pop">
            <PasswordMeter />
          </div>
        </div>
      </section>

      <section className="section container" id="labs">
        <h2 className="section-title">Hands-on labs and cheat sheets</h2>
        <p className="lede">
          {labs.length} safe labs you can run on your own computer, and {sheets.length} one-page
          cheat sheets to keep nearby.
        </p>
        <div className="lab-strip">
          {labs.slice(0, 3).map((l) => (
            <Link key={l.slug} href={`/labs/${l.slug}`} className="lab-mini pop">
              <small>
                {l.level} · {l.minutes} min
              </small>
              <b>{l.title}</b>
              <span>{l.summary}</span>
            </Link>
          ))}
        </div>
        <Link href="/labs" className="btn">
          See all labs and cheat sheets →
        </Link>
      </section>

      <section className="section container" id="faq">
        <h2 className="section-title">Questions people ask</h2>
        <div className="faq">
          {faq.map((f) => (
            <details key={f.q} className="pop">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="final">
        <Squiggle color="#FFC93C" style={{ left: "6%", top: 40, width: 160 }} />
        <Triangle className="float" color="#FF6B57" style={{ right: "8%", top: 50, width: 90 }} />
        <Circle
          className="float"
          color="#27D3A2"
          style={{ left: "12%", bottom: 40, width: 70, animationDelay: "-2s" }}
        />
        <Plus color="#7CCBFF" style={{ right: "18%", bottom: 50, width: 56 }} />
        <div className="container" style={{ position: "relative" }}>
          <h2>
            Your first lesson takes {first} {first === 1 ? "minute" : "minutes"}.
          </h2>
          <p>No sign-up. No cost. Your progress stays in your browser.</p>
          <p>
            <LivePill />
          </p>
          <Link href="/path" className="btn sun">
            Open the learning path →
          </Link>
        </div>
      </section>
      <footer className="footer">
        Learn to defend. Only test systems you own or have written permission to test.
      </footer>
    </>
  );
}

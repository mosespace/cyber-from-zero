"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogoMark, Flame, Bolt, Circle, Plus, Ring, Square, Star, Triangle } from "./shapes";
import LivePill from "./LivePill";
import SearchModal, { type SearchItem } from "./SearchModal";
import { streakOf, useStore } from "@/lib/store";

const links = [
  { href: "/path", label: "Path", hint: "Follow the trail", color: "#7CCBFF", Glyph: Circle },
  { href: "/practice", label: "Practice", hint: "Quick quizzes", color: "#27D3A2", Glyph: Star },
  {
    href: "/flashcards",
    label: "Flashcards",
    hint: "Learn the words",
    color: "#B9A2FF",
    Glyph: Square,
  },
  { href: "/glossary", label: "Glossary", hint: "Look up any term", color: "#8BE04E", Glyph: Plus },
  { href: "/labs", label: "Labs", hint: "Hands-on practice", color: "#FF8A6B", Glyph: Triangle },
  {
    href: "/resources",
    label: "Resources",
    hint: "Videos and sites",
    color: "#FF9BC9",
    Glyph: Ring,
  },
];

export default function Header({ items }: { items: SearchItem[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const s = useStore();

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  // Close the menu after going to another page.
  useEffect(() => setOpen(false), [path]);

  // While the menu is open: Escape closes it, the page behind it does not scroll,
  // and it closes by itself if the window becomes wide enough to show the full bar.
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 1061px)");
    const grow = () => wide.matches && setOpen(false);
    document.documentElement.classList.add("nav-open");
    window.addEventListener("keydown", key);
    wide.addEventListener("change", grow);
    return () => {
      document.documentElement.classList.remove("nav-open");
      window.removeEventListener("keydown", key);
      wide.removeEventListener("change", grow);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="header">
      {open && (
        <button className="nav-backdrop" aria-label="Close menu" tabIndex={-1} onClick={close} />
      )}
      <div className="container">
        <Link href="/" className="logo" aria-label="Cyber From Zero, home" onClick={close}>
          <LogoMark /> <span className="logo-text">Cyber From Zero</span>
        </Link>
        <nav id="site-nav" className={`nav ${open ? "open" : ""}`} aria-label="Main">
          <Link href="/me" className="nav-progress" onClick={close}>
            <span>
              <Flame /> {streakOf(s.days)} day streak
            </span>
            <span>
              <Bolt /> {s.xp} XP
            </span>
            <b>Your progress →</b>
          </Link>
          {links.map(({ href, label, hint, color, Glyph }) => {
            const on = path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`nav-link ${on ? "on" : ""}`}
                aria-current={on ? "page" : undefined}
                style={{ ["--c" as string]: color }}
                onClick={close}
              >
                <span className="tile">
                  <Glyph size={22} color="#fff" />
                </span>
                <span className="txt">
                  <b>{label}</b>
                  <small>{hint}</small>
                </span>
                <span className="chev" aria-hidden>
                  ›
                </span>
              </Link>
            );
          })}
          <button
            className="nav-search"
            onClick={() => {
              close();
              setSearch(true);
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              aria-hidden
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m16 16 5 5" />
            </svg>
            Search lessons, labs and cheat sheets
          </button>
          <LivePill className="in-menu" />
        </nav>
        <div className="hdr-right">
          <LivePill className="in-header" />
          <button className="icon-btn" onClick={() => setSearch(true)} aria-label="Search">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m16 16 5 5" />
            </svg>
            <span className="t">Search</span> <kbd>⌘K</kbd>
          </button>
          <Link href="/me" className="stat-chip" aria-label="Your progress">
            <span>
              <Flame /> {streakOf(s.days)}
            </span>
            <span>
              <Bolt /> {s.xp}
            </span>
          </Link>
          <button
            ref={menuBtn}
            className="icon-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-nav"
          >
            <span className="burger" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>
      {search && <SearchModal items={items} onClose={() => setSearch(false)} />}
    </header>
  );
}

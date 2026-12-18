import type { Metadata } from "next";
import { getModules } from "@/lib/content";
import { getCheatsheets, getLabs } from "@/lib/extras";
import DashboardClient from "@/components/DashboardClient";

export const metadata: Metadata = { title: "Your progress" };

export default function Me() {
  const mods = getModules().map((m) => ({
    slug: m.slug,
    title: m.title,
    color: m.color,
    ids: m.lessons.map((l) => `${m.slug}/${l.slug}`),
  }));
  const titles = Object.fromEntries(
    getModules().flatMap((m) => m.lessons.map((l) => [`${m.slug}/${l.slug}`, l.title])),
  );
  const offlineUrls = [
    "/",
    "/path",
    "/practice",
    "/flashcards",
    "/glossary",
    "/labs",
    "/resources",
    "/me",
    "/offline",
    ...getModules().flatMap((m) => [
      `/modules/${m.slug}`,
      ...m.lessons.map((l) => `/learn/${m.slug}/${l.slug}`),
    ]),
    ...getLabs().map((l) => `/labs/${l.slug}`),
    ...getCheatsheets().map((c) => `/cheatsheets/${c.slug}`),
  ];
  return (
    <div className="container">
      <div className="page-head">
        <span className="eyebrow">
          <i /> Dashboard
        </span>
        <h1>Your progress</h1>
      </div>
      <DashboardClient modules={mods} titles={titles} offlineUrls={offlineUrls} />
      <div style={{ height: 90 }} />
    </div>
  );
}

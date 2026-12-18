import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "You are offline" };

export default function Offline() {
  return (
    <div className="container">
      <div className="page-head">
        <span className="eyebrow">
          <i /> Offline
        </span>
        <h1>You are offline</h1>
        <p className="lede">
          This page was not saved on your device. Lessons you have already opened still work. To
          keep the whole course, open <Link href="/me">Your progress</Link> while online and press
          “Download for offline”.
        </p>
      </div>
    </div>
  );
}

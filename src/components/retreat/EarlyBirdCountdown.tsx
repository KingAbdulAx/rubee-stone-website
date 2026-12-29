"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}
const nowInSeconds = () => Math.floor(Date.now() / 1000);
const unknown = () => null;

/** Bar at the top of the site counting down to the end of the early bird price. Removes itself when time is up. */
export function EarlyBirdCountdown({ endsAt, price, until, href }: { endsAt: number; price: string; until: string; href: string }) {
  const now = useSyncExternalStore<number | null>(subscribe, nowInSeconds, unknown);
  const left = now === null ? null : Math.floor(endsAt / 1000) - now;
  if (left !== null && left <= 0) return null;

  const parts = [
    { label: "days", value: left === null ? null : Math.floor(left / 86400) },
    { label: "hrs", value: left === null ? null : Math.floor((left % 86400) / 3600) },
    { label: "min", value: left === null ? null : Math.floor((left % 3600) / 60) },
    { label: "sec", value: left === null ? null : left % 60 },
  ];
  return (
    <div className="bg-maroon text-ivory">
      <Link
        href={href}
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1.5 px-5 py-2.5 text-center text-sm hover:underline"
      >
        <span>
          Early bird price <strong className="text-gold-light">{price}</strong> until {until}
        </span>
        <span role="timer" aria-label="Time left at the early bird price" className="flex gap-3 tabular-nums">
          {parts.map((p) => (
            <span key={p.label} className="inline-flex items-baseline gap-1">
              <strong className="inline-block min-w-[1.4rem] text-right text-base text-gold-light">
                {p.value === null ? "–" : String(p.value).padStart(2, "0")}
              </strong>
              <span className="text-xs text-sand">{p.label}</span>
            </span>
          ))}
        </span>
      </Link>
    </div>
  );
}

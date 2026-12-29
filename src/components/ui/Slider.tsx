"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

const control =
  "flex h-11 w-11 items-center justify-center rounded-full border border-line text-primary transition-colors hover:bg-primary hover:text-on-primary";

/** Shows one slide at a time and moves on by itself. Stops while hovered or focused, when paused, or with reduced motion. */
export function Slider({ label, children, seconds = 5 }: { label: string; children: ReactNode; seconds?: number }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);

  const show = (i: number) => {
    const el = track.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((i + count) % count) * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
  };

  useEffect(() => {
    if (!playing || held || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const el = track.current;
      if (!el || !el.clientWidth) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % count;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [playing, held, count, seconds]);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <ul
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <li key={i} aria-label={`${i + 1} of ${count}`} className="flex w-full shrink-0 snap-center">
            {slide}
          </li>
        ))}
      </ul>
      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" onClick={() => show(index - 1)} aria-label="Previous" className={control}>
            ←
          </button>
          <span className="flex gap-2" aria-hidden>
            {slides.map((_, i) => (
              <span key={i} className={`h-2 w-2 rotate-45 ${i === index ? "bg-accent" : "bg-accent/30"}`} />
            ))}
          </span>
          <button type="button" onClick={() => show(index + 1)} aria-label="Next" className={control}>
            →
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Stop moving by itself" : "Move by itself"}
            className={control}
          >
            <span aria-hidden className="text-xs">{playing ? "❚❚" : "▶"}</span>
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useState } from "react";
import type { NavItem } from "./SiteHeader";

export function MobileMenu({ nav, cta }: { nav: readonly NavItem[]; cta: NavItem }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  // Layouts stay mounted (hidden) after navigation; close the menu when this one is hidden.
  useLayoutEffect(() => () => setOpen(false), []);

  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="eyebrow flex items-center gap-2 rounded-full border border-line px-4 py-2 text-ink"
      >
        <span aria-hidden className="relative block h-3 w-4">
          <span className={`absolute left-0 top-0 h-px w-4 bg-current transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`} />
          <span className={`absolute left-0 top-1.5 h-px w-4 bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
          <span className={`absolute left-0 top-3 h-px w-4 bg-current transition-transform ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
        </span>
        Menu
      </button>

      {open && (
        <nav
          id={panelId}
          aria-label="Main"
          className="absolute inset-x-0 top-20 border-b border-line bg-bg px-5 pb-8 pt-4 shadow-lg"
        >
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onNavigate={close}
                  onClick={close}
                  className="block border-b border-line py-4 font-serif text-2xl text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={cta.href}
            onNavigate={close}
            onClick={close}
            className="eyebrow mt-6 block rounded-full bg-primary px-5 py-4 text-center text-on-primary"
          >
            {cta.label}
          </Link>
        </nav>
      )}
    </div>
  );
}

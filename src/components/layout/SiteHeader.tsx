import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "./Container";
import { MobileMenu } from "./MobileMenu";

export type NavItem = { label: string; href: string };

export function SiteHeader({
  logo,
  homeHref,
  homeLabel,
  nav,
  cta,
  aside,
}: {
  logo: ReactNode;
  homeHref: string;
  homeLabel: string;
  nav: readonly NavItem[];
  cta: NavItem;
  aside?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-header-bg backdrop-blur">
      <Container className="flex h-20 items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Link href={homeHref} aria-label={homeLabel} className="shrink-0">
            {logo}
          </Link>
          {aside}
        </div>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="eyebrow text-muted transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={cta.href}
            className="eyebrow rounded-full bg-primary px-5 py-3 text-on-primary transition-colors hover:bg-primary-hover"
          >
            {cta.label}
          </Link>
        </nav>

        <MobileMenu nav={nav} cta={cta} />
      </Container>
    </header>
  );
}

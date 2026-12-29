import type { Metadata } from "next";
import Link from "next/link";
import { RetreatLogoHorizontal, RetreatLogoStacked } from "@/components/brand/Logos";
import { EarlyBirdBar } from "@/components/retreat/EarlyBirdBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { company, routes } from "@/content/site";
import { retreat, retreatNav } from "@/content/retreat";

export const metadata: Metadata = {
  title: { default: `${retreat.name}: ${retreat.type}`, template: `%s | ${retreat.name}` },
  description: retreat.summary,
};

export default function RetreatLayout({ children }: LayoutProps<"/beyond-the-sacred-days">) {
  return (
    <div data-theme="retreat" className="flex min-h-screen flex-col bg-bg text-ink">
      <EarlyBirdBar />
      <SiteHeader
        logo={<RetreatLogoHorizontal className="h-12 w-auto sm:h-14" />}
        homeHref={routes.retreat}
        homeLabel={`${retreat.name} home`}
        nav={retreatNav}
        cta={{ label: "Register", href: routes.retreatRegister }}
        aside={
          <Link
            href={routes.home}
            className="eyebrow hidden border-l border-line pl-4 text-[0.7rem] text-muted hover:text-primary lg:block"
          >
            by {company.name}
          </Link>
        }
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        brand={
          <div className="space-y-3">
            <RetreatLogoStacked reverse className="h-auto w-64" />
            <p className="text-sm opacity-80">
              Organised by{" "}
              <Link href={routes.home} className="underline">
                {company.legalName}
              </Link>
            </p>
          </div>
        }
        blurb={
          <p className="eyebrow text-accent">
            {retreat.dates} · {retreat.cities}
          </p>
        }
      />
    </div>
  );
}

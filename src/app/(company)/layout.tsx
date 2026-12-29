import { RubeeStoneLogo } from "@/components/brand/Logos";
import { EarlyBirdBar } from "@/components/retreat/EarlyBirdBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { company, companyNav, routes } from "@/content/site";
import { retreat } from "@/content/retreat";

export default function CompanyLayout({ children }: LayoutProps<"/">) {
  return (
    <div data-theme="company" className="flex min-h-screen flex-col bg-bg text-ink">
      <EarlyBirdBar />
      <SiteHeader
        logo={<RubeeStoneLogo className="h-16 w-auto" />}
        homeHref={routes.home}
        homeLabel={`${company.name} home`}
        nav={companyNav}
        cta={{ label: retreat.name, href: routes.retreat }}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        brand={
          <div className="inline-block rounded-2xl bg-ivory px-5 py-4">
            <RubeeStoneLogo className="h-20 w-auto" />
          </div>
        }
      />
    </div>
  );
}

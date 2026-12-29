import Link from "next/link";
import type { ReactNode } from "react";
import { company, contact, routes } from "@/content/site";
import { retreat } from "@/content/retreat";
import { Container } from "./Container";

export function SiteFooter({ brand, blurb }: { brand: ReactNode; blurb?: ReactNode }) {
  return (
    <footer className="mt-auto bg-footer-bg text-on-footer">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="space-y-5">
          {brand}
          {blurb ?? (
            <>
              <p className="eyebrow text-accent">{company.tagline}</p>
              <p className="max-w-sm leading-relaxed opacity-85">{company.summary}</p>
            </>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="eyebrow text-accent">Contact</h2>
          <ul className="space-y-3 leading-relaxed">
            <li>
              <a href={contact.phoneHref} className="hover:underline">{contact.phoneDisplay}</a>
              {" · "}
              <a href={contact.whatsappHref} className="hover:underline" target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className="break-all hover:underline">{contact.email}</a>
            </li>
            <li>
              <address className="not-italic">
                {contact.addressLines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </address>
            </li>
            {contact.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="hover:underline" target="_blank" rel="noopener noreferrer">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="eyebrow text-accent">Explore</h2>
          <ul className="space-y-3">
            <li><Link href={routes.home} className="hover:underline">{company.name}</Link></li>
            <li><Link href={routes.retreat} className="hover:underline">{retreat.name}</Link></li>
            <li><Link href={routes.retreatTerms} className="hover:underline">Booking terms</Link></li>
            <li><Link href={routes.privacy} className="hover:underline">Privacy notice</Link></li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-sm opacity-75 sm:flex-row sm:justify-between">
          <p>© {company.legalName}</p>
          <p>Website by Azed Designs</p>
        </Container>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { CancellationPolicy } from "@/components/retreat/CancellationPolicy";
import { balanceDueDate, earlyBirdDate, naira, pricing } from "@/content/pricing";
import { glance, retreat } from "@/content/retreat";
import { company, contact } from "@/content/site";

export const metadata: Metadata = {
  title: "Booking terms and cancellation policy",
  description: `Payment terms and cancellation policy for ${retreat.name}, ${retreat.dates}.`,
};

const h2 = "font-serif text-3xl text-primary";

export default function TermsPage() {
  const list = (items: readonly string[]) => items.map((i) => i.charAt(0).toLowerCase() + i.slice(1)).join(", ");
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <h1 className="font-serif text-5xl leading-tight text-primary">Booking terms and cancellation policy</h1>
        <p className="mt-4 text-lg text-muted">
          {retreat.name}, {retreat.dates}. Organised by {company.legalName}.
        </p>
        <div className="mt-10 space-y-10 text-lg leading-relaxed text-ink/90">
          <section className="space-y-3">
            <h2 className={h2}>Price and payment</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>The standard package price is {naira(pricing.standard)} per person.</li>
              <li>
                The early bird price is {naira(pricing.earlyBird)} per person, for full payment on or before {earlyBirdDate}.
              </li>
              <li>
                To pay in instalments, pay an initial reservation deposit of {naira(pricing.deposit)} per person. The balance may be
                paid in flexible instalments, with full payment completed on or before {balanceDueDate}.
              </li>
              <li>A place is confirmed once the deposit or full payment is received.</li>
            </ul>
          </section>
          <section className="space-y-3">
            <h2 className={h2}>What the price covers</h2>
            <p>
              Included: {glance.columns.map((c) => list(c.items)).join(", ")}. Not included: {list(glance.notIncluded)}.
            </p>
            <p>The itinerary’s activities and timings may be adjusted where necessary.</p>
          </section>
          <section className="space-y-5">
            <h2 className={h2}>Cancellation policy</h2>
            <CancellationPolicy />
            <p>
              Write to{" "}
              <a href={`mailto:${contact.email}`} className="text-primary underline">
                {contact.email}
              </a>{" "}
              or visit {contact.addressLines.join(", ")}.
            </p>
          </section>
        </div>
      </Container>
    </section>
  );
}

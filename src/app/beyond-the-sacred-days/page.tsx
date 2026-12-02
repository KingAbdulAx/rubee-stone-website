import Link from "next/link";
import { RetreatLogoStacked } from "@/components/brand/Logos";
import { Container } from "@/components/layout/Container";
import { routes } from "@/content/site";
import { retreat } from "@/content/retreat";

// Placeholder retreat page for milestone 1 (layout and theme). Full sections come in milestone 2.
export default function RetreatPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="flex max-w-3xl flex-col items-center text-center">
        <RetreatLogoStacked className="h-auto w-full max-w-lg" />
        <p className="eyebrow mt-10 flex flex-wrap justify-center gap-x-3 gap-y-2 text-primary">
          <span className="whitespace-nowrap">{retreat.dates}</span>
          <span aria-hidden className="text-accent">◆</span>
          <span className="whitespace-nowrap">{retreat.cities}</span>
        </p>
        <p className="mx-auto mt-6 max-w-xl font-serif text-2xl italic leading-relaxed text-muted">{retreat.summary}</p>
        <Link
          href={routes.retreatRegister}
          className="eyebrow mt-10 rounded-full bg-primary px-6 py-4 text-on-primary transition-colors hover:bg-primary-hover"
        >
          Register your interest
        </Link>
      </Container>
    </section>
  );
}

import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { company, routes } from "@/content/site";
import { retreat } from "@/content/retreat";

// Placeholder home page for milestone 1 (layout and theme). Full sections come in milestone 2.
export default function HomePage() {
  return (
    <section className="py-24 sm:py-32">
      <Container className="max-w-3xl text-center">
        <p className="eyebrow text-accent">{company.tagline}</p>
        <h1 className="mt-6 font-serif text-5xl leading-tight text-primary sm:text-6xl">
          Journeys to the Two Holy Mosques, planned with care
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted">{company.summary}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            href={routes.retreat}
            className="eyebrow rounded-full bg-primary px-6 py-4 text-on-primary transition-colors hover:bg-primary-hover"
          >
            {retreat.name}
          </Link>
          <Link href="/#contact" className="eyebrow rounded-full border border-line px-6 py-4 text-ink hover:border-primary">
            Contact us
          </Link>
        </div>
      </Container>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";
import { RetreatLogoStacked } from "@/components/brand/Logos";
import { Container } from "@/components/layout/Container";
import { CancellationPolicy } from "@/components/retreat/CancellationPolicy";
import { PriceCta } from "@/components/retreat/PriceCta";
import { StarMark } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { balanceDueDate, earlyBirdDate, earlyBirdSaving, naira, pricing } from "@/content/pricing";
import {
  closing,
  details,
  experience,
  facilitator,
  faqs,
  glance,
  hero,
  intro,
  itinerary,
  retreat,
  steps,
  whatsappRegisterMessage,
} from "@/content/retreat";
import { contact, routes, whatsappLink } from "@/content/site";
import { earlyBirdIsOpen } from "@/lib/early-bird";

const waRegister = whatsappLink(whatsappRegisterMessage);

export default function RetreatPage() {
  return (
    <>
      <Hero />
      <Intro />
      <Facilitator />
      <Experience />
      <Glance />
      <Itinerary />
      <Price />
      <Faqs />
      <Closing />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 bg-[url(/brand/btsd/pattern-rose-ivory.svg)] bg-[length:72px_72px] opacity-50"
      />
      <Container className="relative flex flex-col items-center py-16 text-center sm:py-20">
        <RetreatLogoStacked className="mx-auto h-auto w-full max-w-md" />
        <p className="eyebrow mt-8 flex flex-wrap justify-center gap-x-3 gap-y-2 text-primary">
          <span className="whitespace-nowrap">{retreat.dates}</span>
          <span aria-hidden className="text-accent max-sm:hidden">◆</span>
          <span className="whitespace-nowrap">{retreat.cities}</span>
        </p>
        <h1 className="mx-auto mt-8 max-w-3xl font-serif text-4xl leading-tight text-primary sm:text-5xl">{hero.question}</h1>
        <p className="mx-auto mt-5 max-w-2xl font-serif text-2xl italic leading-relaxed text-muted">{hero.invitation}</p>
        <PriceCta className="mt-9" />
      </Container>
    </section>
  );
}

function Intro() {
  return (
    <section id="about" className="py-20 sm:py-24">
      <Container className="max-w-3xl text-center">
        <StarMark className="mx-auto h-8 w-8" />
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/90">
          {intro.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="mt-9 font-serif text-3xl italic leading-snug text-primary">{intro.closing}</p>
      </Container>
    </section>
  );
}

function Facilitator() {
  return (
    <section id="facilitator" className="bg-surface py-20 sm:py-28">
      <Container className="grid items-center gap-12 md:grid-cols-[minmax(0,380px)_1fr] lg:gap-20">
        <Image
          src={facilitator.image.src}
          alt={facilitator.image.alt}
          width={facilitator.image.width}
          height={facilitator.image.height}
          sizes="(min-width: 768px) 380px, 90vw"
          className="mx-auto h-auto w-full max-w-[380px] rounded-t-[999px] rounded-b-3xl"
        />
        <div>
          <SectionHeading eyebrow={facilitator.eyebrow} title={facilitator.name} />
          <p className="mt-3 font-serif text-2xl italic text-muted">Also known as {facilitator.alsoKnownAs}</p>
          <p className="mt-6 text-lg font-medium text-primary">{facilitator.roles}</p>
          <div className="mt-5 space-y-5 text-lg leading-relaxed text-ink/90">
            {facilitator.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function Experience() {
  const { journal } = experience;
  return (
    <section id="experience" className="py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={experience.eyebrow} title={experience.title} align="center" />
        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {experience.items.map((item) => (
            <article key={item.title} className="rounded-2xl border border-line bg-bg p-7 sm:p-8">
              <StarMark className="h-5 w-5" />
              <h3 className="mt-4 font-serif text-2xl text-primary">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{item.text}</p>
            </article>
          ))}
        </div>

        <div className="relative mt-10 overflow-hidden rounded-3xl bg-primary px-6 py-12 text-on-primary sm:px-12">
          <div
            aria-hidden
            className="absolute inset-0 bg-[url(/brand/btsd/pattern-sand-maroon.svg)] bg-[length:72px_72px]"
          />
          <div className="relative text-center">
            <h3 className="font-serif text-4xl text-ivory">{journal.title}</h3>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-sand">{journal.text}</p>
          </div>
          <ul className="relative mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
            {journal.pages.map((p) => (
              <li key={p.src}>
                <Image
                  src={p.src}
                  alt={p.alt}
                  width={641}
                  height={910}
                  sizes="(min-width: 768px) 210px, 45vw"
                  className="h-auto w-full rounded-md shadow-lg ring-1 ring-gold/40"
                />
              </li>
            ))}
          </ul>
        </div>

        <dl id="details" className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
          {details.map((d) => (
            <div key={d.label} className="rounded-2xl bg-surface px-4 py-6 text-center sm:px-6">
              <dt className="eyebrow text-[0.65rem] text-gold-dark sm:text-[0.75rem]">{d.label}</dt>
              <dd className="mt-2 font-serif text-xl leading-snug text-primary sm:text-2xl">
                {d.value}
                {"note" in d && <span className="block font-sans text-sm text-muted">{d.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

function Glance() {
  return (
    <section id="included" className="bg-surface py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={glance.eyebrow} title={glance.title} align="center" />
        <div className="mx-auto mt-14 grid max-w-4xl gap-6 sm:grid-cols-2">
          {glance.photos.map((p) => (
            <figure key={p.src}>
              <Image
                src={p.src}
                alt={p.alt}
                width={1200}
                height={800}
                sizes="(min-width: 640px) 440px, 90vw"
                className="h-auto w-full rounded-3xl"
              />
              <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 px-1">
                <span className="font-serif text-2xl text-primary">{p.city}</span>
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="text-xs text-muted hover:underline">
                  Photo: {p.credit}
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mx-auto mt-10 grid max-w-4xl overflow-hidden rounded-3xl bg-bg md:grid-cols-2 md:divide-x md:divide-line">
          {glance.columns.map((c) => (
            <div key={c.title} className="px-7 py-9 max-md:border-b max-md:border-line sm:px-10">
              <h3 className="font-serif text-3xl text-primary">{c.title}</h3>
              <ul className="mt-5 divide-y divide-line">
                {c.items.map((i) => (
                  <li key={i} className="flex gap-3 py-2.5 leading-relaxed text-ink/90">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="bg-surface/50 px-7 py-5 text-muted sm:px-10 md:col-span-2 md:border-t md:border-line">
            <strong className="text-ink">Not included:</strong> {glance.notIncluded.join("; ").toLowerCase()}.
          </p>
        </div>
        <PriceCta className="mt-12" />
      </Container>
    </section>
  );
}

function Itinerary() {
  return (
    <section id="itinerary" className="py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={itinerary.eyebrow} title={itinerary.title} align="center" />
        <ol className="mx-auto mt-14 max-w-2xl border-l border-accent/60">
          {itinerary.days.map((d) => (
            <li key={d.date} className="relative grid gap-x-6 pb-7 pl-8 last:pb-0 sm:grid-cols-[9rem_1fr]">
              <span aria-hidden className="absolute -left-[5px] top-2 h-2.5 w-2.5 rotate-45 bg-accent" />
              <span className="pt-0.5 text-muted">{d.date}</span>
              <span className="font-serif text-2xl leading-snug text-primary">{d.text}</span>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-10 max-w-2xl text-center leading-relaxed text-muted">{itinerary.note}</p>
        <PriceCta className="mt-12" />
      </Container>
    </section>
  );
}

async function Price() {
  const early = await earlyBirdIsOpen();
  const card = "flex flex-col rounded-3xl bg-ivory px-7 py-9 text-center text-ink sm:px-10";
  return (
    <section id="price" className="relative overflow-hidden bg-primary py-20 text-on-primary sm:py-28">
      <div
        aria-hidden
        className="absolute inset-0 bg-[url(/brand/btsd/pattern-sand-maroon.svg)] bg-[length:72px_72px]"
      />
      <Container className="relative">
        <SectionHeading eyebrow={steps.eyebrow} title={steps.title} align="center" tone="onDark" />
        <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.items.map((s, i) => (
            <li key={s.title}>
              <span className="font-serif text-4xl text-gold-light">{i + 1}</span>
              <h3 className="mt-1 font-serif text-2xl text-ivory">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-sand">{s.text}</p>
            </li>
          ))}
        </ol>

        <p className="mt-16 text-center text-lg text-sand">
          Standard package price: <strong className="font-serif text-3xl font-normal text-ivory">{naira(pricing.standard)}</strong>{" "}
          per person
        </p>
        <div className="mx-auto mt-8 grid max-w-4xl gap-6 md:grid-cols-2">
          {early ? (
            <article className={card}>
              <p className="eyebrow text-gold-dark">Option 1 · Early bird</p>
              <p className="mt-4 font-serif text-5xl text-primary">{naira(pricing.earlyBird)}</p>
              <p className="mt-3 text-lg font-medium text-primary">Save {naira(earlyBirdSaving)}</p>
              <p className="mt-2 leading-relaxed text-muted">Full payment on or before {earlyBirdDate}.</p>
            </article>
          ) : (
            <article className={card}>
              <p className="eyebrow text-gold-dark">Option 1 · Full payment</p>
              <p className="mt-4 font-serif text-5xl text-primary">{naira(pricing.standard)}</p>
              <p className="mt-3 leading-relaxed text-muted">Pay everything at once and you’re done.</p>
            </article>
          )}
          <article className={card}>
            <p className="eyebrow text-gold-dark">Option 2 · Instalments</p>
            <p className="mt-4 font-serif text-5xl text-primary">{naira(pricing.standard)}</p>
            <p className="mt-3 text-lg font-medium text-primary">{naira(pricing.deposit)} deposit reserves your place</p>
            <p className="mt-2 leading-relaxed text-muted">
              Pay the remaining {naira(pricing.standard - pricing.deposit)} in flexible instalments, completed on or before{" "}
              {balanceDueDate}.
            </p>
          </article>
        </div>
        <PriceCta tone="onDark" className="mt-12" />
      </Container>
    </section>
  );
}

function Faqs() {
  return (
    <section id="faqs" className="py-20 sm:py-28">
      <Container className="max-w-3xl">
        <SectionHeading eyebrow="Questions" title="Frequently asked questions" align="center" />
        <div className="mt-12 divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 font-serif text-2xl text-primary [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden
                  className="shrink-0 font-sans text-3xl leading-none text-accent transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <div className="space-y-3 pb-5 pr-6 text-lg leading-relaxed text-muted sm:pr-10">
                {f.policy ? <CancellationPolicy /> : f.a.map((p) => <p key={p}>{p}</p>)}
                {(f.link || f.whatsapp) && (
                  <p className="flex flex-wrap gap-x-6 gap-y-2">
                    {f.link && (
                      <Link href={f.link.href} className="text-primary underline underline-offset-4">
                        {f.link.label}
                      </Link>
                    )}
                    {f.whatsapp && (
                      <a href={waRegister} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                        Message us on WhatsApp
                      </a>
                    )}
                  </p>
                )}
              </div>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Closing() {
  return (
    <section className="bg-surface py-20 sm:py-28">
      <Container className="flex max-w-3xl flex-col items-center text-center">
        <StarMark className="h-9 w-9" />
        <h2 className="mt-6 font-serif text-4xl leading-tight text-primary sm:text-5xl">{closing.title}</h2>
        <div className="mt-7 space-y-5 text-lg leading-relaxed text-ink/90">
          {closing.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="mt-9 font-script text-4xl text-primary sm:text-5xl">{closing.accent}</p>
        <PriceCta className="mt-10" />
        <p className="mt-8 text-sm text-muted">
          Or call{" "}
          <a href={contact.phoneHref} className="underline">
            {contact.phoneDisplay}
          </a>
          . See the{" "}
          <Link href={routes.retreatTerms} className="underline">
            booking terms and cancellation policy
          </Link>
          .
        </p>
      </Container>
    </section>
  );
}

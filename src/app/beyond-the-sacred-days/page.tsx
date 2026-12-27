import Image from "next/image";
import { RetreatLogoStacked } from "@/components/brand/Logos";
import { Container } from "@/components/layout/Container";
import { ButtonLink, WhatsAppButton } from "@/components/ui/Button";
import { StarMark } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contact, routes, whatsappLink } from "@/content/site";
import {
  about,
  experience,
  facilitator,
  faqs,
  itinerary,
  retreat,
  retreatFlags,
  whatsappRegisterMessage,
  whyChoose,
} from "@/content/retreat";

const waRegister = whatsappLink(whatsappRegisterMessage);

export default function RetreatPage() {
  return (
    <>
      <Hero />
      <About />
      <WhyChoose />
      {retreatFlags.showFacilitator && <Facilitator />}
      <Experience />
      <Itinerary />
      <Faqs />
      <RegisterBand />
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
      <Container className="relative flex flex-col items-center py-16 text-center sm:py-24">
        <StarMark className="h-9 w-9" />
        <RetreatLogoStacked className="mx-auto mt-6 h-auto w-full max-w-lg" />
        <p className="eyebrow mt-10 flex flex-wrap justify-center gap-x-3 gap-y-2 text-primary">
          <span className="whitespace-nowrap">{retreat.dates}</span>
          <span aria-hidden className="text-accent">◆</span>
          <span className="whitespace-nowrap">7 nights Madinah · 7 nights Makkah</span>
        </p>
        <p className="mx-auto mt-6 max-w-2xl font-serif text-2xl italic leading-relaxed text-muted">{retreat.summary}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <ButtonLink href={routes.retreatRegister}>Register your interest</ButtonLink>
          <WhatsAppButton href={waRegister} />
        </div>
      </Container>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="py-20 sm:py-28">
      <Container className="grid gap-12 md:grid-cols-[1.2fr_1fr] md:items-center">
        <div>
          <SectionHeading eyebrow={about.eyebrow} title={about.title} />
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/90">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-4">
          {about.facts.map((f) => (
            <div key={f.label} className="rounded-t-[999px] rounded-b-2xl bg-surface px-5 pb-7 pt-12 text-center">
              <dt className="eyebrow text-accent">{f.label}</dt>
              <dd className="mt-3 font-serif text-2xl leading-snug text-primary">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

function WhyChoose() {
  return (
    <section className="relative overflow-hidden bg-primary py-20 text-on-primary sm:py-28">
      <div
        aria-hidden
        className="absolute inset-0 bg-[url(/brand/btsd/pattern-sand-maroon.svg)] bg-[length:72px_72px]"
      />
      <Container className="relative">
        <SectionHeading eyebrow={whyChoose.eyebrow} title={whyChoose.title} align="center" tone="onDark" />
        <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {whyChoose.items.map((item) => (
            <li key={item.title} className="flex gap-4">
              <StarMark className="mt-1 h-6 w-6 shrink-0" />
              <div>
                <h3 className="font-serif text-2xl text-ivory">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-sand">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-16 text-center font-script text-4xl text-gold-light sm:text-5xl">{whyChoose.closing}</p>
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
  return (
    <section id="experience" className="py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={experience.eyebrow} title={experience.title} align="center" />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {experience.items.map((item) => (
            <article key={item.title} className="rounded-2xl border border-line bg-bg p-7">
              <StarMark className="h-5 w-5" />
              <h3 className="mt-4 font-serif text-2xl text-primary">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{item.text}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 grid items-center gap-8 overflow-hidden rounded-3xl bg-surface p-8 sm:p-12 md:grid-cols-[auto_1fr]">
          <Image src="/brand/btsd/emblem.svg" alt="" width={240} height={312} className="mx-auto h-40 w-auto" />
          <div>
            <h3 className="font-serif text-3xl text-primary">{experience.materials.title}</h3>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink/90">{experience.materials.text}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Itinerary() {
  return (
    <section id="itinerary" className="bg-surface py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={itinerary.eyebrow} title={itinerary.title} intro={itinerary.note} align="center" />
        <ol className="mx-auto mt-14 grid max-w-4xl gap-4 sm:grid-cols-4">
          {itinerary.keyDates.map((k) => (
            <li key={k.date} className="relative rounded-2xl bg-bg p-5 text-center">
              <p className="eyebrow text-accent">{k.date}</p>
              <p className="mt-2 font-serif text-xl leading-snug text-primary">{k.text}</p>
            </li>
          ))}
        </ol>
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          {itinerary.cities.map((city) => (
            <article key={city.name} className="rounded-t-[999px] rounded-b-3xl bg-bg px-8 pb-10 pt-20 sm:px-10">
              <p className="eyebrow text-center text-accent">{city.nights} nights</p>
              <h3 className="mt-2 text-center font-serif text-4xl text-primary">{city.name}</h3>
              <ul className="mt-8 space-y-3">
                {city.highlights.map((h) => (
                  <li key={h} className="flex gap-3 leading-relaxed text-ink/90">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                    {h}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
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
              <p className="pb-5 pr-10 text-lg leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

function RegisterBand() {
  return (
    <section id="register" className="relative overflow-hidden bg-primary py-20 text-on-primary sm:py-24">
      <div
        aria-hidden
        className="absolute inset-0 bg-[url(/brand/btsd/pattern-sand-maroon.svg)] bg-[length:72px_72px]"
      />
      <Container className="relative flex flex-col items-center text-center">
        <StarMark className="h-9 w-9" />
        <h2 className="mt-6 font-serif text-4xl leading-tight text-ivory sm:text-5xl">
          The journey continues beyond the sacred days
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand">
          Places are limited to {retreat.capacity} sisters. Register your interest online or message us on WhatsApp, and
          we will be in touch with the next steps.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <ButtonLink href={routes.retreatRegister} variant="light">
            Register your interest
          </ButtonLink>
          <WhatsAppButton href={waRegister} tone="onDark" />
        </div>
        <p className="mt-8 text-sm text-sand/90">
          Or call{" "}
          <a href={contact.phoneHref} className="underline">
            {contact.phoneDisplay}
          </a>
        </p>
      </Container>
    </section>
  );
}

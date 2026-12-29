import Image from "next/image";
import Link from "next/link";
import { RetreatLogoStacked } from "@/components/brand/Logos";
import { Container } from "@/components/layout/Container";
import { ButtonLink, WhatsAppButton } from "@/components/ui/Button";
import { MailIcon, PhoneIcon, PinIcon, StarMark, WhatsAppIcon } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Slider } from "@/components/ui/Slider";
import { contact, home, routes, whatsappLink } from "@/content/site";
import { retreat, whatsappRegisterMessage } from "@/content/retreat";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Values />
      <Trips />
      <Licences />
      <Founder />
      <Reviews />
      <Contact />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 bg-[url(/brand/btsd/pattern-rose-ivory.svg)] bg-[length:72px_72px] opacity-40"
      />
      <Container className="relative grid items-center gap-12 py-20 md:grid-cols-[1.15fr_1fr] md:py-28">
        <div>
          <p className="eyebrow text-accent">Umrah journeys from Kaduna</p>
          <h1 className="mt-6 font-serif text-5xl leading-[1.05] text-ink sm:text-6xl">
            {home.hero.title}
            <span className="mt-2 block italic text-primary">{home.hero.titleAccent}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{home.hero.intro}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <ButtonLink href="/#trips">Explore upcoming trips</ButtonLink>
            <WhatsAppButton
              href={whatsappLink("Assalamu alaikum. I would like to know more about your Umrah trips.")}
              label="Chat on WhatsApp"
            />
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[15rem] sm:max-w-sm">
          <div className="relative aspect-[301/430]">
            <Image src="/brand/btsd/arch-outline-gold.svg" alt="" fill className="object-contain" priority />
            <div className="absolute inset-x-[14%] top-[30%] flex flex-col items-center gap-6">
              <Image src="/brand/rubee-stone/mark.png" alt="" width={512} height={512} className="w-full" />
              <p className="eyebrow whitespace-nowrap text-center text-primary max-sm:text-[0.55rem]! max-sm:tracking-[0.1em]!">Explore • Experience • Belong</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="py-20 sm:py-28">
      <Container className="grid gap-12 md:grid-cols-[1fr_1.2fr]">
        <SectionHeading eyebrow={home.about.eyebrow} title={home.about.title} />
        <div className="space-y-5 text-lg leading-relaxed text-ink/90">
          {home.about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="border-l-2 border-accent pl-5 font-serif text-2xl italic leading-snug text-primary">
            {home.about.closing}
          </p>
        </div>
      </Container>
    </section>
  );
}

function Values() {
  return (
    <section className="relative overflow-hidden bg-primary py-20 text-on-primary sm:py-24">
      <div
        aria-hidden
        className="absolute inset-0 bg-[url(/brand/btsd/pattern-sand-maroon.svg)] bg-[length:72px_72px] opacity-80"
      />
      <Container className="relative">
        <div className="grid gap-10 text-center md:grid-cols-3">
          {home.values.items.map((v) => (
            <div key={v.title}>
              <p className="font-serif text-4xl text-gold-light">{v.title}</p>
              <p className="mt-2 text-lg text-sand">{v.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-12 text-center font-serif text-2xl italic text-ivory">{home.values.closing}</p>
      </Container>
    </section>
  );
}

function Trips() {
  return (
    <section id="trips" className="py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={home.trips.eyebrow} title={home.trips.title} align="center" />
        <article
          data-theme="retreat"
          className="mx-auto mt-14 grid max-w-5xl overflow-hidden rounded-3xl border border-line bg-bg text-ink shadow-sm md:grid-cols-[1fr_1.1fr]"
        >
          <div className="relative flex items-center justify-center bg-surface px-8 py-14">
            <div
              aria-hidden
              className="absolute inset-0 bg-[url(/brand/btsd/pattern-rose-ivory.svg)] bg-[length:64px_64px] opacity-60"
            />
            <RetreatLogoStacked className="relative h-auto w-full max-w-sm" />
          </div>
          <div className="flex flex-col justify-center gap-5 px-5 py-10 sm:px-12">
            <p className="eyebrow text-accent">{retreat.type}</p>
            <h3 className="font-serif text-4xl text-primary">{retreat.name}</h3>
            <p className="eyebrow flex flex-wrap gap-x-3 gap-y-1 text-primary">
              <span>{retreat.dates}</span>
              <span aria-hidden className="text-accent max-sm:hidden">◆</span>
              <span>{retreat.cities}</span>
            </p>
            <p className="leading-relaxed text-muted">{retreat.summary}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <ButtonLink href={routes.retreat}>Discover the retreat</ButtonLink>
              <WhatsAppButton href={whatsappLink(whatsappRegisterMessage)} />
            </div>
          </div>
        </article>
      </Container>
    </section>
  );
}

function Licences() {
  const { licences } = home;
  return (
    <section id="licences" className="bg-surface py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={licences.eyebrow} title={licences.title} intro={licences.text} align="center" />
        <div className="mx-auto mt-12 max-w-xl">
          <Slider label="Licences and accreditation" seconds={4}>
            {licences.items.map((l) => (
              <figure key={l.short} className="mx-1 flex w-full flex-col items-center rounded-3xl bg-white px-8 py-10 shadow-sm">
                <div className="flex h-44 items-center justify-center">
                  <Image src={l.src} alt={`${l.short} logo`} width={l.width} height={l.height} className="max-h-44 w-auto max-w-[260px] object-contain" />
                </div>
                <figcaption className="mt-6 text-center text-muted">{l.name}</figcaption>
              </figure>
            ))}
          </Slider>
        </div>
      </Container>
    </section>
  );
}

function Founder() {
  const { founder } = home;
  return (
    <section id="founder" className="py-20 sm:py-28">
      <Container className="grid gap-12 md:grid-cols-[minmax(0,380px)_1fr] lg:gap-20">
        <div className="mx-auto w-full max-w-[380px] self-start overflow-hidden rounded-t-[999px] rounded-b-3xl border border-line bg-white md:sticky md:top-28">
          <Image
            src={founder.image.src}
            alt={`${founder.name}, ${founder.role} of Rubee-Stone Voyages`}
            width={founder.image.width}
            height={founder.image.height}
            sizes="(min-width: 768px) 380px, 90vw"
            className="h-auto w-full"
          />
        </div>
        <div>
          <SectionHeading eyebrow={founder.eyebrow} title={founder.name} />
          <p className="mt-4 text-lg font-medium text-primary">{founder.role}</p>
          <p className="mt-6 font-serif text-2xl italic leading-snug text-muted">{founder.lead}</p>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink/90">
            {founder.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="border-l-2 border-accent pl-5 font-serif text-2xl italic leading-snug text-primary">{founder.closing}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Reviews() {
  const { reviews } = home;
  return (
    <section id="reviews" className="bg-surface py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={reviews.eyebrow} title={reviews.title} align="center" />
        <div className="mx-auto mt-12 max-w-3xl">
          <Slider label="Reviews" seconds={8}>
            {reviews.items.map((text) => (
              <figure key={text} className="mx-1 flex w-full flex-col items-center justify-center rounded-3xl bg-bg px-7 py-12 text-center shadow-sm sm:px-14">
                <StarMark className="h-7 w-7" />
                <blockquote className="mt-6 font-serif text-2xl leading-relaxed text-ink">“{text}”</blockquote>
                <figcaption className="mt-6 text-sm text-muted">{reviews.source}</figcaption>
              </figure>
            ))}
          </Slider>
        </div>
      </Container>
    </section>
  );
}

function Contact() {
  const cards = [
    { icon: <WhatsAppIcon className="h-6 w-6" />, label: "WhatsApp", value: contact.phoneDisplay, href: contact.whatsappHref, external: true },
    { icon: <PhoneIcon className="h-6 w-6" />, label: "Call", value: contact.phoneDisplay, href: contact.phoneHref },
    { icon: <MailIcon className="h-6 w-6" />, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: <PinIcon className="h-6 w-6" />, label: "Visit", value: contact.addressLines.join(", ") },
  ];
  return (
    <section id="contact" className=" py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={home.contact.eyebrow} title={home.contact.title} intro={home.contact.text} align="center" />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const inner = (
              <>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary">{c.icon}</span>
                <span className="eyebrow mt-5 block text-accent">{c.label}</span>
                <span className="mt-2 block break-words leading-relaxed text-ink">{c.value}</span>
              </>
            );
            const cls = "flex flex-col items-start rounded-2xl bg-bg p-7 shadow-sm";
            return c.href ? (
              <a
                key={c.label}
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`${cls} transition-shadow hover:shadow-md`}
              >
                {inner}
              </a>
            ) : (
              <div key={c.label} className={cls}>
                {inner}
              </div>
            );
          })}
        </div>
        <p className="mt-10 text-center text-muted">
          Follow us on{" "}
          <Link href={contact.socials[0].href} target="_blank" rel="noopener noreferrer" className="text-primary underline">
            Instagram
          </Link>
        </p>
      </Container>
    </section>
  );
}

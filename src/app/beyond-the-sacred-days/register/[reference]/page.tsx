import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/Container";
import { WhatsAppButton } from "@/components/ui/Button";
import { StarMark } from "@/components/ui/Icons";
import { contact, whatsappLink } from "@/content/site";
import { retreat } from "@/content/retreat";
import type { RegistrationState } from "@/lib/db/schema";
import { getRegistrationByReference, normaliseReference } from "@/lib/registration/service";

export const metadata: Metadata = {
  title: "Your registration",
  robots: { index: false, follow: false },
};

const stateCopy: Record<RegistrationState, { label: string; title: string; text: string }> = {
  received: {
    label: "Interest received",
    title: "We’ve received your registration",
    text: "Thank you. Our team will contact you on WhatsApp or by phone with the next steps, including payment details once the package is confirmed.",
  },
  pending_payment: {
    label: "Awaiting payment",
    title: "Your place is being held",
    text: "Your place is held until your payment deadline. Our team will share the payment details with you.",
  },
  confirmed: {
    label: "Confirmed",
    title: "Your place is confirmed",
    text: "Alhamdulillah, your payment has been received and your place is confirmed. We will be in touch with preparation details.",
  },
  failed: {
    label: "Payment not completed",
    title: "Your payment wasn’t completed",
    text: "Your place is no longer held. If you would still like to join, please message us and we will help.",
  },
  unmatched: {
    label: "Checking your payment",
    title: "We’re matching your payment",
    text: "We have received a payment we are matching to your registration. We will confirm shortly.",
  },
  waitlisted: {
    label: "Waiting list",
    title: "You’re on the waiting list",
    text: "All places are currently taken. If a place opens up, we will contact you straight away.",
  },
  cancelled: {
    label: "Cancelled",
    title: "This registration was cancelled",
    text: "If you think this is a mistake, please contact us.",
  },
};

export default function StatusPage({ params }: PageProps<"/beyond-the-sacred-days/register/[reference]">) {
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-2xl">
        <Suspense fallback={<p className="text-center text-muted">Loading your registration…</p>}>
          <Status params={params} />
        </Suspense>
      </Container>
    </section>
  );
}

async function Status({ params }: { params: Promise<{ reference: string }> }) {
  const { reference: raw } = await params;
  await connection();
  const reference = normaliseReference(decodeURIComponent(raw));
  if (!reference) notFound();
  const r = getRegistrationByReference(reference);
  if (!r) notFound();

  const copy = stateCopy[r.state];
  const firstName = r.fullName.trim().split(/\s+/)[0];
  const wa = whatsappLink(`Assalamu alaikum. My registration reference is ${r.reference}.`);

  return (
    <div className="rounded-3xl border border-line bg-bg p-8 text-center shadow-sm sm:p-12">
      <StarMark className="mx-auto h-9 w-9" />
      <p className="eyebrow mt-6 text-accent">{copy.label}</p>
      <h1 className="mt-4 font-serif text-4xl text-primary sm:text-5xl">{copy.title}</h1>
      <p className="mt-4 text-lg text-ink">Assalamu alaikum {firstName},</p>
      <p className="mx-auto mt-3 max-w-lg text-lg leading-relaxed text-muted">{copy.text}</p>

      <dl className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-4 text-left">
        <div className="rounded-2xl bg-surface px-5 py-4">
          <dt className="eyebrow text-[0.65rem] text-accent">Reference</dt>
          <dd className="mt-1 font-serif text-2xl tracking-wide text-primary">{r.reference}</dd>
        </div>
        <div className="rounded-2xl bg-surface px-5 py-4">
          <dt className="eyebrow text-[0.65rem] text-accent">People</dt>
          <dd className="mt-1 font-serif text-2xl text-primary">{r.partySize}</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm text-muted">Keep your reference. We have also sent it to your email.</p>

      <div className="mt-8 flex justify-center">
        <WhatsAppButton href={wa} label="Message us on WhatsApp" />
      </div>
      <p className="mt-6 text-sm text-muted">
        {retreat.name} · {retreat.dates} · Call <a href={contact.phoneHref} className="underline">{contact.phoneDisplay}</a>
      </p>
    </div>
  );
}

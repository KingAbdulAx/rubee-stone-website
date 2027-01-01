import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/Container";
import { RegisterForm } from "@/components/register/RegisterForm";
import { WhatsAppButton } from "@/components/ui/Button";
import { balanceDueDate, earlyBirdDate, naira, pricing } from "@/content/pricing";
import { retreat, whatsappRegisterMessage } from "@/content/retreat";
import { contact, whatsappLink } from "@/content/site";
import { earlyBirdIsOpen } from "@/lib/early-bird";
import { registrationMode } from "@/lib/payments/config";
import { isPreviewSite } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Reserve your place",
  description: `Reserve your place on ${retreat.name}, ${retreat.type}, ${retreat.dates}.`,
};

export default function RegisterPage() {
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <div className="text-center">
          <p className="eyebrow text-accent">{retreat.dates} · {retreat.cities}</p>
          <h1 className="mt-4 font-serif text-5xl text-primary">Reserve your place</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">
            It takes about three minutes. If you haven’t spoken to us yet, message us on WhatsApp first and we’ll guide you
            through the documents you need.
          </p>
          <PriceSummary />
        </div>

        <div className="mt-10">
          <Suspense fallback={<p className="text-center text-muted">Loading the form…</p>}>
            <Form />
          </Suspense>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 rounded-3xl bg-surface px-6 py-8 text-center">
          <p className="font-serif text-2xl text-primary">Prefer to register by message?</p>
          <WhatsAppButton href={whatsappLink(whatsappRegisterMessage)} />
          <p className="text-sm text-muted">
            Or call <a className="text-primary underline" href={contact.phoneHref}>{contact.phoneDisplay}</a>
          </p>
        </div>
      </Container>
    </section>
  );
}

/** The mode is a server setting, so it is read when the page is requested. */
async function Form() {
  await connection();
  return (
    <>
      {isPreviewSite && (
        <p className="mb-6 rounded-2xl border border-accent px-6 py-4 text-center text-ink">
          Preview only: you can try the form, but nothing you enter is saved. To register now, message us on WhatsApp.
        </p>
      )}
      <RegisterForm mode={registrationMode()} />
    </>
  );
}

async function PriceSummary() {
  const early = await earlyBirdIsOpen();
  return (
    <div className="mx-auto mt-6 max-w-xl rounded-2xl bg-surface px-6 py-5 text-ink">
      <p>
        <strong className="font-serif text-2xl font-normal text-primary">{naira(pricing.standard)}</strong> per person
        {early && (
          <>
            , or <strong className="font-serif text-2xl font-normal text-primary">{naira(pricing.earlyBird)}</strong> paid in full by{" "}
            {earlyBirdDate}
          </>
        )}
      </p>
      <p className="mt-1 text-sm text-muted">
        A {naira(pricing.deposit)} deposit reserves your place. Pay the balance in instalments by {balanceDueDate}.
      </p>
    </div>
  );
}

import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { RegisterForm } from "@/components/register/RegisterForm";
import { WhatsAppButton } from "@/components/ui/Button";
import { contact, whatsappLink } from "@/content/site";
import { retreat, whatsappRegisterMessage } from "@/content/retreat";

export const metadata: Metadata = {
  title: "Register",
  description: `Register your interest in ${retreat.name}, ${retreat.type}, ${retreat.dates}.`,
};

export default function RegisterPage() {
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <div className="text-center">
          <p className="eyebrow text-accent">{retreat.dates} · {retreat.cities}</p>
          <h1 className="mt-4 font-serif text-5xl text-primary">Register your interest</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">
            It takes about three minutes. We will contact you with the next steps, including payment details once the
            package is confirmed.
          </p>
        </div>

        <div className="mt-10">
          <RegisterForm />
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

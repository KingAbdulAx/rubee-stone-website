import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { WhatsAppButton } from "@/components/ui/Button";
import { contact, whatsappLink } from "@/content/site";
import { whatsappRegisterMessage } from "@/content/retreat";

export const metadata: Metadata = { title: "Register" };

// The online registration form is built in milestone 3. Until then, WhatsApp is the way to register.
export default function RegisterPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="max-w-2xl text-center">
        <p className="eyebrow text-accent">Registration</p>
        <h1 className="mt-4 font-serif text-5xl text-primary">Register your interest</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">
          Our online registration form opens here soon. You can register today on WhatsApp, and our team will reply
          with the next steps.
        </p>
        <div className="mt-10 flex justify-center">
          <WhatsAppButton href={whatsappLink(whatsappRegisterMessage)} />
        </div>
        <p className="mt-8 text-muted">
          Or call <a className="text-primary underline" href={contact.phoneHref}>{contact.phoneDisplay}</a>, or email{" "}
          <a className="text-primary underline" href={`mailto:${contact.email}`}>{contact.email}</a>.
        </p>
      </Container>
    </section>
  );
}

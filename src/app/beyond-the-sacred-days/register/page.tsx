import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { contact } from "@/content/site";

export const metadata: Metadata = { title: "Register" };

// Placeholder. The registration form is built in milestone 3.
export default function RegisterPage() {
  return (
    <section className="py-20">
      <Container className="max-w-2xl text-center">
        <p className="eyebrow text-accent">Registration</p>
        <h1 className="mt-4 font-serif text-5xl text-primary">Opening soon</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">
          Registration will open here shortly. To be the first to know, message us on{" "}
          <a className="underline" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>{" "}
          or call <a className="underline" href={contact.phoneHref}>{contact.phoneDisplay}</a>.
        </p>
      </Container>
    </section>
  );
}

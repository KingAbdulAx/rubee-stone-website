import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { company, contact } from "@/content/site";

export const metadata: Metadata = { title: "Privacy notice" };

// Placeholder. The full notice (Nigeria Data Protection Act 2023) is written with the registration milestone.
export default function PrivacyPage() {
  return (
    <section className="py-20">
      <Container className="max-w-3xl">
        <p className="eyebrow text-accent">{company.legalName}</p>
        <h1 className="mt-4 font-serif text-5xl text-primary">Privacy notice</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">
          Our full privacy notice will be published here before registration opens. For any question about your
          personal information, email <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a>.
        </p>
      </Container>
    </section>
  );
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/Container";
import { company, contact } from "@/content/site";

export const metadata: Metadata = { title: "Privacy notice" };

const updated = "9 December 2026";

export default function PrivacyPage() {
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <p className="eyebrow text-accent">{company.legalName}</p>
        <h1 className="mt-4 font-serif text-5xl text-primary">Privacy notice</h1>
        <p className="mt-4 text-muted">Last updated {updated}</p>

        <div className="mt-10 space-y-10 text-lg leading-relaxed text-ink/90">
          <Part title="Who we are">
            <p>
              {company.legalName} (“we”, “us”) is a travel company based at {contact.addressLines.join(", ")}. We are
              responsible for the personal information you give us through this website, and we handle it in line with
              the Nigeria Data Protection Act 2023.
            </p>
          </Part>

          <Part title="What we collect">
            <p>When you register for a trip, we collect:</p>
            <ul>
              <li>your name as on your passport, phone number, email address and city;</li>
              <li>whether it is your first Umrah, how many people you are registering and their names;</li>
              <li>your rooming preference and, if you give them, an emergency contact’s name, relationship and phone;</li>
              <li>
                if you choose to share them, accessibility, mobility or dietary needs. This can be health information,
                so we only keep it if you tick the box agreeing to its use;
              </li>
              <li>your choices about updates, and the date and time you registered.</li>
            </ul>
            <p>
              When you pay, we keep a record of the payment: the amount, date, method and reference, and for a bank
              transfer the name on the paying account. Card payments are made on Paystack, a licensed payment
              provider; we never see or store your card details.
            </p>
          </Part>

          <Part title="Why we use it">
            <ul>
              <li>to process your registration, contact you about it and arrange your trip;</li>
              <li>to look after you during the retreat, including any needs you have told us about;</li>
              <li>to reach your emergency contact if we need to;</li>
              <li>to send you updates about this and future trips, only if you agreed to them.</li>
            </ul>
            <p>
              We rely on the steps needed to arrange the trip you asked for, on your consent (for health information
              and updates), and on our legal obligations, for example for financial records.
            </p>
          </Part>

          <Part title="Who sees it">
            <p>
              Only the Rubee-Stone Voyages team who arrange your trip, and the retreat facilitator where it is needed to
              care for you. When we book your travel, we share the details needed for that with airlines, hotels,
              visa and transport providers. We also use trusted service providers to host this website, send emails
              and take card payments (Paystack);
              they may only use your information to provide that service. We never sell your information.
            </p>
          </Part>

          <Part title="How long we keep it">
            <p>
              We keep registration details for up to 12 months after the trip ends, then delete them, unless we must keep
              some records for longer for legal or accounting reasons. Health and accessibility information is deleted
              soonest, once it is no longer needed for the trip.
            </p>
          </Part>

          <Part title="How we protect it">
            <p>
              Your information is stored on a secured server, sent over encrypted connections and visible only to people
              with an account and a reason to see it.
            </p>
          </Part>

          <Part title="Your rights">
            <p>
              You can ask to see the information we hold about you, correct it, delete it, or withdraw your consent at any
              time (this does not affect what we did before). You can also object to how we use it, or ask for a copy to
              take elsewhere. To do any of this, email{" "}
              <a className="text-primary underline" href={`mailto:${contact.email}`}>{contact.email}</a> or call{" "}
              <a className="text-primary underline" href={contact.phoneHref}>{contact.phoneDisplay}</a>. If you are not
              happy with our response, you can complain to the Nigeria Data Protection Commission.
            </p>
          </Part>

          <Part title="Changes to this notice">
            <p>If we change how we use your information, we will update this page and the date above.</p>
          </Part>
        </div>
      </Container>
    </section>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
      <h2 className="font-serif text-3xl text-primary">{title}</h2>
      {children}
    </section>
  );
}

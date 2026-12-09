/**
 * Company content for Rubee-Stone Voyages.
 * Edit this file to change text on the company pages, header and footer.
 * Copy source: client's design content document ("Landing page" section).
 */

export const company = {
  name: "Rubee-Stone Voyages",
  legalName: "Rubee-Stone Voyages Limited",
  tagline: "Explore • Experience • Belong",
  summary:
    "A travel company with a special focus on Umrah, helping pilgrims experience their journey with confidence, understanding and peace of mind.",
} as const;

const whatsappNumber = "2348120981685";

export const contact = {
  phoneDisplay: "0812 098 1685",
  phoneHref: "tel:+2348120981685",
  whatsappNumber,
  whatsappHref: `https://wa.me/${whatsappNumber}`,
  email: "inforubeevoyage@gmail.com",
  addressLines: ["Suite 2, first floor, Dantata Plaza", "Independence Way, Kaduna"],
  socials: [{ label: "Instagram", href: "https://www.instagram.com/rubee_stone_voyage" }] as {
    label: string;
    href: string;
  }[],
} as const;

/** WhatsApp link with a pre-filled message. */
export function whatsappLink(message: string) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const routes = {
  home: "/",
  retreat: "/beyond-the-sacred-days",
  retreatRegister: "/beyond-the-sacred-days/register",
  privacy: "/privacy",
} as const;

export const companyNav = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Upcoming trips", href: "/#trips" },
  { label: "Contact", href: "/#contact" },
] as const;

export const home = {
  hero: {
    title: "More than a journey.",
    titleAccent: "An experience worth remembering.",
    intro:
      "At Rubee-Stone Voyages, we believe that every journey deserves more than a ticket and an itinerary. It deserves preparation, guidance and care.",
  },
  about: {
    eyebrow: "About us",
    title: "Guidance and care, from preparation to return",
    paragraphs: [
      "We are a travel company with a special focus on Umrah, committed to helping pilgrims experience their journey with confidence, understanding and peace of mind.",
      "Our story began with a simple realisation: making the journey to the holy cities should not mean having to figure everything out along the way. From understanding the rites of Umrah to navigating the experience of being in the holy lands, every pilgrim deserves the guidance and support to make their journey meaningful. That belief continues to shape everything we do.",
      "We curate thoughtful, purpose-driven travel experiences, bringing together the practical details of travel and the deeper meaning behind each journey.",
    ],
    closing:
      "We believe in making every journey count. At Rubee-Stone Voyages, we are not simply taking you somewhere; we are helping you make the most of being there.",
  },
  services: {
    eyebrow: "What we offer",
    title: "Journeys shaped around you",
    intro:
      "Whatever brings you to the holy cities, our intention is to make every experience personal, enriching and memorable.",
    items: [
      {
        title: "Your first Umrah",
        text: "Clear guidance on the rites and the practicalities, so you arrive prepared and can focus on worship.",
      },
      {
        title: "Family Umrah",
        text: "A family experience that introduces children to the beauty of the holy cities, planned at a gentle pace.",
      },
      {
        title: "Curated spiritual retreats",
        text: "Specially curated journeys with learning, reflection and time set aside for ibadah.",
      },
    ],
  },
  values: {
    eyebrow: "Explore • Experience • Belong",
    items: [
      { title: "Explore", text: "Explore new places." },
      { title: "Experience", text: "Experience meaningful journeys." },
      { title: "Belong", text: "Find a sense of belonging." },
    ],
    closing: "Welcome to Rubee-Stone Voyages.",
  },
  trips: {
    eyebrow: "Upcoming trips",
    title: "Explore our upcoming trips",
  },
  contact: {
    eyebrow: "Contact",
    title: "Plan your journey with us",
    text: "Message us on WhatsApp, call or email, or visit our office in Kaduna.",
  },
} as const;

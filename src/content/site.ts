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
  retreatTerms: "/beyond-the-sacred-days/terms",
  privacy: "/privacy",
} as const;

export const companyNav = [
  { label: "About", href: "/#about" },
  { label: "Upcoming trips", href: "/#trips" },
  { label: "Founder", href: "/#founder" },
  { label: "Contact", href: "/#contact" },
] as const;

export const home = {
  hero: {
    title: "More than a journey.",
    titleAccent: "An experience worth remembering.",
    intro:
      "At Rubee-Stone Voyages, we believe that a meaningful journey begins long before departure. It begins with preparation, understanding and the reassurance that someone is there to guide you along the way.",
  },
  about: {
    eyebrow: "Our story",
    title: "Guided from preparation to return",
    paragraphs: [
      "Our story began with a simple realisation: travelling to the holy cities should not mean having to figure everything out alone. From understanding the rites of Umrah to navigating the experience of being in the holy lands, every pilgrim deserves the guidance and support to approach their journey with confidence and peace of mind.",
      "Today, that belief shapes how we plan every experience. From first-time Umrah journeys and family trips to specially curated spiritual retreats, we bring together thoughtful planning, reliable travel arrangements and personal guidance to help you make the most of every moment.",
    ],
    closing:
      "Whether you are travelling for the first time or returning to the holy cities, we want you to feel prepared, supported and present throughout your journey.",
  },
  values: {
    items: [
      { title: "Explore", text: "Explore new places." },
      { title: "Experience", text: "Experience meaningful journeys." },
      { title: "Belong", text: "Find a sense of belonging." },
    ],
    closing: "Welcome to Rubee-Stone Voyages.",
  },
  trips: {
    eyebrow: "Upcoming experience",
    title: "Travel with us next",
  },
  licences: {
    eyebrow: "Licences & accreditation",
    title: "Your peace of mind matters",
    text: "We are committed to operating with the required registrations, licences and professional standards to ensure confidence and accountability throughout your journey.",
    items: [
      { short: "IATA", name: "International Air Transport Association", src: "/licences/iata.png", width: 870, height: 565 },
      { short: "NANTA", name: "National Association of Nigeria Travel Agencies", src: "/licences/nanta.png", width: 379, height: 185 },
      { short: "NCAA", name: "Nigerian Civil Aviation Authority", src: "/licences/ncaa.png", width: 554, height: 554 },
    ],
  },
  founder: {
    eyebrow: "Meet the founder",
    name: "Mal. Habib Abba Sanusi (Arc.)",
    role: "Managing Director and CEO",
    image: { src: "/people/habib-abba-sanusi.jpg", width: 960, height: 1200 },
    lead: "Sometimes, a business begins with a moment that changes how you see things.",
    paragraphs: [
      "For Habib Abba Sanusi, that moment came during an Umrah journey, when he encountered a fellow pilgrim who, despite having made the arrangements to travel, had no guidance on how to perform the rites of Umrah.",
      "The experience left him with a simple but important realisation: getting to the holy cities is only part of the journey. Pilgrims also deserve the knowledge, guidance and support to make the most of being there. That realisation inspired the founding of Rubee-Stone Voyages Ltd.",
      "A registered Architect, entrepreneur and business executive with over 14 years of professional experience, Habib brings a wealth of knowledge across architecture, travel, commodity trading and ethical finance. He holds Master’s degrees in Architecture and Environmental Management and is currently pursuing a PhD in Environmental Management at the Nigerian Defence Academy, Kaduna.",
      "As Managing Director and CEO, he leads Rubee-Stone Voyages Ltd with a commitment to integrity, personalised service and thoughtful travel experiences, particularly for those journeying to the holy lands.",
    ],
    closing: "His vision is simple: to make every journey count, long before departure and long after arrival.",
  },
  reviews: {
    eyebrow: "Reviews",
    title: "Hear from the travellers who have journeyed with us",
    /** Real messages sent to the team on WhatsApp. Names are left out until the travellers agree to be named. */
    items: [
      "I had a wonderful experience with Rubee-Stone Voyages Ltd. Their services were efficient, reliable, and well-coordinated. I look forward to travelling with them again! Highly recommended.",
      "Thank you very much for your services, care and concern. It has been a very pleasant experience for us and we hope it’s just the beginning of many more voyages with you.",
    ],
    source: "Rubee-Stone traveller, on WhatsApp",
  },
  contact: {
    eyebrow: "Contact",
    title: "Plan your journey with us",
    text: "Message us on WhatsApp, call or email, or visit our office in Kaduna.",
  },
} as const;

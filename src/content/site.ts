/**
 * Company content for Rubee-Stone Voyages.
 * Edit this file to change text on the company pages, header and footer.
 */

export const company = {
  name: "Rubee-Stone Voyages",
  legalName: "Rubee-Stone Voyages Limited",
  tagline: "Explore • Experience • Belong",
  summary:
    "Umrah and Hajj journeys from Kaduna, planned with care so you can focus on worship.",
} as const;

export const contact = {
  phoneDisplay: "0812 098 1685",
  phoneHref: "tel:+2348120981685",
  whatsappHref: "https://wa.me/2348120981685",
  email: "inforubeevoyage@gmail.com",
  addressLines: [
    "Suite 2, first floor, Dantata Plaza",
    "Independence Way, Kaduna",
  ],
  /** Add links when the client shares them, e.g. { label: "Instagram", href: "https://..." } */
  socials: [] as { label: string; href: string }[],
} as const;

export const routes = {
  home: "/",
  retreat: "/beyond-the-sacred-days",
  retreatRegister: "/beyond-the-sacred-days/register",
  privacy: "/privacy",
} as const;

export const companyNav = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Packages", href: "/#packages" },
  { label: "Contact", href: "/#contact" },
] as const;

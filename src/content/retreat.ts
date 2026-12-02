/**
 * Content for the Beyond the Sacred Days retreat page.
 * Sections marked with a `show` flag stay hidden until the client confirms them.
 */

export const retreat = {
  name: "Beyond the Sacred Days",
  type: "A Ladies’ Only Umrah Retreat",
  dates: "16–30 March 2027",
  cities: "Madinah & Makkah",
  nights: { madinah: 7, makkah: 7 },
  capacity: 30,
  summary:
    "A facilitated, women-centred Umrah to draw closer to Allah, and to carry the worship you nurture there home with you, long after the sacred days.",
} as const;

export const retreatNav = [
  { label: "About", href: "/beyond-the-sacred-days#about" },
  { label: "Programme", href: "/beyond-the-sacred-days#programme" },
  { label: "Itinerary", href: "/beyond-the-sacred-days#itinerary" },
  { label: "FAQs", href: "/beyond-the-sacred-days#faqs" },
] as const;

/** Flags for details that must not be published until the client confirms them. */
export const retreatFlags = {
  showFacilitator: false,
  showHotels: false,
  showPrice: false,
  /** "interest": registrations without payment; "payments": Paystack and bank transfer. */
  registrationMode: "interest" as "interest" | "payments",
} as const;

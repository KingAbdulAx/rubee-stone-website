/**
 * Content for the Beyond the Sacred Days retreat page.
 * Copy source: client's design content document.
 * Anything not yet confirmed by the client sits behind a flag in `retreatFlags` and stays hidden.
 */

export const retreat = {
  name: "Beyond the Sacred Days",
  type: "A Ladies’ Only Umrah Retreat",
  dates: "16–30 March 2027",
  cities: "Madinah & Makkah",
  nights: { madinah: 7, makkah: 7 },
  capacity: 30,
  summary:
    "A women-centred Umrah retreat designed to nurture spirituality, deepen your connection with Allah, and help you carry the habits of worship and reflection beyond Ramadan and into everyday life.",
} as const;

export const retreatNav = [
  { label: "About", href: "/beyond-the-sacred-days#about" },
  { label: "Experience", href: "/beyond-the-sacred-days#experience" },
  { label: "Itinerary", href: "/beyond-the-sacred-days#itinerary" },
  { label: "FAQs", href: "/beyond-the-sacred-days#faqs" },
] as const;

/** Flags for details that must not be published until the client confirms them. */
export const retreatFlags = {
  showFacilitator: true,
  showHotels: false,
  showInclusions: false,
  showPrice: false,
  /** "interest": registrations without payment; "payments": Paystack and bank transfer. */
  registrationMode: "interest" as "interest" | "payments",
} as const;

export const whatsappRegisterMessage =
  "Assalamu alaikum. I would like to register for Beyond the Sacred Days, the ladies’ Umrah retreat (16–30 March 2027).";

export const about = {
  eyebrow: "The retreat",
  title: "Carry the sweetness of the sacred days home with you",
  paragraphs: [
    "Ramadan and the holy cities can bring us closer to Allah than we have felt in a long time. Beyond the Sacred Days is a facilitated Umrah for women, designed so that closeness does not end when the journey does.",
    "Over fourteen nights in Madinah and Makkah, you will learn, reflect and worship alongside a small group of sisters, with time protected for your own ibadah and a journal to help you hold on to what you find.",
  ],
  facts: [
    { label: "Dates", value: "16–30 March 2027" },
    { label: "Madinah", value: "7 nights" },
    { label: "Makkah", value: "7 nights" },
    { label: "Group", value: "Women 18+, 25–30 sisters" },
  ],
} as const;

export const whyChoose = {
  eyebrow: "Why travel with us",
  title: "Guided, gentle and unhurried",
  items: [
    { title: "Step-by-step guided Umrah", text: "A female facilitator guides you through the process before you arrive and during the rites themselves." },
    { title: "Rawdah bookings", text: "Visits to the Rawdah arranged for the group." },
    { title: "Protected personal time", text: "Time for your own ibadah is kept free in the programme." },
    { title: "Daily halaqahs", text: "Learning sessions with a qualified facilitator, optional but highly recommended." },
    { title: "Ziyarah with sisters", text: "Guided visits and tours of historic sites, together with a group of sisters." },
    { title: "Support from our team", text: "Help and guidance from the Rubee-Stone Voyages team throughout." },
  ],
  closing: "Sisterhood, from the first day to the last.",
} as const;

export const facilitator = {
  eyebrow: "Meet our facilitator",
  name: "Fatimah Maitambari",
  alsoKnownAs: "Umm Bunny",
  roles: "Mother, student, home educator and community builder",
  image: {
    src: "/people/fatimah-maitambari.jpg",
    alt: "Illustration of Fatimah Maitambari in a black niqab and rose abaya, reading in a library",
    width: 816,
    height: 1020,
  },
  paragraphs: [
    "She is currently pursuing a second bachelor’s degree in Islamic Sciences at KIU, while studying Arabic Language in Cairo, Egypt.",
    "She founded and leads Maktabah, a growing community supporting Muslim women in their spiritual growth through knowledge-based programmes and events. She is also the co-founder of Faithful Roots, a tarbiyah and homeschooling community for Muslim mothers.",
    "Through her communities and her work @roadtoihsan, she hopes to inspire and encourage more Muslim women to strive, nurture and live with ihsan.",
  ],
} as const;

export const experience = {
  eyebrow: "What to expect",
  title: "Worship, learning and reflection",
  items: [
    { title: "Ziyarah", text: "Guided visits to the historic sites of Madinah and Makkah." },
    { title: "Museums and exhibitions", text: "Curated visits to bring the stories of the Prophet ﷺ and the early Muslims to life." },
    { title: "Halaqahs and reflection circles", text: "Daily sessions after visits, optional but highly recommended." },
    { title: "Personal time", text: "Rest and reflection days, with space for your own worship." },
  ],
  materials: {
    title: "Your retreat materials",
    text: "Each participant receives a du’a book, an Umrah guide and a personal journal. The journal holds five letters to read after key moments of the journey, each with an audio version you can listen to by scanning a QR code.",
  },
} as const;

export const itinerary = {
  eyebrow: "Itinerary",
  title: "Fourteen nights, two holy cities",
  note: "This plan is indicative. Exact days and times are confirmed once flights, prayer times, transport and bookings are final.",
  keyDates: [
    { date: "16 March 2027", text: "Departure from Nigeria" },
    { date: "17 March", text: "Arrival in Madinah" },
    { date: "23 March", text: "Arrival in Makkah and Umrah" },
    { date: "30 March", text: "Return to Nigeria" },
  ],
  cities: [
    {
      name: "Madinah",
      nights: 7,
      highlights: [
        "Madinah ziyarah",
        "Dar Al-Qalam and Bustan al Mustadal",
        "Al Marbad Farm and the Prophet’s Biography Museum",
        "Personal, rest and reflection days",
        "Umrah preparation",
      ],
    },
    {
      name: "Makkah",
      nights: 7,
      highlights: [
        "Umrah, with step-by-step guidance",
        "Makkah ziyarah",
        "Revelation Exhibition and Hira Cultural District",
        "Personal and rest days",
        "Closing reflection",
      ],
    },
  ],
} as const;

export const faqs = [
  {
    q: "What is the retreat, and who can attend?",
    a: "Beyond the Sacred Days is a facilitated Umrah retreat for women aged 18 and over, whether it is your first Umrah or you are returning. The group is kept small, at 25 to 30 sisters.",
  },
  {
    q: "When and where is it?",
    a: "16 to 30 March 2027, with seven nights in Madinah and seven nights in Makkah.",
  },
  {
    q: "What is included?",
    a: "We will publish the confirmed inclusions and package price here soon. For the latest details, message us on WhatsApp.",
  },
  {
    q: "What activities and sessions are there?",
    a: "Guided ziyarah and museum visits, daily halaqahs and reflection circles (optional but highly recommended), a step-by-step guided Umrah, and personal days with time for your own worship.",
  },
  {
    q: "How do I register?",
    a: "Register your interest with the form on this page, or message us on WhatsApp. We will contact you with the next steps, including payment details once the package is confirmed.",
  },
  {
    q: "How can I contact you?",
    a: "Call or WhatsApp 0812 098 1685, email inforubeevoyage@gmail.com, or visit us at Suite 2, first floor, Dantata Plaza, Independence Way, Kaduna.",
  },
] as const;

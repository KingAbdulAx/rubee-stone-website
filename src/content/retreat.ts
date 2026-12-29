/**
 * Content for the Beyond the Sacred Days retreat pages.
 * Copy source: the client's website copy document. Prices live in ./pricing.ts.
 */
import { balanceDueDate, earlyBirdDate, earlyBirdSaving, naira, pricing } from "./pricing";

export const retreat = {
  name: "Beyond the Sacred Days",
  type: "A Ladies-Only Umrah Retreat",
  dates: "16–30 March 2027",
  cities: "Madinah & Makkah",
  duration: "13 nights",
  capacity: 25,
  summary: "A ladies-only Umrah retreat designed around worship, learning, reflection and sisterhood.",
} as const;

/**
 * "interest": registrations without payment; "payments": Paystack and bank transfer.
 * The server's REGISTRATION_MODE setting overrides this.
 */
export const defaultRegistrationMode = "interest" as "interest" | "payments";

export const retreatNav = [
  { label: "Experience", href: "/beyond-the-sacred-days#experience" },
  { label: "Itinerary", href: "/beyond-the-sacred-days#itinerary" },
  { label: "Price", href: "/beyond-the-sacred-days#price" },
  { label: "FAQs", href: "/beyond-the-sacred-days#faqs" },
] as const;

export const whatsappRegisterMessage =
  "Assalamu alaikum. I would like to register for Beyond the Sacred Days, the ladies’ Umrah retreat (16–30 March 2027).";

export const hero = {
  question: "What if the end of Ramadan was not the end of your spiritual renewal?",
  invitation: "Beyond the Sacred Days is an invitation to carry that connection forward.",
} as const;

export const intro = {
  paragraphs: [
    "Ramadan leaves us with moments we wish we could hold on to: the stillness of prayer, the discipline of worship, the intimacy of du’a and the renewed awareness of our relationship with Allah.",
    "But what happens when the month ends and everyday life begins again?",
    "Join us for a thoughtfully curated Umrah retreat through Madinah and Makkah, created for women seeking more than the journey itself. Through guided worship, halaqahs, reflection, meaningful experiences and the companionship of sisters, we hope to create space for you to pause, learn, reconnect and nurture habits of faith that continue long after you return home.",
  ],
  closing: "Two holy cities. A circle of sisters. A journey towards a more intentional life of worship.",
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
  eyebrow: "The experience",
  title: "Worship, learning and sisterhood",
  items: [
    {
      title: "Guided Umrah and personal worship",
      text: "Support through the rites of Umrah, alongside deliberately protected time for individual ibadah, du’a and quiet moments in the holy cities.",
    },
    {
      title: "Halaqahs and guided reflection",
      text: "Spaces for learning, conversation and reflection, facilitated by Fatimah Maitambari, connecting the experiences of the journey with the everyday practice of faith.",
    },
    {
      title: "Meaningful visits",
      text: "Ziyarah, museum visits and opportunities to learn about the places and history surrounding the holy cities, with space for reflection.",
    },
    {
      title: "Sisterhood and companionship",
      text: "An opportunity to share the journey with women who are also seeking to grow in faith, learn and make meaningful memories in ways that are pleasing to Allah.",
    },
  ],
  journal: {
    title: "A retreat journal",
    text: "A companion for recording du’as, lessons, personal reflections and moments worth remembering. Specially curated and designed with letters and QR-linked audio reflections as a memorable part of the experience.",
    pages: [
      { src: "/journal/cover.jpg", alt: "Journal cover: Beyond the Sacred Days" },
      { src: "/journal/prepare-your-heart.jpg", alt: "Journal section page: Prepare Your Heart" },
      { src: "/journal/moments-to-hold.jpg", alt: "Journal section page: Moments to Hold" },
      { src: "/journal/letter-to-allah.jpg", alt: "Journal page: A Letter to Allah, with a prompt and lines to write on" },
    ],
  },
} as const;

export const details = [
  { label: "Duration", value: "13 nights" },
  { label: "Departure", value: "16 March 2027" },
  { label: "Return", value: "30 March 2027" },
  { label: "Departure cities", value: "Kano, Abuja & Lagos" },
  { label: "Room occupancy", value: "4 people" },
  { label: "Meals", value: "Breakfast & evening meals" },
  { label: "Group size", value: "Up to 25 sisters" },
  { label: "Madinah hotel", value: "Maysan Al Taqwa", note: "3-star" },
  { label: "Makkah hotel", value: "Al Ebaa", note: "3-star" },
] as const;

export const glance = {
  eyebrow: "What’s included",
  title: "The journey at a glance",
  /** Openly licensed photos. The Makkah photo's licence (CC BY 2.0) requires the credit and link shown on the page. */
  photos: [
    {
      src: "/places/madinah.jpg",
      city: "Madinah",
      alt: "The Green Dome and minarets of the Prophet’s Mosque in Madinah",
      credit: "TheHadiRahim, CC0",
      href: "https://commons.wikimedia.org/wiki/File:Medium_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_(Al_Masjid-e-Nabawi).jpg",
    },
    {
      src: "/places/makkah.jpg",
      city: "Makkah",
      alt: "Pilgrims around the Kaaba in Masjid al-Haram at night",
      credit: "Basheer Olakara, CC BY 2.0, cropped",
      href: "https://commons.wikimedia.org/wiki/File:Masjid_al-Haram,_Tawaf_20092012_1130PM_(8008466944).jpg",
    },
  ],
  columns: [
    {
      title: "Travel arrangements",
      items: [
        "Visa",
        "Return flights",
        "Hotel accommodation",
        "Ground transportation for itinerary activities",
        "Intercity bus to Makkah",
        "2 meals daily",
        "5L Zamzam water",
        "Travel pack",
      ],
    },
    {
      title: "Retreat experience",
      items: [
        "Halaqahs",
        "Retreat journal",
        "Museum visits",
        "Ziyarah in Madinah and Makkah",
        "Guided Umrah support",
        "Rawdah booking assistance",
        "Pre-departure orientation",
        "Guidance and support",
      ],
    },
  ],
  notIncluded: ["Additional meals", "Logistics for personal activities"],
} as const;

export const itinerary = {
  eyebrow: "Itinerary",
  title: "Day by day",
  days: [
    { date: "16 March 2027", text: "Departure from Nigeria" },
    { date: "17 March", text: "Arrival in Madinah" },
    { date: "18 March", text: "Personal day and welcome halaqah" },
    { date: "19 March", text: "Madinah ziyarah" },
    { date: "20 March", text: "Personal day" },
    { date: "21 March", text: "Museum visit and halaqah" },
    { date: "22 March", text: "Rawdah visit and halaqah" },
    { date: "23 March", text: "Journey to Makkah and Umrah" },
    { date: "24 March", text: "Personal day" },
    { date: "25 March", text: "Makkah ziyarah and museum visit" },
    { date: "26–29 March", text: "Personal days" },
    { date: "30 March", text: "Return to Nigeria" },
  ],
  note: "The itinerary is designed to balance shared learning and experiences with personal time for worship. Activities and timings may be adjusted where necessary.",
} as const;

export const steps = {
  eyebrow: "Payment and registration",
  title: "Secure your seat with these easy steps",
  items: [
    {
      title: "Contact us",
      text: "Message our representative on WhatsApp, so they can guide you through the documents required and the application process.",
    },
    {
      title: "Make your payment",
      text: "Pay through the website with Paystack, or by transfer, using your preferred payment plan.",
    },
    {
      title: "Get your confirmation",
      text: "You’ll receive a confirmation email with a detailed itinerary, information, and the date for our online pre-departure orientation.",
    },
    {
      title: "Travel with your sisters",
      text: "Join a group of sisters on this transformative trip and perform your Umrah with guidance, care and community, in sha Allah.",
    },
  ],
} as const;

/** Cancellation policy, word for word from the client. Shown in the FAQs and on the booking terms page. */
export const cancellationPolicy = [
  {
    title: "Cancellation notice",
    paragraphs: [
      "Participants wishing to cancel their bookings are required to submit a written cancellation request at least 21 days before the scheduled departure date.",
    ],
  },
  {
    title: "Refund conditions",
    paragraphs: [
      "Refunds shall be subject to the applicable airline cancellation policy and an administrative charge of ₦100,000 per participant, where reasonable and legally permissible.",
    ],
  },
  {
    title: "Late cancellation",
    paragraphs: [
      "Cancellation requests received less than 21 days before departure shall be assessed individually, taking into consideration existing financial commitments and reasonable cancellation costs.",
    ],
  },
  {
    title: "Death and hospitalisation",
    paragraphs: [
      "In the unfortunate event of death or hospitalisation preventing a participant from travelling, cancellation and administrative charges shall be waived in accordance with Section 120(3) of the Federal Competition and Consumer Protection Act (FCCPA), 2018, of Nigeria.",
      "Such cases shall receive priority refund processing upon submission of relevant supporting documentation, irrespective of the 21-day cancellation deadline.",
    ],
  },
  {
    title: "Refund request",
    paragraphs: [
      "All cancellation and refund requests must be submitted in writing to the management of Rubee-Stone Voyages Ltd.",
    ],
  },
] as const;

export type Faq = {
  q: string;
  a: readonly string[];
  link?: { label: string; href: string };
  policy?: boolean;
  /** Adds a link to message the team on WhatsApp. */
  whatsapp?: boolean;
};

export const faqs: readonly Faq[] = [
  {
    q: "Do you have payment plan options?",
    a: [
      `Yes, you can choose to pay an initial reservation deposit of ${naira(pricing.deposit)}, then pay the outstanding ${naira(pricing.standard - pricing.deposit)} balance in flexible instalments, with full payment completed on or before ${balanceDueDate}.`,
      `You can also save ${naira(earlyBirdSaving)} by making a full early bird payment of ${naira(pricing.earlyBird)} on or before ${earlyBirdDate}.`,
    ],
  },
  {
    q: "Are the flights, visa and accommodation included in the advertised price?",
    a: [
      "Yes, the package price includes visa and round-trip ticket as well as accommodation. If you have any enquiries about what the package covers, kindly contact us on WhatsApp.",
    ],
    link: { label: "See everything that is and isn’t included", href: "/beyond-the-sacred-days#included" },
    whatsapp: true,
  },
  {
    q: "What are the registration steps?",
    a: [
      "Our registration process is easy and guided.",
      "First, contact our representative on WhatsApp so they can guide you through the documents required and the application process.",
      "Second, make your payment through the website with Paystack, or by transfer, using your preferred payment plan.",
      "Third, you’ll receive a confirmation email with a detailed itinerary, information, and the date for our online pre-departure orientation.",
      "Finally, you get to join a group of sisters on this transformative trip and perform your Umrah with guidance, care and community.",
    ],
    whatsapp: true,
  },
  {
    q: "Is this retreat exclusively for women?",
    a: [
      "Yes, Beyond the Sacred Days is a sisters-only Umrah retreat led by a female facilitator. However, Rubee-Stone Voyages also provides Umrah packages open to all. Send us a message for enquiries.",
    ],
    whatsapp: true,
  },
  {
    q: "Is it suitable for someone performing Umrah for the first time?",
    a: [
      "Absolutely. Whether you’re performing for the first time or returning for the nth time, this retreat is organised in a way that provides guidance before departure, during your stay and the Umrah itself, as well as afterwards. You will be guided every step of the way, in sha Allah. Our team and facilitator are there to answer any questions you might have.",
    ],
  },
  {
    q: "Can I travel alone and share a room with other participants?",
    a: [
      "Yes. Rooms are shared by four sisters. If you’re coming on your own, don’t worry: the retreat is designed to foster bonding and sisterhood, and your roommates might just end up becoming your life-long friends after the journey.",
    ],
  },
  {
    q: "Can I decide who I get to room with?",
    a: [
      "Sure! If you’re coming as a group and want to room together, that’s perfect. Just let us know and we’ll handle the rest.",
    ],
  },
  {
    q: "Can I join from outside Nigeria?",
    a: [
      "Yes. For participants joining us from outside Nigeria, we have a separate land package price that covers all the activities scheduled for the retreat, including accommodation and ground transportation. Reach out to our representative on WhatsApp for guidance on the documents you’ll be providing, the meeting point and other essential information.",
    ],
    whatsapp: true,
  },
  {
    q: "What documents do I need?",
    a: [
      "A valid international passport (with at least 6 months’ validity).",
      "For participants travelling from outside Nigeria, a copy of your return flight ticket. Reach out to our representative on WhatsApp to guide you through all the requirements.",
    ],
    whatsapp: true,
  },
  {
    q: "How much will it cost me if I have a visa already?",
    a: [
      "Depending on your type of visa, the package price will be less than the normal by about ₦50,000 or more. Please speak to our representative on WhatsApp for specific details.",
    ],
    whatsapp: true,
  },
  {
    q: "What happens if I have specific dietary or accessibility needs?",
    a: [
      "We will assess each request and make reasonable provisions within our operational capacity and package budget. Where such requirements exceed our standard provisions, personalised arrangements may be facilitated at the participant’s expense, subject to availability and prior agreement.",
    ],
  },
  {
    q: "Will there be a pre-departure orientation?",
    a: [
      "Yes, in sha Allah. We plan to host an online session with the facilitator and team to take you through travel details and essentials, Umrah do’s and don’ts, as well as any questions you might have.",
    ],
  },
  {
    q: "How much personal time will I have?",
    a: [
      "Your personal time is protected, as the itinerary has a balance of group activities and free days, with more free time in Makkah for introspection and worship. The timing of activities will be communicated to participants through a group chat.",
    ],
  },
  { q: "What happens if I need to cancel or cannot travel?", a: [], policy: true },
];

export const closing = {
  title: "Your place in this journey awaits",
  paragraphs: [
    "Some journeys stay with us long after we have returned home because of the moments we experienced, the lessons we gathered and the ways they changed how we see ourselves.",
    "Beyond the Sacred Days is an invitation to make room for those moments. To worship, learn, reflect and connect with Allah in the company of sisters walking a similar path. And to take home practical ways of sustaining that closeness and sweetness of faith for the days to come.",
    "Whether this is your first Umrah or a return to the holy cities, we would love to welcome you into this experience.",
  ],
  accent: "Your journey beyond the sacred days begins here.",
} as const;

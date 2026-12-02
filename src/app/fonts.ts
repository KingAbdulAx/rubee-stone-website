import localFont from "next/font/local";

/** Headings */
export const serif = localFont({
  src: [
    { path: "../fonts/CormorantGaramond-Variable.ttf", weight: "300 700", style: "normal" },
    { path: "../fonts/CormorantGaramond-Italic-Variable.ttf", weight: "300 700", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

/** Body text and labels */
export const sans = localFont({
  src: [
    { path: "../fonts/glacial-indifference-400.ttf", weight: "400", style: "normal" },
    { path: "../fonts/glacial-indifference-700.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-glacial",
  display: "swap",
});

/** Short accents only, such as "Beyond the" */
export const script = localFont({
  src: "../fonts/PinyonScript-Regular.ttf",
  weight: "400",
  variable: "--font-pinyon",
  display: "swap",
});

/** Qur'anic verses, hadith and du'a */
export const arabic = localFont({
  src: [
    { path: "../fonts/Amiri-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/Amiri-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-amiri",
  display: "swap",
  preload: false,
});

# Rubee-Stone Voyages website

Company website for Rubee-Stone Voyages Limited, with the page and registration for the Ladies' Only Umrah Retreat, *Beyond the Sacred Days* (16–30 March 2027).

## Run locally

Requires Node.js 22.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things are

| Path | What it holds |
|---|---|
| `src/content/site.ts` | Company text, contact details, navigation |
| `src/content/retreat.ts` | Retreat text and the switches that show or hide unconfirmed details |
| `src/app/(company)/` | Company pages (home, privacy) |
| `src/app/beyond-the-sacred-days/` | Retreat page and registration |
| `src/app/globals.css` | Colours for the company and retreat themes |
| `src/fonts/` | Font files and their licences (SIL Open Font License) |
| `public/brand/` | Logos and graphic elements |

`/retreat` redirects to the retreat page (useful for print and QR codes).

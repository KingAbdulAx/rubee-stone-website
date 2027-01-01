# Rubee-Stone Voyages website

Company website for Rubee-Stone Voyages Limited, with the page and registration for the Ladies' Only Umrah Retreat, *Beyond the Sacred Days* (16–30 March 2027).

## Run locally

Requires Node.js 22.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Settings

Copy `.env.example` to `.env.local` and fill it in. Without email keys the site still works; emails are skipped and logged.

## Database

Registrations are stored in SQLite (one file, `DATABASE_PATH`, default `./data/rubee-stone.sqlite`).
The file and its tables are created automatically on first use. Back up this file to back up all registrations.

After changing `src/lib/db/schema.ts`, create a migration with:

```bash
npx drizzle-kit generate --name <what-changed>
```

Migrations in `drizzle/` run automatically when the app starts.

## Admin dashboard

The team signs in at `/admin` to see registrations, search them, change their state, add notes and download a CSV.

There is no sign-up page. Accounts are made on the server:

```bash
npm run admin -- create someone@example.com "Their Name" admin    # or viewer
npm run admin -- reset-password someone@example.com
npm run admin -- role someone@example.com viewer
npm run admin -- disable someone@example.com                      # signs them out at once
npm run admin -- enable someone@example.com
npm run admin -- list
```

The password is typed at a hidden prompt (at least 12 characters).

- **Admin** accounts can do everything, including seeing health and dietary details and downloading them in the CSV.
- **Viewer** accounts can look and download the standard CSV, but can't change anything and never see health details.

Sign-ins, failed sign-ins, exports, state changes and notes are all recorded in the database's audit log. Sessions last 12 hours.

## Payments

The site starts in **interest mode**: people register and the team contacts them. To take payments:

1. Check the prices, deposit and payment dates in `src/content/pricing.ts` (rebuild after changing them).
2. Add the bank details (`BANK_NAME`, `BANK_ACCOUNT_NAME`, `BANK_ACCOUNT_NUMBER`) and/or `PAYSTACK_SECRET_KEY`.
3. In Paystack, set the webhook URL to `<SITE_URL>/api/paystack/webhook`.
4. Set `REGISTRATION_MODE=payments` and restart.

The admin **Payments** page shows a checklist of these settings.

**How it works**

- A new registration holds its places until its payment deadline (`PAYMENT_WINDOW_DAYS`). Once the places are full, new registrations go on the waiting list. When a deadline passes without payment, the places are released.
- The registration page shows the amount, the deadline, a card button (Paystack) and the bank details with the reference to use as the narration.
- **Card:** Paystack tells the site when a payment succeeds (webhook). The site checks every payment with Paystack before recording it, so a payment can't be faked from the browser. No card details touch this site.
- **Transfer:** the registrant can say "I've made the transfer"; it appears under *Transfers to check*. An admin confirms it (correcting the amount if needed) or marks it not received. Admins can also record a transfer straight from the bank statement, with or without a reference. Money that can't be tied to a registration yet is kept as *unmatched* until someone matches it.
- **Early bird:** whoever has paid the early bird price in full by its deadline keeps that price, whether in one payment or several. The date of each payment decides this, so check "Date on the bank statement" when confirming a transfer. The site stops offering the early bird by itself after the deadline.
- **Instalments:** after the deposit, the balance can be paid by card in any amount from the minimum in `pricing.ts`, or by transfer. Payment deadlines never run past the balance date.
- When the amount paid reaches the deposit (or the full price), the place is confirmed and the registrant is emailed. If there's no place left for someone who pays (for example from the waiting list), the team is told to decide instead.
- To move interest registrations into payment, open each one and change its state to *Awaiting payment*: a new deadline is set and the payment details are emailed.
- Payment reminders: schedule `POST /api/cron/payment-reminders` hourly with the `CRON_SECRET` (set up with the deployment). Each registration gets one reminder `PAYMENT_REMINDER_HOURS` before its deadline.

## Preview on Vercel

The Vercel deployment is for looking at only. Vercel keeps no files, so the database can't run there: the registration form can be tried but saves nothing, `/admin` is closed and search engines are told not to list it (`src/lib/preview.ts`). The live site needs a server with a persistent disk.

## Where things are

| Path | What it holds |
|---|---|
| `src/content/site.ts` | Company text, contact details, navigation |
| `src/content/retreat.ts` | Retreat text, itinerary, FAQs and cancellation policy |
| `src/content/pricing.ts` | Prices, deposit, early bird and balance dates |
| `src/app/(company)/` | Company pages (home, privacy) |
| `src/app/beyond-the-sacred-days/` | Retreat page, registration form and status pages |
| `src/lib/registration/` | Form rules, saving registrations, places and waitlist, emails |
| `src/app/admin/`, `src/lib/admin/` | Admin dashboard, sign-in and sessions, CSV export |
| `src/lib/payments/`, `src/app/api/` | Payments: amounts, Paystack, transfers, the webhook and reminders |
| `scripts/admin.mjs` | Command for managing admin accounts |
| `src/lib/db/` | Database tables and connection |
| `src/app/globals.css` | Colours for the company and retreat themes |
| `src/fonts/` | Font files and their licences (SIL Open Font License) |
| `public/brand/` | Logos and graphic elements |

`/retreat` redirects to the retreat page (useful for print and QR codes).

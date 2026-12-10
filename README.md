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

## Where things are

| Path | What it holds |
|---|---|
| `src/content/site.ts` | Company text, contact details, navigation |
| `src/content/retreat.ts` | Retreat text and the switches that show or hide unconfirmed details |
| `src/app/(company)/` | Company pages (home, privacy) |
| `src/app/beyond-the-sacred-days/` | Retreat page, registration form and status pages |
| `src/lib/registration/` | Form rules, saving registrations, places and waitlist, emails |
| `src/app/admin/`, `src/lib/admin/` | Admin dashboard, sign-in and sessions, CSV export |
| `scripts/admin.mjs` | Command for managing admin accounts |
| `src/lib/db/` | Database tables and connection |
| `src/app/globals.css` | Colours for the company and retreat themes |
| `src/fonts/` | Font files and their licences (SIL Open Font License) |
| `public/brand/` | Logos and graphic elements |

`/retreat` redirects to the retreat page (useful for print and QR codes).

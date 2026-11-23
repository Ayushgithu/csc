# Rajpoot CSC & Digital Seva Kendra website

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4.

## Run

```bash
npm install        # or pnpm install
cp .env.example .env.local   # fill in the Resend keys for the contact form
npm run dev        # http://localhost:3000
npm run build && npm start
```

## What is where

| Page / feature | File |
| --- | --- |
| Home (hero, services, documents, portals, tools, how it works, about, FAQ, contact) | `app/page.tsx` + `components/site/*` |
| Govt. Portal page (23 UP portals, search, categories) | `app/govtPortal/page.tsx`, `components/site/PortalsExplorer.tsx` |
| Merge Two Image (manual crop, border + spacing, JPG / PDF / print) | `app/mergeTwoImage/page.tsx` |
| Scan to PDF, Passbook | `app/multiScan`, `app/passbook` |
| Navbar (notice bar, Tools menu, language switch), footer, WhatsApp button | `components/site/Navbar.tsx`, `Footer.tsx`, `Floating.tsx` |
| Hindi / English | `lib/site/i18n.tsx` (switch), `lib/site/hi.ts` (Hindi text) |
| **All website text, address, phone, hours, portals** | `lib/site/data.ts` |
| Colours and shared styles (`s-btn`, `s-card`, ...) | top of the "Site design" block in `app/globals.css` |
| Contact form email | `app/api/contact/route.ts` (uses Resend) |

## Edit the basics

- Address, phone, email, hours, notice bar text: `lib/site/data.ts` (`SITE`).
- Add a government portal: add a line to `PORTALS` in `lib/site/data.ts`.
- Hindi for new English text: add `"English text": "हिंदी"` to `lib/site/hi.ts`.
- Brand blue: `--brand` variables in `app/globals.css`.
- Logo: `public/logo.png`.

## Notes

- Tool pages (merge, scan, passbook) and the payment / dashboard pages are English only.
- The old home section routes (`/heroSection`, `/gallery`, ...) were removed. `/services`, `/contact`, `/faq` and `/govtPortal` still work.
- Open hours logic (the "Open now" badge) uses India time, 9 AM to 6 PM, every day. Change `openMinute` / `closeMinute` in `lib/site/data.ts`.

# GuitarNA Expo 2027 · website

Front end for the 2nd edition of GuitarNA Expo, 07–09 January 2027, at the Palais de la Culture Moufdi Zakaria in Kouba, Algiers.
The site has three languages, EN, FR and AR (Arabic is right-to-left), and every route carries a language prefix (`/en`, `/fr`, `/ar`).

**Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS 4, next-intl 4, motion, Lenis, react-hook-form, zod.

## Run locally

```bash
npm install
cp .env.example .env.local      # then set NEXT_PUBLIC_SITE_URL=http://localhost:3000
npm run dev                     # http://localhost:3000 → redirects to /en
```

Requires Node 20 or later.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build, then serve it |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (flat config; `next lint` no longer exists in Next 16) |
| `npm run check:copy` | Editorial guard-rails: forbidden wording and any gold or yellow colour in `src/` and `messages/` |
| `npm run check:messages` | Checks that EN, FR and AR have the same translation keys |
| `npm run qa:shots` | Playwright screenshots, horizontal-overflow check and console errors (see below) |
| `npm run test:e2e` | Builds the site twice (normal + artists flag off), then runs the Playwright end-to-end suite against the production builds |
| `npm run test:e2e:run` | Runs the suite again without rebuilding |
| `npm run assets` | Regenerates optimised images from `_kit/` (only needed if the kit changes) |

`node scripts/build-event-data.mjs` regenerates `src/content/event.source.ts` from the kit JSON.
The generated file is committed, so production builds never need `_kit/`.

### QA screenshots

```bash
# with the dev server (or npm start) running
npm run qa:shots -- http://localhost:3000 --widths=390,1440 --locales=en,ar --full --out=qa-screenshots
# options: --routes=/,/program  --reduced (prefers-reduced-motion)
```

In Git Bash on Windows, prefix the command with `MSYS_NO_PATHCONV=1`, otherwise `/` routes are rewritten as Windows paths.

### End-to-end tests (`tests/e2e/`)

`npm run test:e2e` builds `.next` (normal) and `.next-flagoff` (artists flag off), starts both with `next start` and runs every spec on four viewports: iPhone 13 (WebKit, 390px), 360Ã—740, 768px tablet and 1440px desktop, in EN, FR and AR. It never reuses a running server, so a dev server can't be tested by mistake.

- Ports: `E2E_PORT` (default 3000) for the normal build and `E2E_PORT + 1` for the flag-off build. Both must be free.
- First run on a new machine: `npx playwright install chromium webkit`.
- Report: `npx playwright show-report`. Failures keep a trace and a screenshot in `test-results/`.

What it covers: every route (status, console and hydration errors, horizontal overflow and clipped content, images, failed requests, `lang`/`dir`), a crawl of every link, the header and mobile menu, the language switcher, hero (countdown, calendar, CTAs, strings), home sections, program tabs, exhibitor filters, FAQ, all four forms (errors, phone formats, honeypot, success, visitor pass QR and PNG), the forms API, the WhatsApp button and the artists flag both ways.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL, without a trailing slash. Used for canonical URLs, hreflang, sitemap, OG and JSON-LD. **Set it to the real domain before deploying.** |
| `FORMS_PROVIDER` | `mock` (default), `google-sheets` or `custom` |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Used by `google-sheets`: the `/exec` URL of an Apps Script web app |
| `CUSTOM_FORMS_ENDPOINT`, `CUSTOM_FORMS_API_KEY` | Used by `custom`: your own backend |
| `NEXT_PUBLIC_FEATURE_SHOW_ARTISTS` | Build-time override for `features.showArtists`: `false` turns the artists section off. Leave unset in production. |
| `NEXT_DIST_DIR` | Build folder, default `.next`. Only the e2e flag-off build changes it. |

## Where things live

| Path | What it holds |
| --- | --- |
| `messages/{en,fr,ar}.json` | All copy. `ar.json` still needs a native proofread (see `_review`). |
| `src/content/event.ts` | Typed event data: days, sessions, artists, exhibitors, sponsoring packs. Derived from the kit JSON. |
| `src/config/site.config.ts` | Contacts, social links, credits and feature flags |
| `src/app/[locale]/…` | Pages |
| `src/components/…` | UI: `hero/`, `home/`, `forms/`, `shared/`, `layout/`, `motifs/` |
| `src/lib/forms/` | Form schemas (zod), client adapter, API providers |
| `public/` | Optimised logos and images, produced by `npm run assets` |

## Feature toggles (`src/config/site.config.ts`)

| Flag | Default | Effect |
| --- | --- | --- |
| `features.showArtists` | `true` | Artists row on the home page and the `/artists` page (returns 404 when off), plus the nav entry and sitemap |
| `features.showSponsors` | `false` | "Our sponsors" block on `/partners`. Also needs entries in `sponsors` in `src/content/event.ts`. |
| `features.soundStrings` | `true` | The pluckable hero strings can play sound. Visitors still have to switch sound on. |

## Forms and how to plug in a backend

Every form (visitor, exhibitor, sponsor, contact) follows the same path:

```
component → submitForm(type, data)  [src/lib/forms/submit.ts]
          → POST /api/forms/[type]  [src/app/api/forms/[type]/route.ts]
              ├─ honeypot field "fax" (bots get a fake success)
              ├─ rate limit: 5 requests per minute per IP and form type (in memory)
              ├─ the same zod schema as the client → 422 with errors per field
              └─ provider chosen by FORMS_PROVIDER → { id }
```

- **`mock`** logs the submission on the server and returns a random ID. Nothing is stored. This is the current setting, pending the backend decision.
- **`google-sheets`** posts JSON to an Apps Script web app that appends a row to a sheet. See `providers/google-sheets.ts` for the expected `doPost`.
- **`custom`** posts `{ type, data, meta }` to your endpoint with a bearer key and expects `{ id }` back.

To add another backend, implement `FormProvider` (in `providers/types.ts`) and register it in `providers/index.ts`.

The visitor form's success screen shows a **visitor pass**: the QR code encodes `GUITARNA-EXPO-2027:<id>` and is generated in the browser. Visitors can download the pass as a PNG.
Whoever builds the backend should decide how passes are checked at the entrance.

## Deploying on Hostinger (Node.js hosting)

1. Choose Node 20 or later.
2. Upload the project, without `node_modules`, `.next` or `_kit`, or connect the Git repository.
3. Set the environment variables in hPanel. Set `NEXT_PUBLIC_SITE_URL` before building, because it is inlined at build time.
4. Run `npm ci && npm run build`. The start command is `npm start`; the port comes from `PORT`.
5. Point the domain to the app, with HTTPS on.

`sharp` is a normal dependency, so image optimisation works on the server. The in-memory rate limit works per process; with several instances, replace it with a shared store.

## Editorial rules (enforced by `npm run check:copy`)

- Never mention a ministry or any "Haut Patronage". The only institution named is the **Palais de la Culture Moufdi Zakaria**.
- Write "Mehdi (Groupe Nessma)" or "Nessma Flamenco", never the forbidden variant.
- No gold, yellow-gold or metallic gradients in the GuitarNA identity. Partner logos stay exactly as supplied: never recolour, stretch or rotate a logo.
- Never show sponsoring pack prices.
- The event dates are 07–09 January 2027 only.

## Open items (TODO)

- Facebook page URLs for "Guitarna Expo" and "NA Guitar Coach". Their icons stay hidden until the URLs are set in `site.config.ts`.
- The Unscroll Studio URL for the footer credit (`credits.url`).
- A general contact email on the new domain (`contacts.general.email`). Until then the organiser's address is used.
- The production domain, for `NEXT_PUBLIC_SITE_URL`.
- Choice of form backend (`FORMS_PROVIDER`) and how passes are checked at the entrance.
- Artist photos and an organiser portrait. Placeholders are in place: duotone initials and the "NA" card.
- A native proofread of `messages/ar.json`.

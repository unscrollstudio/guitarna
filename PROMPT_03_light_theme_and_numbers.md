# GuitarNA Expo: switch to a light design + ECSEL-style numbers section

Read `AGENTS.md` and `PLAN.md` first. Back up every file you change into `_backup/<today>_light-theme/` (same relative paths) before editing: the project has no git.

**Scope is strict.** Do only the two tasks below. Don't change the layout, structure, copy, animations, routes or components beyond what the light theme and the numbers section require. Every signature element stays:
- the pluckable strings (silent; tap on mobile)
- the giant outlined "02"
- the Moorish arch photo
- the marquee
- the pedalboard
- the exhibitor stickers
- the ticket-style buttons
- the compact mobile navbar
- the visitor pass

---

## Task 1: light theme

The client finds the site too dark. Turn it into a **bright, airy site: white and very light green**. It must still clearly be GuitarNA (charter colours only, no gold) and keep its craft/stage character. It must not become a generic white template.

### 1a. Palette: charter colours + derived tints only
Add these to `@theme` in `src/app/globals.css`, next to the existing tokens (don't delete the forest tokens; the footer and a few objects still use them):

| Token | Hex | Role |
|---|---|---|
| `white` | `#FFFFFF` | main canvas, cards |
| `paper` | `#F2F8F4` (charter surface, already exists) | alternate section background |
| `mint-100` | `#E6F3EC` | light green accent sections, chips, icon tiles' soft states |
| `mint-200` | `#CFE8DA` | hairlines and borders on green-tinted sections, hover fills |
| `ink` | `#0A120E` (exists) | headings and body text |
| `slate` | `#44544A` (exists) | secondary text |
| `emerald-700` | `#006B36` (exists) | **all small green text/icons on light** (AA) |
| `emerald-500` | `#008744` | large display type, fills, the emerald string, glows |
| `crimson-500` / `-600` | unchanged | ticket CTAs, live dot |
| `crimson-700` | `#9E0C24` (new) | form error text on light (AA). `crimson-300` is for dark only. |

Background rhythm down the home page, so it never feels flat:
- white → paper → white → mint-100 (one or two sections only) → white…
- separate sections with the existing six-strings divider drawn in `ink` at 10–12%.

### 1b. How to keep it beautiful, not washed out
- **Green becomes light on paper:** replace the dark "stage spotlight" glows with very soft emerald radial washes (`emerald-500` at 8–12%, large blur) behind key elements. They should read as daylight through stained glass, not neon.
- **Zellige texture:** 1px `emerald-500` at 7–9% on paper and mint sections (slightly stronger than on dark, so it stays visible).
- **Film grain:** keep it, but at 2% and with a multiply blend on light sections. Remove it wherever it makes white look dirty.
- **Depth through soft shadows, not dark fills:**
  - cards: white, 1px border `rgb(10 18 14 / 0.08)`, shadow `0 18px 40px -24px rgb(10 18 14 / 0.22)`
  - hover: shadow grows slightly and the border turns `emerald-500/30`
- **Typography stays the same** (mixed 300/900 weights). Headings in `ink`; the accented word in `emerald-500` (large sizes only); kickers in `emerald-700`.
- **One dark anchor stays:** the **footer** remains `forest-900` (it frames the page and keeps the brand's charcoal). Use the `logo-on-dark` logo there. Everything above the footer is light.
- **Objects can keep their own colour.** Things that are physical objects, not page backgrounds, may stay dark on the light page:
  - the **pedals** in the pedalboard (dark forest enclosures, emerald LEDs) sit on a light board
  - the exhibitor **flight-case**: a rounded `forest-800` panel *inside* a light section, not a full-width dark section, so the white stickers still pop
  
  That contrast is what keeps the light design from looking bland.
- The **marquee band** stays solid `emerald-500` with white text. On a light page it becomes the one bold green moment.

### 1c. Component-by-component
Migrate every hard-coded dark class: about 33 files use `bg-forest-9xx/8xx`, and about 39 use `text-white` / `text-mist`. Grep them all and handle each one, don't guess.
- **Global (`globals.css`):**
  - `color-scheme: light`
  - `html` background white, text ink
  - default `:focus-visible` ring becomes `emerald-700` (keep the ticket button's inner white ring)
  - `.kicker`, `.lede`, `.link-arrow`, `.btn-outline` get light defaults; the existing `.on-paper` overrides become the defaults
  - add an `.on-dark` scope for the footer and the dark objects
  - update `<meta name="theme-color">` to `#FFFFFF` (or paper)
- **Header:**
  - transparent over the hero, then `white/85` + backdrop blur + 1px `ink/8` border once scrolled
  - text ink, active link `emerald-700` underline
  - use **`logo-on-light.svg`** and `icon-on-light.webp`
  - mobile: burger border `ink/15`, language switcher ink/slate, dropdown card white with the card shadow and a `ink/25` backdrop
  - remove the `PAPER_TOP` special case if it's no longer needed
- **Hero:**
  - paper background with two soft emerald washes
  - the **strings** in `src/components/hero/PluckableStrings.tsx` currently draw `rgba(255,255,255,…)` (canvas and static fallback): change them to `ink` at 18–28% (thicker strings darker), the G string `emerald-500`, and a light emerald glow when plucked
  - giant "02" outline in `emerald-500` at ~25%
  - arch photo frame `emerald-500` with a soft card shadow
  - date line ink with the ".01.2027" part in `slate`; venue pin `emerald-700`; countdown digits ink with `slate` labels
  - "Become an exhibitor" uses the light outline style (ink border)
- **Six-strings / waveform / fret-dot motifs** (`src/components/motifs/*`): make the stroke colours `currentColor` or token-based so they work on light. Check every place they're used.
- **About brief, Why take part, Program teaser, Artists, FAQ, Venue, Final CTA:** light backgrounds following the rhythm above. Cards white with the card shadow. Make the "Why take part" primary card (Visitors) a `mint-100` card with an emerald top rule so it still stands out.
- **Final CTA:** mint-100 background, emerald wash, the waveform in emerald, ink headline, the ticket CTAs.
- **Artists page:** typographic cards turn white or mint; the photo duotone filter becomes emerald-on-paper (highlights paper `#F2F8F4`, shadows `#006B36`).
- **Exhibitors directory:** filter chips mint-100 / active `emerald-500` with white text; cards white.
- **Partners page:**
  - packs: white cards; **Premium** highlighted with a 2px `emerald-500` border, a mint wash and the `.ticket-label` "Recommended"
  - the comparison matrix: zebra rows in paper and white
- **Forms:**
  - inputs white, 1px `ink/15` border, ink text, slate placeholder
  - focus `emerald-700` ring
  - errors `crimson-700` text with a `crimson-500/40` border
  - side contact cards mint-100
- **Visitor pass:** a white ticket with a paper stub, ink text, a crimson bottom rule, and the QR in ink on white. Make sure the **downloaded PNG** also uses the light colours.
- **404 page and legal pages:** light.
- **WhatsApp floating button:** keep it clearly visible on light: emerald-500 fill, white icon, soft shadow.
- **Open Graph image:** leave it as it is.

### 1d. Contrast and quality
- Every text/background pair must meet **WCAG AA**. Check every token pair you use, and write the ratios in a comment next to the tokens like the existing ones.
- On light, never use `emerald-300`, `mist`, `crimson-300` or `white/xx` text.
- Grep at the end: no `text-white` left on a light background, and no `text-mist` / `emerald-300` outside `.on-dark` scopes.

---

## Task 2: numbers section, ECSEL Expo style

The client loves ecselexpo.com and wants the same concept for the numbers: **three white cards in a row**, each with an **icon in a coloured rounded tile on top**, a **big number** and a **label underneath**, all centred.

### Content (exactly these three, in this order)
| Number | EN | FR | AR |
|---|---|---|---|
| **1 000+** | Expected visitors | Visiteurs attendus | زائر متوقع |
| **9** | Exhibitors | Exposants | عارضين |
| **2nd** / **2ᵉ** / **2** | Edition | Édition | الطبعة الثانية (show the number as "2" with label "الطبعة") |

- The ordinal suffix comes from the messages files: EN "nd" and FR "e", rendered as a small raised suffix (`<sup>`-style via CSS, not Unicode superscripts). AR shows plain "2".
- **Remove the old six numbers** (days, masterclasses, followers, 0 DA entry fee) from this section and remove their now-unused message keys in all three locales (`npm run check:messages` must pass).
- Number formatting per locale: "1 000+" (fr), "1,000+" (en), and Arabic as the site already formats numbers. Keep the existing `CountUp` animation; the "+" stays static after the number.

### The visitor number changes everywhere
The client now expects **1 000 visitors, not 2 000**. Update the data source so the site stays consistent:
- `expected_visitors` in `src/content/event.source.ts` (and wherever `event.ts` derives it) → `1000`
- every "2 000 / 2,000" visitor mention in `messages/en.json`, `fr.json`, `ar.json`: the exhibit page benefits, the partners page title/visibility card/intro, and any metadata or JSON-LD that mentions the audience. Rewrite them with 1 000.
- Then grep the codebase for `2 000`, `2,000`, `2000` and the Arabic equivalent, ignoring the SVG namespace, the year 2027 and form max lengths. Nothing visitor-related may remain.

### Design: ECSEL's concept, GuitarNA's look
- Section background **paper**, with a faint zellige texture.
- Cards:
  - white, `rounded-3xl`, the card shadow from task 1, generous padding (`py-10 md:py-12`)
  - centred content
  - 3 columns from `md`, stacked on mobile with a 16px gap (or a horizontal scroll-snap row if stacking looks too tall; choose and justify)
- **Icon tile:**
  - 64–72px rounded-2xl square, background a gradient **`emerald-500` → `emerald-700`** (our version of ECSEL's purple→blue; no other hues), white 1.75px line icon
  - icons, drawn in the existing `icons.tsx` style:
    - visitors: a small crowd / people
    - exhibitors: a stand/booth, or a guitar on a stand (more on-brand; preferred)
    - edition: a calendar with "02", or a laurel/rosette
- **Number:**
  - `clamp(2.75rem, 5vw, 4rem)`, weight 900, tight tracking, tabular nums
  - colour: a subtle vertical gradient `emerald-500` → `emerald-700` clipped to the text, ECSEL-like; it must fall back to solid `emerald-700` if `background-clip:text` isn't supported
- **Label:** 1rem, `slate`, medium weight.
- **Our touch, kept subtle:**
  - one thin guitar string runs horizontally behind the three cards (ink at 10%, the middle segment emerald)
  - on hover/focus a card lifts 4px and its string segment vibrates once (reuse the damped-sine idea, CSS or small JS; none with reduced motion)
  - no other decoration
- RTL: card order mirrors naturally, icons don't flip (they're not directional), and the number stays readable.
- Accessibility: keep the `<dl>` semantics (number = `dd`, label = `dt`, visually ordered with flex `column-reverse` as now); make the icons `aria-hidden`; give the section a visually hidden `h2`.

---

## Verify ("make no mistake")
1. `npm run typecheck`, `npm run lint`, `npm run check:messages`, `npm run check:copy`, `npm run build`: all 0 errors and 0 warnings.
2. Run the existing e2e suite (`npm run test:e2e`). Update the assertions that checked the old six numbers so they check the three new ones (1 000 / 9 / 2nd). **Don't weaken any other test.**
3. Add an automated **contrast check** to the e2e suite with `@axe-core/playwright`: color-contrast rule, every route, en + ar, 390 and 1440. 0 violations.
4. `npm run qa:shots -- --widths=360,390,768,1440 --locales=en,fr,ar --full`. **Look at every screenshot yourself.** Specifically:
   - hero, header (closed and open on mobile), numbers section, pedalboard, stickers, forms, visitor pass, footer
   - EN and AR side by side
   - nothing should look washed out, low-contrast or dirty-grey
   - the page should alternate white / paper / mint with clear section breaks
5. Fix and rerun until everything is green.

## Report back
- the final palette with contrast ratios
- the list of files changed
- before/after screenshot names for: hero, numbers section, mobile header open, a form, the footer
- anything that needs my decision

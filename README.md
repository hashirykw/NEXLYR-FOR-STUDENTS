# Nexlyr for Students

AI paper checking, teachers' notes and recorded lectures for Cambridge O Level and A Level students, wherever they study. A Nexlyr Solutions program. This repo is the student site for `students.nexlyr.solutions`. The backend and the admin/teacher panel live in **ADMIN.NEXLYR-FOR-STUDENTS**.

Static multi-page site, no build step needed to deploy. Every page sits in its own folder, so the address bar shows clean URLs.

**Preview mode:** while `assets/js/config.js` has no Supabase URL and key, every page runs on sample data (marked with a small "Preview mode" tag). Sign-up, the checker, the portal and lectures can all be clicked through, and nothing is saved.

## Pages

| URL | What it is |
|---|---|
| `/` | Home: the sample examiner report, how it works, every subject, latest notes, plans, teaching with Nexlyr, FAQ |
| `/check` | The AI checker. Pick level, subject and paper, then paste the question (and mark scheme). Type the answer or add photos. The report appears beside the form. The draft is kept while you sign in. |
| `/report?id=…` | One examiner report, printable. `?id=sample` is the public sample. |
| `/notes` | Notes library: search, level, subject and teacher filters; PDFs open page by page in the browser (PDF.js, works on phones). Members-only notes show a lock. |
| `/teachers` · `/teachers?t=slug` | Teacher directory and each teacher's public page with their notes |
| `/plans` | Four plans, comparison, how paying works (accounts come from the admin panel), Academy billing |
| `/join` · `/join?as=teacher` | Student sign-up (details → study + class code → plan → payment slip). Teacher application. `?plan=pro` and `?class=CODE` prefill. |
| `/portal` | Student portal: overview, reports, lectures (protected player), unlocked notes, plan & billing (upgrade with a slip), class, profile. Teachers who sign in here are sent to the teacher panel. |

## Files

```
index.html, */index.html, 404.html   pages
assets/css/tokens.css                colours, type, spacing, motion (Nexlyr cyan → blue)
assets/css/base.css                  shared: nav, buttons, forms, cards, modal, toast, footer
assets/css/report.css                the examiner report sheet (also printed)
assets/css/<page>.css                one per page
assets/js/config.js                  Supabase URL + publishable key, contact details
assets/js/core.js                    helpers + the data layer (live Supabase or preview data)
assets/js/cards.js                   plan card / note row / subject list builders (also used by the build script)
assets/js/report.js                  draws an examiner report, with the student's own words annotated
assets/js/<page>.js                  one per page · steps.js (step forms) · accounts.js (payment accounts) · player.js (lectures)
assets/js/demo-data.js               preview data: subjects and plans from the database seed, plus labelled samples
assets/js/vendor/                    supabase-js, PDF.js (Apache-2.0)
assets/fonts/                        Bricolage Grotesque, Instrument Sans, JetBrains Mono (OFL), self-hosted
assets/img/                          official Nexlyr logo (SVG) and app icons
scripts/build.mjs                    fills nav / footer / head into every page and pre-renders the home page
scripts/partials/                    those shared parts
```

## Editing shared parts
Change the nav, footer, `<head>` or script list in `scripts/partials/`, then run:

```
node scripts/build.mjs
```

It replaces only what sits between `<!-- nx:… -->` markers. It also pre-renders the home page's sample report, subject index and plan cards, so no text pops in on load. If you change subjects or plans in the database, run it again (and update `assets/js/demo-data.js`) so the static home page matches.

## Connecting the backend
Follow "Setting it up" in the ADMIN repo's README, then paste the same Supabase URL and **publishable** key into `assets/js/config.js`. Nothing else in this repo changes.

## Speed
- No framework. Fonts are preloaded and metric-matched, so text shows immediately and nothing blinks.
- The home page content is in the HTML, not fetched.
- Assets are separate cached files, and fonts are cached for a year (`vercel.json`).

Designed and built by Nexlyr Solutions. Not affiliated with Cambridge University Press & Assessment.

# YourExaminer

AI paper checking, teachers' notes and recorded lectures for Cambridge O Level and A Level students, wherever they study. A Nexlyr Solutions program. This repo is the student site for `yourexaminer.com`. The backend and the admin/teacher panel live in **ADMIN.NEXLYR-FOR-STUDENTS**.

Static multi-page site, no build step needed to deploy. Every page sits in its own folder, so the address bar shows clean URLs.

**Preview mode:** while `assets/js/config.js` has no Supabase URL and key, every page runs on sample data (marked with a small "Preview mode" tag). Sign-up, the checker, the portal and lectures can all be clicked through, and nothing is saved.

## Pages

| URL | What it is |
|---|---|
| `/` | Home: engraved 3D hero, an answer marked as you scroll, the four character cards, a working sample planner, teacher theme gallery, plans, FAQ. "Start free" picks level, session and subjects, builds a sample week, then hands over to `/join`. |
| `/check` | The paper checker (Y-Star). Subject, question, answer, then the marking depth bar (Quick to 40%, Balanced to 70%, Deep above). Papers are sent one after another and show their real stage in "Your papers". |
| `/report?id=…` | One examiner report, printable. `?id=sample` is the public sample. |
| `/notes` | Notes library: search, level, subject and teacher filters; PDFs open page by page in the browser (PDF.js, works on phones). Members-only notes show a lock. |
| `/teachers` · `/teachers?t=slug` | Teacher directory and each teacher's public page with their notes |
| `/plans` | Four plans, comparison, how paying works (accounts come from the admin panel), Academy billing |
| `/join` · `/join?as=teacher` | Student sign-up (details → study + class code → plan → payment slip). Teacher application. `?plan=pro` and `?class=CODE` prefill. |
| `/portal` | Student portal: overview, reports, lectures (protected player), unlocked notes, plan & billing (upgrade with a slip), class, profile. Teachers who sign in here are sent to the teacher panel. |

## Files

```
index.html, */index.html, 404.html   pages
assets/css/tokens.css                colours, type, spacing, motion (ink, paper and one red, #F0382B)
assets/css/base.css                  shared: nav, buttons, forms, cards, modal, toast, footer
assets/css/report.css                the examiner report sheet (also printed)
assets/css/<page>.css                one per page (the home page keeps its styles in index.html)
assets/js/home/                      home page: site.js (page), hero.js (3D), subjects.js (subject list for the picker)
assets/img/art/                     home page artwork (Tick and Rub)
assets/js/config.js                  Supabase URL + publishable key, contact details
assets/js/core.js                    helpers + the data layer (live Supabase or preview data)
assets/js/cards.js                   plan card / note row / subject list builders (also used by the build script)
assets/js/report.js                  draws an examiner report, with the student's own words annotated
assets/js/<page>.js                  one per page · steps.js (step forms) · accounts.js (payment accounts) · player.js (lectures)
assets/js/demo-data.js               preview data: subjects and plans from the database seed, plus labelled samples
assets/js/vendor/                    supabase-js, PDF.js (Apache-2.0)
assets/fonts/                        Bricolage Grotesque, Instrument Sans, JetBrains Mono (OFL), self-hosted
assets/img/                          the YourExaminer logo (Y and star) and app icons, all drawn by scripts/logo.py
scripts/build.mjs                    fills nav / footer / head into every page and pre-renders the home page
scripts/partials/                    those shared parts
```

## Editing shared parts
Change the nav, footer, `<head>` or script list in `scripts/partials/`, then run:

```
node scripts/build.mjs
```

It replaces only what sits between `<!-- nx:… -->` markers. If you change subjects or plan prices in the database, also update `assets/js/home/subjects.js` and the plans in `assets/js/home/site.js` so the home page matches.

## Connecting the backend
Follow "Setting it up" in the ADMIN repo's README, then paste the same Supabase URL and **publishable** key into `assets/js/config.js`. Nothing else in this repo changes.

## Speed
- No framework. Fonts are preloaded and metric-matched, so text shows immediately and nothing blinks.
- Assets are separate cached files, and fonts are cached for a year (`vercel.json`).

Designed and built by Nexlyr Solutions. Not affiliated with Cambridge University Press & Assessment.

## Pages added in December 2026

- `/practice`: original questions in `assets/js/practice-data.js`. Add a line there to add a question.
- `/example`: a sample paper marked line by line (`assets/js/example.js`), written by us and labelled as a sample.
- Home: "What you get", "Go on. Answer this.", notes and the WhatsApp form live in `assets/js/home/more.js`.
- `assets/css/ink.css` holds the shared look of every inner page. `assets/js/ink.js` turns each `<select class="select">` into the themed dropdown.

## Past papers, demo and service pages

- `node scripts/papers.mjs` writes `/past-papers`, one page per syllabus, `sitemap.xml` and `assets/js/home/slugs.js`. `node scripts/services.mjs` writes `/for-students`, `/for-parents`, `/for-teachers`. Run `node scripts/build.mjs` after either.
- Papers are links to PapaCambridge. Nothing is copied or hosted here.
- `/demo` is the three-portal demo on sample data. Its form, and the ones on the home and service pages, save to the admin panel's Leads list (`assets/js/lead.js`).
- `assets/js/dock.js` + `assets/css/dock.css`: light or dark, sounds and the ink cursor on every page.
- `assets/js/config.js` holds the live Supabase address and publishable key.

## Build order
`python3 scripts/small.py` after pictures change, then `papers.mjs`, `services.mjs`, `extra.mjs` (mistake book, privacy, terms, search index), `guides.mjs` (IGCSE, exam dates, results, formula sheets, countries, advice) and always `build.mjs` last.

## June 2026 guides, thresholds and teacher tools

- `scripts/came-data.mjs` holds the topics, marks and grade thresholds for each paper. Add a session there, then run `node scripts/guides.mjs` and `node scripts/build.mjs`.
- `assets/js/tools.js` runs `/quiz-maker`, `/quiz`, `/fee-tracker`, `/class-timetable-maker` and `/rubric-maker`. Nothing is sent to a server. A quiz is packed into the part of its link after the `#`.
- `/ar/igcse` uses `assets/fonts/kufi-ar.woff2` (Noto Kufi Arabic, OFL).
- Other Nexlyr Solutions projects: `scripts/nexlyr.json`. Set `show` to `true`, run `node scripts/build.mjs`, and they appear on the three teacher pages.

## January 2027
- Public wording: "paper checker", "checking model" and "Y-Star". "AI" stays only in the questions about who marks and on the privacy page.
- Plans: Student Rs 2,500 (80 papers, 25 at Balanced or Deep), Pro Rs 5,000 (180, 60). The same numbers live in `demo-data.js`, `home/sections.js` and the database. Until the database update is run, `core.js` shows the ones in `demo-data.js`.
- Teacher pages are out of the menu and footer but still online.

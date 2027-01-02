# Notes and flashcards playbook

Goal: full notes, chapter by chapter, and a full flashcard deck by topic, for all 46 subjects.
Since 1 January 2027 Hashir wants finished work live: push to `main` once the checks below pass, then open the page.

## Copy this sample
- Notes: `scripts/chapters/O5054.mjs` (Physics 5054, Motion). One file for each syllabus, one entry in `chapters` for each topic.
- Cards: `assets/decks/O5054.json`. `{"topics":[["Title",[["front","back","where the mark goes"]]]]}`. The deck topic title must equal the chapter title.
- Shapes and boxes come from `scripts/chap-kit.mjs`. Cards can sit beside the chapter as `cards: [...]`; the build writes the deck.
- Build, in this order: `cd scripts && npm install && node papers.mjs && node services.mjs && node extra.mjs && node guides.mjs && node chapters.mjs && node keynotes.mjs && node own.mjs && node full.mjs && node more.mjs && node notes.mjs && node build.mjs`, then delete `scripts/package-lock.json`. Commit the built files.
- `chapters.mjs` makes the pages, the links on the subject page, the sitemap lines and the deck counts.
- New look needed? Add to `assets/css/chapter.css`. Keep the page design as it is.

- Quick revision notes (called "key notes" until 2 January 2027; the address is still /key-notes. The whole syllabus of a subject in short points, one page): `scripts/key/O5054.txt`, made by `keynotes.mjs`. The file format is at the top of that script. Write the syllabus topics in syllabus order and our own words.

- `build.mjs` also adds the links between a subject's past papers, notes and practice papers, and the real "last changed" days in `sitemap.xml` (both in `scripts/links.mjs`). Commit `scripts/lastmod.json` with the pages.

## Rules for the writing
1. Original wording, original questions, original numbers and drawings. Never copy a book, a teacher's notes, a website, a past paper question or a mark scheme. Sources are for checking coverage and facts only.
2. First find the official Cambridge syllabus for the 2027 exam. Cover every point in the topic at that depth, and nothing from another syllabus. If the syllabus cannot be opened, write that in the log and do not guess the topic list.
3. Every definition in the words an examiner accepts. Every calculation worked out by script before it is saved. Every fact checked.
4. Each chapter: what you can do by the end, the ideas, a drawing where a drawing helps, a worked example with marks, where the mark goes, and 3 or more exam style questions with marks.
5. Cards: 15 to 30 for each topic. Third field is the common mistake that loses the mark. Do not say "examiners report" unless a report was really read.
6. Simple English. Short sentences. No invented statistics, quotes or reviews. No teacher names. Never write "AI".
7. Islamiyat and Islamic Studies: no Quran or Hadith text or reference unless it was checked against a reliable source in that run. If not checked, leave it out and log it.
8. Languages and Literature: skills, structure and technique. No long passages from set texts.

## Order
O5054, A9702, O4024, A9709, O2210, A9618, O5070, A9701, O5090, A9700, O4037, A9231, O1123, O2059, O2058, O7115, A9609, O7707, A9706, O2281, A9708, then the rest.
Finish a syllabus topic by topic in syllabus order. Do 2 chapters with their cards in one run, done properly, rather than many thin ones.

## Check before each commit
- All arithmetic run in code. JSON parses. Build has no errors.
- Open each new page at 1366 and 390 wide: no sideways scroll, no text over a line in the drawings, no script errors.

## Full-length practice papers
- One file for each syllabus: `scripts/full/<key>.mjs`. Copy `O5054.mjs`. Drawings come from `scripts/full/kit.mjs`. Same papers, marks and minutes as the real exam, all original, checked against the current syllabus file.
- Every number is worked out again in `scripts/full/check.mjs` (or `check-more.mjs`). Run it first.
- `node scripts/full.mjs` goes after `own.mjs` and before `build.mjs`. It stops if the marks do not add up.
- Estimated thresholds come from Cambridge's latest threshold table, and always say that they are our estimate.
- Keep the April mock exam papers out of here until the mock is over.

## Log (newest first)
- 2 Jan 2027: A9702 1, 4 to 7, 11 to 16, 18 to 25. Physics 9702 is now complete. Checked against the 2025 to 2027 syllabus file. Next: A9618, then the order above.
- 2 Jan 2027: A9709 1.2 to 1.4, 1.6, 2 and 3 (Papers 2 and 3 share chapters), 4.2, 4.3, 4.5, 5.1 to 5.4, 6. Maths 9709 is now complete. Checked against the 2026 to 2027 syllabus file. Mock papers are kept in a private repository, never here.
- 2 Jan 2027: O2210 2, 3, 4, 5, 6. Computer Science 2210 is now complete. Checked against the 2026 to 2028 syllabus file. Next: A9709, A9702, then the order above.
- 2 Jan 2027: O4024 1, 2.1 to 2.4, 2.6 to 2.12, 3, 4.1 to 4.5, 6.1, 6.4, 7, 9. Maths 4024 is now complete. Checked against the 2025 to 2027 syllabus file. Look at every drawing: a quadratic was upside down and only the eye caught it. In `eqs`, wrap a line that has sup or sub in a span, or a gap shows.
- 2 Jan 2027: O5090 1, 2, 4, 7, 8, 12 to 16, 18, 19. Biology 5090 is now complete. Checked against the 2026 to 2028 syllabus file.
- 2 Jan 2027: O5070 1, 2.1 to 2.3, 5, 6.1, 6.3, 6.4, 8, 10, 11, 12. Chemistry 5070 is now complete. Checked against the 2026 to 2028 syllabus file.
- 2 Jan 2027: O5054 1.1, 1.3, 3.2, 3.3, 3.4, 4.1, 4.4, 4.6, 5, 6. Physics 5054 is now complete. Checked against the 2026 to 2028 syllabus file. `byN` in chap-kit puts chapters in syllabus order, `curve` draws a graph from a function.
- 1 Jan 2027, 2 pm: O3248, all 6 chapters for the 2027 to 2029 papers (Reading and writing; Grammar, writing and translation). Format and marks checked against the syllabus file. Cambridge does not print a content and language split there, so none is given. Urdu goes in `u()` inside a line and `U()` for a block; the Nastaliq font is in `assets/fonts` and loads only when Urdu is on the page.
- 1 Jan 2027, 2 pm: O2058, all 10 chapters for Papers 1 and 2. Passages and Hadiths checked against the 2026 to 2027 syllabus file and described, never quoted. Collection of the Quran checked on sunnah.com. No other Quran or Hadith references are given.
- 1 Jan 2027, 9 am: O1123 composition, and both older chapters brought to the 2027 paper. O2210 7, 8, 9. O5090 9, 10, 11, 17. A9706 2.1, 2.2, 4.2. Checked against the syllabus files. Always look at each drawing: a first heart plan was wrong and was caught only by eye.
- 1 Jan 2027, 8 am: A9709 1.5, 4.1, 4.4, 5.5. A9702 8, 9, 10. A9708 2.2 to 2.5. A9609 10.2, 10.3. Checked against the 2027 syllabus files.
- 1 Jan 2027, morning: O5054 1.4, 1.7, 1.8, 2, 4.5. O5070 4, 7, 9. O4024 4.6 to 4.8, 5, 8. A9618 4.2, 4.3, 19. All checked against the 2027 syllabus files. Extra chapters for a subject can live in `scripts/chapters/more/` and be imported. Programs go in `<pre class="cdx">`.
- 1 Jan 2027, later: O2281 2.1 to 2.10. O7707 3.3, 4.2 to 4.4. O4037 1, 6, 7.4, 12. O7115 written to Business 7081: 2.4, 4.4, 5.2. A9700 3, 6. A9701 5, 7. O1123 directed writing and comprehension. Points checked against Cambridge's syllabus files, except 1123. Accounting now says "statement of profit or loss", the term in the 2027 syllabus.
- 1 Jan 2027: O5054 1.5, 1.6, 3.1, 4.2 and 4.3. O5070 2.4 to 2.7, 3, 6.2. O2210 1 and 10. O5090 3, 5, 6. O4024 2.5, 6.2 and 6.3. A9709 1.1, 1.7, 1.8. A9702 2, 3, 17. O2059 Paper 1, 1905 to 1947. Syllabus points checked against Cambridge's own syllabus files, except 2059 (numbering not checked, so none is shown).
- O5054 1.2 Motion: notes and 22 cards. The sample. Next: O5054 1.1 Physical quantities and measurement techniques, then 1.3 onwards.

# Development status register

Last updated: 2026-11-28. This is the honest state of the build. Nothing here is mocked or
simulated unless it says so.

## 1. Completed and tested

"Tested" = covered by `npm test` (30 tests), `npm run test:e2e` (61 browser checks on the server
build), `npm run test:standalone` (37 browser checks on the one-file build) and `npm run test:soak`
(every skill, both languages, easy and hard: wrong answer → hint → retry → video → explanations).

| Area | What works | Evidence |
|---|---|---|
| Accounts | Parent sign-up with recorded consent, scrypt passwords, HttpOnly session cookie, parent area behind password with 20-min auto-lock, login rate limit, CSRF + CSP | API tests, e2e |
| Curriculum | 76 skills across Maths, English, Afrikaans, Science & World (incl. history and SA geography), Coding & Logic, Thinking & Money, Grade 1-6 level, with prerequisite graph and cycle check | unit |
| Activity engine | A generator for every skill, both languages, 3 levels; ~18 000 generated items validated per test run; deterministic marking; about 90 named mistake patterns | unit |
| Game mechanics (8) | Multiple choice with pictures/shapes, number pad, sentence builder, place-value refinery (fuse 10→1), array/area builder, clock setter, sorting, rover programming with repeat loops | e2e solves each through the real UI |
| Learner model | Mastery estimate (Bayesian knowledge tracing), evidence-based confidence, memory half-life + recall forecast, hint dependency, per-format stats, 5 status levels where "mastered" needs unaided success + success after ≥ 20 h + a second activity format | unit |
| Error hypotheses | Each wrong answer gets ranked hypotheses (misconception / guessing / slip / forgotten / missing prerequisite / language) with the evidence for each | unit |
| Gap detection | Two misses → probe prerequisites nearest-first → teach the first weak one → return and verify → log outcome | unit + full e2e run (multiplication → repeated addition → resolved) |
| Planner | Ranked suggestions with reasons, 4 adventure choices from different worlds, missions with spaced review and a stretch item, daily/weekly/monthly plans and roadmap, parent priorities / assignments / blocks | unit, e2e |
| Asynchronous progress | Skills unlock by demonstrated prerequisites, not age or grade; "Explore everything" opens any topic | unit, e2e |
| Simplicity Engine | 35 concepts × (one sentence, analogy, steps, deeper) in both languages; "explain differently" never repeats an approach; worked examples | unit, e2e |
| Micro-videos | Storyboard for every skill (12 animated templates + generic), personalised from the missed item, canvas animation, burned-in captions, scene controls, comprehension check, no autoplay-next, WebM export | unit (storyboards), e2e (frames render) |
| Learner signals | Too easy / too hard / don't understand / explain differently / bored / break / something else - each changes what happens next and is logged as information | e2e |
| Tutor (built-in) | Text chat, quick prompts, topic detection, changes approach on request, says when it does not know | unit, e2e |
| Safety layer | PII scrubbing before any AI call, wellbeing / unsuitable / prompt-injection interception with fixed replies, output screening, parent sees flagged messages | unit, API tests (with a mock AI) |
| Parent dashboard | Overview KPIs, grade-range estimates with evidence counts, skill map with mastery/confidence/recall/trend, mistake patterns, investigation logs, plans, assignments, overrides ("knows it" / reset / block), subject priorities, offline suggestions, settings, chat log | e2e renders every tab; API tests |
| Data rights | Full JSON export; delete chat / uploads / progress / whole account; chat and answer retention periods; switching chat storage off purges it | API tests |
| Offline support | Activities generate and mark locally with no connection; answers queue on the device and sync idempotently when back online | e2e: offline answer → queued → synced; and opening the app from cold with no connection, then playing a mission. A unit test checks the service worker's file list (a wrong entry there had silently stopped it installing). |
| Visual schedule | "Today's journey" strip on the hub: three adventures, a break, a real-world mission; ticks off what was actually done; a suggestion only | e2e |
| Real-world activities | 17 bilingual activities with materials, steps, safety notes; skill-matched suggestions; printable activity cards, b/d handwriting sheet, array sheet | unit (content), e2e (list + detail) |
| Design system & assets | Original robot, avatar, 10 world emblems, shapes, clock, diagrams (all SVG in code), synthesised sound effects and ambient music, reduced-motion mode | visual review of screenshots |
| Browser-only build | `npm run build:standalone` produces one self-contained HTML file (about 320 KB) that runs with no server: same games, model, planner, videos, dashboard; data in browser storage; parent area behind a device password; export as copyable text | standalone e2e (37 checks) |
| Ops | Migrations, online backup script with rotation, Dockerfile + compose, health endpoint | backup script run by hand; **Docker image not built - no Docker daemon was available here** |

## 2. Built but NOT verified end-to-end

| Item | State | What is needed |
|---|---|---|
| **Claude through the page runtime** (browser-only build opened inside Claude): tutor, question writing, storyboard writing, Claude voice for read-aloud | Tested with a stand-in that records what the page sends (name and email are stripped, wellbeing messages are not sent, bad AI output is rejected). **Not exercised against the real runtime from here.** | Open the published page and try "Ask Vonk". |
| **Claude integration** (`server/ai.js`): tutor, AI-written questions, AI-written video storyboards, upload analysis | Code complete against the documented SDK; the surrounding pipeline (scrubbing, consent gate, validation, approval, fallback) is tested with a mock. **No call has been made to the real API.** | An `ANTHROPIC_API_KEY`, then try each feature once. Expect possible small fixes (parameter names, schema details). |
| Text-to-speech narration | Uses the browser's speech engine. Works in code paths; **not heard on a real device.** | Test on Gideon's tablet. Afrikaans needs an Afrikaans voice installed - the dashboard warns when there is none (it would otherwise be read with a Dutch voice, which is wrong). |
| Voice input to the tutor | Uses the browser speech-recognition API (Chrome/Edge/Safari; Afrikaans support varies) | Test on the target device. |
| Video export | WebM picture + captions; narration is **not** in the file (browsers cannot capture synthesised speech) | – |
| Printing | Print layout written; not printed on paper | Print one sheet. |

## 3. Needs external services or credentials

- Anthropic API key → AI tutor, AI question writing, worksheet/photo analysis.
- TLS certificate / reverse proxy → only if exposed to the internet.
- Nothing else. No analytics, ads, CDNs or third-party scripts are loaded.

## 4. Known limitations (please read)

1. **Curriculum not verified against the official CAPS documents.** The skill graph follows
   the CAPS content areas from the author's knowledge and each skill names its CAPS area so it
   can be checked, but nobody has compared it line by line with the DBE PDFs. Grade labels are
   approximate. It is versioned (`2026.11-draft1`) for that reason.
2. **Afrikaans has not been proofread by a fluent human.** It was written as Afrikaans (not
   machine-translated at runtime) and checked structurally, but expect some unnatural phrasing
   or errors. A parent read-through of `shared/content.js`, `shared/explain.js` and
   `public/js/i18n.js` is strongly recommended before relying on it for language teaching.
3. **Coverage is Grades 1-5 in depth for maths and language basics, thin elsewhere.** History,
   geography, natural science, financial literacy and thinking skills have one to three skills
   each (7-8 questions per skill), so they repeat quickly. "The complete primary journey" is not delivered.
4. **Handwriting and spacing** are only supported through printable sheets and offline
   activities. The app cannot see or assess handwriting (uploading a photo for AI analysis is
   possible but untested).
5. **Reading fluency / reading aloud is not assessed.** Spoken responses are not evaluated.
6. **Videos are programmatic animations**, not generative video. Twelve concepts have purpose-built
   animation; the rest use a simpler robot-and-text template. A parent can ask the AI to write a
   storyboard (it picks from the existing animations, is validated, and waits for approval) -
   untested against the live API like the rest of the AI features.
7. **AI item generation is multiple-choice only**; AI does not generate whole games.
8. **The model's numbers are estimates.** The knowledge-tracing parameters are reasonable
   defaults, not fitted to data. Grade ranges describe skills shown in this app, not ability.
   The dashboard says so, and no claim of acceleration is made.
9. **Single learner per family** in the interface (the database allows more).
10. **Parent dashboard is English only.**
11. **Frustration is only detected from explicit signals and answer patterns** - by design
    there is no camera or emotion detection. (The brief's sentence on this was garbled; it was
    read as "do not use camera-based emotion detection".)
12. An earlier intermittent end-to-end failure was traced to a real bug (tapping a full sorting
    bin un-sorted a crate) and fixed. The soak test (304 scenarios) and all suites pass on the final code. Decimals use the decimal
    comma (0,5) as CAPS does.
13. No independent security review, no accessibility audit with assistive technology, and no
    testing with an actual eight-year-old. Usability claims are design intent only.

## 5. Assumptions made

- One family, self-hosted; the parent is the administrator.
- Afrikaans is the home language by default; both languages are taught.
- Start level: everything up to Grade 2 is open from day one; later skills open as their
  prerequisites are shown. Two clean answers on a skill are enough to open what depends on it.
- Session default 25 minutes with a gentle suggestion to stop - never a lock.
- Emoji are used as pictures in phonics items (they render differently per device).

## 6. Roadmap

**Next (highest value):**
1. Verify the Claude integration with a real key; add AI-written reading passages.
2. Human proofread of all Afrikaans; verify the curriculum against the CAPS documents and
   deepen Grade 6-7, History, Natural Science and Geography (more skills, bigger question banks).
3. Try it with Gideon for two weeks; tune difficulty steps and mission length from real data.

**Then:**
4. Reading-aloud practice with speech recognition where reliable; phonics listening items.
5. Richer worlds: a persistent buildable station, resource-management and escape-room
   mission types layered on the existing mechanics.
6. Fit the learner-model parameters to accumulated data; show forecast review dates.
7. Afrikaans parent dashboard; multiple learners; weekly email/PDF summary.
8. Pre-recorded human narration packs for Afrikaans (removes the device-voice dependency).
9. Accessibility audit; independent security review before any public hosting.

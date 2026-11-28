# Architecture and design decisions

## 1. Weaknesses in the proposed approach, and what was done about them

The brief was evaluated before building. These are the risks that shaped the design.

| Risk in the brief | Why it matters | Decision |
|---|---|---|
| "AI generates everything" (games, videos, curriculum) | LLM output is sometimes wrong; an 8-year-old cannot tell, and wrong maths taught confidently does damage | **Deterministic core.** Marking, scoring, mastery, planning and all built-in content use ordinary code. The LLM only explains, and writes *data* that must pass a validator and (by default) parent approval. |
| Inferring causes of mistakes (boredom, anxiety, attention) | These are psychological claims the software cannot support, about a child with diagnoses | Causes are stored as **hypotheses with evidence**, limited to what answers show (pattern of wrong answer, speed, prerequisite state, language). No emotion or attention inference. Boredom is only known when the child says so. |
| Engagement mechanics for a child prone to anxiety and hyperfocus | Streaks, timers, loss and scarcity drive compulsion and fear of failure | None of them exist. Progress can only grow. Wrong answers get "not yet" and a hint. Sessions end with a suggestion, not a lock. Video list is finite; nothing autoplays. |
| "Don't limit him to his grade" vs. foundation gaps | Racing ahead on shaky foundations stores up trouble; holding back a gifted child kills motivation | Skills unlock by **demonstrated prerequisites**, never by age. Any topic can be opened freely. When an advanced skill fails twice, the app checks what is underneath it. |
| Mastery from one correct answer | Performance on the day is not learning | "Mastered" requires unaided success, success again after a real gap, and success in a second activity format. Recall is forecast and review is scheduled. |
| Sending a child's data to an AI provider | POPIA: children's personal information is special | AI is off until the parent consents. Name and identifiers are stripped before any call. Wellbeing-related messages are never sent. |
| Scope (15 disciplines, whole primary curriculum, generative video) | Not buildable to a trustworthy standard in one pass | Depth over breadth: Grade 1-5 maths and both languages' foundations are solid; other subjects are seeded. Gaps are listed in STATUS.md rather than faked. |
| Screen-only learning | Handwriting, motor skills and transfer happen off-screen | Real-world activity library and printables are part of the plan the dashboard shows. |

## 2. Shape of the system

```
 Browser (tablet-first PWA, no build step)             Node 22 server (one process)
┌──────────────────────────────────────────┐          ┌────────────────────────────────────┐
│ app.js      hub · mission runner · station│  JSON    │ app.js    routes, auth, CSRF, CSP  │
│ mechanics.js 8 game mechanics             │ ───────► │ safety.js PII scrub, screening     │
│ video.js    canvas micro-video player     │          │ ai.js     Claude (optional)        │
│ tutor.js    chat + voice                  │ ◄─────── │ db.js     SQLite + migrations      │
│ parent.js   dashboard                     │          └───────────────┬────────────────────┘
│        ▲ imports the same code ▼          │                          │ imports
│ ┌──────────────── shared/ ─────────────┐  │          ┌───────────────▼────────────────────┐
│ │ curriculum · items · model · planner │  │          │ shared/ (identical modules)        │
│ │ explain · videos · offline · tutor   │  │          └────────────────────────────────────┘
│ └──────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

The `shared/` modules are pure functions with no I/O. The browser uses them to generate and
mark activities instantly (and offline); the server runs the *same* functions when answers
arrive, so the stored model is authoritative and reproducible from the answer log.

**Why this stack:** one dependency (`@anthropic-ai/sdk`), no native modules, no bundler - it
installs in seconds on a Raspberry Pi, has almost nothing to patch, and a parent with basic
skills can run it. SQLite is ample for one family and is a single file to back up. If this ever
served many families, `db.js` and the session store are the pieces to replace; the logic would not change.

## 3. The twelve engines in the brief → where they live

| Engine | Implementation | Uses an LLM? |
|---|---|---|
| Learner Intelligence | `shared/model.js` | No |
| Assessment / gap detection | `shared/model.js` (investigations) + mistake tags in `shared/items.js` | No |
| Curriculum | `shared/curriculum.js` | No |
| Tutor | `shared/tutor-local.js` (always) + `server/ai.js` (optional) | Optional |
| Game generation | `shared/items.js` generators → `public/js/mechanics.js` renderers | Optional (extra multiple-choice items) |
| Explanation (Simplicity) | `shared/explain.js` | Optional via tutor |
| Multimedia | `shared/videos.js` + `public/js/video.js`, `art.js`, `audio.js` | No |
| Language | bilingual content in `shared/content.js`, `explain.js`, `i18n.js`; language hypothesis in model | No |
| Retention | half-life + review scheduling in `model.js` / `planner.js` | No |
| Learning Planner | `shared/planner.js` | No |
| Educational Quality | `validateItem`, `validateVideo`, generator property tests, parent approval queue | No |
| Child Safety | `server/safety.js`, consent gate and scrubbing in `server/app.js` / `ai.js` | No |

## 4. Learner model in brief

- **Mastery `p`**: Bayesian Knowledge Tracing. Slip 0.10; guess = the activity's real guess
  rate (¼ for four options, ~0.03 for typed numbers); a hinted success is treated as a 50%
  guess, so it barely moves the estimate. Learning rate 0.12 per attempt.
- **Confidence**: grows with number of attempts, variety of formats and delayed success.
- **Memory**: each skill has a half-life in days. Recall forecast = 2^(−days/half-life).
  A clean success after a gap lengthens it (up to ×2.3); a miss halves it. Skills whose
  forecast drops below 60% come back as "tune-ups" inside other missions.
- **Status**: unknown → emerging → developing → secure → mastered (see STATUS.md).
- **Inferred prerequisites**: showing a later skill lifts untested earlier skills to
  "probably fine", flagged *inferred* and never counted as evidence.
- **Grade estimate**: per subject, the highest grade with ≥ 60% of its skills secure,
  interpolated, with a band that widens when few skills have been assessed. Shows
  "not enough evidence" below two assessed skills.
- **Baseline**: snapshot after the first 30 answers, for later comparison.

## 5. Activities as data

Every activity is a JSON object of one of eight types, validated by `validateItem`. Game
mechanics only *render* these objects; nothing generated is ever executed as code. This is
what makes AI-written content safe to accept: the worst case is a rejected object.

Each generator attaches the *reason* for likely wrong answers (for 4 × 3: 7 → `added_instead`,
43 → `concatenated`, 9/15/8/16 → `skip_count_slip`), which feeds hints, the gap detector and
the parent's "mistake patterns" table.

## 6. AI integration

- Official SDK, structured JSON output (`output_config.format`), low effort for chat,
  server-side fallback on safety refusals, prompt caching on the static system prompt.
- Child text is wrapped in `<child_message>` and declared untrusted in the system prompt;
  an injection pattern check runs before the call; output is screened after it.
- Any failure (no key, refusal, timeout, unsafe output) falls back to the built-in tutor,
  so the child always gets an answer.
- AI video storyboards choose from the player's existing animation kinds; numbers are clamped
  and the result must pass `validateVideo` and the safety screen, then parent approval.
- Token usage is logged per call for the dashboard.

## 7. Database

Tables: `families`, `consents`, `sessions` (token hashes only), `learners` (profile + model
JSON), `attempts` (append-only answer log, idempotent `uid`), `events`, `chat`, `assignments`,
`uploads` (file blob + analysis), `ai_content` (approval queue), `ai_usage`, `migrations`.
Schema lives in `server/db.js` as numbered migrations applied at start-up.

## 8. Adding content

- **A skill:** add a row in `curriculum.js`, a generator in `items.js` (or a bank in
  `content.js`), optionally a concept in `explain.js`. Run `npm test` - the property tests
  check it in both languages automatically.
- **A game mechanic:** add an item type to `validateItem`/`checkAnswer` and a renderer in
  `mechanics.js`.
- **A video:** add a template in `videos.js` using the existing draw kinds, or a new draw
  kind in `video.js`.

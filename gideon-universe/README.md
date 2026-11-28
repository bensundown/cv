# Gideon's Universe / Gideon se Heelal

An adaptive, bilingual (Afrikaans + English) learning adventure for one child at home, with a
parent dashboard. It teaches through games, short animated explainers and a robot tutor, keeps
a running model of what the learner actually knows, hunts for the foundation gap behind a
mistake, and schedules review so learning lasts.

> **Read [docs/STATUS.md](docs/STATUS.md) first.** It lists exactly what is built and tested,
> what is built but untested, what needs your credentials, and what is not built.

![Hub](docs/screenshots/hub-afrikaans.png)

| Place value refinery | Gap detour | Parent dashboard |
|---|---|---|
| ![](docs/screenshots/refinery-place-value.png) | ![](docs/screenshots/gap-detour.png) | ![](docs/screenshots/parent-insights.png) |

## Two ways to run it

| | Self-hosted (server) | Browser-only (one HTML file) |
|---|---|---|
| Start | `npm start` | `npm run build:standalone` → open `dist/index.html`, or host that one file anywhere |
| Data lives | SQLite on your server; works across devices | this browser's storage on this device only |
| Parent sign-in | email + password, recorded consent | a device password chosen on first visit to the parent area |
| Claude tutor | your `ANTHROPIC_API_KEY` | the viewer's own Claude account, when the page is opened inside Claude (asks permission first) |
| Uploads, printing, video download, microphone | yes | no |

Both run the same games, learner model, planner, videos and dashboard (the browser-only build
swaps the server for `public/js/local-backend.js`, which uses the same shared logic).

## Quick start

Requires **Node.js 22.13 or newer**. No database server, no build step.

```bash
cd gideon-universe
npm ci
npm start                      # http://localhost:8787
```

Open it in a browser (a tablet on the same Wi-Fi works: `http://<computer-ip>:8787`).
The first visit is the parent setup: email, password, the child's first name, and consent.
After that the device stays in child mode; the parent area is behind the password
(⚙️ → Grown-ups) and re-locks after 20 minutes.

### Turning on the AI tutor (optional)

Without a key everything works, using the built-in tutor and built-in content.
To let Vonk answer open questions, write new questions and read uploaded worksheets:

```bash
ANTHROPIC_API_KEY=sk-ant-... npm start
```

Then tick the AI consent box at setup (or Parent area → Settings & privacy).
`GU_AI_MODEL` selects the model (default `claude-opus-5-5`). See *Operating costs* below.

### Configuration

| Variable | Default | Meaning |
|---|---|---|
| `PORT` / `HOST` | `8787` / `0.0.0.0` | Where to listen |
| `GU_DB` | `data/universe.db` | SQLite database file |
| `ANTHROPIC_API_KEY` | – | Enables Claude features |
| `GU_AI_MODEL` | `claude-opus-5-5` | Model for tutor / generation / upload analysis |
| `GU_SECURE_COOKIES` | `0` | Set `1` when served over HTTPS |
| `GU_OPEN_SIGNUP` | `0` | `1` allows more than one family to register |
| `GU_BACKUP_KEEP` | `14` | Backups kept by `npm run backup` |

## Tests

```bash
npm test            # 30 unit + API tests (Node's built-in runner)
npm run test:standalone   # 37 browser checks on the one-file build, incl. the Claude paths with a stand-in
npm run test:soak   # every skill x both languages x easy/hard: wrong answer, hint, retry, video, explanations
npm run test:e2e    # 61 browser checks: plays every game type, a full gap investigation,
                    # offline play and sync, tutor, videos, parent dashboard (needs Playwright + Chromium installed)
```

## Deployment

**Home network (simplest, most private):** run `npm start` on any always-on computer
(a Raspberry Pi 4 is plenty) and open it from the tablet. Data never leaves the house
unless the AI tutor is on.

**Docker:** `docker compose up -d` (data in the `universe-data` volume).

**Internet-facing:** put it behind a TLS reverse proxy (Caddy, nginx, Cloudflare Tunnel),
set `GU_SECURE_COOKIES=1`, and keep `GU_OPEN_SIGNUP=0`. The app has login rate limiting,
CSRF checks and a strict CSP, but it has not had an independent security review - prefer
the home network or a VPN (Tailscale) unless you need otherwise.

**Backups:** `npm run backup` writes a consistent copy to `data/backups/` while the server
runs (schedule it daily with cron). **Restore:** stop the server, copy a backup over
`data/universe.db`, start again. Parents can also download everything as JSON from the dashboard.

## Operating costs (estimates, not measurements)

| Item | Estimate |
|---|---|
| Hosting at home | electricity only |
| Small VPS | about US$5 / month |
| AI off | US$0 |
| AI tutor on `claude-opus-5-5` ($4 in / $20 out per million tokens) | roughly US$0.02 per question → about US$5-15 / month at 10-30 questions a day |
| AI-written questions | about US$0.03 per batch of 5 |
| Upload analysis | about US$0.03-0.10 per page |

These are calculated from token prices and typical prompt sizes; no live calls were made in
this build, so treat them as order-of-magnitude. Real usage is logged per call and shown in
Parent area → Settings & privacy. A smaller model (`GU_AI_MODEL=claude-haiku-5-5`) would cut
AI cost by well over 90% at some loss of explanation quality - that trade-off is yours to make.
Games, marking, planning, videos and the skill model use no AI calls at all.

## Layout

```
shared/    pure logic used by BOTH server and browser (works offline)
  curriculum.js   76-skill CAPS-aligned graph with prerequisites (versioned)
  items.js        activity generators, validation, deterministic marking, mistake tagging
  content.js      bilingual word banks, sentences, reading passages, question banks
  model.js        learner model: mastery, confidence, memory half-life, gap investigations
  planner.js      what next and why; missions; daily/weekly/monthly plans; insights
  explain.js      Simplicity Engine: 7 ways into each concept
  videos.js       micro-video storyboards (parametric)
  offline.js      real-world activities      tutor-local.js  built-in tutor
  safety.js       PII scrubbing + screening  ai-shared.js    prompts, schemas, validators for AI output
server/    Node http server, SQLite, auth, safety filters, Claude integration
public/    child app, game mechanics, video player, tutor chat, parent dashboard
tests/     unit, API and end-to-end tests
docs/      ARCHITECTURE.md · STATUS.md · PRIVACY-SECURITY.md
```

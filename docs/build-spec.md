# Cikgu Claude: build spec

Written 29 Nov 2026. Status: **draft for Faysal's approval**. Nothing has been built, and no server, repo or DNS record has been created.

- Approved mockup (the build must match it): https://claude.ai/artifact/A2T56Fo84AQ9ResBxZALNe
- Tech stack: `tech-stack.md` in this folder
- Talk: Tuesday 1 Dec 2026, 10.30am, Espira Kinrara. The build is planned for **Monday 30 Nov**.

## 1. Why

A live demo for the 1.5-hour interactive part of the talk: an instructor points a camera at a circuit board or a car engine, and Cikgu Claude labels the parts, explains them, researches the exact model on the web with sources, and helps them learn, diagnose, repair or make a lesson, in BM or English, by voice or typing.

## 2. What to build (numbered requirements)

| # | Requirement | Matches mockup screen |
|---|---|---|
| R1 | Login screen "Masuk / Sign in" with username and password, BM/EN switch, the "20 scans a day" note. No "skip login" button in the real app. | Login |
| R2 | Top bar: logo, Mode (Litar / Kereta, "Akan datang" chip), scans-today meter, BM/EN switch, full screen, sign out. | Top bar |
| R3 | Camera stage: live camera (rear on phones), Snap, Upload, Imbas. Scan line, grid and flash animation. Preset chips above the stage. | Stage |
| R4 | After Imbas: numbered labels appear one by one with animated lines to their points (schema in `tech-stack.md` §4). On phones, labels shrink to numbers with a legend below. | Stage |
| R5 | AI summary card, typed out as it streams. | Summary |
| R6 | "Researching the web" card: live list of searches, then source cards (site, title, link). | Research |
| R7 | Five action buttons: Learn it, Diagnose it, Repair it (includes testing steps), Make a lesson, Tanya Cikgu Claude. | Actions |
| R8 | Learn it: level switch Asas / Pertengahan / Pakar, explanation, key ideas. | Panel |
| R9 | Diagnose it: short question-and-answer, then most likely causes with bars, and "check this first". | Panel |
| R10 | Repair it: time, difficulty, tools, safety callout, tick-off steps with progress, test steps at the end. | Panel |
| R11 | Make a lesson: objectives, timed lesson flow, quick quiz with right/wrong feedback, "10 more questions". Export to slides: **out of scope for the talk** unless Faysal wants it (see §9). | Panel |
| R12 | Tanya Cikgu Claude: chat that knows the photo; big mic button with "listening" wave; text box and Send. | Tanya |
| R13 | Tap a label: side drawer (bottom sheet on phones) with what it does, key specs, common faults, teaching tip, "ask about this part". | Drawer |
| R14 | Everything in BM and EN. AI answers follow the chosen language. Voice accepts BM, English or a mix. | All |
| R15 | Per-user daily limits, enforced on the server. | Top bar |
| R16 | Two circuit presets (Raspberry Pi 5 + AI HAT+, Quadro GV100) from Faysal's photos, saved and hand-checked; used as the wifi-off fallback. | Preset chips |
| R17 | Works on Faysal's laptop (Chrome, projector) and on a phone. | All |
| R18 | Public GitHub repo with README, no secrets in it. | — |

## 3. Must not change

- Anything else on faysalaziz.com or its DNS. Only one new record: `cikgu`.
- Anything else in Faysal's DigitalOcean account.
- The approved look. If something cannot be built as shown, stop and bring a revised mockup to Faysal.

## 4. Repo layout (GitHub `frozenfussion/cikgu-claude`) **[name is an ASSUMPTION]**

```
cikgu-claude/
├── README.md
├── LICENSE                  (MIT suggested)
├── .env.example             (empty keys only)
├── AGENTS.md                (rules for Codex and the reviewer)
├── package.json
├── web/                     front end (Vite)
│   ├── index.html
│   ├── src/  app.ts, camera.ts, stage.ts (labels + lines), panels/, i18n.ts (BM/EN text), voice.ts
│   └── styles/  (taken from the approved mockup)
├── server/
│   ├── index.ts             Fastify app, routes
│   ├── auth.ts              login, sessions, password hashing
│   ├── limits.ts            daily counts
│   ├── claude.ts            all Anthropic calls (scan, research, panels, chat)
│   ├── transcribe.ts        OpenAI voice to text
│   ├── prompts/             one file per action, BM and EN
│   ├── schemas/             scan JSON schema, panel schemas
│   └── db.ts                SQLite
├── presets/
│   ├── rpi5-ai-hat/         photo.jpg, scan.json, panels/*.json
│   └── quadro-gv100/        photo.jpg, scan.json, panels/*.json
├── scripts/
│   ├── add-user.ts          create an account from the server command line
│   └── make-preset.ts       scan a photo once and save the result for hand-checking
├── deploy/
│   ├── Caddyfile
│   └── cikgu.service        systemd unit
└── logs/                    build and review logs (no secrets)
```

### README outline

1. What Cikgu Claude is (one paragraph, one screenshot)
2. What it does: scan, labels, research, the five actions, voice, BM/EN
3. Made for TVET instructors; first shown at the ACE UniKL workshop, Dec 2026
4. Quick start (local): needs Node 22, an Anthropic key and an OpenAI key
5. Settings (`.env` values explained, no real values)
6. Adding users and changing daily limits
7. Making your own presets
8. Deploying on a small Ubuntu server with Caddy
9. Costs and limits: every scan calls a paid API
10. Safety note: AI repair advice must be checked by a qualified person
11. Licence and credits

## 5. Server routes (backend)

| Route | What it does |
|---|---|
| `POST /api/login`, `POST /api/logout` | Sign in and out |
| `GET /api/me` | User, language, scans left today |
| `POST /api/scan` | Photo + mode + language → streams the scan JSON, then the summary. Counts 1 scan. |
| `POST /api/research` | Scan result → streams search lines and source cards |
| `POST /api/action/:name` | learn / diagnose / repair / lesson, with level and language |
| `POST /api/part` | One part → drawer content |
| `POST /api/chat` | Tanya message → streamed answer |
| `POST /api/transcribe` | Audio clip → text |
| `GET /api/presets`, `GET /api/presets/:id` | Saved preset photo, scan and panels |

Each AI route checks the login and the daily limit first. If an AI call fails or times out, the route for a preset returns the saved result instead.

## 6. Deploy steps (each one shown to Faysal and approved before it runs)

| # | Step | Who | Needs Faysal? |
|---|---|---|---|
| D1 | Create the droplet in DigitalOcean (Ubuntu 24.04, size and region as agreed), add Faysal's SSH key | Faysal clicks, Claude guides | **Yes** |
| D2 | Add the A record `cikgu` → droplet IP in DigitalOcean DNS | Faysal clicks, Claude guides | **Yes** |
| D3 | First login, make a non-root user, firewall open only for SSH, 80, 443 | Claude in the SHELL tile | Watches |
| D4 | Install Node 22, Caddy, git, tmux, Codex and Claude Code | Claude in the SHELL tile | Watches |
| D5 | Open tmux session with tiles: SHELL (Claude), CODEX, OPUS REVIEW | Claude | Watches |
| D6 | Faysal types the Anthropic and OpenAI keys into `/etc/cikgu/env` himself | Faysal | **Yes** |
| D7 | Build (section 7) | Codex + Opus | Watches |
| D8 | Install the systemd service and Caddyfile; Caddy gets the HTTPS certificate | Claude | Go |
| D9 | Create Faysal's account and a few demo accounts | Claude, Faysal sets passwords | **Yes** |
| D10 | Create the GitHub repo under frozenfussion and push | Faysal creates the empty repo, Claude pushes | **Yes** |

## 7. Build order for Monday 30 Nov (times are estimates, Malaysia time)

Assumes Faysal starts around 9.00am. Actual start time is his call.

| # | Step | Who | Est. time | Needs Faysal? |
|---|---|---|---|---|
| 1 | Faysal approves this spec and the decisions in §9 | Faysal | 15 min | **Yes** |
| 2 | Droplet, DNS, server setup, tmux (D1 to D6) | Claude + Faysal | 45 min | **Yes**, clicks and keys |
| 3 | Codex A: front end from the mockup (all screens, BM/EN, camera, stage animation), using saved sample data | Codex, in its tile | 2 h | Watches |
| 4 | Codex B (in parallel, own worktree): server, login, limits, Anthropic scan + research + panels + chat, transcription | Codex, in its tile | 2 h | Watches |
| 5 | Merge, connect front end to server, first real scan | Claude | 45 min | — |
| 6 | Opus review of the merged code, against this spec and the mockup | Opus, in its tile | 30 min | Sees verdict |
| 7 | Fix round(s) until Opus says ready | Codex + Opus | 1 h | — |
| 8 | Presets: Faysal sends his photos of the Pi + AI HAT and the GV100; scan, hand-check points and text, save | Claude + Faysal | 1 h | **Yes**, photos and check |
| 9 | Go live on cikgu.faysalaziz.com (D8, D9), push repo (D10) | Claude | 30 min | **Yes**, go |
| 10 | Rehearsal (section 8) | Faysal + Claude | 1 h | **Yes** |
| | **Total** | | **about 8 to 9 hours** | |

If the day runs late, cut in this order: the car mode live demo (keep the chip), "10 more questions", the part drawer's "ask about this part" link. Never cut: scan + labels, summary, sources, Tanya with voice, the presets fallback.

## 8. Rehearsal checklist (Monday evening)

| ✓ | Check |
|---|---|
| ☐ | Sign in on the laptop and on the phone |
| ☐ | Laptop camera scan of a real object: labels land in sensible places |
| ☐ | Phone rear camera scan: works, labels readable on a small screen |
| ☐ | Both presets: scan animation, labels, summary, sources, all five buttons |
| ☐ | Learn it at all three levels, in BM and in EN |
| ☐ | Diagnose, Repair (with test steps), Make a lesson + quiz |
| ☐ | Tap a label: drawer opens and closes, on laptop and phone |
| ☐ | Voice: speak in BM, in English, and mixed; text appears correctly |
| ☐ | Time each step on venue-like wifi (phone hotspot); note the slowest |
| ☐ | **Wifi off**: presets still run from the saved results |
| ☐ | **Wifi off, laptop only**: the offline copy on the laptop opens and runs the presets |
| ☐ | Daily limit: a test account stops at its limit with a clear message |
| ☐ | Projector: readable from the back of the room, full screen works |
| ☐ | Faysal's account has no limit; demo accounts ready if the audience will try it |
| ☐ | Phone charged, hotspot ready as backup internet |
| ☐ | Run through the talk's demo script start to finish once, timed |

## 9. Decisions for Faysal to confirm when he wakes

| # | Decision | My suggestion |
|---|---|---|
| 1 | Voice to text model: OpenAI's newer `gpt-transcribe` (recommended by OpenAI) or `whisper-1` (deprecated, ends Feb 2027) | `gpt-transcribe`, with `whisper-1` as a switch |
| 2 | Language and tools: Node.js + TypeScript, Fastify, SQLite, Caddy | Yes |
| 3 | Droplet size and region | 2 GB RAM, nearest region to KL |
| 4 | Repo name and licence | `cikgu-claude`, MIT |
| 5 | Daily limits: 20 scans, 100 chat/voice messages per user; Faysal unlimited; a daily spend cap amount | As listed; Faysal sets the cap |
| 6 | When Opus 5.5 declines a request, allow Anthropic's automatic fallback to another Claude model, or show the saved result instead | Allow the fallback (rare, keeps the demo moving) |
| 7 | Car mode: build a car preset too? Needs a photo of an engine bay | Only if a photo is available |
| 8 | Will the audience log in on their own phones during the talk? If yes, how many demo accounts | Ask; affects limits and cost |
| 9 | Offline copy of the app on the laptop for a total wifi failure | Yes |
| 10 | "Export to slides" in Make a lesson: in or out for the talk | Out (keep the button showing "coming soon") |
| 11 | Which Codex model and effort for the build, and which Claude model for the review | Faysal names them |
| 12 | Start time on Monday | Faysal |

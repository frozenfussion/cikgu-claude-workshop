# Cikgu Claude: tech stack

Written 29 Nov 2026 (overnight, while Faysal sleeps). Status: **draft for Faysal's approval**. Nothing has been built or created.

Approved mockup: https://claude.ai/artifact/A2T56Fo84AQ9ResBxZALNe

Items marked **[ASSUMPTION]** are my choices. Faysal can change any of them. The list of things he must confirm is at the end of `build-spec.md`.

## 1. The picture in one line

Phone or laptop browser → **cikgu.faysalaziz.com** (HTTPS) → small backend on a DigitalOcean droplet → Anthropic API (Opus 5.5) and OpenAI (voice to text). The API keys stay on the server and never reach the browser.

```
 Browser (laptop / phone)                Droplet (Ubuntu)                     Outside services
 ┌───────────────────────┐   HTTPS   ┌──────────────────────────┐        ┌──────────────────────┐
 │ Login (Masuk)         │ ────────► │ Caddy (HTTPS, auto cert)  │        │ Anthropic API        │
 │ Camera / upload       │           │   │                       │ ─────► │  Opus 5.5: vision,   │
 │ Imbas + labels        │ ◄──────── │   ▼                       │        │  web search, chat    │
 │ Summary, sources      │  stream   │ Node.js app               │        ├──────────────────────┤
 │ 5 action buttons      │           │  - login + daily limits   │ ─────► │ OpenAI transcription │
 │ Tanya chat + mic      │           │  - calls to the AIs       │        │  (voice to text)     │
 │ BM / EN               │           │  - preset cache           │        └──────────────────────┘
 └───────────────────────┘           │ SQLite file (users, use)  │
                                     └──────────────────────────┘
 DNS: "cikgu" A record in DigitalOcean → droplet IP
```

## 2. Choices

| Part | Choice | Why |
|---|---|---|
| Front end | Plain HTML, CSS and TypeScript, built with Vite **[ASSUMPTION]** | The mockup is already plain HTML/CSS/JS, so its look can be reused almost as is. No heavy framework to learn or break. |
| Backend | Node.js 22 LTS + TypeScript, Fastify web server **[ASSUMPTION]** | Same language front and back. Official Anthropic and OpenAI SDKs exist for it. Streams answers to the browser easily. |
| Database | SQLite (one file) **[ASSUMPTION]** | Only needs users, hashed passwords and daily counts. No separate database server. |
| HTTPS | Caddy as the front door | Gets and renews the Let's Encrypt certificate by itself. HTTPS is required for the camera and microphone to work on phones. |
| Server | DigitalOcean droplet, Ubuntu 24.04 LTS, 2 GB RAM **[ASSUMPTION]** | Enough for a small Node app. Price to be checked on DigitalOcean's page when creating it. |
| Region | Nearest DigitalOcean region to Kuala Lumpur **[ASSUMPTION]** | Lowest delay for the live demo. Faysal confirms. |
| DNS | A record `cikgu` → droplet IP, in DigitalOcean (where faysalaziz.com DNS already is) | Already decided. |
| AI model | Anthropic API, `claude-opus-5-5` for every AI call | Decided: quality over cost. |
| Voice to text | OpenAI transcription API (see note below) | The Claude API does not take audio. |
| Process manager | systemd service **[ASSUMPTION]** | Restarts the app if it crashes or the server reboots. |
| Dev and build | tmux on the droplet: Codex builds, Opus reviews, each in its own visible tile (Faysal's usual method) | Faysal watches everything live. |
| Code | Public GitHub repo under `frozenfussion`, open source licence (MIT suggested) **[ASSUMPTION on licence]** | Decided: open source with README. |

### Note on voice to text (checked tonight)

OpenAI's current speech-to-text guide lists **`gpt-transcribe` as the recommended model**. `whisper-1` and the `gpt-4o-*-transcribe` models are marked **deprecated, shutting down 26 Feb 2027**. All of them accept webm audio (what browsers record) up to 25 MB per file. `gpt-transcribe` also accepts a list of languages and a list of keywords, which should help with BM/English mixing and part names like "Hailo" and "GPIO".

Recommendation: use `gpt-transcribe` with languages Malay + English and keywords taken from the scanned parts. Keep `whisper-1` as a one-line switch in the settings. **Faysal to confirm**, since the earlier plan said "Whisper-based".

Source: [OpenAI speech to text guide](https://developers.openai.com/api/docs/guides/speech-to-text)

## 3. How the AI calls work

All calls go from the server to Anthropic with model `claude-opus-5-5`, adaptive thinking, and streaming so text appears as it is written.

| Step in the app | Call | Output |
|---|---|---|
| **Imbas** (scan) | Opus 5.5 with the photo (vision), structured output | JSON: what it is, summary, list of parts with point coordinates (schema below) |
| **Researching the web** | Opus 5.5 with the web search tool (`web_search_20260209`), limited number of searches | Short findings about the exact model plus a list of sources (title, site, link) |
| **Learn it / Diagnose it / Repair it / Make a lesson** | Opus 5.5 with the scan result, the research, the chosen level and the language | Panel content in the shape the mockup shows |
| **Click a part** | Opus 5.5 with that one part | Drawer: what it does, key specs, common faults, teaching tip |
| **Tanya Cikgu Claude** | Opus 5.5 chat that remembers the photo and the scan | Streamed answer |
| **Mic** | OpenAI transcription, then the text goes into Tanya as if typed | Text |

API details checked tonight against the current Claude API notes:

- Opus 5.5 effort defaults to `medium`. Set it explicitly: `medium` for the scan and panels, `low` for chat to keep replies quick **[ASSUMPTION, tune in rehearsal]**.
- Thinking cannot be switched off on Opus 5.5; effort is the control.
- Forcing a specific tool is not allowed on Opus 5.5, so the scan uses structured output (`output_config.format` with a JSON schema) instead.
- Opus 5.5 can occasionally decline a request (`stop_reason: "refusal"`). The server checks for this and turns on Anthropic's built-in fallback setting, so the demo still gets an answer. If both fail, the app shows the cached preset or a friendly message.

## 4. Scan result: labels with point coordinates (JSON schema)

Coordinates are fractions of the image (0 = left/top, 1 = right/bottom), so they work at any screen size. The front end draws the animated line from the label to the point, as in the mockup.

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": ["mode", "object_name", "model_guess", "confidence", "summary", "parts", "search_queries"],
  "properties": {
    "mode": { "type": "string", "enum": ["circuit", "car"] },
    "object_name": { "type": "string", "description": "e.g. Raspberry Pi 5 with AI HAT+" },
    "model_guess": { "type": "string", "description": "Exact make and model if readable, else best guess" },
    "confidence": { "type": "string", "enum": ["high", "medium", "low"] },
    "summary": { "type": "string", "description": "2 to 3 sentences in the chosen language" },
    "parts": {
      "type": "array",
      "maxItems": 8,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["id", "name", "short_role", "point", "label_side"],
        "properties": {
          "id": { "type": "integer" },
          "name": { "type": "string" },
          "short_role": { "type": "string" },
          "point": {
            "type": "object",
            "additionalProperties": false,
            "required": ["x", "y"],
            "properties": { "x": { "type": "number" }, "y": { "type": "number" } }
          },
          "label_side": { "type": "string", "enum": ["l", "r"] }
        }
      }
    },
    "search_queries": { "type": "array", "items": { "type": "string" }, "maxItems": 3 }
  }
}
```

Risk, stated plainly: AI point positions on a live photo are good but not pixel-perfect. For the two presets the points are checked by hand and saved, so the stage demo is always accurate. Live scans of other objects show the AI's own points.

## 5. Accounts and limits

- Username and password. Passwords stored only as a hash (argon2 or bcrypt). Session cookie, HTTPS only.
- Faysal creates accounts with a small command on the server. No public sign-up **[ASSUMPTION]**.
- Daily limit per user: **20 scans a day**, as shown in the mockup. Resets at midnight Malaysia time **[ASSUMPTION]**.
- Chat messages and voice: separate daily cap, suggested 100 per user **[ASSUMPTION]**.
- Faysal's own account: no limit **[ASSUMPTION]**.
- A simple global daily spending cap on the server as a safety net **[ASSUMPTION, amount for Faysal to set]**.

## 6. Presets and the wifi-off fallback

- Two circuit presets, as in the mockup: **Raspberry Pi 5 + AI HAT+ (Hailo-8L)** and **NVIDIA Quadro GV100**. Faysal's real photos, scanned once with Opus 5.5, checked and corrected by hand, then saved as JSON files with the photo.
- The mockup also shows a car sample (12 V battery, radiator, oil dipstick and so on). A car preset can be made the same way if Faysal has a photo **[to confirm]**.
- **Fallback:** if the internet or the API fails, the app shows the saved result for a preset, with the same scan animation, and a small "saved result" tag. Panels for the five buttons are saved too.
- **Offline copy on the laptop** **[ASSUMPTION, recommended]**: the same app can run locally on Faysal's laptop with presets only, in case the venue wifi is down completely and cikgu.faysalaziz.com cannot be reached.

## 7. Camera

- Laptop: browser camera (`getUserMedia`).
- Phone: rear camera requested by default (`facingMode: "environment"`), with a switch button.
- Backup on any device: the Upload button opens the file picker or phone camera app.
- The photo is shrunk in the browser to about 1600 px on the long side before upload, to keep scans fast.
- Camera and microphone only work over HTTPS, which Caddy provides.

## 8. Keys and secrets

- Anthropic and OpenAI keys live only in a file on the server (`/etc/cikgu/env`, readable only by the app user). Never in the repo, never in the browser, never in a log.
- The repo has an `.env.example` with empty values.
- Faysal enters the keys himself on the server during setup.

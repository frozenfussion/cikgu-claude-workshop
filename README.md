# Cikgu Claude

**Scan. Understand. Teach.** · *Imbas. Faham. Ajar.*

Point a camera at a circuit board or a car engine. Cikgu Claude labels the parts, explains what they do, checks the web for the exact model, and helps you **learn it, diagnose it, repair it or turn it into a lesson**, in Bahasa Melayu or English, by voice or by typing.

Built for TVET instructors. First shown at the ACE UniKL workshop *"AI and Its Implications for TVET and Future Workforce Development"*, 1 December 2026.

> **Status:** live at [cikgu.faysalaziz.com](https://cikgu.faysalaziz.com) for the workshop. The screenshots below are from the approved design mockup and will be replaced with screenshots of the real app.

![Cikgu Claude scanning a Raspberry Pi 5 with an AI HAT+](docs/images/scan.jpg)
<!-- SCREENSHOT: replace with the real app once live at https://cikgu.faysalaziz.com -->

---

## What it does

| | Feature | What you get |
|---|---|---|
| 📷 | **Scan (Imbas)** | Snap or upload a photo. Numbered labels appear one by one, with lines pointing to each part. |
| ✨ | **AI summary** | Two or three sentences on what the object is. |
| 🌐 | **Web research** | Searches the web for the exact model and shows the sources it used. |
| 📘 | **Learn it** | How it works, at three levels: Basic, Intermediate, Expert. |
| 🩺 | **Diagnose it** | A few quick questions, then the most likely causes and what to check first. |
| 🔧 | **Repair it** | Tools, time, safety first, tick-off steps, then test steps. |
| 🧑‍🏫 | **Make a lesson** | Objectives, a timed lesson flow and a quick quiz. |
| 💬 | **Tanya Cikgu Claude** | Ask anything about the photo, by voice (BM, English or mixed) or by typing. |
| 🔤 | **BM / EN** | The whole app, and every AI answer, in either language. |

Two modes: **Circuit (Litar)** and **Car (Kereta)**.

## How it works

```mermaid
flowchart LR
    subgraph client["Laptop or phone browser"]
        ui["Cikgu Claude web app<br/>camera, labels, panels, chat, mic"]
    end
    subgraph server["Small Ubuntu server"]
        caddy["Caddy<br/>HTTPS"]
        app["Node.js app<br/>login, daily limits, AI calls"]
        db[("SQLite<br/>users and usage")]
        presets["Saved presets<br/>offline fallback"]
    end
    subgraph ai["AI services"]
        claude["Anthropic API<br/>Claude Opus 5.5<br/>vision, web search, chat"]
        stt["OpenAI<br/>speech to text"]
    end
    ui -->|HTTPS| caddy
    caddy --> app
    app --> db
    app --> presets
    app --> claude
    app --> stt
```

API keys stay on the server. The browser never sees them.

### One scan, step by step

```mermaid
sequenceDiagram
    actor T as Instructor
    participant W as Web app
    participant S as Server
    participant C as Claude Opus 5.5
    T->>W: Snap photo, press Imbas
    W->>S: Photo + mode + language
    S->>S: Check login and daily limit
    S->>C: Photo (vision)
    C-->>S: Parts with positions + summary (JSON)
    S-->>W: Stream result
    W-->>T: Labels animate onto the photo
    S->>C: Web search for the exact model
    C-->>S: Findings + sources
    S-->>W: Source cards
    T->>W: Learn / Diagnose / Repair / Lesson / Tanya
    W->>S: Action + level + language
    S->>C: Scan result + research + request
    C-->>W: Panel content, streamed
```

## Screenshots

> From the approved mockup. Real screenshots will replace these.

| Sign in | Repair it |
|---|---|
| ![Sign in screen](docs/images/login.jpg) | ![Repair it panel](docs/images/repair.jpg) |

| Make a lesson | Tanya Cikgu Claude |
|---|---|
| ![Make a lesson panel](docs/images/lesson.jpg) | ![Tanya Cikgu Claude chat](docs/images/tanya.jpg) |

<p align="center"><img src="docs/images/phone.jpg" alt="Cikgu Claude on a phone" width="320"></p>
<!-- SCREENSHOTS: replace all of the above with the real app -->

## Quick start (on your own computer)

You need:

- [Node.js 22](https://nodejs.org/) or newer
- An [Anthropic API key](https://console.anthropic.com/) (for Claude)
- An [OpenAI API key](https://platform.openai.com/) (for voice to text only)

```bash
git clone https://github.com/frozenfussion/cikgu-claude-workshop.git
cd cikgu-claude-workshop
npm install
export ANTHROPIC_API_KEY=your-key
export OPENAI_API_KEY=your-key
export COOKIE_SECURE=false     # allows sign-in over plain http://localhost
npm run accounts -- aziz       # asks for a password (12+ characters)
npm run dev
```

Open http://localhost:5173 in Chrome. The camera and microphone need `localhost` or HTTPS.

## Settings

The server reads its settings from environment variables, and on a server from the file `/etc/cikgu/env`. See [`.env.example`](.env.example) for the full list.

| Setting | What it is |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic key. |
| `OPENAI_API_KEY` | Your OpenAI key, used only to turn speech into text. |
| `TRANSCRIBE_MODEL` | `gpt-transcribe` (default) or `whisper-1`. |
| `GLOBAL_DAILY_AI_LIMIT` | Optional cap on paid AI requests per day across all users. Empty means no cap. |
| `DATABASE_PATH` | Where the SQLite file lives. Default `./data/cikgu.sqlite`. |
| `HOST`, `PORT` | Where the server listens. Default `127.0.0.1:3000`. |
| `COOKIE_SECURE` | `true` (default) for HTTPS. Set `false` only for local http testing. |

Never put real keys in the repo.

## Accounts and daily limits

There is no public sign-up. There are two accounts, created on the server:

```bash
npm run accounts -- demo             # shared account for the audience
npm run accounts -- aziz             # admin account, no limit
npm run accounts -- demo --reset     # change a password
```

On the server, run these from the app folder as the user the service runs as, and point them at the live database, for example `sudo -u cikgu DATABASE_PATH=/var/lib/cikgu/cikgu.sqlite npm run accounts -- demo`. Without `DATABASE_PATH` the script writes to the local `./data/cikgu.sqlite` instead.

The password is typed in hidden. The `demo` account gets **60 scans and 300 chat or voice messages a day**. Limits reset at midnight, Malaysia time.

## Presets (works with no internet)

The app comes with two circuit presets, **Raspberry Pi 5 + AI HAT+** and **NVIDIA Quadro GV100**, plus a car sample. If the internet or the AI is down, the app plays the saved result instead.

To scan your own photo into a preset:

```bash
npm run make-preset -- rpi5-ai-hat path/to/photo.jpg
npm run make-preset -- quadro-gv100 path/to/photo.jpg
```

The photo can be JPEG, PNG or WebP. This saves the scan, research and every panel in English and BM under `presets/<name>/`. Check the part positions and the text by hand before you use it.

## Putting it online

```mermaid
flowchart LR
    DNS["DNS A record<br/>cikgu.yourdomain.com"] --> VM["Ubuntu 24.04 server<br/>2 vCPU, 4 GB"]
    VM --> Caddy["Caddy<br/>automatic HTTPS"]
    Caddy --> Svc["systemd service<br/>Node.js app"]
```

1. Create a small Ubuntu 24.04 server and point a DNS A record at it.
2. Install Node.js 22 and Caddy, and create a `cikgu` user.
3. Clone this repo to `/opt/cikgu-claude`, then run `npm install && npm run build`.
4. Put your keys in `/etc/cikgu/env` (`ANTHROPIC_API_KEY=...` and `OPENAI_API_KEY=...`), owned by root with mode `600`. systemd reads it for the service through `EnvironmentFile`.
5. Copy [`deploy/Caddyfile`](deploy/Caddyfile) (change the domain) to `/etc/caddy/Caddyfile` and [`deploy/cikgu.service`](deploy/cikgu.service) to `/etc/systemd/system/`, then run `sudo systemctl daemon-reload && sudo systemctl enable --now cikgu && sudo systemctl reload caddy`. The service keeps its database in `/var/lib/cikgu/cikgu.sqlite`.
6. Create the accounts against that database: `sudo -u cikgu DATABASE_PATH=/var/lib/cikgu/cikgu.sqlite npm run accounts -- demo`, then the same with `aziz`.

If you run the service as a different user or from a different folder, change `User`, `Group` and `WorkingDirectory` in `cikgu.service` to match.

## Costs

Every scan, research step, panel and chat message calls a paid AI API. Keep the daily limits on, and watch your usage in the Anthropic and OpenAI consoles.

## Safety

Cikgu Claude is a teaching aid. AI answers can be wrong. **Any repair or electrical work must be checked by a qualified person** before it is done, and always follow your workshop's safety rules.

## Licence and credits

MIT Licence, see [LICENSE](LICENSE).

Made by Faysal Aziz ([faysalaziz.com](https://faysalaziz.com)), built with [Claude](https://www.anthropic.com/claude).

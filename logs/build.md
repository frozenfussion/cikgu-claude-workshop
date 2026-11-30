# Build record

- Imported approved reference documents unchanged. README.md is excluded from this task.
- Extracted the approved CSS, layout, SVG illustrations and bilingual sample content directly from docs/mockup.html.
- Applied 30 November account change: CLI-only demo (60 scans, 300 combined chat/voice messages per Malaysia day), aziz (unlimited).
- Original hardware photos were not supplied. Illustrated samples are retained; they are not represented as hand-checked photo presets.
- Local implementation only. No infrastructure, DNS, public repository, or service changes authorized by this build.

## Verification — 30 November 2026

- Removed the uncommitted random-password initializer and deleted its plaintext account file. Accounts accept owner-supplied passwords only; only password hashes enter SQLite.
- Addressed reviews 1–8, following the final two-account decision in ~/review-notes/decisions.md. README.md and LICENSE were not created or edited.
- Production build and strict TypeScript check pass. All 10 server tests pass, including quotas, owned research context, saved preset loading and multipart voice keywords.
- Desktop/phone browser checks pass: authentication, all five actions, drawers, chat, camera capture, voice recording, upload, live-scan BM/EN translation with fixed points, offline reload and logout.
- A separate temporary curated preset fixture verifies PNG serving, both scan languages, saved research, panel and drawer files, and photo/content availability after offline reload. Original hardware photos still need to be supplied and hand-checked.
- Direct comparison against docs/mockup.html at 1440×1000: Learn, Repair and Lesson panels match pixel for pixel. Stage differs by 14 of 380640 pixels with the saved-result badge and animated rings masked. The reference is served as UTF-8. Browser checks used isolated Chromium and libraries under /tmp.
- Live claude-opus-5-5 scan passes the local schema (8 parts). A live bilingual Learn panel passes the panel schema. Live gpt-transcribe recognizes the expected technical words in a synthetic speech fixture. API keys were loaded from /etc/cikgu/env and were not printed.
- Latest available reviewer verdict: review-8.md reports no blockers or major items.

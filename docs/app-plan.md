# Cikgu Claude: app plan

Status: planning only. Nothing built yet.

## Hosting and code
- Browser app on a DigitalOcean droplet
- Subdomain: cikgu.faysalaziz.com (DNS in DigitalOcean)
- Open source repo on GitHub account frozenfussion, with README

## User flow
1. Scan a photo with the laptop or phone rear camera
2. Animated lines draw labels to points on the parts
3. AI summary
4. Web research of the exact model, with sources
5. Action buttons (five): Learn it, Diagnose it, Repair it (includes Test), Make a lesson, Tanya Cikgu Claude (chat)
6. Click a part to open its own panel

## Features
- Modes: Circuit and Car (more later)
- BM/EN language switch
- Anthropic API, Opus 5.5 throughout (quality over cost)
- Voice input: Faysal speaks requests, transcribed with OpenAI Whisper-based transcription (the Claude API does not take audio)
- Presets tuned and cached for Faysal's Quadro GV100 GPU and Raspberry Pi with AI HAT; cached results double as a wifi fallback
- Username/password login with a per-user daily limit

## Removed or parked
- Exploded view: removed from the app; maybe a separate presentation animation later
- Earlier idea: reuse the talking lip-sync bot from Faysal's past Copilot training

- Upgrade and Build a project: deferred to a post-talk open source version

## Open questions
- See build-spec.md section 9 (decisions to confirm). Tech stack in tech-stack.md.

# Cikgu Claude build rules

- Follow docs/build-spec.md, docs/tech-stack.md and docs/mockup.html. User decisions override draft decisions in those documents.
- Exactly two accounts: demo (100 scans and 300 combined chat/voice messages per Malaysia day) and aziz (unlimited). No sign-up.
- Faysal supplies passwords through scripts/add-user.ts. Never generate passwords, save plaintext passwords, or print secrets.
- Load API keys on the server from /etc/cikgu/env. Use claude-opus-5-5 and gpt-transcribe.
- Do not create or edit README.md or LICENSE.
- Work in small commits. After every commit, re-read ~/review-notes and address new review findings.
- Run the production build, relevant server tests and browser checks before claiming readiness. Report live verification blocked by environment access honestly.
- Do not deploy, alter DNS, provision infrastructure, or publish a repository without the authorization required by the build spec.

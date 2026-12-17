# Build log
| ID | date | status | missing / notes |
| --- | --- | --- | --- |
| shell | 2026-12-17 | done | Next.js 15, Tailwind from tokens, mobile tab bar |
| S01 Home | 2026-12-17 | done | 10 languages; searchable picker not built |
| S02 Live session | 2026-12-17 | partial | code complete, NOT tested with real keys or a real mic; no pause, no reconnect |
| S03 Detail | 2026-12-17 | partial | txt export only; no summary, no srt/md, no speaker rename |
| S04 History | 2026-12-17 | done | no search, no undo on delete |
| S07 Settings | 2026-12-17 | stub | needs backend |
| S05, S06, S08, S09 | - | not started | glossary, commands, sign-in, plan |
Data layer is fake (localStorage). Screenshots: replica/clone-screens/. Harder than expected: Deepgram browser auth (temporary token via bearer subprotocol) is from memory of their docs and must be verified with a real key.

# Architecture: real-time translation app (original product)

## Stack
| layer | choice | why |
| --- | --- | --- |
| web | Next.js (App Router) + TypeScript, installable PWA | one codebase for phone and desktop; mic works in the browser |
| styling | Tailwind, tokens from /replica-design | |
| database + auth | Supabase (Postgres, Auth, RLS) | managed, one database, owner rules in SQL |
| speech-to-text | Deepgram streaming API (official, with diarization) | low latency and speaker labels; swap: AssemblyAI. Browser WebSocket with short-lived token from our server, so the key never reaches the client |
| translation + summary | Claude API (haiku for live, sonnet for summaries) | cheap, fast, accepts glossary and scenario as context |
| hosting | Vercel | |
| payments | none in v1 (personal use); monthly seconds cap only | add Stripe later if sold |

## Schema
`replica/schema.sql`: 8 tables, RLS on all. Glossary cap (50) is a trigger. Segments are unique on (session_id, seq) so retries are idempotent. Usage is written only by the server with the service role.

## API
| method path | does | who | input | output | flow |
| --- | --- | --- | --- | --- | --- |
| POST /api/stt-token | mint short-lived STT token, checks monthly cap | user | none | token, expires | F01-F03 |
| POST /api/sessions | create session | user | mode, lang_a, lang_b, scenario_id | session | F01-F03 |
| POST /api/sessions/:id/translate | translate one final segment with glossary + scenario | owner | seq, speaker, text_src, lang_src, start_ms | segment (saved) | F01, F02 |
| POST /api/sessions/:id/end | close session, add seconds to usage | owner | seconds | session | F01-F03 |
| GET /api/sessions, GET /api/sessions/:id | list / detail with segments | owner | q, cursor | JSON | S04, S03 |
| DELETE /api/sessions/:id | delete | owner | | 204 | S04 |
| GET /api/sessions/:id/export?fmt=txt,srt,md | export | owner | fmt | file | S03 |
| POST /api/sessions/:id/summarize | run command on transcript | owner | command_id | summary | F05 |
| CRUD /api/glossary, /api/scenarios, /api/commands | context | owner | | | F04 |
| GET /api/usage | seconds used vs cap | user | | JSON | F06 |
Jobs: none needed in v1; usage resets by period key (month), no cron.

## Parts that bite
- **Latency:** translate only final segments, stream interim text untranslated. Target under 1.5 s from end of phrase to translation.
- **Cost:** STT is billed per audio second. Enforce the cap in /api/stt-token and again in /end; auto-stop on silence after 60 s.
- **Rate limits / retries:** unique (session_id, seq); client retries safely. Queue translate calls in order per session.
- **Speaker ID:** diarization labels are per-session and imperfect; allow renaming speakers in S03.
- **Mic permissions and iOS Safari:** needs a user gesture; handle denied and background-suspend (wake lock, reconnect).
- **Privacy:** audio is not stored, only text; delete-session and delete-account cascade everything (GDPR).
- **Time:** all times timestamptz UTC.
- **Keys:** STT and Claude keys live in server env vars only; never sent to the browser.

## Build order
1. **Vertical slice:** S08 sign-in, S01, S02 (one-way, one pair), S03 view. Tables: profiles, sessions, segments. Routes: stt-token, sessions, translate, end.
2. **Must-haves:** two-way mode, language picker, S04 history, accounts.
3. **Should-haves:** transcribe-only, auto-detect, speaker ID, glossary/scenarios (S05), commands + summary (S06), export.
4. **Could-haves:** usage plan screen (S09), display options.
5. Fixes from /replica-entrepreneur later.

## Riskiest three
1. Streaming latency over mobile networks.
2. Speaker identification quality.
3. Cost control of per-second STT.

# Recon map: Saydi (AI real-time translation) — clean-room

Scope: web app (PWA, mobile-first) for personal use. Core loop: pick languages, speak, see live transcript + translation, save the session, run an AI summary.
Out of scope for v1: Chrome extension for Meet/Zoom/Teams, native iOS/Android, enterprise/event offering.

## Sources (public only)
| source | what it gave |
| --- | --- |
| https://apps.apple.com/app/id6749557205 | pitch, modes, speaker identification |
| https://moge.ai/ja/product/saydi | platforms, scenario presets, custom commands |
| https://makerstack.co/reviews/saydi-review/ | pricing model, trial, dictionary limit |
| https://toolradar.com/tools/saydi | pricing, positioning |
| https://www.producthunt.com/products/saydi/launches | launch pitch |
| https://saydi.ai (not fetched; to verify) | official site |

Note: sources disagree on language count (60+ vs 160) and price ($8.99–$9.99/mo, or $9 for 10 h). Treat as unverified.

## Screens
| ID | screen | route | purpose | key components | states |
| --- | --- | --- | --- | --- | --- |
| S01 | Home / start | / | pick mode and languages, start | mode tabs, language pair picker, scenario select, mic button | first run, mic denied, offline |
| S02 | Live session | /session/:id | live transcript + translation | transcript list, speaker tags, level meter, pause/stop, text size | listening, no speech, connection lost, error |
| S03 | Session detail | /history/:id | review, edit, export | transcript, translation, summary card, export menu | empty summary, generating, failed |
| S04 | History | /history | list past sessions | search, session cards, delete | empty, loading |
| S05 | Context & dictionary | /context | scenario presets, keywords, glossary (max 50 terms) | preset chips, term table | empty, limit reached |
| S06 | AI commands | /commands | custom prompts (summary, action items) | command list, editor | empty |
| S07 | Settings | /settings | UI language, default languages, data retention, usage | forms, usage bar | — |
| S08 | Sign in | /login | account | email + OAuth | error |
| S09 | Plan & usage | /plan | quota, upgrade | plan cards, hours used | trial, exhausted |

## Flows
- F01 Two-way conversation: S01 (pick A/B languages, Two-way) -> S02 (each speaker alternates; auto language detect) -> stop -> S03. Edge: mic denied, noisy audio, unsupported language.
- F02 One-way translation (lecture/meeting): S01 -> S02 -> S03. Happy path: 3 clicks.
- F03 Transcribe only: S01 (Transcribe) -> S02 -> S03.
- F04 Add context: S05 -> add keywords/glossary -> S01 uses preset.
- F05 Summarize: S03 -> run command -> summary card.
- F06 Hit quota: S02 -> limit warning -> S09.

## Components
Mode tabs, language picker (searchable), mic button with level meter, transcript bubble (speaker colour, original + translated line), toast, modal, chip, usage bar, export menu (txt, srt, md).

## Inferred data model
- User(id, email, plan, ui_lang) — high
- Session(id, user_id, mode[two_way|one_way|transcribe], lang_a, lang_b, scenario, started_at, ended_at, seconds) — high
- Segment(id, session_id, speaker, start_ms, text_src, lang_src, text_tgt, lang_tgt) — high
- GlossaryTerm(id, user_id, term, translation) — medium (limit 50)
- Scenario(id, user_id nullable, name, keywords) — medium
- Command(id, user_id, name, prompt) — medium
- Summary(id, session_id, command_id, body) — medium
- Usage(user_id, period, seconds) — medium

## Feature matrix
See `replica/features.csv`.

## Cannot be cloned / skipped
Their brand, logo, copy and store assets; their backend models and quotas; Chrome extension integrations with meeting vendors (separate project); enterprise event offering; any data they own.

## Size
M (a few weeks full; a working web MVP in days).
Screens 9, flows 6, entities 8.
Hard parts: (1) low-latency streaming speech-to-text + translation, (2) speaker identification, (3) usage metering and cost control.

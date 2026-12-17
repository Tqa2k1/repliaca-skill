# Component specs (original; open icon set Lucide, font Manrope)

Button
  variants  primary (accent), secondary (surface + border), ghost, danger
  sizes     sm 32px, md 40px, lg 48px
  states    default, hover, active, focus-visible (2px accent ring, 2px offset), disabled, loading (label kept for screen readers)
  tokens    radius md, text sm/600
  used on   S01, S03, S05-S09

Mic button (hero)
  size 72px circle, accent; states idle, requesting permission, listening (pulse ring, off under reduced motion), paused, error
  a11y  aria-pressed, label "Start/Stop listening", Space/Enter toggles
  used on   S01, S02

Level meter
  8 bars from audio level; decorative (aria-hidden); live text status is announced politely
  used on   S02

Mode tabs
  one-way, two-way, transcribe; roving tabindex, arrow keys, aria-selected
  used on   S01

Language picker
  searchable combobox (type to filter), swap button between A and B, recent languages on top
  states  default, open, no results, disabled while a session runs
  used on   S01, S05, S07

Transcript bubble
  speaker colour bar (speaker-1/2/...), original line (muted, sm), translated line (text, live size 24)
  states  interim (italic, muted, untranslated), final, translating (skeleton), failed (retry)
  a11y  list in aria-live="polite" region; users can pause auto-scroll
  used on   S02, S03

Session card
  title, date, languages, duration; swipe or menu to delete with undo toast
  used on   S04

Chip / term row
  keyword chip with remove; glossary row with term + translation inputs; counter "n/50"
  states  empty, limit reached (inline error)
  used on   S05

Summary card
  command name, body, copy button; states empty, generating (skeleton), failed (retry)
  used on   S03

Export menu
  txt, srt, md; keyboard navigable menu
  used on   S03

Usage bar
  seconds used of cap; progress role with text value; warning at 80%, danger at 100%
  used on   S07, S09

Toast, Modal, Input, Select
  Toast: polite live region, 4 s, action slot (Undo). Modal: focus trap, Esc closes, returns focus.
  Input: label always visible, error text under field, border-input 3:1.

Layout
  mobile first, content max 720px, header 56px, bottom tab bar on mobile (Home, History, Context, Settings), top nav at md+.
  Live screen: transcript fills the screen, controls pinned at bottom, text size adjustable.

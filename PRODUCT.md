# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Adult Spanish-speaking absolute beginner (`0 → A1`) studying Russian independently in focused 15–30 minute daily sessions at a desktop (with headphones and microphone) or on mobile, progressing from zero Cyrillic familiarity to conversational survival dialogues and graded morphology.

## Product Purpose

Deliver a calm, local-first, SLA-grounded Russian learning studio in Spanish without gamification, streaks, or artificial XP. Success means measurable real acquisition: decoding Cyrillic and phonetic minimal pairs (`HVPT`), practicing two-voice dialogues with local pronunciation feedback, reading stress-marked graded stories with an inline morphological inspector, processing Russian cases without word-order cues (`Processing Instruction`), and retaining mined/cloze items via debt-capped `ts-fsrs` spaced repetition balanced across Nation's Four Strands.

## Positioning

Unlike gamified flashcard apps built around English explanations, streaks, and synthetic voice snippets, `moray` is tailored specifically to Spanish speakers (false-friend warnings, Spanish phonetic reading aids `Lectura fácil`, and OVS/OV case drills designed to break Spanish SVO habits), backed by 276 pre-generated offline Russian studio audio clips (`F5-TTS-Russian`, two distinct voices: `А́нна` and `Макси́м`), local CPU/ONNX Whisper pronunciation evaluation (`/api/pronunciation`), an optional local MiniMax tutor/corrector proxy (`/api/tutor`), and 100% local IndexedDB (`Dexie`) persistence with validated JSON backup/restore.

## Operating Context

Local-first single-page web application (`React 19 + TypeScript + Vite`, pure CSS without Tailwind) served locally on desktop (`1440×900`) and mobile (`390×844`) viewports in both light and dark OS color schemes (`prefers-color-scheme`). Learners alternate between active listening/speaking practice (`Ruso conversacional`: 4 units + 5×4 free combinator, two-voice dialogue playback at `1.0x`/`0.85x`, warm-mic pronunciation recorder, sentence builder with per-tile audio, listen-and-respond) and structured grammar/reading (`Gramática`: daily plan, `Fase 0` Cyrillic & HVPT, graded reader with toggleable stress marks and sticky word inspector, `ts-fsrs` queue, `Processing Instruction` drills, real SLA metrics, reference dialog for 6 cases + JSON backup, and side `TutorDrawer`).

## Capabilities and Constraints

- Pure CSS (`src/styles/app.css` with `@layer`) — no Tailwind or UI component library dependencies.
- All UI copy, pedagogical explanations, and error messages are in Spanish; Russian study content uses Unicode Cyrillic with combining acute accent stress marks (`U+0301`) toggleable across `always`, `learning`, and `hidden` (preserving `ё`).
- Two-voice studio audio (`female_studio` `А́нна` and `male_studio` `Макси́м`) across 276 cached MP3 clips in `public/audio/`.
- Web fonts loaded via Google Fonts are explicitly approved by the user, with full Cyrillic + `U+0301` combining-mark support and clean system fallbacks.
- Preserve all existing domain logic, Dexie/IndexedDB backup validation, `ts-fsrs` scheduling, `/api/pronunciation` and `/api/tutor` proxies, automated tests (`vitest` + `fast-check`), and accessibility semantics (`skip-link`, `aria-current`, `role="tablist"`, `<dialog>`, `popover`, `forced-colors`, `prefers-reduced-motion`).
- Zero gamification (no streaks, XP, leaderboards, or manipulative nudges).
- Local secrets (`.env.local` for `MINIMAX_API_KEY`) stay gitignored; `impeccable` hooks stay uninstalled in `hooks.json` on Windows (detector runs on demand).

## Brand Commitments

- Brand name: `moray` (lowercase wordmark).
- Tone of voice: calm, rigorous, encouraging Spanish-first clarity without academic stiffness or marketing hype.
- Visual identity: open for full replacement via Impeccable redesign; incumbent UI styles are treated strictly as anti-reference.

## Evidence on Hand

- 4 conversational units + 5×4 combinator (`src/data/conversations.ts`), 5 Cyrillic groups & recognition drills (`src/data/cyrillic.ts`), HVPT minimal-pair trials (`src/data/hvpt.ts`), graded A0–A1 stories with per-token morphological metadata (`src/data/stories.ts`), Processing Instruction drills (`src/data/piDrills.ts`), 6-case reference tables (`src/data/referenceCases.ts`), FSRS seed cards (`src/data/srsSeeds.ts`).
- 276 offline Russian MP3 clips (`public/audio/corpus/` and `public/audio/samples/`), Russian flag SVG favicon (`public/favicon.svg`), normative SLA blueprint (`docs/research/03-gemini-analysis-and-blueprint.md`), and project checkpoint (`docs/CHECKPOINT.md`).
- No commercial claims, pricing, or user testimonials exist and none may be fabricated.

## Product Principles

1. **Task-first clarity over chrome:** Russian study phrases and primary audio/practice actions sit immediately above the fold on both desktop (`1440×900`) and mobile (`390×844`).
2. **Real acquisition over gamification:** Surface honest SLA indicators (consolidated lemmas, non-positional PI accuracy, comprehension-gated WPM, Nation's Four Strands balance) with zero streaks or XP.
3. **Spanish-to-Russian contrast made legible:** Clearly distinguish Spanish interface controls, phonetic reading aids (`Lectura fácil`), and stress-marked Cyrillic text.
4. **Acoustic & morphological honesty:** Unmistakably separate the two studio voices (`А́нна` and `Макси́м`) and morphological states without cluttering reading comprehension.
5. **Local-first durability and restraint:** Keep the interface lightweight, responsive, accessible across light/dark/forced-colors modes, and free of bloat.

## Accessibility & Inclusion

- WCAG 2.1 AA minimum (4.5:1 normal text, 3:1 UI borders/controls) across light and dark themes (`color-scheme: light dark`, `light-dark()` + `@media (prefers-color-scheme: dark)`).
- Full keyboard navigation (`skip-link`, `:focus-visible`, arrow-key `tablist`, native `<dialog>` and `popover`), `@media (forced-colors: active)`, `@media (prefers-reduced-motion: reduce)`, coarse-pointer touch targets (`>= 44px`), and clean rendering of Cyrillic combining acute marks (`U+0301`) with `lang="ru"`.

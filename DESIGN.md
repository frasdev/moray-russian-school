---
name: moray
description: Calm, local-first Spanish-to-Russian acquisition workbench anchored by a deep malachite-spruce shell over cool mineral paper and taiga basalt.
colors:
  malachite-shell: "#12352E"
  malachite-shell-dark: "#0D1E1B"
  malachite-shell-line: "#7CE0C1"
  malachite-primary: "#135E4B"
  malachite-primary-hover: "#0E4C3C"
  malachite-primary-dark: "#5FC4A6"
  malachite-soft: "#DFF0EA"
  malachite-soft-ink: "#0D4134"
  malachite-soft-dark: "#17332B"
  malachite-soft-ink-dark: "#D8F3EA"
  mineral-paper: "#F3F5F2"
  surface-chalk: "#FFFFFF"
  mineral-subtle: "#E8ECE8"
  mineral-hover: "#E1E7E2"
  taiga-basalt: "#101514"
  basalt-surface: "#171E1C"
  basalt-subtle: "#202A27"
  ink-charcoal: "#141B18"
  muted-slate: "#4A5752"
  ink-chalk: "#EDF2EF"
  muted-sage: "#9AA9A3"
  hairline-border: "#D2DAD4"
  control-slate: "#6B7973"
  rowan-voice: "#8F2D49"
  rowan-voice-wash: "#F9EBF0"
  rowan-voice-dark: "#F09BB4"
  cobalt-voice: "#1D4E7A"
  cobalt-voice-wash: "#E8F1F9"
  cobalt-voice-dark: "#89BCE8"
  forest-ok: "#16653E"
  forest-ok-wash: "#E6F4EC"
  ochre-warn: "#8A5300"
  ochre-warn-wash: "#FDF2DF"
  crimson-danger: "#A1262E"
  crimson-danger-wash: "#FBEAED"
  scrim-popover: "rgb(15 23 42 / 0.32)"
  scrim-modal: "rgb(15 23 42 / 0.55)"
typography:
  display:
    fontFamily: "'PT Serif', Georgia, 'Segoe UI', serif"
    fontSize: "1.35rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0.01em"
  headline:
    fontFamily: "'Golos Text', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Golos Text', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 650
    lineHeight: 1.25
  body:
    fontFamily: "'Golos Text', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Golos Text', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.3
  subhead:
    fontFamily: "'Golos Text', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 650
    lineHeight: 1.25
  compact:
    fontFamily: "'Golos Text', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "0.88rem"
    fontWeight: 550
    lineHeight: 1.3
  metric:
    fontFamily: "'Golos Text', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "1.85rem"
    fontWeight: 700
    lineHeight: 1.1
rounded:
  sm: "0.45rem"
  md: "0.55rem"
  lg: "0.75rem"
  pill: "999px"
spacing:
  xs: "0.35rem"
  sm: "0.55rem"
  md: "0.95rem"
  lg: "1.25rem"
components:
  button-primary:
    backgroundColor: "{colors.malachite-primary}"
    textColor: "{colors.surface-chalk}"
    rounded: "{rounded.md}"
    padding: "0.42rem 0.85rem"
  button-primary-hover:
    backgroundColor: "{colors.malachite-primary-hover}"
    textColor: "{colors.surface-chalk}"
  button-choice-selected:
    backgroundColor: "{colors.malachite-soft}"
    textColor: "{colors.malachite-soft-ink}"
    rounded: "{rounded.md}"
    padding: "0.42rem 0.85rem"
  unit-chip:
    backgroundColor: "{colors.surface-chalk}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.md}"
    padding: "0.28rem 0.75rem"
  speaker-pill-rowan:
    backgroundColor: "{colors.rowan-voice-wash}"
    textColor: "{colors.rowan-voice}"
    rounded: "{rounded.pill}"
    padding: "0.16rem 0.6rem"
  speaker-pill-cobalt:
    backgroundColor: "{colors.cobalt-voice-wash}"
    textColor: "{colors.cobalt-voice}"
    rounded: "{rounded.pill}"
    padding: "0.16rem 0.6rem"
  input-field:
    backgroundColor: "{colors.surface-chalk}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.md}"
    padding: "0.48rem 0.72rem"
---

# Design System: moray

## Overview

**Creative North Star: "Taller Léxico · Malachite & Ink"**

Moray is a calm, local-first Spanish-to-Russian study workbench designed for focused 15–30 minute daily acquisition sessions without gamification, streaks, or visual clutter. A full-bleed deep malachite-spruce shell anchors the workspace over cool mineral paper in light mode and deep taiga basalt in dark mode, keeping Russian study sentences and audio controls immediately reachable above the fold on both desktop and mobile viewports.

Typography and color carry pedagogical meaning rather than decoration. Interface chrome, Spanish instructions, and tabular counts live in crisp geometric sans-serif, while Russian study dialogues and graded reading passages switch to a generous serif face calibrated for Cyrillic combining acute stress marks (`U+0301`). The two studio voices are separated cleanly from the primary malachite UI accent using dedicated Rowan Berry and Neva Cobalt voice identities.

**Key Characteristics:**
- Full-bleed deep malachite-spruce header shell (`#12352E` light / `#0D1E1B` dark) establishing strong top-of-page hierarchy without inflating mobile height.
- Bilingual script sheets and graded reading sheets built from hairline-separated rows rather than repetitive individual cards or side-tab stripe bars.
- Strict separation between UI accent (Ural Malachite / Luminous Sea-Jade) and the two studio voices (Rowan Berry for `А́нна`, Neva Cobalt for `Макси́м`).
- Full WCAG 2.1 AA+ compliance across light, dark, and Windows Forced Colors modes, with minimum `0.8125rem` (`13px`) metadata sizing and `24px`–`44px` touch targets.

## Colors

The palette pairs cool mineral surfaces and deep forest-malachite chrome with warm-cool semantic washes and two voice-specific accents that never collide with primary actions.

### Primary
- **Ural Malachite / Sea-Jade (`#135E4B` light / `#5FC4A6` dark):** Reserved for primary action triggers, active navigation underlines, selected unit index badges, and keyboard focus rings (`>= 7.9:1` text contrast).
- **Malachite Wash (`#DFF0EA` light / `#17332B` dark):** Soft surface tint paired with deep pine ink (`#0D4134` light / `#D8F3EA` dark) for active toggle choices, selected Russian word tokens, and informational notices.

### Secondary
- **Deep Malachite-Spruce Shell (`#12352E` light / `#0D1E1B` dark):** Full-bleed navigation shell background with crisp off-white ink (`#F2F6F4` / `#EDF4F1`), sea-mint active underline (`#7CE0C1` / `#5FC4A6`), and high-contrast shell utility and tutor triggers.
- **Rowan Berry (`#8F2D49` on `#F9EBF0` light / `#F09BB4` on `#2E1B22` dark):** Exclusively marks the female studio voice (`А́нна`) across dialogue pills, chunk headers, and model reply disclosures.
- **Neva Cobalt (`#1D4E7A` on `#E8F1F9` light / `#89BCE8` on `#182736` dark):** Exclusively marks the male studio voice (`Макси́м`) across dialogue pills, chunk headers, and model reply disclosures.

### Neutral
- **Cool Mineral Paper / Taiga Basalt (`#F3F5F2` light / `#101514` dark):** Global canvas ground behind study sheets.
- **Pure Chalk / Deep Slate (`#FFFFFF` light / `#171E1C` dark):** Primary elevated reading and dialogue sheets.
- **Subtle Mineral / Moss (`#E8ECE8` light / `#202A27` dark):** Anchored companion utility rail, toolbars, table headers, and step timing pills.
- **Hairline & Control Borders (`#D2DAD4` / `#6B7973` light; `#2D3A35` / `#6B7E76` dark):** Structural `1px` dividers and `>= 3:1` accessible interactive control strokes.
- **Scrims (`rgb(15 23 42 / 0.32)` popover, `rgb(15 23 42 / 0.55)` modal):** The only two translucent overlays in the system, reserved for `<dialog>` and popover `::backdrop` layers.

### Named Rules
**The Two-Voice Separation Rule.** Never use the primary malachite UI accent to identify speakers, and never use Rowan Berry or Neva Cobalt for general UI buttons.
**The Full-Border Notice Rule.** Status callouts always use a full `1px` semantic border paired with a soft semantic wash (`--ok-bg`, `--warn-bg`, `--danger-bg`), never a vertical side stripe.

## Typography

**Display & Russian Reading Font:** `PT Serif` (with Georgia, Segoe UI, serif fallback)
**UI & Spanish Body Font:** `Golos Text` (with Segoe UI, system-ui, -apple-system, sans-serif fallback)

**Character:** `Golos Text` gives Spanish instructions, tabs, and tabular metrics calm geometric precision, while `PT Serif` brings open apertures and wide diacritic clearance so Cyrillic combining acute marks (`U+0301`) stay legible at study scale.

### Hierarchy
- **Page Heading (`h1`):** Semi-bold (`650`), fixed `1.5rem` (`24px`), `1.25` line-height, `-0.015em` tracking for view titles.
- **Section Heading (`h2`):** Semi-bold (`650`), fixed `1.1875rem` (`19px`), `1.25` line-height for unit and card titles.
- **Subheading (`h3`):** Semi-bold (`650`), fixed `1rem` (`16px`), `1.25` line-height for drill headers and inspector subsections.
- **Russian Reading Display:** Regular (`400`) `PT Serif`, `1.35rem` (`21.6px`), `1.65` line-height, `0.01em` tracking, strictly applied to Russian study sentences, story titles, and clickable story tokens.
- **Body Prose:** Regular (`400`) `Golos Text`, `0.95rem` (`15.2px`), `1.55` line-height.
- **Metadata & Tabular Figures:** Medium-semibold (`550`–`700`) `Golos Text`, minimum `0.8125rem` (`13px`) with `tabular-nums` on turn indices, step numbers, timers, and counters.
- **Compact Control Text:** Medium (`550`) `Golos Text` at `0.88rem` (`14.1px`) for dense controls (shell nav pills, unit chips, segmented buttons, word pills, compact buttons, muted notes).
- **Metric Number:** Bold (`700`) `Golos Text` at `1.85rem` (`29.6px`), `1.1` line-height, `tabular-nums` for the single honest SLA figure in a metric block.

### Named Rules
**The Fixed-Scale Operate Rule.** Keep headings on fixed `rem` sizes rather than fluid `clamp()` scaling so workbench controls and titles stay predictable across desktop and mobile.
**The Reading-Only Serif Rule.** Apply `PT Serif` strictly to Russian reading passages and dialogue lines; compact Russian word tiles, speaker pills, and buttons remain in `Golos Text`.

## Layout

Content lives inside a centered `74rem` (`1184px`) workspace container beneath the full-bleed malachite header, switching via CSS container queries (`main-pane`) and viewport breakpoints:
- **Desktop (`1440×900`):** Single-row `53px` header; optional `22.5rem` sticky companion rail on the right when the Tutor drawer opens; graded reader pairs a `65ch`-capped reading sheet beside a sticky morphological inspector (`>= 58rem` container).
- **Mobile (`390×844`):** Compact two-tier header (`90px`, `10.7%` of viewport height) placing brand + utility actions on row 1 and top-level section tabs on row 2; horizontally scrollable snap rails for unit chips and sub-navigation; secondary legends hidden via `.hide-sm` so Dialogue Turn 1 sits completely above the fold with zero horizontal overflow.

## Elevation & Depth

Surfaces rely on tonal layering (canvas ground -> chalk sheet -> subtle utility rail) and crisp `1px` borders rather than ambient drop shadows. Resting cards carry zero box-shadow; only transient top-layer popovers and modal backdrops introduce elevation shadows (`0 14px 36px rgb(15 23 42 / 0.18)`) over the documented scrims.

### Named Rules
**The Flat-Sheet Rule.** Resting study containers stay flat with `1px` borders; depth comes from surface step (`#F3F5F2` vs `#FFFFFF` vs `#E8ECE8`) rather than shadows.
**The No-Nested-Cards Rule.** Inspector sub-blocks and reading/dialogue rows separate with horizontal `1px` hairlines inside a single outer sheet rather than nesting bordered cards inside cards.

## Shapes

Corners follow a restrained, functional hierarchy:
- **Subtle Controls & Inputs (`0.45rem`–`0.55rem`):** Buttons, unit chips, form inputs, and notices use medium-tight corners for dense workbench clarity.
- **Primary Study Sheets (`0.75rem`):** Dialogue script sheets, graded reading sheets, step cards, modal dialogs, and the tutor companion rail share `0.75rem` corners.
- **Voice Pills & Badges (`999px`):** Speaker identity pills, timing pills, and status badges use full capsules so they never visually compete with rectangular action buttons.

## Components

### Buttons
- **Shape:** Medium-rounded (`0.55rem`), minimum `2.4rem` height (`44px` on coarse touch pointers).
- **Primary CTA:** Solid malachite (`#135E4B` light / `#5FC4A6` dark) with high-contrast ink (`#FFFFFF` / `#071A14`), shifting to explicit hover tokens (`#0E4C3C` / `#74D1B5`) with zero brightness filters. Limit to one solid primary CTA per active block.
- **Choice / Active Toggle:** Soft malachite wash (`#DFF0EA` / `#17332B`) with `1.5px` accent contour (`#135E4B` / `#5FC4A6`).
- **Utility / Icon Trigger:** Transparent rest state with `--hover` surface feedback (`#E1E7E2` / `#273430`).

### Chips & Pills
- **Unit Index Chips:** Tonal surface chips carrying a leading `tabular-nums` index block (`01`..`04`, `5×4`), clearly distinct from flat underline tabs.
- **Speaker Pills:** Full-capsule pills tinted in Rowan Berry (`А́нна · Anna`) or Neva Cobalt (`Макси́м · Maksim`) with a `0.5rem` color dot.

### Navigation
- **Top Shell Tabs:** Flat tabs on the dark malachite header with sea-mint (`#7CE0C1` / `#5FC4A6`) `2.5px` bottom indicator and active tint (`#1E5448` / `#1A3A33`).
- **Module & Mode Tabs:** Flat transparent tabs on the study ground with a `2.5px` primary malachite bottom bar for the active selection.

### Inputs & Disclosures
- **Fields & Selects:** `1px` high-contrast control border (`#6B7973` / `#6B7E76`) over surface background, themed `accent-color`, and `3px` `:focus-visible` outline (`2px` offset).
- **Disclosures:** Subtle or hairline-framed `<details>` panels without one-sided vertical bars.

### Bilingual Script-Sheet & Graded Reading Sheet
- **Dialogue Script-Sheet:** Unified sheet with `1px` horizontal dividers separating turns, left tabular index (`01`, `02`, ...), tinted Rowan/Cobalt speaker pill, right-aligned audio/mic icon buttons, and a full-contour + soft-wash highlight during sequential playback.
- **Graded Reading Sheet:** `65ch`-capped column of numbered hairline-separated Russian sentences set in `PT Serif`, clickable word tokens (dotted accent underline for unknown, solid ochre underline for learning, soft wash when selected), quiet Spanish translation line, and compact margin play/stop controls beside a sticky morphological inspector.

## Do's and Don'ts

### Do:
- **Do** preserve `1px` full-perimeter borders and semantic washes on notices, disclosures, and speaking highlights.
- **Do** test both `1440×900` desktop and `390×844` mobile in light and dark schemes to keep Dialogue Turn 1 above the fold and horizontal overflow at zero.
- **Do** keep `PT Serif` scoped strictly to Russian reading display sentences and tokens, with `Golos Text` handling all UI chrome and tabular numbers.
- **Do** keep `.select-inline` declared after `.select` and maintain `@media (forced-colors: active)` and `@media (prefers-reduced-motion: reduce)` fallbacks.

### Don't:
- **Don't** add one-sided vertical accent stripes (`border-inline-start` bars) to cards, turns, disclosures, or notices.
- **Don't** use `filter: brightness(...)` for hover states; always use explicit `--hover` and `--accent-hover` tokens.
- **Don't** nest bordered cards inside outer cards (such as quiz blocks inside the sticky inspector or sample cards inside disclosures).
- **Don't** render metadata or badge text smaller than `0.8125rem` (`13px`) or introduce gamified streaks, XP, or arbitrary decorative metrics.

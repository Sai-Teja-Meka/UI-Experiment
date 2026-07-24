---
name: house-style
description: This project's accumulated design identity — the locked color/type tokens and signature patterns extracted from pages we've shipped and loved. Use when building or restyling any page in this repo so new work starts from our house style instead of generic defaults.
---
# House Style — 观象台 ("The Bronze Instrument")

Extracted from the first page we'd defend every pixel of: 万道园, an observatory onto a
running artificial-life world. The house voice is **instrumentation, not marketing** — a page
is a bronze astronomical instrument observing something that runs without the visitor. Start
new pages from these tokens and patterns; deviate only with a reason you could defend in a
jury pass.

Every device here earns its place by encoding something true about the content. If a choice
would show up for *any* similar brief, it's a default, not a decision — replace it. (Banned
by name, from CLAUDE.md: cream+terracotta, black+neon, numbered-card grids, gradient hero
stats, purple→blue gradients.)

---

## 1 · Palette & material logic

The palette is a **material system**, not a swatch list. Every color belongs to one of three
jobs, and the job is the rule:

| Token | Hex | Job |
|---|---|---|
| `--field` / `--field-2` | `#17140e` / `#100e09` | the dark instrument housing — page ground |
| `--housing` | `#4a4030` | bronze-dark; deepest raised structure |
| `--bronze` | `#8a7550` | engraved scales, ring rules, thresholds |
| `--bronze-soft` | `#6f5f43` | secondary engraving / dim labels |
| `--bronze-ink` | `#574a30` | bronze made legible **on porcelain** |
| `--porcelain` / `--porcelain-2` | `#e6e4d9` / `#dcdaca` | readout inlay — the ground of data |
| `--ink` | `#161918` | engraving, text, agent bodies |
| `--verdigris` | `#6e8570` | **instrument response** — patina/dormant/UI feedback |
| `--cinnabar` | `#b5372a` | **LIFE ONLY** |

**The three jobs:**

- **Inert materials — porcelain, ink, bronze.** Carry *all* structure, text, and data.
  Porcelain is the readout ground; ink is engraving/bodies; bronze is rules and scales. This
  is where 95% of the page lives.
- **Instrument response — verdigris.** Any *UI state or interaction feedback the instrument
  gives back* — highlight washes, the sweeping index hand, a canvas focus response. Verdigris
  is the patina the instrument shows when you touch it. **Never reach for cinnabar to signal
  a UI state.**
- **Life — cinnabar.** Appears **nowhere except where life acts**: a qi pulse cresting a
  threshold, a breakthrough flare, the sealed 化神 core. Cinnabar is precious *because* it is
  rationed. Spend it and the whole scheme loses its meaning.

### Two adjudicated precedents (settled — cite these, don't re-litigate)

1. **Focus rings use the *local* engraving color — and contrast is contextual, tested, never
   assumed.** The focusable rows sit on the porcelain inlay, so their focus ring is `--ink`
   (~13:1 on porcelain, unambiguous). A ring on the dark *field* would instead be
   `--porcelain`. We tried `--porcelain` on the porcelain rows first and **screenshotted it
   invisible** — porcelain-on-porcelain vanished, collapsing `:focus-visible` to look like
   hover. Lesson: the token that reads as "high-contrast inert" *globally* can disappear
   *locally*; verify focus visibility with a screenshot on the actual surface, never by
   assuming a hex is safe. Cinnabar is **not** an option for focus — it's life-only.

2. **The `is-active` row wash is a *semantic exception*, not a precedent.** The inspected
   realm row carries a faint cinnabar wash (`rgba(181,55,42,0.08)`). This is allowed because
   it marks *"inspecting where life stirs"* — the color points at **life itself**, not at an
   interface affordance. The test: does the cinnabar name the living thing (allowed) or
   decorate a UI state like hover/selected/pressed (banned)? This one names life. It grants
   **no license** for cinnabar on generic UI states.

---

## 2 · Type — two voices (plus a whisper)

The page speaks in **two voices**, and keeping them separate is most of the typographic
discipline:

- **Display voice — CJK Song serif.** `--serif: "Noto Serif SC", "Songti SC", serif`, weight
  600. Carries the Chinese script as display: the wordmark, realm names (often set vertical),
  seal glyphs, and canvas engraving. This is the only place serif appears.
- **Engraved voice — IBM Plex Mono.** `--mono: "IBM Plex Mono", ui-monospace, monospace`.
  The page is an instrument, so *labels read as engraving*: metric keys, the latin
  transliteration subline, nameplate, legend headers — all mono, wide-tracked (0.18–0.4em).
  Telemetry (tick, count, Σ, tallies) is **mono, and mono is reserved for it** —
  `font-variant-numeric: tabular-nums` so digits don't jitter as they tick.
- **The whisper — humanist sans.** `--sans: "Inter", system-ui, sans-serif`, for *running
  prose only* (a gloss line, the colophon). If a sentence is meant to be read rather than
  scanned as an instrument label, and only then, it's Inter.

**Wordmark hierarchy rule** (three tiers, decreasing authority):
1. CJK serif display — the mark itself (万道园), large, letter-spacing ~0.16em.
2. Mono transliteration — engraved beneath, small, *wide* tracking (~0.4em), bronze
   (WÀN DÀO YUÁN). Reads as a caption stamped into metal.
3. Sans gloss — the English meaning, smallest, bronze-soft. The whisper.
Never let the transliteration or gloss compete with the serif mark; tracking + color
demote them.

### Subsetting pattern (mandatory for CJK display faces)

A `chinese-simplified` webfont is ~1.5 MB. Pages here use a *fixed, enumerable* glyph set, so
subset it to what's drawn — we cut **1492.8 KB → 5.2 KB (−99.6%)**:

- **Scan the source for glyphs, don't hard-code a list.** `scripts/subset-font.mjs` reads
  every source file and collects CJK codepoints (`U+3000–U+9FFF`) actually present, then cuts
  the font to exactly those. Scanning means the subset **can't drift** from what's rendered —
  no glyph can silently go missing (the one real risk the locked direction warns subsetting
  against; it doesn't apply when the set is derived from source).
- **Prebuild step.** Wired as `prebuild` (and into `dev`); output committed so builds work
  without re-running, but every build regenerates it.
- **CJK-only `unicode-range` on the `@font-face`** (`U+3000-303F, U+4E00-9FFF`). This is the
  subtle one: a mixed span like `化神 BREAKTHROUGHS` must let its **Latin fall through** to
  the system serif. Without the range, Latin hits the glyph-less subset and renders tofu.
- **`document.fonts.load()` must pass CJK text.** A unicode-range-restricted face won't fetch
  for a Latin probe string — `document.fonts.load('600 20px "Noto Serif SC"', "万道园…")` with
  the real glyphs, or the load resolves without ever downloading the font.

---

## 3 · Motion — "one orchestrated moment"

Two easing tokens, each with a job:

- `--ease-settle: cubic-bezier(0.16, 1, 0.3, 1)` — expo-out, heavy reveal. **The instrument
  settles** into place (power-on, panels coming online).
- `--ease-hair: cubic-bezier(0.33, 1, 0.68, 1)` — quick and light. **Hairlines snap**
  (hover, focus washes, fast state).

**Doctrine: the page gets exactly one choreographed moment — the power-on.** On load, the
housing settles, then the readout comes online line-by-line (staggered `transition-delay` /
`animation-delay`, ~60ms steps), like an instrument being switched on. After that, the only
motion is the *world itself* running (the sim) and instrument feedback. Do not scatter
entrance animations across the page; concentrate them into the single power-on, then let the
content be still and live.

---

## 4 · Framing devices

The page is *framed as an instrument*. Three quiet devices do it:

- **Registration brackets.** Four corner L-brackets (`.reg`, 1px bronze at ~0.5 alpha, inset
  from the stage edge). They read as an optical/registration frame — the field is a thing
  being *observed and measured*, not a container.
- **Nameplate.** An engraved mono strip (~10px, 0.2em tracking, bronze-soft, `·`-separated)
  by which the instrument **identifies itself** — name + real machine metadata (SEED,
  FIXED-STEP). It asserts the thing is a running instrument with settings, not a mockup.
  Suppress it at narrow widths if it would crowd a sealed/sacred element.
- **Hairlines.** 1px rules at low bronze alpha (~0.22) divide sections and ledger rows.
  Dividers are structure, not decoration — the thinnest possible line that still says
  "measured."

**Signature form:** one **live `<canvas>` instrument** — a deterministic, seeded simulation
that burns in before first paint and keeps running whether or not it's watched (observatory,
not landing page). And the **sealed/unattained center**: a state nothing reaches is rendered
as *materially different* (a struck seal, hatched lid, heavy cinnabar band), so it reads as
*unattainable* — never merely "last in a list."

---

## 5 · Responsive thesis — forms UNROLL, they don't shrink

**Principle: a signature form must survive narrowing by transforming into a new expression of
the same truth — never by shrinking.** The armillary's concentric rings (agents ascend
*inward* toward the sealed core) become, at narrow widths, a vertical **bore / core-sample**
(agents descend *downward* toward the sealed cap). *Inward becomes downward.* Neither form is
a degraded version of the other, and the meaning — ascent toward an unreached center — is
intact in both: center→bottom, sealed→sealed.

Operational rule: **verify both forms as first-class.** We check the radial at **1440px** and
the unrolled bore at **390px**, and neither is allowed to be "the desktop one, squished." If a
form can't carry the metaphor at a width, redesign the form for that width — don't scale the
other one down.

---

## 6 · Floor doctrine (from `/design-floor`)

Hard requirements that a page must pass, learned on real defects:

- **Reduced-motion must repaint on interaction — not just render once.** A `prefers-reduced-
  motion` page needs a fully usable *static* version, but "static" means no animation, **not**
  "draws once and goes stale." If a canvas normally repaints via `requestAnimationFrame`, that
  loop doesn't run in reduced mode — so interaction handlers (focus/hover highlight) must
  **repaint the static frame themselves** when reduced, or the instrument silently stops
  answering. Regression we shipped once and caught here: the armillary ignored focus under
  reduced-motion.
- **Sealed / disabled / unattainable states are excluded from tab order.** The 化神 core row
  has no `tabindex` — you cannot tab into something that semantically can't be entered.
  Interactive affordances are only for things a user can actually act on; everything else is
  read-only and out of the focus path.
- **Measure CWV via Playwright's Performance APIs when chrome-devtools MCP is absent.** This
  repo ships Playwright + shadcn, not chrome-devtools. Drive CWV from `PerformanceObserver`
  in-page: LCP and layout-shift with `buffered:true`; INP via `event`-timing entries from
  **real trusted input** (synthetic `dispatchEvent` doesn't count). Finalize LCP with a real
  interaction, and discount an inflated LCP from a long-idle tab (LCP keeps growing until the
  first interaction). Console errors fail the iteration. Baseline on this page: LCP ~0.98s,
  CLS 0, INP ~32ms.

---

## Workflow reminder

Extract into this file only what survived a `/design-jury` pass you'd defend. Keep it as
*earned* identity — when a new page has a reason to push against something here, re-open the
brief and update this file with the new precedent, rather than letting pages drift silently.

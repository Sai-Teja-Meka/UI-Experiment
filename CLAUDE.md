# CLAUDE.md

UI-Experiment is a design-intelligence sandbox. The point is to design *deliberately* —
with eyes (screenshots), a live component registry, and pinned direction — so output
doesn't converge toward generic, on-distribution defaults.

**Read this whole file at the start of every design session.** The direction below is the
persistent context that keeps successive sessions coherent. Conversation history is not —
it gets `/clear`ed between passes (see Workflow).

---

## Design Direction

> **LOCKED** — chosen in `/design-brief`, Direction ② 观象台 ("The Bronze Instrument").
> Do not treat as generic; every choice below survived an anti-default audit. If a build
> pass wants to change one of these, re-open the brief — don't drift.

- **Subject:** 万道园 (Ten Thousand Dao Garden) — an artificial-life simulation where agents
  accumulate qi and break through cultivation realms. **Audience:** technically curious
  developers and ALife enthusiasts. The page's single job: make a visitor feel they are
  looking through a window into a world that runs *without them* — an **observatory, not a
  landing page**. No marketing hero, no CTA shouting; the page is instrumentation observing
  a running world.

- **Palette (locked):** the page *is* a bronze astronomical instrument (cf. Beijing 古观象台
  armillaries) with porcelain readout inlays. Cinnabar is life — it appears **nowhere except
  where life crosses a threshold** (qi pulse, breakthrough seal, the sealed 化神). Everything
  else is inert bronze + ink + porcelain.
  - `bronze-dark  #4A4030` — instrument housing, deepest structure
  - `bronze       #8A7550` — engraved scales, ring rules, thresholds
  - `porcelain    #E6E4D9` — readout inlay panels, the ground of data
  - `ink          #161918` — engraving, text, agent bodies
  - `cinnabar     #B5372A` — **life only**: qi pulse, breakthrough flare/seal, sealed 化神
  - `verdigris    #6E8570` — bronze patina; secondary / inactive / dormant state

- **Type:** three roles, and the real decision is *vertical Song serif carrying the Chinese
  script as display* with mono reserved strictly for live telemetry.
  - *Display* — **Noto Serif SC** (Song, set vertical for realm names) + a carved-**seal**
    万道园 wordmark delivered as an SVG asset (seal-script fonts aren't installable here).
  - *Body / labels* — **IBM Plex Mono**-forward: the page is an instrument, so labeling reads
    as engraving; a humanist sans (Inter) only for any running prose.
  - *Data* — **IBM Plex Mono**, bronze-on-porcelain, for tick count, agent count, Σqi,
    breakthrough tally.

- **Signature element:** a **radial armillary simulation** — one live `<canvas>` where the
  five realms are concentric bronze rings: 炼气 at the outer edge, **化神 the sealed core at
  dead center**, with 筑基 · 金丹 · 元婴 between. Agents ascend *inward* (cultivation is
  向内求, the inward turn), qi accumulation shown on each agent, threshold crossings marked in
  cinnabar. The core is empty and sealed: the world has **zero breakthroughs to 化神**, and
  that unreached center must read as *unattained*, not merely "last in a list." The sim is
  real — it runs without the visitor, and keeps running whether or not they watch.

  - **Responsive thesis — the armillary UNROLLS, it does not shrink.** At narrow widths the
    concentric rings become a **vertical bore / cross-section**: 炼气 at the top of the
    scroll, the sealed **化神 core at the bottom**. *Inward becomes downward.* This is the
    same instrument cut open, not a squeezed circle. The build loop must verify **both forms**
    — radial at **1440px**, unrolled bore at **390px** — and neither is a degraded version of
    the other.
  - **Fallback clause (evidence-gated).** If, after *honest* iteration, the radial form cannot
    be defended at mobile widths, fall back to the **①+② hybrid**: the top-down **porcelain
    basin** (ink agents as tea-leaves-from-above) with a **sealed-center 化神**, preserving the
    zero-breakthroughs truth. Invoke this **only with screenshot evidence that ② failed at
    390px — never preemptively.** The default is to make the unrolled bore work.

### Always in force (not negotiable per-project)

- **Banned defaults:** cream + terracotta, black + neon-accent, generic numbered-card grids,
  gradient hero stats, purple-to-blue gradients. If a choice would appear for *any* similar
  brief, it's a default, not a decision — replace it and say why.
- **Meaning:** every structural device (dividers, labels, numbering, ornament) must encode
  something true about the content.
- **Quality floor:** responsive down to 360px · visible focus states on every interactive
  element · `prefers-reduced-motion` respected with a fully usable static version.

### Future directions (reserved — not for this page)

- **③ 墨分五色 ("Five Shades of Ink").** A right-to-left handscroll (手卷) where an agent's
  realm *is* its ink density — the ink-painting maxim 墨分五色 mapped one-to-one onto the five
  realms, wash → black; cinnabar appears only as the breakthrough chop and the sealed 化神;
  bronze reduced to a single hairline. Highest creative ceiling, highest legibility/mobile
  risk. **Hold for a later page, once house-style exists** and there's an established identity
  to push against — not a first build.

---

## Workflow

Run these as **separate sessions**, `/clear` between them — the brief, the build loop, and
the jury pass each want a clean context window. The design plan persists in this file, not
in chat history.

1. `/design-brief` — produce and pressure-test a design plan; pick a direction. *(No code.)*
2. `/design-build` — closed visual loop: change → screenshot at 1440 / 768 / 390 →
   critique against this file → fix → repeat. Console errors fail the iteration.
3. `/design-jury` — Awwwards jury pass; score Design / Usability / Creativity / Content
   honestly, fix anything under 8.5.
4. `/design-floor` — Core Web Vitals + keyboard walk + reduced-motion audit.

Once a page you'd defend every pixel of exists, extract its tokens + signature patterns into
`.claude/skills/house-style/SKILL.md` — so the next page starts from accumulated identity,
not from zero.

## Tooling & token budget

MCP servers load at session start and cost tokens — keep **3–5 active**, and prefer skills
(they load ~100 tokens). This repo ships a lean pair in `.mcp.json`: **Playwright** (eyes)
+ **shadcn** (live component registry, so props/imports come from the current registry, not
stale training data). A design session wants just: **frontend-design** skill + **Playwright**
+ **shadcn**.

Add only when a pass needs it (see README for the commands):

- **chrome-devtools** — for `/design-floor` (Core Web Vitals, network, console).
- **figma-dev-mode** — for design handoff, and only while the Figma desktop app is running.

---

## Sandbox environment

Notes on the managed remote execution environment this repo runs in, so future
sessions don't re-discover them the hard way:

- **Chromium is pre-installed** at the stable symlink `/opt/pw-browsers/chromium`
  (→ the versioned bundled build; `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`).
  Use it directly — do **not** run `npx playwright install`.
- **Browser downloads are blocked.** `playwright install <channel>` /
  `install-browser` can't fetch anything; the pre-installed Chromium is all
  there is. Don't rely on Google Chrome or chrome-for-testing being present.
- **Playwright MCP must use `--executable-path`, not `--browser chromium`.**
  `--browser chromium` resolves to a self-managed *chrome-for-testing* build
  that isn't installed (and can't be downloaded), so it fails. `.mcp.json`
  passes `--executable-path /opt/pw-browsers/chromium` to point the server at
  the bundled binary. After changing `.mcp.json`, the MCP server must be
  reconnected/restarted to pick it up — the client may not expose reconnect
  controls, in which case a fresh session boots with the fixed config.
- **External navigation goes through the agent proxy**, so `browser_navigate`
  to a live public URL can fail TLS/proxy checks. Screenshot **localhost dev
  servers** (`http://localhost:PORT`) for the `/design-build` loop — that's the
  intended path anyway and sidesteps the proxy entirely.

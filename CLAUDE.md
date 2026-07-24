# CLAUDE.md

UI-Experiment is a design-intelligence sandbox. The point is to design *deliberately* —
with eyes (screenshots), a live component registry, and pinned direction — so output
doesn't converge toward generic, on-distribution defaults.

**Read this whole file at the start of every design session.** The direction below is the
persistent context that keeps successive sessions coherent. Conversation history is not —
it gets `/clear`ed between passes (see Workflow).

---

## Design Direction

> Fill the `[bracketed]` fields before starting a real page. Until they're set, treat them
> as blocking TODOs — an unset direction *is* the generic-output failure mode.

- **Subject:** [your product]. **Audience:** [who]. The page's single job: [what].
- **Palette (locked):** [4–6 named hex values]
- **Type:** [display face] for headlines (used with restraint), [body face], [mono] for data
- **Signature element:** [the ONE memorable thing — everything else stays quiet]

### Always in force (not negotiable per-project)

- **Banned defaults:** cream + terracotta, black + neon-accent, generic numbered-card grids,
  gradient hero stats, purple-to-blue gradients. If a choice would appear for *any* similar
  brief, it's a default, not a decision — replace it and say why.
- **Meaning:** every structural device (dividers, labels, numbering, ornament) must encode
  something true about the content.
- **Quality floor:** responsive down to 360px · visible focus states on every interactive
  element · `prefers-reduced-motion` respected with a fully usable static version.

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

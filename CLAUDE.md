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

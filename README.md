# UI-Experiment

A design-intelligence sandbox for building frontend pages *deliberately* — with eyes
(screenshots), a live component registry, and pinned design direction — instead of designing
blind and converging on generic, on-distribution defaults.

The persistent design context lives in [`CLAUDE.md`](./CLAUDE.md). The workflow is four
composable passes, run as **separate sessions** with `/clear` between them.

## One-time setup

The MCP/plugin/skill installs below configure your **local** Claude Code install (they don't
travel with the repo). Run them once:

```bash
# Design intelligence (skill/plugin)
claude plugin add anthropic/frontend-design

# Eyes: browser control + screenshots for visual iteration
claude mcp add playwright -s user -- npx @playwright/mcp@latest

# Debugging: performance, network, console
claude mcp add chrome-devtools -s user -- npx @anthropic-ai/chrome-devtools-mcp@latest

# Live component registry (no stale training-data props)
claude mcp add shadcn -- npx shadcn@latest mcp
npx skills add shadcn/ui

# Optional: design handoff from Figma
claude mcp add --transport sse figma-dev-mode-mcp-server http://127.0.0.1:3845/sse
```

This repo also ships a project-scoped [`.mcp.json`](./.mcp.json) with the lean design-session
pair — **Playwright** + **shadcn** — so anyone who clones it gets the eyes and the registry
without extra setup. MCP servers cost tokens at session start, so keep **3–5 active max** and
prefer skills (~100 tokens). Add `chrome-devtools` for the floor pass and `figma-dev-mode`
for handoff only when you actually need them.

## The workflow

Pin the direction once in `CLAUDE.md`, then run these as separate sessions:

| Pass | Command | What it does |
| --- | --- | --- |
| 1. Brief | `/design-brief` | Produce and pressure-test a design plan; pick a direction. No code. |
| 2. Build | `/design-build` | Closed visual loop: change → screenshot at 1440/768/390 → critique → fix → repeat. Console errors fail the iteration. |
| 3. Jury | `/design-jury` | Awwwards jury pass — score Design/Usability/Creativity/Content honestly, fix anything under 8.5. |
| 4. Floor | `/design-floor` | Core Web Vitals + keyboard walk + reduced-motion audit. |

The design plan persists through `CLAUDE.md`, not through conversation history — which is why
`/clear`ing between passes is safe and keeps each context window clean.

## Compounding the identity

Once a page you love exists, extract its tokens + signature patterns into
[`.claude/skills/house-style/SKILL.md`](./.claude/skills/house-style/SKILL.md). After that,
every future page starts from your accumulated design identity instead of from zero — the
four prompts become a composable, verified template.

## Next step

There's no app scaffold yet — the framework choice is deliberately open (shadcn/ui targets
React; Vite or Next both work). Add one when you start your first page, then run
`shadcn init` so the shadcn MCP has a `components.json` to resolve against.

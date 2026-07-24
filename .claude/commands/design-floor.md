---
description: The floor — Core Web Vitals, keyboard walk, reduced-motion audit
---
Using chrome-devtools MCP: audit Core Web Vitals (LCP, INP, CLS) on
the built page. Then keyboard-walk the entire page via Playwright —
every interactive element must be reachable and visibly focused.
Verify prefers-reduced-motion produces a fully usable static version.
Fix regressions without diluting the design; if a fix conflicts with
the design plan, present the tradeoff instead of silently choosing.

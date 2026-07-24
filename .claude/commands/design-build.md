---
description: Build with the closed visual loop — screenshot, critique, fix, repeat
---
Build the chosen direction. After every meaningful change:
1. Start/refresh the dev server
2. Use Playwright to screenshot at 1440px, 768px, and 390px
3. Look at the screenshots and critique against the design plan in
   CLAUDE.md — spacing rhythm, type scale, alignment, contrast,
   whether the signature element actually dominates
4. Fix and re-screenshot. Iterate until you'd defend every pixel.
Also check the console on every pass — any error fails the iteration.
Flag anything you can't resolve instead of shipping it.

// Subset Noto Serif SC to the exact CJK glyphs this page renders.
//
// The design serif ships as a ~1.5 MB chinese-simplified webfont, but the page
// uses a fixed, enumerable set of glyphs (realm names, the 万道园 wordmark, the
// engraved metric/label accents). We scan the source for every CJK codepoint
// actually present and cut the font down to just those — so the subset can
// never drift from what's drawn, and no rendered glyph can go missing.
//
// Runs as a prebuild step (see package.json). The output is committed too, so
// dev/build works without re-running, but the build always regenerates it.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import subsetFont from "subset-font";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Every file that can carry a CJK glyph onto the page (DOM, canvas draws, CSS).
const SOURCES = [
  "index.html",
  "src/main.ts",
  "src/render.ts",
  "src/sim.ts",
  "src/style.css",
];

const SRC_FONT = resolve(
  root,
  "node_modules/@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-600-normal.woff2",
);
const OUT_FONT = resolve(root, "src/fonts/noto-serif-sc-subset.woff2");

// Collect unique CJK ideographs + CJK punctuation from the source.
const seen = new Set();
for (const rel of SOURCES) {
  const text = readFileSync(resolve(root, rel), "utf8");
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x3000 && cp <= 0x9fff) seen.add(ch);
  }
}
const glyphs = [...seen].sort();
if (glyphs.length === 0) throw new Error("subset: found no CJK glyphs to keep");

const src = readFileSync(SRC_FONT);
const subset = await subsetFont(src, glyphs.join(""), { targetFormat: "woff2" });
writeFileSync(OUT_FONT, subset);

const pct = ((1 - subset.length / src.length) * 100).toFixed(1);
console.log(
  `subset-font: ${glyphs.length} glyphs [${glyphs.join("")}]\n` +
    `  ${(src.length / 1024).toFixed(1)} KB → ${(subset.length / 1024).toFixed(1)} KB (−${pct}%)  ${OUT_FONT.replace(root + "/", "")}`,
);

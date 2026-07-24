import "./style.css";
// One Song-serif weight covers every CJK role (seal, realm names, ledger, accents).
// The @font-face lives in style.css, pointing at a build-time subset of Noto
// Serif SC cut down to exactly the glyphs this page draws (~5 KB). We never
// block first paint on it (see boot()).
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "@fontsource/inter/latin-400.css";

import { World, REALMS, SEALED_REALM } from "./sim";
import { Renderer } from "./render";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("armillary") as HTMLCanvasElement;
const renderer = new Renderer(canvas);
const world = new World(150);

const fmt = new Intl.NumberFormat("en-US");
const $ = <T extends Element>(sel: string) => document.querySelector(sel) as T;

// ---- build the realm ledger ------------------------------------------------
const marks = ["①", "②", "③", "④", "⑤"];
const ledger = document.getElementById("ledger")!;
const popCells: (HTMLElement | null)[] = [];
const rows: HTMLElement[] = [];

REALMS.forEach((r, k) => {
  const sealed = k === SEALED_REALM;
  const li = document.createElement("li");
  li.className = "led-row" + (sealed ? " led-row--sealed" : "");
  li.innerHTML =
    `<span class="led-idx">${marks[k]}</span>` +
    `<span class="led-cjk">${r.name}</span>` +
    `<span class="led-meta"><b>${r.pinyin}</b><i>${r.gloss}</i></span>` +
    `<span class="led-pop">${sealed ? "0" : "—"}</span>`;
  ledger.appendChild(li);
  rows.push(li);
  popCells.push(sealed ? null : (li.querySelector(".led-pop") as HTMLElement));

  if (!sealed) {
    li.tabIndex = 0;
    const on = () => {
      renderer.highlight = k;
      rows.forEach((row, i) => row.classList.toggle("is-active", i === k));
      // The animated form repaints every frame, so the highlight lands on its
      // own. The reduced-motion form has no loop — repaint the one static frame
      // here, or the armillary would never answer focus/hover.
      if (reduced) renderer.draw(world, 0, true);
    };
    const off = () => {
      renderer.highlight = null;
      rows.forEach((row) => row.classList.remove("is-active"));
      if (reduced) renderer.draw(world, 0, true);
    };
    li.addEventListener("mouseenter", on);
    li.addEventListener("mouseleave", off);
    li.addEventListener("focus", on);
    li.addEventListener("blur", off);
  }
});

// ---- telemetry -------------------------------------------------------------
const elTick = $("#m-tick") as HTMLElement;
const elLiving = $("#m-living") as HTMLElement;
const elQi = $("#m-qi") as HTMLElement;

function updateReadout() {
  const pop = world.population();
  const max = Math.max(1, ...pop.slice(0, 4));
  elTick.textContent = fmt.format(world.tick);
  elLiving.textContent = `${world.living()} / ${world.capacity}`;
  elQi.textContent = fmt.format(Math.round(world.totalQi));
  for (let k = 0; k < 4; k++) {
    if (popCells[k]) popCells[k]!.textContent = String(pop[k]);
    rows[k].style.setProperty("--share", `${(pop[k] / max) * 100}%`);
  }
}

// ---- run loop --------------------------------------------------------------
let last = performance.now();
function frame(now: number) {
  const dt = (now - last) / 1000;
  last = now;
  world.update(dt);
  renderer.draw(world, now / 1000, false);
  updateReadout();
  requestAnimationFrame(frame);
}

function boot() {
  renderer.resize();
  // trigger the one orchestrated power-on the frame after layout settles
  const instrument = document.querySelector(".instrument");
  requestAnimationFrame(() => instrument?.classList.add("is-lit"));
  if (reduced) {
    const live = document.querySelector("[data-live]") as HTMLElement | null;
    if (live) {
      live.setAttribute("data-stilled", "");
      live.textContent = "· 静 STILLED";
    }
    renderer.draw(world, 0, true);
    updateReadout();
  } else {
    last = performance.now();
    requestAnimationFrame(frame);
  }
}

// keep the canvas crisp on layout / orientation changes
const ro = new ResizeObserver(() => {
  renderer.resize();
  if (reduced) renderer.draw(world, 0, true);
});
ro.observe($(".stage"));

// Boot immediately with a fallback serif — never block first paint on a webfont.
// The animated form repaints every frame, so the display serif simply swaps in
// when it arrives; the static (reduced-motion) form gets one repaint on load.
boot();
if (document.fonts) {
  // Pass the CJK glyphs explicitly: the face is unicode-range-restricted to
  // CJK, so a Latin probe string would resolve without ever fetching it.
  document.fonts.load('600 20px "Noto Serif SC"', "万道园化神炼气筑基金丹元婴观象台世众炁读运行静").then(() => {
    if (reduced) renderer.draw(world, 0, true);
  }).catch(() => undefined);
}

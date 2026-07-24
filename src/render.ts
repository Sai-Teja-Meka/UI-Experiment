// The armillary — the page's single instrument.
//
// One world, two projections of the SAME truth:
//   · radial  — concentric bronze rings; agents ascend INWARD; 化神 sealed at dead centre.
//   · bore    — the instrument cut open into a vertical core-sample; INWARD becomes DOWNWARD;
//               化神 sealed at the bottom.
// Neither is a shrunken version of the other. Cinnabar appears only where life acts.

import { World, REALMS, type Agent } from "./sim";

const C = {
  field: "#17140e", // deepest housing, near-black bronze
  housing: "#4A4030", // bronze-dark — raised structure
  bronze: "#8A7550", // engraved scales, ring rules
  bronzeSoft: "#6f5f43",
  porcelain: "#E6E4D9",
  ink: "#161918", // agent bodies, engraving
  cinnabar: "#B5372A", // life only
  verdigris: "#6E8570", // patina / dormant
};

function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// Radial band edges as fractions of the outer radius (outer limb → core edge).
const R_EDGES = [1.0, 0.815, 0.635, 0.455, 0.265];
// Bore stratum weights, top (炼气) → bottom cap (化神 sealed).
const B_WEIGHTS = [0.26, 0.21, 0.18, 0.17, 0.18];

export type Mode = "radial" | "bore";

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  mode: Mode = "radial";
  highlight: number | null = null; // focused realm, dims the rest

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("2d context unavailable");
    this.ctx = ctx;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(1, Math.round(rect.width));
    this.h = Math.max(1, Math.round(rect.height));
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.mode = this.w < 640 ? "bore" : "radial";
  }

  draw(world: World, time: number, reduced: boolean) {
    const ctx = this.ctx;
    ctx.fillStyle = C.field;
    ctx.fillRect(0, 0, this.w, this.h);
    if (this.mode === "radial") this.drawRadial(world, time, reduced);
    else this.drawBore(world, time, reduced);
  }

  // ---- shared agent aggregate: seal pressure from 元婴 -------------------------
  private sealPressure(world: World): number {
    let s = 0;
    for (const a of world.agents) if (a.realm === 3) s += a.strain * a.fade;
    return Math.min(1, s / 6);
  }

  // ============================ RADIAL ========================================
  private drawRadial(world: World, time: number, reduced: boolean) {
    const ctx = this.ctx;
    const cx = this.w / 2;
    const cy = this.h / 2;
    const R = Math.min(this.w, this.h) / 2 - Math.min(this.w, this.h) * 0.045;
    const edge = R_EDGES.map((e) => e * R);
    const coreR = edge[4];

    // faint housing vignette
    const vg = ctx.createRadialGradient(cx, cy, coreR * 0.5, cx, cy, R * 1.35);
    vg.addColorStop(0, rgba(C.housing, 0.28));
    vg.addColorStop(0.62, rgba(C.housing, 0.1));
    vg.addColorStop(1, rgba("#000000", 0.28));
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // meridian spokes — this is an armillary, not a dartboard
    ctx.strokeStyle = rgba(C.bronze, 0.14);
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (coreR + 3), cy + Math.sin(ang) * (coreR + 3));
      ctx.lineTo(cx + Math.cos(ang) * edge[0], cy + Math.sin(ang) * edge[0]);
      ctx.stroke();
    }

    // outer limb — the graduated degree scale, with a north gap for the label rail
    this.gradedLimb(cx, cy, edge[0], time, reduced);

    // inner ring rules + cardinal ticks
    for (let i = 1; i < edge.length; i++) {
      ctx.strokeStyle = rgba(C.bronze, i === 4 ? 0.0 : 0.62);
      ctx.lineWidth = i === 1 ? 1.2 : 1;
      ctx.beginPath();
      ctx.arc(cx, cy, edge[i], 0, Math.PI * 2);
      ctx.stroke();
      this.cardinalTicks(cx, cy, edge[i]);
    }

    // focus wash on the active realm (a UI state — patina, never cinnabar)
    if (this.highlight !== null && this.highlight < 4) {
      const o = edge[this.highlight];
      const iN = edge[this.highlight + 1];
      ctx.fillStyle = rgba(C.verdigris, 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, o, 0, Math.PI * 2);
      ctx.arc(cx, cy, iN, 0, Math.PI * 2, true);
      ctx.fill("evenodd");
    }

    // agents
    for (const a of world.agents) {
      if (a.fade <= 0.02) continue;
      const outer = edge[a.realm];
      const inner = edge[a.realm + 1];
      const rad = outer - a.qi * (outer - inner);
      const x = cx + Math.cos(a.angle) * rad;
      const y = cy + Math.sin(a.angle) * rad;
      const dim = this.highlight === null || this.highlight === a.realm ? 1 : 0.16;
      this.agentMark(a, x, y, reduced, dim);
    }

    // realm names — vertical Song serif engraved up the north meridian
    for (let k = 0; k < 4; k++) {
      const rm = (edge[k] + edge[k + 1]) / 2;
      this.verticalName(REALMS[k].name, cx, cy - rm, 0.9);
    }

    // the sealed core
    this.sealCore(cx, cy, coreR, this.sealPressure(world), time, reduced);
  }

  private gradedLimb(cx: number, cy: number, r: number, time: number, reduced: boolean) {
    const ctx = this.ctx;
    ctx.strokeStyle = rgba(C.bronze, 0.85);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.bronze, 0.3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
    ctx.stroke();

    const gap = 0.16; // north gap for the label
    for (let i = 0; i < 180; i++) {
      const ang = (i / 180) * Math.PI * 2 - Math.PI / 2;
      if (Math.abs(((ang + Math.PI / 2 + Math.PI) % (Math.PI * 2)) - Math.PI) < gap) continue;
      const major = i % 15 === 0;
      const len = major ? 7 : 3.5;
      const a0 = major ? 0.7 : 0.4;
      ctx.strokeStyle = rgba(C.bronze, a0);
      ctx.lineWidth = major ? 1.2 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
      ctx.lineTo(cx + Math.cos(ang) * (r + len), cy + Math.sin(ang) * (r + len));
      ctx.stroke();
    }

    // a slow bronze index hand sweeping the limb — the instrument is live
    if (!reduced) {
      const ha = time * 0.06 - Math.PI / 2;
      ctx.strokeStyle = rgba(C.verdigris, 0.5);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ha) * (r - 3), cy + Math.sin(ha) * (r - 3));
      ctx.lineTo(cx + Math.cos(ha) * (r + 7), cy + Math.sin(ha) * (r + 7));
      ctx.stroke();
    }
  }

  private cardinalTicks(cx: number, cy: number, r: number) {
    const ctx = this.ctx;
    ctx.strokeStyle = rgba(C.bronze, 0.45);
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (r - 4), cy + Math.sin(ang) * (r - 4));
      ctx.lineTo(cx + Math.cos(ang) * (r + 4), cy + Math.sin(ang) * (r + 4));
      ctx.stroke();
    }
  }

  private agentMark(a: Agent, x: number, y: number, reduced: boolean, dim = 1) {
    const ctx = this.ctx;
    const base = 2.1 + a.realm * 0.7;

    // breakthrough flare — a threshold has been crossed (cinnabar)
    if (a.flare > 0.01 && !reduced) {
      const fr = base + a.flare * 13;
      const g = ctx.createRadialGradient(x, y, 0, x, y, fr);
      g.addColorStop(0, rgba(C.cinnabar, 0.55 * a.flare * dim));
      g.addColorStop(1, rgba(C.cinnabar, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, fr, 0, Math.PI * 2);
      ctx.fill();
    }
    // qi pulse — faint cinnabar breath
    if (a.pulse > 0.01 && !reduced) {
      ctx.fillStyle = rgba(C.cinnabar, 0.14 * a.pulse * dim);
      ctx.beginPath();
      ctx.arc(x, y, base + 2 + a.pulse * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // seal strain — a cinnabar filament pressing toward the core
    if (a.strain > 0.01 && !reduced) {
      ctx.strokeStyle = rgba(C.cinnabar, 0.35 * a.strain * dim);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, base + 1 + a.strain * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // the body — an ink bead, read on the dark field by its bronze rim
    ctx.fillStyle = rgba(C.ink, 0.95 * a.fade * dim);
    ctx.beginPath();
    ctx.arc(x, y, base, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(C.bronze, (0.72 + 0.06 * a.realm) * a.fade * dim);
    ctx.lineWidth = 1;
    ctx.stroke();
    // a single porcelain glint — catches the instrument light
    ctx.fillStyle = rgba(C.porcelain, 0.5 * a.fade * dim);
    ctx.beginPath();
    ctx.arc(x - base * 0.32, y - base * 0.32, base * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  private sealCore(cx: number, cy: number, r: number, pressure: number, time: number, reduced: boolean) {
    const ctx = this.ctx;
    // dark sealed disc
    const disc = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    disc.addColorStop(0, "#0e0c08");
    disc.addColorStop(1, rgba(C.housing, 0.9));
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // pressure bloom from within — the seal is pressed but holds
    const pr = 0.7 + (reduced ? 0.2 : (0.2 + 0.1 * Math.sin(time * 1.5))) + pressure * 0.6;
    const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * pr);
    bloom.addColorStop(0, rgba(C.cinnabar, 0.16 + pressure * 0.24));
    bloom.addColorStop(1, rgba(C.cinnabar, 0));
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(cx, cy, r * pr, 0, Math.PI * 2);
    ctx.fill();

    // the seal ring — heavy cinnabar band
    ctx.strokeStyle = rgba(C.cinnabar, 0.85);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.stroke();

    // struck hatch — the lid
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = rgba(C.cinnabar, 0.32);
    ctx.lineWidth = 1;
    for (let d = -r; d < r; d += 7) {
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + d);
      ctx.lineTo(cx + r, cy + d + r * 1.6);
      ctx.stroke();
    }
    ctx.restore();

    // 化神 — engraved into the seal, unattained
    this.verticalName(REALMS[4].name, cx, cy, 1, C.cinnabar, r * 0.32);
  }

  // ============================ BORE ==========================================
  private drawBore(world: World, time: number, reduced: boolean) {
    const ctx = this.ctx;
    const padX = Math.max(46, this.w * 0.14);
    const top = 34;
    const bottom = this.h - 20;
    const left = padX;
    const right = this.w - 18;
    const colW = right - left;
    const H = bottom - top;

    // stratum boundaries
    const by: number[] = [top];
    let acc = top;
    for (const wgt of B_WEIGHTS) {
      acc += wgt * H;
      by.push(acc);
    }

    // the bore wall
    ctx.strokeStyle = rgba(C.bronze, 0.55);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(left, top, colW, H);

    // depth ticks down the left wall
    for (let i = 0; i <= 40; i++) {
      const y = top + (i / 40) * H;
      const major = i % 5 === 0;
      ctx.strokeStyle = rgba(C.bronze, major ? 0.6 : 0.32);
      ctx.lineWidth = major ? 1.1 : 0.7;
      ctx.beginPath();
      ctx.moveTo(left - (major ? 8 : 4), y);
      ctx.lineTo(left, y);
      ctx.stroke();
    }

    // strata rules + vertical realm names at the left margin
    for (let k = 0; k < 4; k++) {
      ctx.strokeStyle = rgba(C.bronze, 0.4);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, by[k + 1]);
      ctx.lineTo(right, by[k + 1]);
      ctx.stroke();
      const midY = (by[k] + by[k + 1]) / 2;
      this.verticalName(REALMS[k].name, left - 24, midY, 0.9);
    }

    // focus wash on the active stratum
    if (this.highlight !== null && this.highlight < 4) {
      ctx.fillStyle = rgba(C.verdigris, 0.08);
      ctx.fillRect(left, by[this.highlight], colW, by[this.highlight + 1] - by[this.highlight]);
    }

    // agents
    for (const a of world.agents) {
      if (a.fade <= 0.02) continue;
      const bt = by[a.realm];
      const bb = by[a.realm + 1];
      const y = bt + a.qi * (bb - bt);
      const drift = reduced ? 0 : Math.sin(time * 0.25 + a.lane * 9) * (colW * 0.04);
      const x = left + colW * (0.08 + a.lane * 0.84) + drift;
      const dim = this.highlight === null || this.highlight === a.realm ? 1 : 0.16;
      this.agentMark(a, x, y, reduced, dim);
    }

    // sealed 化神 cap at the bottom
    this.sealBand(left, right, by[4], by[5], this.sealPressure(world), time, reduced);
  }

  private sealBand(left: number, right: number, top: number, bottom: number, pressure: number, time: number, reduced: boolean) {
    const ctx = this.ctx;
    const w = right - left;
    // dark bed
    ctx.fillStyle = rgba("#0e0c08", 1);
    ctx.fillRect(left, top, w, bottom - top);

    // the seal seam — heavy cinnabar line at the top of the cap
    const throb = reduced ? 0.85 : 0.7 + 0.15 * Math.sin(time * 1.5) + pressure * 0.3;
    ctx.strokeStyle = rgba(C.cinnabar, Math.min(1, throb));
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(right, top);
    ctx.stroke();

    // pressure bloom rising against the seam
    const bloom = ctx.createLinearGradient(0, top, 0, top - 46 - pressure * 40);
    bloom.addColorStop(0, rgba(C.cinnabar, 0.18 + pressure * 0.22));
    bloom.addColorStop(1, rgba(C.cinnabar, 0));
    ctx.fillStyle = bloom;
    ctx.fillRect(left, top - 46 - pressure * 40, w, 46 + pressure * 40);

    // struck hatch inside the cap
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, w, bottom - top);
    ctx.clip();
    ctx.strokeStyle = rgba(C.cinnabar, 0.28);
    ctx.lineWidth = 1;
    for (let x = left - (bottom - top); x < right; x += 7) {
      ctx.beginPath();
      ctx.moveTo(x, bottom);
      ctx.lineTo(x + (bottom - top), top);
      ctx.stroke();
    }
    ctx.restore();

    // 化神 — engraved into the sealed cap
    this.verticalName(REALMS[4].name, (left + right) / 2, (top + bottom) / 2, 0.92, C.cinnabar, (bottom - top) * 0.42);
  }

  // ---- vertical Song-serif name (two stacked glyphs) -------------------------
  private verticalName(name: string, x: number, y: number, alpha: number, color = C.bronze, sizeHint?: number) {
    const ctx = this.ctx;
    const size = sizeHint ?? Math.max(15, Math.min(22, this.w * 0.014));
    ctx.font = `600 ${size}px "Noto Serif SC", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const chars = [...name];
    const gap = size * 1.04;
    const startY = y - ((chars.length - 1) * gap) / 2;
    chars.forEach((ch, i) => {
      const gy = startY + i * gap;
      // subtle dark halo for legibility over rings
      ctx.fillStyle = rgba(C.field, 0.55 * alpha);
      ctx.fillText(ch, x + 0.6, gy + 0.6);
      ctx.fillStyle = rgba(color, alpha);
      ctx.fillText(ch, x, gy);
    });
  }
}

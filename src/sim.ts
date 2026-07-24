// 万道园 — the world model.
//
// A closed artificial-life system: agents accumulate qi and ascend inward
// through five cultivation realms. It runs on a fixed timestep, deterministically
// from a seed, whether or not anyone is watching. The one truth the whole page is
// built around: NOBODY reaches 化神. The core is sealed.

export interface Realm {
  key: string;
  name: string; // vertical Song serif display
  pinyin: string;
  gloss: string;
}

// Outer edge → sealed core. Index 4 (化神) is unreachable by design.
export const REALMS: Realm[] = [
  { key: "lianqi", name: "炼气", pinyin: "Liàn Qì", gloss: "Refining Qi" },
  { key: "zhuji", name: "筑基", pinyin: "Zhù Jī", gloss: "Foundation" },
  { key: "jindan", name: "金丹", pinyin: "Jīn Dān", gloss: "Golden Core" },
  { key: "yuanying", name: "元婴", pinyin: "Yuán Yīng", gloss: "Nascent Soul" },
  { key: "huashen", name: "化神", pinyin: "Huà Shén", gloss: "Spirit Severing" },
];

export const SEALED_REALM = 4; // 化神 — the core nobody attains.

// Per-realm rate at which qi accrues toward the next threshold (progress/second).
// Ascent gets harder the deeper you go.
const QI_RATE = [0.058, 0.036, 0.022, 0.013, 0];

export interface Agent {
  id: number;
  realm: number; // current realm, 0..3 (4 never occupied)
  ceiling: number; // the realm this agent is fated to top out at (never 4)
  qi: number; // progress toward next threshold, 0..1
  angle: number; // orbital position (radial form)
  spin: number; // angular velocity
  lane: number; // stable 0..1 cross-position (bore form) & radial jitter seed
  age: number; // seconds alive
  lifespan: number; // dissipates past this
  fade: number; // 1 = solid, ramps 0→1 on birth, 1→0 on death
  dying: boolean;
  pulse: number; // 0..1 cinnabar qi-pulse, decays
  flare: number; // 0..1 breakthrough flare, decays
  strain: number; // 0..1 pressure against the 化神 seal (元婴 only), decays
}

// mulberry32 — tiny deterministic PRNG so the world is reproducible.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  agents: Agent[] = [];
  tick = 0; // fixed steps elapsed
  totalQi = 0; // Σqi accumulated across all time, monotonic
  breakthroughs = [0, 0, 0, 0, 0]; // crossings INTO realm i; [4] stays 0 forever
  seedCount = 0; // total agents ever kindled
  readonly capacity: number;

  private rng: () => number;
  private nextId = 0;
  private readonly step = 1 / 24; // fixed timestep (seconds)
  private acc = 0;

  constructor(capacity = 150, seed = 0x9a17e5) {
    this.capacity = capacity;
    this.rng = mulberry32(seed);
    for (let i = 0; i < capacity; i++) this.agents.push(this.kindle(true));
    // Burn in: the world was already running long before anyone looked.
    this.burn(5200);
  }

  // Fate: most are destined for the shallows; almost none for 元婴. Never 化神.
  private drawCeiling(): number {
    const r = this.rng();
    if (r < 0.46) return 0;
    if (r < 0.76) return 1;
    if (r < 0.92) return 2;
    return 3;
  }

  private kindle(atBirthState: boolean): Agent {
    this.seedCount++;
    const ceiling = this.drawCeiling();
    return {
      id: this.nextId++,
      realm: 0,
      ceiling,
      qi: this.rng() * 0.5,
      angle: this.rng() * Math.PI * 2,
      spin: (0.05 + this.rng() * 0.09) * (this.rng() < 0.5 ? -1 : 1),
      lane: this.rng(),
      age: atBirthState ? this.rng() * 30 : 0,
      lifespan: 42 + this.rng() * 88 + ceiling * 26,
      fade: atBirthState ? 1 : 0,
      dying: false,
      pulse: 0,
      flare: 0,
      strain: 0,
    };
  }

  private advance(a: Agent, dt: number) {
    // birth / death fades
    if (a.dying) {
      a.fade = Math.max(0, a.fade - dt * 1.6);
    } else if (a.fade < 1) {
      a.fade = Math.min(1, a.fade + dt * 1.4);
    }

    a.age += dt;
    a.angle += a.spin * dt;
    a.pulse = Math.max(0, a.pulse - dt * 2.2);
    a.flare = Math.max(0, a.flare - dt * 1.7);
    a.strain = Math.max(0, a.strain - dt * 1.3);

    if (a.dying) {
      if (a.fade <= 0) Object.assign(a, this.kindle(false), { id: a.id });
      return;
    }

    // natural dissipation — the world churns
    if (a.age > a.lifespan) {
      a.dying = true;
      return;
    }

    const rate = QI_RATE[a.realm];
    if (rate <= 0) return;

    const gain = rate * dt * (0.7 + a.lane * 0.6);
    a.qi += gain;
    this.totalQi += gain;

    // faint qi pulse as cultivation crests — rare, so cinnabar stays precious
    if (a.qi > 0.7 && this.rng() < dt * 0.22) {
      a.pulse = 0.5 + this.rng() * 0.5;
    }

    if (a.qi >= 1) {
      if (a.realm < a.ceiling) {
        // breakthrough — ascend one ring inward
        a.realm++;
        a.qi = this.rng() * 0.18;
        a.flare = 1;
        this.breakthroughs[a.realm]++;
      } else if (a.realm === 3) {
        // fated for 元婴 and pressing on the 化神 seal — it does not yield.
        a.qi = 0.6 + this.rng() * 0.2;
        a.strain = 1;
        // breakthroughs[4] is never touched: zero, always.
      } else {
        // at ceiling below 元婴 — cultivate in place, qi laps around the top
        a.qi = 0.62 + this.rng() * 0.24;
        a.pulse = Math.max(a.pulse, 0.7);
      }
    }
  }

  private fixedStep() {
    for (const a of this.agents) this.advance(a, this.step);
    this.tick++;
  }

  private burn(steps: number) {
    for (let i = 0; i < steps; i++) this.fixedStep();
  }

  // Advance wall-clock time; runs zero or more fixed steps.
  update(dtSeconds: number) {
    // clamp so a backgrounded tab doesn't unleash a burst on return
    this.acc += Math.min(dtSeconds, 0.25);
    while (this.acc >= this.step) {
      this.fixedStep();
      this.acc -= this.step;
    }
  }

  population(): number[] {
    const p = [0, 0, 0, 0, 0];
    for (const a of this.agents) if (!a.dying || a.fade > 0.05) p[a.realm]++;
    return p;
  }

  living(): number {
    let n = 0;
    for (const a of this.agents) if (!a.dying || a.fade > 0.05) n++;
    return n;
  }
}

// Tilly the gecko. Her body trails her head along a path, so she moves without
// jitter and always settles exactly into the pose at the end of that path.
// Feet stay planted until the body leaves them behind, then step in diagonal pairs.
import { SHAPES, type ShapeName } from "./shapes";
import { turnToward, angleBetween, latchTurn, tilde } from "./chase-math";

export type Pose = "logo" | "look" | "hunt";
type Point = [number, number];
type Frame = { pts: Point[]; w: number[]; m: number };
type Leg = {
  u: number; side: number; front: boolean; group: number;
  foot?: Point | null;
  step?: { t: number; from: Point; duration: number; lead: number } | null;
};
const SHAPE_NAMES = Object.keys(SHAPES) as ShapeName[];

const TAU = Math.PI * 2, NS = 'http://www.w3.org/2000/svg';
const BODY = 360, N = 128, MORPH = 0.9;
const at = (u: number) => Math.round(u * N);
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => u * u * (3 - 2 * u);
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const add = (a: Point, v: Point, k = 1): Point => [a[0] + v[0] * k, a[1] + v[1] * k];
const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const len = (v: Point) => Math.hypot(v[0], v[1]);
const norm = (v: Point): Point => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
const f = (p: Point) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);

// Half-width from snout (u=0) to tail tip (u=1), lightly blurred for a clean silhouette.
const STOPS: Point[] = [[0, 11], [0.03, 19], [0.07, 24], [0.11, 23], [0.17, 17.5], [0.22, 18], [0.28, 20], [0.38, 22], [0.47, 18], [0.55, 13], [0.68, 8.5], [0.82, 5], [0.93, 2.6], [1, 0.8]];
const WIDTH = (() => {
  let w = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N; let k = 1; while (STOPS[k][0] < u) k++;
    const [a, x] = STOPS[k - 1], [b, y] = STOPS[k];
    return lerp(x, y, (u - a) / (b - a));
  });
  for (let pass = 0; pass < 8; pass++) w = w.map((v, i) => (i === 0 || i === N ? v : (w[i - 1] + v * 2 + w[i + 1]) / 4));
  return w;
})();
// As an object her body is an even line, a little fuller at the head, fine at the tail.
const FRAME = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return u < 0.04 ? 10 : u < 0.12 ? lerp(10, 5.2, smooth((u - 0.04) / 0.08)) : u > 0.9 ? lerp(5.2, 1.5, (u - 0.9) / 0.1) : 5.2; });

// Smooth curve through waypoints (Catmull-Rom), sampled about every 3 units.
function curve(pts: Point[], first?: Point, last?: Point): Point[] {
  const q = [first || pts[0], ...pts, last || pts[pts.length - 1]], out: Point[] = [];
  for (let i = 1; i < q.length - 2; i++) {
    const [a, b, c, d] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
    const n = Math.max(2, Math.ceil(len(sub(c, b)) / 3));
    for (let s = 0; s < n; s++) {
      const t = s / n, t2 = t * t, t3 = t2 * t;
      const axis = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      out.push([axis(0), axis(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

class Path {
  p: Point[];
  l: number[];
  length: number;
  constructor(p: Point[]) {
    this.p = p; this.l = [0];
    for (let i = 1; i < p.length; i++) this.l.push(this.l[i - 1] + len(sub(p[i], p[i - 1])));
    this.length = this.l[this.l.length - 1];
  }
  at(d: number): Point {
    const { p, l } = this;
    if (d <= l[0]) return add(p[0], norm(sub(p[0], p[1])), l[0] - d);
    if (d >= this.length) return p[p.length - 1];
    let a = 0, b = l.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (l[m] < d) a = m; else b = m; }
    const u = (d - l[a]) / (l[b] - l[a] || 1);
    return [lerp(p[a][0], p[b][0], u), lerp(p[a][1], p[b][1], u)];
  }
  // Move the front end to `q`, keeping points about 3 units apart.
  extend(q: Point, keep: number) {
    const { p, l } = this;
    if (len(sub(p[p.length - 1], p[p.length - 2])) < 3) { p.pop(); l.pop(); }
    p.push(q); l.push(l[l.length - 1] + len(sub(q, p[p.length - 2])));
    this.length = l[l.length - 1];
    let old = 0;
    while (this.length - l[old + 1] > keep) old++;
    if (old > 50) { p.splice(0, old); l.splice(0, old); }
  }
}

// Poses run tail -> head. Each is rescaled so the body covers it exactly.
function fit(pts: Point[], cx: number, cy: number): Point[] {
  const L = new Path(pts).length, k = BODY / L;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
  return pts.map((p) => [cx + (p[0] - mx) * k, cy + (p[1] - my) * k]);
}
const wave = (amp: number, tilt: number): Point[] => Array.from({ length: 101 }, (_, i): Point => { const s = i / 100; return [300 * s, -amp * Math.sin(TAU * s) - tilt * (s - 0.5)]; });
const POSES: Record<Pose, Point[]> = {
  logo: fit(wave(52, 44), 300, 185),
  look: fit(curve([[0, 5], [70, -38], [150, 18], [230, -2], [275, 48]]), 300, 180),
  hunt: fit(wave(40, 30), 268, 205),
};

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(e);
  return e;
}

// Closed outline drawn through midpoints, which keeps it smooth.
function loop(p: Point[]) {
  const mid = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = 'M' + f(mid(p[p.length - 1], p[0]));
  for (let i = 0; i < p.length; i++) d += 'Q' + f(p[i]) + ' ' + f(mid(p[i], p[(i + 1) % p.length]));
  return d + 'Z';
}

let uid = 0;

export class Tilly {
  private svg: SVGSVGElement | SVGGElement;
  private still: boolean;
  private time = 0;
  private lean = 0;
  private drive: { at: Point; heading: number; want: Point | null; speed: number; pace: number; mid: number; turn: number; side: number } | null = null;
  private lick: { t: number; to: Point } | null = null;
  private happy = 0;
  private blinkIn = 2.2;
  private blink = 0;
  private pointer: Point | null = null;
  private travel: { from: number; to: number; t: number; duration: number; done?: () => void } | null = null;
  private hunt: { t: number; target?: Point } | null = null;
  private shape: ShapeName | null = null;
  private morphT = 1;
  private from: Frame | null = null;
  private shown: Frame | null = null;
  private detailT = 0;
  private fading: { name: ShapeName; o: number } | null = null;
  private legs: Leg[];
  private path!: Path;
  private head = 0;
  private speed = 0;
  private raf = 0;
  private last = 0;
  private onMove: (e: PointerEvent) => void;
  private onTap: () => void;
  private shapes!: Record<ShapeName, Point[]>;
  private legEls!: { whole: SVGPathElement; upper: SVGPathElement; toes: SVGPathElement; pads: SVGPathElement }[];
  private details!: Record<ShapeName, { group: SVGGElement; parts: SVGElement[] }>;
  private body!: SVGPathElement;
  private shadow!: SVGPathElement;
  private stripe!: SVGPathElement;
  private spots!: { u: number; side: number; el: SVGCircleElement }[];
  private tongue!: SVGPathElement;
  private nostrils!: SVGCircleElement[];
  private eyes!: { side: number; group: SVGGElement; ball: SVGGElement; pupil: SVGGElement; shut: SVGGElement }[];
  private bug!: SVGGElement;

  // `manual` leaves the clock to the caller, who then calls update(seconds).
  constructor(svg: SVGSVGElement | SVGGElement, { still = false, manual = false }: { still?: boolean; manual?: boolean } = {}) {
    this.svg = svg; this.still = still;
    this.legs = [
      { u: 0.27, side: -1, front: true, group: 0 }, { u: 0.27, side: 1, front: true, group: 1 },
      { u: 0.5, side: -1, front: false, group: 1 }, { u: 0.5, side: 1, front: false, group: 0 },
    ];
    this.build();
    this.sampleShapes();
    this.settle('logo');
    this.onMove = (e: PointerEvent) => { this.pointer = [e.clientX, e.clientY]; };
    this.onTap = () => this.cheer();
    addEventListener('pointermove', this.onMove, { passive: true });
    this.body.addEventListener('pointerdown', this.onTap);
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000)); this.last = now;
      this.update(dt);
      this.raf = requestAnimationFrame(tick);
    };
    this.update(0);
    if (!still && !manual) this.raf = requestAnimationFrame(tick);
  }

  // Crawl freely instead of holding a pose.
  roam(at_: Point, heading: number) {
    const count = Math.ceil(BODY / 3) + 4;
    const back = Array.from({ length: count }, (_, i): Point => {
      const d = (count - 1 - i) * 3;
      return [at_[0] - Math.cos(heading) * d, at_[1] - Math.sin(heading) * d];
    });
    this.path = new Path(back); this.head = this.path.length;
    this.drive = { at: at_, heading, want: null, speed: 0, pace: 0, mid: at_[1], turn: 0, side: Math.cos(heading) < 0 ? -1 : 1 };
    this.travel = null; this.shape = null; this.from = null; this.morphT = 1;
    this.legs.forEach((l) => { l.foot = null; l.step = null; });
    this.update(0);
  }

  // What to watch while roaming and how fast to go for it (0 stays put), plus the
  // height to turn back towards.
  follow(target: Point | null, pace = 0, mid?: number) {
    if (!this.drive) return;
    this.drive.want = target;
    this.drive.pace = pace;
    if (mid !== undefined) this.drive.mid = mid;
  }

  get speedNow() { return this.drive?.speed ?? 0; }

  // Her silhouette as drawn this frame.
  outline() { return this.body.getAttribute('d') ?? ''; }

  // Flick the tongue out to a point and look pleased.
  snap(to: Point) { this.lick = { t: 0, to }; }

  // Where her snout and tail tip are, and which way the tail points.
  ends(): { mouth: Point; tail: Point; aim: Point } {
    const p = this.shown!.pts;
    return { mouth: p[0], tail: p[N], aim: norm(sub(p[N], p[N - 8])) };
  }

  private steer(dt: number) {
    const d = this.drive!;
    const dist = d.want ? len(sub(d.want, d.at)) : 0;
    let sharp = 0;
    if (d.want && d.pace) {
      const desired = Math.atan2(d.want[1] - d.at[1], d.want[0] - d.at[0]);
      const diff = angleBetween(d.heading, desired);
      sharp = Math.abs(diff) / Math.PI;
      // about-turns go towards the middle, so she never swings out of the strip
      const inward = (Math.cos(d.heading) < 0 ? 1 : -1) * (d.at[1] > d.mid ? 1 : -1);
      d.turn = latchTurn(d.turn, diff, inward);
      // the faster she goes the faster she turns, so the turn stays tight
      d.heading = turnToward(d.heading, desired, Math.max(4.2, d.speed / 45) * dt, d.turn);
    }
    // she slows down to turn, which keeps the turn tight
    const dash = d.pace > 400;
    const goal = d.want && d.pace ? Math.min(d.pace, Math.max(40, dist * (dash ? 9 : 2.2))) * (1 - 0.6 * sharp) : 0;
    d.speed += (goal - d.speed) * Math.min(1, dt * (dash ? 16 : 7));
    if (d.speed > 2) {
      d.at = add(d.at, [Math.cos(d.heading), Math.sin(d.heading)], d.speed * dt);
      this.path.extend(d.at, BODY + 40);
      this.head = this.path.length;
    }
    this.speed = d.speed;
    // the tilde mirrors smoothly when she turns round
    d.side += ((Math.cos(d.heading) < 0 ? -1 : 1) - d.side) * Math.min(1, dt * 6);
  }

  build() {
    const id = 'tilly' + ++uid;
    this.svg.textContent = '';
    const defs = el('defs', {}, this.svg);
    const g = el('linearGradient', { id, x1: '100%', y1: '0%', x2: '0%', y2: '100%' }, defs);
    [['0', '#b4ef45'], ['0.55', '#8bcf1a'], ['1', '#5f9c0e']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g));
    const root = el('g', {}, this.svg);
    this.shadow = el('path', { fill: '#000', opacity: '.32', transform: 'translate(0 13)' }, root);
    this.legEls = this.legs.map(() => {
      const group = el('g', {}, root);
      const line = (w: number, c: string) => el('path', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, group);
      return { whole: line(7.5, '#82c418'), upper: line(12.5, '#82c418'), toes: line(3.4, '#8bcf1a'), pads: el('path', { fill: '#a6e43a' }, group) };
    });
    this.details = {} as Tilly['details'];
    for (const name of SHAPE_NAMES) {
      const group = el('g', { display: 'none' }, root);
      const parts = SHAPES[name].detail.map(([tag, attrs]) => el(tag as keyof SVGElementTagNameMap, attrs, el('g', {}, group)) as SVGElement);
      this.details[name] = { group, parts };
    }
    this.body = el('path', { fill: `url(#${id})`, style: 'cursor:pointer' }, root);
    this.stripe = el('path', { fill: 'none', stroke: '#d6ff85', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: '.55', 'pointer-events': 'none' }, root);
    this.spots = [[0.3, 4.4], [0.36, 5.6], [0.43, 4.8], [0.5, 3.6], [0.59, 2.6]].map(([u, r], i) => ({ u, side: i % 2 ? 1 : -1, el: el('circle', { r, fill: '#3f7a0c', opacity: '.42', 'pointer-events': 'none' }, root) }));
    this.tongue = el('path', { fill: 'none', stroke: '#ff7a8a', 'stroke-width': 5.5, 'stroke-linecap': 'round' }, root);
    this.nostrils = [-1, 1].map(() => el('circle', { r: 1.7, fill: '#23470a' }, root));
    this.eyes = [-1, 1].map((side) => {
      const group = el('g', {}, root);
      const ball = el('g', {}, group);
      el('circle', { r: 10.5, fill: '#fff', stroke: '#5f9c0e', 'stroke-width': 3.4 }, ball);
      const pupil = el('g', {}, ball);
      el('circle', { r: 6.2, fill: '#141619' }, pupil);
      el('circle', { cx: 2.2, cy: -2.4, r: 2.1, fill: '#fff' }, pupil);
      const shut = el('g', { opacity: 0 }, group);
      el('circle', { r: 12, fill: '#9fe02c', stroke: '#5f9c0e', 'stroke-width': 2.4 }, shut);
      el('path', { d: 'M-6 2.5Q0 -6 6 2.5', fill: 'none', stroke: '#141619', 'stroke-width': 2.8, 'stroke-linecap': 'round' }, shut);
      return { side, group, ball, pupil, shut };
    });
    this.bug = el('g', { opacity: 0 }, root);
    [-5, 5].forEach((x) => el('ellipse', { cx: x, cy: -7, rx: 5.5, ry: 3.4, fill: '#fff', opacity: '.8' }, this.bug));
    el('ellipse', { rx: 6, ry: 7.5, fill: '#ff6b4a' }, this.bug);
    el('path', { d: 'M0 -6V6', stroke: '#141619', 'stroke-width': 1.6 }, this.bug);
  }

  // Rest in a pose with no movement.
  settle(name: Pose) {
    this.path = new Path(POSES[name]); this.head = this.path.length;
    this.travel = null; this.speed = 0;
    this.from = null; this.shown = null; this.morphT = 1;
    this.legs.forEach((l) => { l.foot = null; l.step = null; });
  }

  // Sample each outline once, head first.
  sampleShapes() {
    this.shapes = {} as Record<ShapeName, Point[]>;
    const probe = el('path', {}, this.svg);
    for (const name of SHAPE_NAMES) {
      probe.setAttribute('d', SHAPES[name].outline);
      const L = probe.getTotalLength();
      this.shapes[name] = Array.from({ length: N + 1 }, (_, i): Point => { const p = probe.getPointAtLength((i / N) * L); return [p.x, p.y]; });
    }
    probe.remove();
  }

  // Turn into a shape, or back into a gecko with null. Safe to call mid-change.
  morph(name: ShapeName | null) {
    if (name === this.shape) return;
    this.from = this.shown;
    if (this.shape) this.fading = { name: this.shape, o: 1 };
    this.shape = name; this.morphT = 0; this.detailT = 0; this.hunt = null;
    if (this.still) { this.morphT = 1; this.detailT = 9; this.update(0); }
  }

  // Where every point of her body is this frame: gecko, shape, or in between.
  private body_(): Frame {
    const gecko = this.shape ? null : this.spine();
    const breathe = this.still ? 0 : Math.sin(this.time * 2.3) * 0.035;
    const pts: Point[] = [], w: number[] = [];
    const k = this.from ? clamp(this.morphT) : 1;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      let p: Point, width: number;
      if (this.shape) { p = this.shapes[this.shape][i]; width = FRAME[i]; }
      else { p = gecko![i]; width = WIDTH[i] * (u > 0.2 && u < 0.56 ? 1 + breathe * Math.sin(((u - 0.2) / 0.36) * Math.PI) * 2 : 1); }
      if (k < 1) {
        const q = easeInOut(clamp(k * 1.4 - u * 0.4)); // head leads, tail follows
        p = [lerp(this.from!.pts[i][0], p[0], q), lerp(this.from!.pts[i][1], p[1], q)];
        width = lerp(this.from!.w[i], width, q);
      }
      pts.push(p); w.push(width);
    }
    const goal = this.shape ? 1 : 0;
    const m = k < 1 ? lerp(this.from!.m, goal, easeInOut(k)) : goal;
    return (this.shown = { pts, w, m });
  }

  private showDetails(dt: number) {
    if (this.fading) {
      this.fading.o -= dt / 0.18;
      if (this.still || this.fading.o <= 0 || this.fading.name === this.shape) this.fading = null;
    }
    for (const name of SHAPE_NAMES) {
      const { group, parts } = this.details[name];
      const current = name === this.shape, leaving = this.fading && this.fading.name === name;
      group.setAttribute('display', current || leaving ? 'inline' : 'none');
      if (!current && !leaving) continue;
      group.setAttribute('opacity', String(current ? 1 : clamp(this.fading!.o)));
      if (!current) continue;
      parts.forEach((part, i) => {
        const r = clamp((this.detailT - MORPH * 0.6 - i * 0.045) / 0.32);
        const wrap = part.parentNode as SVGGElement;
        wrap.setAttribute('opacity', r.toFixed(2));
        wrap.setAttribute('transform', `translate(0 ${((1 - easeInOut(r)) * 9).toFixed(1)})`);
        if (part.dataset.draw) {
          const L = (part as SVGGeometryElement).getTotalLength();
          part.style.strokeDasharray = L + ' ' + L;
          part.style.strokeDashoffset = '' + L * (1 - easeInOut(clamp((this.detailT - MORPH * 0.6 - i * 0.045) / 0.6)));
        }
      });
    }
  }

  // Move along waypoints, ending in the named pose.
  private go(name: Pose | null, via: Point[], duration: number, done?: () => void) {
    this.morph(null);
    if (this.still) { if (name) this.settle(name); this.update(0); done?.(); return; }
    const history: Point[] = [];
    for (let d = this.head - BODY - 10; d < this.head; d += 3) history.push(this.path.at(d));
    history.push(this.path.at(this.head));
    const end = name ? POSES[name] : null;
    const start = history[history.length - 1], back = history[history.length - 12];
    const points = [start, ...via, ...(end ? [end[0]] : [])];
    const bridge = curve(points, back, end ? end[8] : undefined);
    const path = new Path([...history, ...bridge.slice(1), ...(end ? end.slice(1) : [])]);
    const from = new Path(history).length;
    this.path = path; this.head = from;
    this.travel = { from, to: path.length, t: 0, duration, done };
  }

  // Crawl in from off-screen and curl into the logo.
  enter(done?: () => void) {
    this.shape = null; this.from = null; this.shown = null; this.morphT = 1; this.fading = null;
    const end = POSES.logo;
    const lead = curve([[-520, 300], [-300, 130], [-110, 270], [45, 265], end[0]], undefined, end[8]);
    this.path = new Path([...lead, ...end.slice(1)]);
    this.head = BODY;
    this.legs.forEach((l) => { l.foot = null; l.step = null; });
    if (this.still) { this.settle('logo'); this.update(0); return; }
    this.travel = { from: BODY, to: this.path.length, t: 0, duration: 1.9, done };
  }

  // A lap round the stage, then settle into another pose.
  lap(name: Pose, done?: () => void) { this.go(name, [[515, 125], [525, 240], [385, 292], [200, 285], [90, 220]], 1.35, done); }
  leave(done?: () => void) { this.go(null, [[520, 110], [690, 190], [900, 150], [1150, 210]], 0.9, done); }
  cheer() { this.happy = 0.95; }
  catchBug() { if (!this.still && !this.shape) this.hunt = { t: 0 }; }

  private spine(): Point[] {
    const pts: Point[] = [], speed = clamp(this.speed / 520), idle = 1 - clamp(this.speed / 160);
    for (let i = 0; i <= N; i++) {
      // crawling freely, the tilde takes up some of her length
      const u = i / N, d = this.head - u * BODY * (this.drive ? 0.8 : 1);
      const p = this.path.at(d);
      const t = norm(sub(this.path.at(d + 4), this.path.at(d - 4)));
      const n: Point = [-t[1], t[0]];
      let off = Math.sin(d * 0.042) * (this.drive ? 5 : 13) * speed * smooth(clamp(u * 1.7 + 0.1));
      if (this.drive) off -= this.drive.side * 49 * tilde(u);
      if (!this.still) off += Math.sin(this.time * 2.1 - u * 3.6) * 7 * smooth(clamp((u - 0.56) / 0.44)) * idle;
      off += this.lean * 10 * smooth(clamp((0.24 - u) / 0.24)) * idle;
      pts.push(add(p, n, off));
    }
    return pts;
  }

  toStage(p: Point): Point | null {
    const m = this.svg.getScreenCTM();
    if (!m) return null;
    const q = new DOMPoint(p[0], p[1]).matrixTransform(m.inverse());
    return [q.x, q.y];
  }

  update(dt: number) {
    this.time += dt;
    const tr = this.travel;
    let finished: (() => void) | undefined;
    if (tr) {
      tr.t = Math.min(1, tr.t + dt / tr.duration);
      const next = lerp(tr.from, tr.to, easeInOut(tr.t));
      this.speed = dt ? Math.abs(next - this.head) / dt : this.speed;
      this.head = next;
      if (tr.t >= 1) { this.travel = null; this.speed = 0; finished = tr.done; }
    }

    if (this.drive && dt && !this.still) this.steer(dt);

    if (this.morphT < 1) this.morphT = Math.min(1, this.morphT + dt / MORPH);
    if (this.shape) this.detailT += dt;
    const look = this.pointer && this.toStage(this.pointer);
    const { pts: spine, w: widths, m } = this.body_();
    const dir = (i: number) => norm(sub(spine[Math.max(0, i - 3)], spine[Math.min(N, i + 3)]));
    const headT = dir(3), headN: Point = [-headT[1], headT[0]];
    const neck = at(0.09);
    const wantLean = look && !this.hunt && !this.shape && !this.drive ? clamp(((look[0] - spine[neck][0]) * headN[0] + (look[1] - spine[neck][1]) * headN[1]) / 160, -1, 1) : 0;
    this.lean += (wantLean - this.lean) * Math.min(1, dt * 5);

    const left: Point[] = [], right: Point[] = [];
    for (let i = 0; i <= N; i++) {
      const t = dir(i), n: Point = [-t[1], t[0]];
      left.push(add(spine[i], n, widths[i])); right.push(add(spine[i], n, -widths[i]));
    }
    const nose = widths[0] / 11;
    const snout = ([[9, -9], [14, 0], [9, 9]] as Point[]).map(([a, b]) => add(add(spine[0], headT, a * nose), headN, b * nose));
    const outline = loop([...right.slice().reverse(), ...snout, ...left]);
    this.body.setAttribute('d', outline);
    this.shadow.setAttribute('d', outline);
    this.shadow.setAttribute('opacity', (0.32 * (1 - m)).toFixed(2));
    const skin = clamp(1 - m * 2.2); // markings and legs tuck away as she changes
    this.stripe.setAttribute('d', 'M' + spine.slice(at(0.19), at(0.87)).map(f).join('L'));
    this.stripe.setAttribute('opacity', (0.55 * skin).toFixed(2));
    this.spots.forEach((s) => {
      const i = at(s.u), t = dir(i), p = add(spine[i], [-t[1], t[0]], s.side * 7);
      s.el.setAttribute('cx', p[0].toFixed(1)); s.el.setAttribute('cy', p[1].toFixed(1));
      s.el.setAttribute('opacity', (0.42 * skin).toFixed(2));
    });

    this.updateLegs(dt, spine, dir);
    this.legEls.forEach((e) => (e.whole.parentNode as SVGGElement).setAttribute('opacity', skin.toFixed(2)));
    if (m > 0.6) this.legs.forEach((l) => { l.foot = null; l.step = null; });
    this.showDetails(dt);

    // bug hunt: the bug drifts in, the tongue takes it
    let bugAt: Point | null = null, tongue = '';
    const h = this.hunt;
    if (h) {
      h.t += dt;
      const tip = add(spine[0], headT, 13);
      h.target = h.target || add(add(spine[0], headT, 96), [0, -1], 26);
      if (h.t < 1.25) {
        const k = 1 - easeInOut(clamp(h.t / 1.05));
        bugAt = [h.target[0] + k * 150 + Math.sin(h.t * 15) * 4, h.target[1] - k * 110 + Math.cos(h.t * 12) * 4];
      } else {
        const out = clamp((h.t - 1.25) / 0.11), back = easeInOut(clamp((h.t - 1.36) / 0.2));
        const end: Point = h.t < 1.36 ? [lerp(tip[0], h.target[0], out), lerp(tip[1], h.target[1], out)] : [lerp(h.target[0], tip[0], back), lerp(h.target[1], tip[1], back)];
        if (back < 1) { tongue = 'M' + f(tip) + 'L' + f(end); bugAt = h.t < 1.36 ? h.target : end; }
        else { this.hunt = null; this.happy = 1.2; }
      }
    }
    const k = this.lick;
    if (k) {
      k.t += dt;
      const tip = add(spine[0], headT, 13), out = clamp(k.t / 0.08), back = clamp((k.t - 0.1) / 0.14);
      if (back < 1) tongue = 'M' + f(tip) + 'L' + f([lerp(tip[0], k.to[0], out * (1 - back)), lerp(tip[1], k.to[1], out * (1 - back))]);
      else { this.lick = null; this.happy = 1.1; }
    }
    this.tongue.setAttribute('d', tongue);
    this.bug.setAttribute('opacity', bugAt ? '1' : '0');
    if (bugAt) this.bug.setAttribute('transform', `translate(${f(bugAt)})`);

    this.blinkIn -= dt;
    if (this.blinkIn <= 0) { this.blink = 0.16; this.blinkIn = 2.4 + Math.random() * 2.8; }
    this.blink = Math.max(0, this.blink - dt);
    this.happy = Math.max(0, this.happy - dt);
    const lid = this.blink ? Math.max(0.1, Math.abs(this.blink - 0.08) / 0.08) : 1;
    const angle = (Math.atan2(headT[1], headT[0]) * 180) / Math.PI;
    const focus = bugAt || (this.drive ? this.drive.want : null) || (this.travel ? add(spine[0], headT, 120) : look);
    // index of the point a given distance back from the snout
    const along = (d: number) => { let i = 0; while (i < N && d > 0) { d -= len(sub(spine[i + 1], spine[i])); i++; } return i; };
    this.eyes.forEach((eye) => {
      const e = at(0.075), t = dir(e), on = add(spine[e], [-t[1], t[0]], eye.side * (WIDTH[e] - 3));
      // as an object she peeks over the top edge: both eyes outside the line, side by side
      const j = along(eye.side < 0 ? 30 : 9), pt = dir(j), peek = add(spine[j], [-pt[1], pt[0]], -10);
      const c: Point = [lerp(on[0], peek[0], m), lerp(on[1], peek[1], m)];
      eye.group.setAttribute('transform', `translate(${f(c)}) scale(${lerp(1, 0.9, m).toFixed(2)})`);
      eye.ball.setAttribute('transform', `rotate(${angle}) scale(1 ${lid}) rotate(${-angle})`);
      eye.ball.setAttribute('opacity', this.happy ? '0' : '1');
      eye.shut.setAttribute('opacity', this.happy ? '1' : '0');
      const v = focus ? sub(focus, c) : headT, k = focus ? clamp(len(v) / 70) * 3.4 : 2.4;
      eye.pupil.setAttribute('transform', `translate(${f([norm(v)[0] * k, norm(v)[1] * k])})`);
    });
    this.nostrils.forEach((el_, i) => {
      const p = add(add(spine[0], headT, 5), headN, (i ? 1 : -1) * 5);
      el_.setAttribute('cx', p[0].toFixed(1)); el_.setAttribute('cy', p[1].toFixed(1));
      el_.setAttribute('opacity', skin.toFixed(2));
    });
    if (finished) finished();
  }

  private updateLegs(dt: number, spine: Point[], dir: (i: number) => Point) {
    const REACH = 22;
    this.legs.forEach((leg, k) => {
      const i = at(leg.u), p = spine[i], t = dir(i), n: Point = [-t[1], t[0]], w = WIDTH[i];
      const hip = add(p, n, leg.side * w * 0.5);
      const rest = add(add(p, n, leg.side * (w + 20)), t, leg.front ? 16 : -14);
      if (!leg.foot) leg.foot = rest;
      const gap = len(sub(leg.foot, rest));
      if (leg.step) {
        const s = leg.step;
        s.t = Math.min(1, s.t + dt / s.duration);
        const target = add(rest, t, s.lead);
        leg.foot = [lerp(s.from[0], target[0], smooth(s.t)), lerp(s.from[1], target[1], smooth(s.t))];
        if (s.t >= 1) leg.step = null;
      } else if (dt && ((gap > 22 && !this.legs.some((o) => o.group !== leg.group && o.step)) || gap > 48)) {
        leg.step = { t: 0, from: leg.foot, duration: clamp(30 / (this.speed || 1), 0.06, 0.16), lead: this.speed > 40 ? 16 : 0 };
      }
      let reach = sub(leg.foot, hip), d = len(reach);
      if (d > REACH * 1.95) { leg.foot = add(hip, norm(reach), REACH * 1.95); reach = sub(leg.foot, hip); d = len(reach); }
      d = Math.max(d, 8);
      const u = norm(reach), mid = add(hip, u, d / 2);
      const bend = Math.sqrt(Math.max(0, REACH * REACH - (d / 2) * (d / 2)));
      const outward = add([n[0] * leg.side, n[1] * leg.side], t, leg.front ? -1 : 1);
      let perp: Point = [-u[1], u[0]];
      if (perp[0] * outward[0] + perp[1] * outward[1] < 0) perp = [-perp[0], -perp[1]];
      const knee = add(mid, perp, bend);
      const lift = leg.step ? Math.sin(Math.PI * leg.step.t) : 0;
      const e = this.legEls[k];
      const c = add(mid, perp, bend * 1.7);
      const c1: Point = [(hip[0] + c[0]) / 2, (hip[1] + c[1]) / 2], c2: Point = [(c[0] + leg.foot[0]) / 2, (c[1] + leg.foot[1]) / 2];
      e.whole.setAttribute('d', `M${f(hip)}Q${f(c)} ${f(leg.foot)}`);
      e.upper.setAttribute('d', `M${f(hip)}Q${f(c1)} ${f([(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2])}`);
      // toes fan out around the direction the foot points
      const aim = norm(add(norm(sub(leg.foot, knee)), t, leg.front ? 0.9 : -0.2));
      const base = Math.atan2(aim[1], aim[0]);
      let toes = '', pads = '';
      [-1.15, -0.38, 0.38, 1.15].forEach((a) => {
        const r = 11 * (1 - lift * 0.25);
        const tip: Point = [leg.foot![0] + Math.cos(base + a) * r, leg.foot![1] + Math.sin(base + a) * r];
        toes += `M${f(leg.foot!)}L${f(tip)}`;
        pads += `M${f([tip[0] - 3.1, tip[1]])}a3.1 3.1 0 1 0 6.2 0a3.1 3.1 0 1 0 -6.2 0`;
      });
      e.toes.setAttribute('d', toes);
      e.pads.setAttribute('d', pads);
    });
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    removeEventListener('pointermove', this.onMove);
    this.body.removeEventListener('pointerdown', this.onTap);
  }
}

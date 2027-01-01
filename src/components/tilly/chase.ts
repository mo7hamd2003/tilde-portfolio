// The footer gag. Now and then a bug scurries along the footer and Tilly shoots after it
// like lightning. The rest of the time the strip is empty.
import { Tilly } from "./engine";
import { play } from "./sound";
import { bolt, nextRunIn, type Point } from "./chase-math";

const NS = "http://www.w3.org/2000/svg";
const TRAIL = 0.22; // how long the lightning behind her lasts, seconds
const FIRST = 1.2; // seconds after the strip first comes into view

function el(tag: string, attrs: Record<string, string | number>, parent: Element) {
  const e = document.createElementNS(NS, tag) as SVGElement;
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent.appendChild(e);
  return e;
}

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const line = (pts: Point[]) => (pts.length < 2 ? "" : "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L"));

export type Chase = { run(): void; setBolt(on: boolean): void; destroy(): void };

// One visit: the bug runs in, she follows, catches it (or not), and leaves by the far side.
type Visit = { dir: 1 | -1; age: number; bug: Point; speed: number; state: "hunt" | "pause" | "leave"; caught: boolean; slips: boolean; wait: number; loud: boolean };

export function createChase(svg: SVGSVGElement, { still = false }: { still?: boolean } = {}): Chase {
  let W = 1000, H = 262;
  const size = () => {
    const scale = svg.clientWidth < 600 ? 0.27 : 0.32; // pixels per unit: how small she is
    W = Math.max(600, svg.clientWidth / scale);
    H = Math.max(240, svg.clientHeight / scale);
    svg.setAttribute("viewBox", `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
  };
  size();

  svg.textContent = "";
  const stroke = (color: string, width: number, opacity: number) =>
    el("path", { fill: "none", stroke: color, "stroke-width": width, opacity, "stroke-linecap": "round", "stroke-linejoin": "round", "pointer-events": "none" }, svg);
  // behind her: afterimages, then the bolt
  const ghosts = [0.2, 0.12, 0.06].map((o) => el("path", { fill: "#9fe02c", opacity: o, "pointer-events": "none" }, svg));
  const glow = stroke("#9fe02c", 30, 0.3), core = stroke("#fbfff0", 7, 1);

  const bugEl = el("g", {}, svg);
  const wings = [-1, 1].map((s) => el("ellipse", { cx: -3, cy: s * 8, rx: 8, ry: 5, fill: "#fff", opacity: 0.75 }, bugEl));
  el("ellipse", { rx: 11, ry: 8, fill: "#ff6b4a" }, bugEl);
  el("circle", { cx: 11, r: 5, fill: "#141619", stroke: "#ff6b4a", "stroke-width": 1.5 }, bugEl);
  el("path", { d: "M-10 0H8M-22-6H-34M-24 5H-40", stroke: "#ff9a80", "stroke-width": 1.8, "stroke-linecap": "round" }, bugEl);

  const body = el("g", { style: "cursor:pointer" }, svg) as SVGGElement;
  const tilly = new Tilly(body, { still, manual: true });
  const burst = stroke("#fbfff0", 8, 0);

  let visit: Visit | null = null, countdown = FIRST, dir: 1 | -1 = 1;
  let clock = 0, raf = 0, last = 0, visible = false, boltOn = true, flicker = 0;
  let trail: { p: Point; t: number }[] = [], shapes: { d: string; t: number }[] = [];
  let struck: { at: Point; t: number } | null = null;

  const speed = () => Math.max(850, W * 0.34); // fast, but slow enough to see her ripple
  const hide = () => {
    body.setAttribute("display", "none");
    bugEl.setAttribute("display", "none");
    [core, glow, ...ghosts].forEach((p) => p.setAttribute("d", ""));
    trail = []; shapes = [];
  };

  const start = (from: 1 | -1, loud: boolean) => {
    dir = from;
    const edge = dir > 0 ? -50 : W + 50;
    tilly.roam([edge, H / 2], dir);
    visit = { dir, age: 0, bug: [dir > 0 ? -20 : W + 20, H / 2 + rand(-18, 18)], speed: W * 0.19, state: "hunt", caught: false, slips: Math.random() < 0.25, wait: 0, loud };
  };

  const drawBug = (v: Visit) => {
    bugEl.setAttribute("display", v.caught ? "none" : "inline");
    const wobble = Math.sin(clock * 30) * 7;
    bugEl.setAttribute("transform", `translate(${v.bug[0].toFixed(1)} ${(v.bug[1] + wobble).toFixed(1)}) scale(${1.9 * v.dir} 1.9) rotate(${(wobble * 1.5).toFixed(0)})`);
    wings.forEach((w, i) => w.setAttribute("ry", String(3 + Math.abs(Math.sin(clock * 55 + i)) * 3)));
  };

  const drawLightning = (dt: number) => {
    const { tail } = tilly.ends();
    trail = trail.filter((s) => clock - s.t < TRAIL);
    shapes = shapes.filter((s) => clock - s.t < 0.12);
    if (tilly.speedNow > 500) { trail.unshift({ p: tail, t: clock }); shapes.unshift({ d: tilly.outline(), t: clock }); }

    // re-drawn a few times a second, so it crackles
    flicker -= dt;
    if (flicker <= 0 || trail.length < 2) {
      flicker = 0.05;
      // it starts a little way off, so her tail stays her own
      const path = line(boltOn ? bolt(trail.map((s) => s.p).filter((p) => dist(p, tail) > 70), 55, 24) : []);
      core.setAttribute("d", path);
      glow.setAttribute("d", path);
    }
    ghosts.forEach((g, i) => g.setAttribute("d", shapes[(i + 1) * 2]?.d ?? ""));
  };

  const drawBurst = (dt: number) => {
    if (!struck) return;
    struck.t += dt;
    const u = struck.t / 0.4;
    if (u >= 1) { struck = null; burst.setAttribute("opacity", "0"); return; }
    const [x, y] = struck.at;
    burst.setAttribute("opacity", (1 - u).toFixed(2));
    burst.setAttribute("d", Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2, from = 30 + u * 60;
      return line(bolt([[x + Math.cos(a) * from, y + Math.sin(a) * from], [x + Math.cos(a) * (from + 44), y + Math.sin(a) * (from + 44)]], 18, 9));
    }).join(""));
  };

  const advance = (v: Visit, dt: number) => {
    v.age += dt;
    const { mouth, tail } = tilly.ends();
    const ahead = (v.bug[0] - mouth[0]) * v.dir; // how far in front of her the bug is
    if (!v.caught) v.bug = [v.bug[0] + v.speed * v.dir * dt, v.bug[1]];

    if (v.state === "hunt") {
      // the bug gets a head start
      if (v.age < 0.55) tilly.sprint(0, v.bug);
      else {
        if (v.age - dt < 0.55 && v.loud) play("zap");
        tilly.sprint(speed(), v.bug);
        const onStage = v.bug[0] > W * 0.12 && v.bug[0] < W * 0.88;
        if (v.slips && ahead < 260 && onStage) { v.speed = speed() * 1.15; v.state = "leave"; }
        else if (!v.slips && ahead < 80 && onStage) {
          tilly.snap(v.bug);
          struck = { at: v.bug, t: 0 };
          if (v.loud) play("snap");
          v.caught = true;
          v.state = "pause";
          v.wait = 0.9;
        }
      }
    } else if (v.state === "pause") {
      // she stops to enjoy it
      tilly.sprint(0, null);
      v.wait -= dt;
      if (v.wait <= 0) v.state = "leave";
    } else tilly.sprint(speed(), v.caught ? null : v.bug);

    tilly.update(dt);
    if (v.state === "hunt" && v.age < 0.55) body.setAttribute("display", "none");
    else body.removeAttribute("display");
    drawBug(v);
    drawLightning(dt);

    // gone once her tail is past the far edge (or, whatever happens, after a while)
    const out = v.dir > 0 ? tail[0] > W + 60 : tail[0] < -60;
    if ((out && v.state === "leave") || v.age > 12) {
      visit = null;
      countdown = nextRunIn();
      hide();
    }
  };

  const step = (dt: number) => {
    clock += dt;
    if (visit) advance(visit, dt);
    else {
      countdown -= dt;
      // she comes from alternate sides
      if (countdown <= 0) start(dir > 0 ? -1 : 1, false);
    }
    drawBurst(dt);
  };

  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    step(dt);
    raf = requestAnimationFrame(tick);
  };
  const run = (on: boolean) => {
    cancelAnimationFrame(raf);
    if (on && !still) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };

  // reduced motion: she just sits there
  const pose = () => {
    hide();
    tilly.roam([W - 140, H / 2], 1);
    body.removeAttribute("display");
  };

  // a visitor can call her over; only those visits make noise
  const call = (from: 1 | -1) => {
    if (!still && !visit) start(from, true);
  };

  const onDown = (e: PointerEvent) => {
    if (body.contains(e.target as Node)) {
      tilly.cheer();
      play("chirp");
      return;
    }
    const box = svg.getBoundingClientRect();
    call(e.clientX < box.left + box.width / 2 ? 1 : -1);
  };
  svg.addEventListener("pointerdown", onDown);

  const onResize = () => {
    size();
    if (still) pose();
  };
  addEventListener("resize", onResize);

  const watcher = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    run(visible);
  });
  watcher.observe(svg);

  if (still) pose();
  else hide();

  return {
    run: () => call(dir > 0 ? -1 : 1),
    setBolt(on: boolean) { boltOn = on; },
    destroy() {
      run(false);
      watcher.disconnect();
      removeEventListener("resize", onResize);
      svg.removeEventListener("pointerdown", onDown);
      tilly.destroy();
    },
  };
}

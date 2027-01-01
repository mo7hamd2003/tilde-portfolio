// The footer gag: Tilly hunts a bug in the dark, lighting it with a torch held in her tail.
import { Tilly } from "./engine";
import { play } from "./sound";
import type { Point } from "./chase-math";

const NS = "http://www.w3.org/2000/svg";
// things hiding in the dark, seen only by torchlight
const SCRAPS = ["// TODO", "undefined", "NaN", "404", "null", "<<<<<<< HEAD", "works on my machine", "off by one", "segfault", "console.log(x)", "// why?", "git push -f", "NullReference", "// temporary", "it compiled", "HTTP 500", "cache?", "v2_final_FINAL"];

function el(tag: string, attrs: Record<string, string | number>, parent: Element) {
  const e = document.createElementNS(NS, tag) as SVGElement;
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent.appendChild(e);
  return e;
}

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export type Chase = { help(): void; destroy(): void };

export function createChase(svg: SVGSVGElement, { still = false, onCatch }: { still?: boolean; onCatch?: (total: number) => void } = {}): Chase {
  let W = 1000, H = 340;
  const size = () => {
    const scale = svg.clientWidth < 600 ? 0.42 : 0.6;
    W = Math.max(600, svg.clientWidth / scale);
    H = Math.max(260, svg.clientHeight / scale);
    svg.setAttribute("viewBox", `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
  };
  size();

  svg.textContent = "";
  const defs = el("defs", {}, svg);
  const fade = el("linearGradient", { id: "tt-beam", gradientUnits: "userSpaceOnUse" }, defs);
  el("stop", { offset: 0, "stop-color": "#eaffb8", "stop-opacity": 0.5 }, fade);
  el("stop", { offset: 1, "stop-color": "#eaffb8", "stop-opacity": 0 }, fade);
  const halo = el("radialGradient", { id: "tt-spot" }, defs);
  el("stop", { offset: 0, "stop-color": "#eaffb8", "stop-opacity": 0.3 }, halo);
  el("stop", { offset: 1, "stop-color": "#eaffb8", "stop-opacity": 0 }, halo);
  const mask = el("mask", { id: "tt-torch", maskUnits: "userSpaceOnUse", x: -2000, y: -2000, width: 9000, height: 5000 }, defs);
  const maskCone = el("path", { fill: "#fff" }, mask);
  const maskSpot = el("circle", { r: 90, fill: "#fff" }, mask);

  const dark = el("g", { mask: "url(#tt-torch)", "pointer-events": "none" }, svg);
  const scraps = SCRAPS.map((s) => {
    const t = el("text", { fill: "#9fe02c", opacity: 0.75, "font-family": "ui-monospace, Consolas, monospace", "font-size": 22 }, dark);
    t.textContent = s;
    return t;
  });
  // three rows; fewer columns on narrow strips, so the words don't run into each other
  const scatter = () => {
    const cols = W < 1500 ? 3 : 6, cell = W / cols;
    scraps.forEach((t, i) => {
      t.setAttribute("display", i < cols * 3 ? "inline" : "none");
      t.setAttribute("x", String((i % cols) * cell + rand(10, Math.max(11, cell - 250))));
      t.setAttribute("y", String([0.16, 0.52, 0.9][Math.floor(i / cols) % 3] * H + rand(-12, 12)));
    });
  };
  scatter();

  const cone = el("path", { fill: "url(#tt-beam)", "pointer-events": "none" }, svg);
  const spot = el("circle", { r: 95, fill: "url(#tt-spot)", "pointer-events": "none" }, svg);
  const bugEl = el("g", { style: "cursor:pointer" }, svg);
  el("circle", { r: 34, fill: "transparent" }, bugEl);
  const wings = [-1, 1].map((s) => el("ellipse", { cx: -3, cy: s * 8, rx: 8, ry: 5, fill: "#fff", opacity: 0.75 }, bugEl));
  el("ellipse", { rx: 11, ry: 8, fill: "#ff6b4a" }, bugEl);
  el("circle", { cx: 11, r: 5, fill: "#141619", stroke: "#ff6b4a", "stroke-width": 1.5 }, bugEl);
  el("path", { d: "M-10 0H8", stroke: "#141619", "stroke-width": 1.6 }, bugEl);

  const body = el("g", {}, svg) as SVGGElement;
  const tilly = new Tilly(body, { still, manual: true });
  const torch = el("g", { "pointer-events": "none" }, svg);
  el("rect", { x: -20, y: -8, width: 26, height: 16, rx: 5, fill: "#3a3f46" }, torch);
  el("path", { d: "M5 -9L18 -13V13L5 9Z", fill: "#b9bec5" }, torch);
  el("ellipse", { cx: 18, cy: 0, rx: 3.5, ry: 12, fill: "#f4ffd6" }, torch);

  const low = () => H * 0.5, high = () => H * 0.72, mid = () => H * 0.61;
  const bug = { at: [W * 0.7, H * 0.66] as Point, goal: [W * 0.85, H * 0.55] as Point, angle: 0, age: 0, dash: 0, gone: 0 };
  let total = 0, engaged = false, clock = 0, raf = 0, last = 0, visible = true;
  tilly.roam([Math.min(W * 0.42, 460), H * 0.66], 0);

  // a new place for the bug to run to, away from her
  const flee = () => {
    const head = tilly.ends().mouth;
    const side = head[0] < W / 2 ? rand(0.6, 0.92) : rand(0.08, 0.4);
    bug.goal = [W * side, rand(low(), high())];
  };

  const draw = () => {
    const { tail, aim } = tilly.ends();
    const alive = bug.gone <= 0;
    const to: Point = alive ? bug.at : [tail[0] + aim[0] * 300, tail[1] + 120];
    const angle = Math.atan2(to[1] - tail[1], to[0] - tail[0]);
    const lens: Point = [tail[0] + Math.cos(angle) * 18, tail[1] + Math.sin(angle) * 18];
    const length = dist(lens, to) + 90, half = 0.2;
    const edge = (a: number) => `${(lens[0] + Math.cos(a) * length).toFixed(1)} ${(lens[1] + Math.sin(a) * length).toFixed(1)}`;
    const d = `M${lens[0].toFixed(1)} ${lens[1].toFixed(1)}L${edge(angle - half)}Q${edge(angle)} ${edge(angle + half)}Z`;
    cone.setAttribute("d", d);
    maskCone.setAttribute("d", d);
    fade.setAttribute("x1", String(lens[0])); fade.setAttribute("y1", String(lens[1]));
    fade.setAttribute("x2", String(lens[0] + Math.cos(angle) * length)); fade.setAttribute("y2", String(lens[1] + Math.sin(angle) * length));
    for (const c of [spot, maskSpot]) { c.setAttribute("cx", String(to[0])); c.setAttribute("cy", String(to[1])); }
    torch.setAttribute("transform", `translate(${tail[0].toFixed(1)} ${tail[1].toFixed(1)}) rotate(${((angle * 180) / Math.PI).toFixed(1)})`);
    bugEl.setAttribute("display", alive ? "inline" : "none");
    bugEl.setAttribute("transform", `translate(${bug.at[0].toFixed(1)} ${bug.at[1].toFixed(1)}) rotate(${((bug.angle * 180) / Math.PI).toFixed(0)})`);
    wings.forEach((w, i) => w.setAttribute("ry", String(3 + Math.abs(Math.sin(clock * 38 + i)) * 3)));
  };

  const step = (dt: number) => {
    clock += dt;
    if (bug.gone > 0) {
      bug.gone -= dt;
      tilly.follow(null);
      if (bug.gone <= 0) {
        // the next one scuttles in from the far side
        bug.at = [tilly.ends().mouth[0] < W / 2 ? W + 30 : -30, rand(low(), high())];
        bug.age = 0;
        flee();
      }
    } else {
      bug.age += dt;
      bug.dash = Math.max(0, bug.dash - dt);
      const head = tilly.ends().mouth;
      const tired = bug.age > 7;
      const gap = dist(bug.at, head);
      if (!tired && (gap < 120 || dist(bug.at, bug.goal) < 12)) { if (gap < 120) bug.dash = 0.6; flee(); }
      const speed = bug.dash > 0 ? 430 : tired ? 40 : 120;
      const dx = bug.goal[0] - bug.at[0], dy = bug.goal[1] - bug.at[1], left = Math.hypot(dx, dy);
      if (left > 2) {
        const move = Math.min(left, speed * dt);
        bug.angle = Math.atan2(dy, dx) + Math.sin(clock * 17) * 0.25;
        bug.at = [bug.at[0] + (dx / left) * move, bug.at[1] + (dy / left) * move];
      }
      tilly.follow(bug.at, mid());
      if (gap < 48 && bug.at[0] > 0 && bug.at[0] < W) {
        tilly.snap(bug.at);
        bug.gone = 1.6;
        onCatch?.(++total);
        if (engaged) play("snap");
      }
    }
    tilly.update(dt);
    draw();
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

  const help = () => { engaged = true; bug.age = 99; bug.dash = 0; bug.goal = bug.at; };

  const onDown = (e: PointerEvent) => {
    engaged = true;
    const p = tilly.toStage([e.clientX, e.clientY]);
    if (bugEl.contains(e.target as Node)) { bug.dash = 0.7; bug.age = Math.max(0, bug.age - 2); flee(); play("blip"); }
    else if (body.contains(e.target as Node)) { tilly.cheer(); play("chirp"); }
    else if (p && bug.gone <= 0 && bug.age <= 7) { bug.goal = [p[0], Math.min(high(), Math.max(low(), p[1]))]; play("blip"); }
  };
  svg.addEventListener("pointerdown", onDown);

  const onResize = () => { size(); scatter(); if (still) draw(); };
  addEventListener("resize", onResize);

  const watcher = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    run(visible);
  });
  watcher.observe(svg);

  draw();
  run(true);

  return {
    help,
    destroy() {
      run(false);
      watcher.disconnect();
      removeEventListener("resize", onResize);
      svg.removeEventListener("pointerdown", onDown);
      tilly.destroy();
    },
  };
}

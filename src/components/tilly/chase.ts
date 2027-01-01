// The footer gag: a bug runs for its life and Tilly strikes after it like lightning.
import { Tilly } from "./engine";
import { play } from "./sound";
import { bolt, type Point } from "./chase-math";

const NS = "http://www.w3.org/2000/svg";
const DASH = 1150; // her top speed, units a second
const TRAIL = 0.32; // how long the lightning behind her lasts, seconds

function el(tag: string, attrs: Record<string, string | number>, parent: Element) {
  const e = document.createElementNS(NS, tag) as SVGElement;
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent.appendChild(e);
  return e;
}

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const line = (pts: Point[]) => (pts.length < 2 ? "" : "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L"));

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
  const low = () => H * 0.34, high = () => H * 0.72, mid = () => H * 0.53;

  svg.textContent = "";
  const stroke = (color: string, width: number, opacity: number) =>
    el("path", { fill: "none", stroke: color, "stroke-width": width, opacity, "stroke-linecap": "round", "stroke-linejoin": "round", "pointer-events": "none" }, svg);
  // behind her: afterimages, then the bolt
  const ghosts = [0.2, 0.12, 0.06].map((o) => el("path", { fill: "#9fe02c", opacity: o, "pointer-events": "none" }, svg));
  const glow = stroke("#9fe02c", 22, 0.34), core = stroke("#fbfff0", 3.5, 1), forks = stroke("#d6ff85", 2, 0.8);
  const speedLines = stroke("#ff9a80", 3, 0.6);

  const bugEl = el("g", { style: "cursor:pointer" }, svg);
  el("circle", { r: 34, fill: "transparent" }, bugEl);
  const wings = [-1, 1].map((s) => el("ellipse", { cx: -3, cy: s * 8, rx: 8, ry: 5, fill: "#fff", opacity: 0.75 }, bugEl));
  el("ellipse", { rx: 11, ry: 8, fill: "#ff6b4a" }, bugEl);
  el("circle", { cx: 11, r: 5, fill: "#141619", stroke: "#ff6b4a", "stroke-width": 1.5 }, bugEl);
  el("path", { d: "M-10 0H8", stroke: "#141619", "stroke-width": 1.6 }, bugEl);

  const body = el("g", {}, svg) as SVGGElement;
  const tilly = new Tilly(body, { still, manual: true });
  // the light at the tip of her tail, and the burst when she catches one
  const halo = el("circle", { r: 13, fill: "#eaffb8", "pointer-events": "none" }, svg);
  const sparks = stroke("#fbfff0", 2.2, 1);
  const burst = stroke("#fbfff0", 4, 0);

  const bug = { at: [W * 0.72, mid()] as Point, goal: [W * 0.72, mid()] as Point, angle: 0, dash: 0, gone: 0, escapes: 2 };
  let total = 0, engaged = false, clock = 0, raf = 0, last = 0, visible = true;
  let striking = false, timer = 0.8; // waiting to pounce, or how long she has been at it
  let trail: { p: Point; t: number }[] = [], shapes: { d: string; t: number }[] = [];
  let flicker = 0, struck: { at: Point; t: number } | null = null;
  // a still picture needs room for the whole bolt behind her
  tilly.roam([still ? W * 0.62 : Math.min(W * 0.4, 460), mid()], 0);
  if (still) bug.at = [W * 0.85, mid()];

  const strike = () => {
    if (striking || bug.gone > 0) return;
    striking = true;
    timer = 0;
    if (engaged) play("zap");
  };
  const wait = (seconds: number) => { striking = false; timer = seconds; };
  // somewhere far from her for the bug to bolt to
  const flee = () => {
    const head = tilly.ends().mouth;
    const x = head[0] < W / 2 ? rand(0.66, 0.9) : rand(0.1, 0.34);
    bug.goal = [W * x, rand(low(), high())];
    bug.dash = 0.6;
  };

  const drawBug = () => {
    bugEl.setAttribute("display", bug.gone > 0 ? "none" : "inline");
    bugEl.setAttribute("transform", `translate(${bug.at[0].toFixed(1)} ${bug.at[1].toFixed(1)}) rotate(${((bug.angle * 180) / Math.PI).toFixed(0)})`);
    wings.forEach((w, i) => w.setAttribute("ry", String(3 + Math.abs(Math.sin(clock * (bug.dash > 0 ? 60 : 30) + i)) * 3)));
    const back: Point = [Math.cos(bug.angle), Math.sin(bug.angle)];
    speedLines.setAttribute("d", bug.dash > 0 && bug.gone <= 0 ? [-9, 0, 9].map((o, i) => {
      const from: Point = [bug.at[0] - back[0] * 18 - back[1] * o, bug.at[1] - back[1] * 18 + back[0] * o];
      return line([from, [from[0] - back[0] * (i === 1 ? 34 : 22), from[1] - back[1] * (i === 1 ? 34 : 22)]]);
    }).join("") : "");
  };

  const drawLightning = (dt: number) => {
    const { tail, aim } = tilly.ends();
    const fast = tilly.speedNow > 320;
    trail = trail.filter((s) => clock - s.t < TRAIL);
    shapes = shapes.filter((s) => clock - s.t < 0.15);
    if (fast) { trail.unshift({ p: tail, t: clock }); shapes.unshift({ d: tilly.outline(), t: clock }); }

    // re-drawn a few times a second, so it crackles
    flicker -= dt;
    if (flicker <= 0) {
      flicker = 0.05;
      const path = bolt(trail.map((s) => s.p), 30, 15);
      core.setAttribute("d", line(path));
      glow.setAttribute("d", line(path));
      forks.setAttribute("d", path.slice(1, -1).filter((_, i) => i % 3 === 1).map((p) => {
        const a = rand(0, Math.PI * 2), q: Point = [p[0] + Math.cos(a) * 16, p[1] + Math.sin(a) * 16];
        return line([p, q, [q[0] + Math.cos(a + 1.1) * 12, q[1] + Math.sin(a + 1.1) * 12]]);
      }).join(""));
      const angle = Math.atan2(aim[1], aim[0]), reach = fast ? 26 : 13;
      sparks.setAttribute("d", [-1.2, 0, 1.2].map((o) => {
        const a = angle + o + rand(-0.35, 0.35);
        const end: Point = [tail[0] + Math.cos(a) * reach, tail[1] + Math.sin(a) * reach];
        return line(bolt([tail, end], reach / 2.2, 5));
      }).join(""));
    }
    halo.setAttribute("cx", tail[0].toFixed(1));
    halo.setAttribute("cy", tail[1].toFixed(1));
    halo.setAttribute("opacity", (fast ? 0.5 : 0.16 + Math.random() * 0.1).toFixed(2));
    ghosts.forEach((g, i) => g.setAttribute("d", shapes[(i + 1) * 2]?.d ?? ""));
    if (trail.length < 2) [core, glow, forks].forEach((p) => p.setAttribute("d", ""));

    if (struck) {
      struck.t += dt;
      const u = struck.t / 0.4;
      if (u >= 1) { struck = null; burst.setAttribute("opacity", "0"); }
      else {
        const [x, y] = struck.at;
        burst.setAttribute("opacity", (1 - u).toFixed(2));
        burst.setAttribute("d", Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2, from = 18 + u * 40;
          return line(bolt([[x + Math.cos(a) * from, y + Math.sin(a) * from], [x + Math.cos(a) * (from + 30), y + Math.sin(a) * (from + 30)]], 12, 6));
        }).join(""));
      }
    }
  };

  const step = (dt: number) => {
    clock += dt;
    const head = tilly.ends().mouth;
    if (bug.gone > 0) {
      bug.gone -= dt;
      tilly.follow(null);
      if (bug.gone <= 0) {
        // the next one scuttles in from the far side
        bug.at = [head[0] < W / 2 ? W + 30 : -30, rand(low(), high())];
        bug.escapes = Math.random() < 0.5 ? 1 : 2;
        flee();
        wait(0.7);
      }
    } else {
      bug.dash = Math.max(0, bug.dash - dt);
      const gap = dist(bug.at, head);
      const dx = bug.goal[0] - bug.at[0], dy = bug.goal[1] - bug.at[1], left = Math.hypot(dx, dy);
      if (left > 2) {
        const move = Math.min(left, (bug.dash > 0 ? 900 : 55) * dt);
        bug.angle = Math.atan2(dy, dx) + Math.sin(clock * 19) * 0.22;
        bug.at = [bug.at[0] + (dx / left) * move, bug.at[1] + (dy / left) * move];
      } else if (bug.dash <= 0) {
        // pottering about until something happens
        bug.goal = [Math.max(W * 0.06, Math.min(W * 0.94, bug.at[0] + rand(-90, 90))), rand(low(), high())];
      }

      if (striking) {
        timer += dt;
        tilly.follow(bug.at, DASH, mid());
        if (gap < 190 && bug.escapes > 0 && bug.dash <= 0) {
          // it sees her coming and is gone
          bug.escapes--;
          flee();
        } else if (gap < 62 && bug.at[0] > 0 && bug.at[0] < W) {
          tilly.snap(bug.at);
          struck = { at: bug.at, t: 0 };
          bug.gone = 1.2;
          wait(1.2);
          onCatch?.(++total);
          if (engaged) play("snap");
        }
        // she overshot or lost it: stop and take aim again
        if (striking && timer > 0.7 && (bug.dash > 0.25 || timer > 2)) wait(rand(0.45, 0.9));
      } else {
        tilly.follow(bug.at, 0, mid());
        timer -= dt;
        if (timer <= 0 && bug.at[0] > 20 && bug.at[0] < W - 20) strike();
      }
    }
    tilly.update(dt);
    drawBug();
    drawLightning(dt);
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
  // reduced motion: one picture, with a bolt behind her
  const pose = () => {
    const { tail } = tilly.ends();
    const path = line(bolt([tail, [tail[0] - 190, tail[1]]], 30, 15, () => 0.8));
    core.setAttribute("d", path);
    glow.setAttribute("d", path);
    halo.setAttribute("cx", String(tail[0])); halo.setAttribute("cy", String(tail[1])); halo.setAttribute("opacity", "0.3");
    drawBug();
  };

  const help = () => { engaged = true; bug.escapes = 0; strike(); };

  const onDown = (e: PointerEvent) => {
    engaged = true;
    if (still) return;
    const target = e.target as Node;
    if (body.contains(target)) { tilly.cheer(); play("chirp"); return; }
    if (bug.gone > 0) return;
    if (bugEl.contains(target)) flee();
    else {
      const p = tilly.toStage([e.clientX, e.clientY]);
      if (!p) return;
      bug.goal = [p[0], Math.min(high(), Math.max(low(), p[1]))];
      bug.dash = 0.6;
    }
    strike();
  };
  svg.addEventListener("pointerdown", onDown);

  const onResize = () => { size(); if (still) pose(); };
  addEventListener("resize", onResize);

  const watcher = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    run(visible);
  });
  watcher.observe(svg);

  if (still) pose(); else step(0);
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

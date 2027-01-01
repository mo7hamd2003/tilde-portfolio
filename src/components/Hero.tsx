"use client";
import { useEffect, useRef, useState } from "react";
import { hero, stack } from "@/content/site";
import { rotatorOffset } from "@/lib/content";

function Rotator({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2200);
    return () => clearInterval(t);
  }, [words.length]);
  return (
    <span className="rotator text-lime" aria-live="polite">
      {words.map((w, n) => (
        <span
          key={w}
          aria-hidden={n !== i}
          style={{
            transform: `translateY(${rotatorOffset(n, i, words.length)}%)`,
            opacity: n === i ? 1 : 0,
          }}
        >
          {w}
        </span>
      ))}
    </span>
  );
}

// The tilde: a wave that the pointer bends. Drawn on canvas at device pixel ratio.
function TildeWave() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, t = 0;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      pointer.ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    };
    window.addEventListener("pointermove", move, { passive: true });

    const draw = () => {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      ctx.clearRect(0, 0, w, h);

      // grid
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke();
      }

      const amp = h * (0.16 + 0.14 * (1 - pointer.y));
      const pad = w * 0.1;
      const lines = [
        { a: 0.35, width: 2, alpha: 0.25, phase: 1.4 },
        { a: 0.6, width: 2, alpha: 0.4, phase: 0.7 },
        { a: 1, width: Math.max(10, w * 0.028), alpha: 1, phase: 0 },
      ];
      for (const l of lines) {
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const p = i / 120;
          const x = pad + p * (w - pad * 2);
          const bend = Math.exp(-((p - pointer.x) ** 2) / 0.04) * 0.35;
          const y = h / 2 - Math.sin(p * Math.PI * 2 + t * 0.8 + l.phase) * amp * l.a * (1 + bend);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(139,207,26,${l.alpha})`;
        ctx.lineWidth = l.width;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      if (!reduce) t += 0.016;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} className="block h-full w-full" aria-hidden="true" />;
}

const cmds = ["design --with-intent", "build --to-last", "ship"];

function Terminal() {
  const [line, setLine] = useState(0);
  const [chars, setChars] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLine(cmds.length);
      return;
    }
    if (line >= cmds.length) return;
    const t = setTimeout(
      () => {
        if (chars < cmds[line].length) setChars((c) => c + 1);
        else {
          setLine((l) => l + 1);
          setChars(0);
        }
      },
      chars < cmds[line].length ? 55 : 450,
    );
    return () => clearTimeout(t);
  }, [line, chars]);
  return (
    <div className="font-mono text-[13px] leading-6 text-white/70">
      {cmds.map((c, i) => (
        <div key={c} className={i > line ? "opacity-0" : ""}>
          <span className="text-lime">$</span> {i < line ? c : i === line ? c.slice(0, chars) : c}
          {i === line && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-lime" />}
          {i < line && <span className="ml-2 text-lime/70">✓</span>}
        </div>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="noise relative overflow-hidden pt-32 pb-10 sm:pt-40">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          <p className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-1.5 text-sm text-white/75">
            <span className="size-2 rounded-full bg-lime shadow-[0_0_0_4px_rgb(139_207_26/0.2)]" />
            {hero.eyebrow} · taking new projects
          </p>
          <h1 className="text-[clamp(2.3rem,8vw,4.1rem)] lg:text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.02] font-bold tracking-tight">
            {hero.title[0]}
            <br />
            {hero.title[1]}
          </h1>
          <p className="mt-6 text-xl text-white/80 sm:text-2xl">
            We build <Rotator words={hero.rotating} />
          </p>
          <p className="mt-6 max-w-xl text-lg text-white/65">{hero.lead}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={hero.primary.href}
              className="group inline-flex items-center gap-2 rounded-full bg-lime px-7 py-4 font-semibold text-ink transition hover:bg-lime-2"
            >
              {hero.primary.label}
              <span className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
            </a>
            <a
              href={hero.secondary.href}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 font-semibold transition hover:border-white/50 hover:bg-white/5"
            >
              {hero.secondary.label}
            </a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[15px] text-white/70">
            {hero.points.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="text-lime">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-2 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 font-mono text-xs text-white/50">
            <span>FIG. 01 · THE TILDE</span>
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-lime" />
            </span>
          </div>
          <div className="aspect-[5/3]">
            <TildeWave />
          </div>
          <div className="flex items-end justify-between gap-4 border-t border-white/10 px-5 py-4">
            <Terminal />
            <span className="hidden font-mono text-xs text-white/35 sm:block">move your pointer</span>
          </div>
        </figure>
      </div>

      <div className="mx-auto mt-20 max-w-7xl px-5 sm:px-8">
        <p className="mb-5 text-sm text-white/50">Built with the tools we use every day</p>
        <div className="marquee overflow-hidden">
          <div className="marquee-track gap-3">
            {[...stack, ...stack].map((s, i) => (
              <span
                key={i}
                aria-hidden={i >= stack.length}
                className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 font-mono text-sm whitespace-nowrap text-white/70"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

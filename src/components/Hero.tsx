"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { hero, onboarding, stack } from "@/content/site";
import { rotatorOffset } from "@/lib/content";
import { TillySpot } from "./TillySpot";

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

export function Hero() {
  return (
    <section id="top" className="noise relative overflow-hidden pt-24 pb-10 sm:pt-40">
      <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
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
            <Link
              href={hero.primary.href}
              className="group inline-flex items-center gap-2 rounded-full bg-lime px-7 py-4 font-semibold text-ink transition hover:bg-lime-2"
            >
              {hero.primary.label}
              <span className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
            </Link>
            <Link
              href={hero.secondary.href}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 font-semibold transition hover:border-white/50 hover:bg-white/5"
            >
              {hero.secondary.label}
            </Link>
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

        <TillySpot label={onboarding.mascot} className="h-36 w-full max-lg:order-first sm:h-64 lg:h-96" />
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

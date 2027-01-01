"use client";
import type { MouseEvent } from "react";
import { values, team } from "@/content/site";
import { Reveal } from "./Reveal";

export const trackGlow = (e: MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

export function About() {
  return (
    <section className="py-10 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">What we value</h2>

        <div className="swipe grid gap-4 md:grid-cols-3">
          {values.map((v, i) => (
            <Reveal key={v.name} delay={i * 80}>
              <div onMouseMove={trackGlow} className="glow h-full rounded-3xl border border-white/10 bg-ink-2 p-7">
                <span className="font-mono text-sm text-lime">→ 0{i + 1}</span>
                <h3 className="mt-4 text-xl font-bold">{v.name}</h3>
                <p className="mt-2 text-white/65">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 sm:mt-16">
          <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">The team</h2>
          <div className="swipe grid gap-4 md:grid-cols-3">
            {team.map((m) => (
              <a
                key={m.name}
                href={m.link}
                target="_blank"
                rel="noopener noreferrer"
                onMouseMove={trackGlow}
                className="glow group flex flex-col rounded-3xl border border-white/10 p-7 transition hover:-translate-y-1 hover:border-lime/50"
              >
                <span className="grid size-14 place-items-center rounded-2xl bg-lime text-xl font-bold text-ink" aria-hidden="true">
                  {m.name.split(" ").map((w) => w[0]).join("")}
                </span>
                <span className="mt-5 text-xl font-bold">{m.name}</span>
                <span className="text-lime">{m.role}</span>
                <span className="mt-3 text-white/65">{m.text}</span>
                <span className="mt-5 flex flex-wrap gap-1.5">
                  {m.skills.map((s) => (
                    <span key={s} className="rounded-full bg-white/[0.06] px-2.5 py-1 font-mono text-xs text-white/70">{s}</span>
                  ))}
                </span>
                <span className="mt-6 text-sm text-white/50 transition group-hover:text-lime">View portfolio ↗</span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

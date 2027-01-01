"use client";
import { useEffect, useRef, useState } from "react";
import { services, projects } from "@/content/site";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";
import { hasPlaceholder } from "@/lib/content";

export function Services() {
  const [active, setActive] = useState(services[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const on = (e: Event) => setActive((e as CustomEvent<string>).detail);
    window.addEventListener("tt:service", on);
    return () => window.removeEventListener("tt:service", on);
  }, []);

  const s = services.find((x) => x.id === active)!;
  const idx = services.indexOf(s);
  const project = projects.find((p) => p.id === s.project);

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (idx + d + services.length) % services.length;
    setActive(services[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <section id="services" className="py-14 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead
          kicker="services"
          title="Digital solutions, built with intention."
          lead="We turn your ideas and business needs into carefully designed, reliable digital products. Pick a service to see what you get."
        />

        <Reveal className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <div role="tablist" aria-label="Services" aria-orientation="vertical" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0" onKeyDown={onKey}>
            {services.map((x, n) => (
              <button
                key={x.id}
                ref={(el) => { tabs.current[n] = el; }}
                role="tab"
                id={`tab-${x.id}`}
                aria-selected={x.id === active}
                aria-controls="service-panel"
                tabIndex={x.id === active ? 0 : -1}
                onClick={() => setActive(x.id)}
                className={`group flex shrink-0 items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition lg:w-full ${
                  x.id === active ? "border-lime bg-lime/10" : "border-white/10 hover:border-white/30"
                }`}
              >
                <span className="flex items-center gap-4">
                  <span className={`font-mono text-sm ${x.id === active ? "text-lime" : "text-white/40"}`}>0{n + 1}</span>
                  <span className="font-semibold whitespace-nowrap">{x.name}</span>
                </span>
                <span className={`hidden transition lg:inline ${x.id === active ? "translate-x-0 text-lime" : "-translate-x-1 text-white/30"}`}>→</span>
              </button>
            ))}
          </div>

          <div
            id="service-panel"
            role="tabpanel"
            aria-labelledby={`tab-${s.id}`}
            key={s.id}
            className="animate-[fadeUp_.45s_ease] rounded-3xl border border-white/10 bg-ink-2 p-7 sm:p-10"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-3xl font-bold sm:text-4xl">{s.name}</h3>
                <p className="mt-3 max-w-xl text-lg text-white/70">{s.summary}</p>
              </div>
              {!hasPlaceholder(s.timeline) && (
                <span className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/70">
                  Timeline: {s.timeline}
                </span>
              )}
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-2">
              <div>
                <p className="mb-4 text-sm font-semibold tracking-wide text-white/50">What you get</p>
                <ul className="space-y-3">
                  {s.includes.map((it) => (
                    <li key={it} className="flex gap-3">
                      <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-lime text-xs font-bold text-ink">✓</span>
                      <span className="text-white/85">{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-6">
                <div className="rounded-2xl bg-white/[0.04] p-5">
                  <p className="text-sm font-semibold tracking-wide text-white/50">Ideal for</p>
                  <p className="mt-2 text-white/85">{s.idealFor}</p>
                </div>
                {project && (
                  <a href={`#work-${project.id}`} className="glow block rounded-2xl border border-white/10 p-5 transition hover:border-lime/50">
                    <p className="text-sm font-semibold tracking-wide text-white/50">Related work</p>
                    <p className="mt-2 font-semibold">{project.name} →</p>
                  </a>
                )}
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-3 border-t border-white/10 pt-7">
              <a href="#contact" data-type={s.name} onClick={() => window.dispatchEvent(new CustomEvent("tt:prefill", { detail: { type: s.name } }))} className="rounded-full bg-lime px-6 py-3 font-semibold text-ink transition hover:bg-lime-2">
                Ask about {s.short.toLowerCase()}
              </a>
              <a href="#matcher" className="rounded-full border border-white/20 px-6 py-3 font-semibold transition hover:border-white/50">
                Not sure? Find your fit
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { processSteps as steps } from "@/content/site";
import { SectionHead } from "./SectionHead";

export function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setP(Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height + vh * 0.25))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const reached = Math.floor(p * steps.length + 0.25);

  return (
    <section id="process" className="bg-cream py-14 text-ink sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead kicker="process" title="A clear process. Better results." lead="You always know what's happening, what's next, and what you'll get at each step." light />
        <ol ref={ref} className="swipe relative grid gap-5 md:grid-cols-4">
          <div className="absolute top-7 right-0 left-0 hidden h-1 rounded bg-ink/10 md:block" aria-hidden="true">
            <div className="h-full rounded bg-lime transition-[width] duration-200" style={{ width: `${p * 100}%` }} />
          </div>
          {steps.map((s, i) => {
            const on = i < reached;
            return (
              <li key={s.name} className="relative">
                <span
                  className={`relative grid size-15 place-items-center rounded-full border-4 border-cream text-lg font-bold transition-colors duration-500 ${
                    on ? "bg-lime text-ink" : "bg-ink/10 text-ink/50"
                  }`}
                >
                  {i + 1}
                </span>
                <div className={`mt-3 rounded-2xl p-6 transition-all duration-500 md:mt-6 ${on ? "bg-white shadow-lg shadow-ink/5" : "bg-white/50"}`}>
                  <h3 className="text-xl font-bold">{s.name}</h3>
                  <p className="mt-2 text-ink/70">{s.text}</p>
                  <p className="mt-5 border-t border-ink/10 pt-4 text-sm">
                    <span className="text-ink/50">You get: </span>
                    <strong>{s.get}</strong>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

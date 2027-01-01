"use client";
import { useState } from "react";
import { problems, services } from "@/content/site";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

export function selectService(id: string) {
  window.dispatchEvent(new CustomEvent("tt:service", { detail: id }));
  document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
}

export function Problems() {
  const [i, setI] = useState(0);
  const item = problems.items[i];
  const svc = services.find((s) => s.id === item.service)!;

  return (
    <section className="bg-cream py-14 text-ink sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead kicker="the-problem" title={problems.title} lead={problems.lead} light />
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <Reveal as="ul" className="space-y-2">
            {problems.items.map((p, n) => (
              <li key={p.pain}>
                <button
                  type="button"
                  onClick={() => setI(n)}
                  onMouseEnter={() => setI(n)}
                  aria-pressed={i === n}
                  className={`flex w-full items-start gap-4 rounded-2xl border px-5 py-5 text-left text-lg transition ${
                    i === n
                      ? "border-ink bg-ink text-white"
                      : "border-ink/10 bg-white/60 hover:border-ink/30"
                  }`}
                >
                  <span className={`mt-0.5 font-mono text-sm ${i === n ? "text-lime" : "text-ink/40"}`}>
                    {i === n ? "●" : "○"}
                  </span>
                  <span>&ldquo;{p.pain}&rdquo;</span>
                </button>
              </li>
            ))}
          </Reveal>

          <Reveal delay={120} className="lg:sticky lg:top-28 lg:self-start">
            <div key={i} className="animate-[fadeUp_.45s_ease] rounded-3xl bg-lime p-8 sm:p-10">
              <p className="font-mono text-sm text-ink/60">How we&apos;d solve it</p>
              <p className="mt-4 text-3xl leading-tight font-bold">{item.fix}</p>
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-6">
                <span className="text-ink/70">
                  Service: <strong className="text-ink">{svc.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => selectService(svc.id)}
                  className="rounded-full bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink-3"
                >
                  See what&apos;s included →
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

"use client";
import { useState } from "react";
import { projects, type Project } from "@/content/site";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";
import { hasPlaceholder } from "@/lib/content";
import { AdminMock, MenuMock } from "./Mocks";

const FILTERS = ["All", "Website", "Web app"] as const;

function CaseStudy({ p, flip }: { p: Project; flip: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <article id={`work-${p.id}`} className="scroll-mt-28 overflow-hidden rounded-3xl border border-white/10 bg-ink-2">
      <div className={`grid gap-0 lg:grid-cols-2 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
        <div className="noise flex items-center justify-center bg-ink-3/40 p-6 sm:p-10">
          {p.id === "qr-menus" ? <MenuMock /> : <AdminMock />}
        </div>
        <div className="flex flex-col p-7 sm:p-10">
          <p className="font-mono text-sm text-lime">{p.label}</p>
          <h3 className="mt-3 text-3xl font-bold sm:text-4xl">{p.name}</h3>
          <p className="mt-4 text-white/70">{p.summary}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
            {p.stack.map((t) => (
              <li key={t} className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs text-white/70">{t}</li>
            ))}
          </ul>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold transition hover:border-lime hover:text-lime"
          >
            {open ? "Hide case study" : "Read the case study"}
            <span className={`transition ${open ? "rotate-45" : ""}`}>+</span>
          </button>
          <div className={`grid transition-all duration-500 ${open ? "mt-8 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <dl className="space-y-5 overflow-hidden">
              {[
                ["Client", p.client],
                ["The challenge", p.challenge],
                ["What we built", p.solution],
                ["Key features", p.features.join(" · ")],
                ["The result", p.results],
              ].filter(([, v]) => !hasPlaceholder(v)).map(([k, v]) => (
                <div key={k} className="border-l-2 border-lime/60 pl-4">
                  <dt className="text-sm font-semibold text-white/50">{k}</dt>
                  <dd className="mt-1 text-white/85">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Work() {
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const list = projects.filter((p) => f === "All" || p.kind === f);
  return (
    <section id="work" className="border-t border-white/10 py-14 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead kicker="work" title="Work that speaks for itself." lead="Recent projects, built end to end. Try the demos." />
          <Reveal className="mb-12 flex gap-2" >
            {FILTERS.map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={f === x}
                onClick={() => setF(x)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${f === x ? "bg-white text-ink" : "border border-white/15 text-white/70 hover:text-white"}`}
              >
                {x}
              </button>
            ))}
          </Reveal>
        </div>
        <div className="space-y-6">
          {list.map((p, i) => (
            <Reveal key={p.id}>
              <CaseStudy p={p} flip={i % 2 === 1} />
            </Reveal>
          ))}
          <Reveal>
            <a href="#matcher" className="glow flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-dashed border-white/20 p-8 transition hover:border-lime sm:p-10">
              <span>
                <span className="block text-2xl font-bold">Your project could be next.</span>
                <span className="mt-1 block text-white/60">Answer four quick questions and we&apos;ll point you to the right service.</span>
              </span>
              <span className="rounded-full bg-lime px-6 py-3 font-semibold text-ink">Find your fit →</span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

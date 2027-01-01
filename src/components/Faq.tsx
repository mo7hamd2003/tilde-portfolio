"use client";
import Link from "next/link";
import { useState } from "react";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

export function Faq({ items, title = "Questions clients ask us.", ask = true }: { items: { q: string; a: string }[]; title?: string; ask?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  if (!items.length) return null;
  return (
    <section id="faq" className="py-14 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:gap-10">
        <div>
          <SectionHead kicker="faq" title={title} lead="Can't find yours? Send it over and a developer will answer." />
          {ask && <Link href="/contact" className="-mt-4 inline-block rounded-full border border-white/20 px-6 py-3 font-semibold transition hover:border-lime hover:text-lime">Ask a question</Link>}
        </div>
        <Reveal as="ul" className="divide-y divide-white/10 border-y border-white/10">
          {items.map((f, i) => {
            const on = open === i;
            return (
              <li key={f.q}>
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={on}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(on ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-semibold transition hover:text-lime"
                  >
                    {f.q}
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full border transition ${on ? "rotate-45 border-lime bg-lime text-ink" : "border-white/20"}`} aria-hidden="true">+</span>
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className={`grid transition-all duration-400 ${on ? "grid-rows-[1fr] pb-6 opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <p className="overflow-hidden pr-12 text-white/70">{f.a}</p>
                </div>
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}

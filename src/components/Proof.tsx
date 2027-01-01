"use client";
import { useRef } from "react";
import { stats, testimonials } from "@/content/site";
import { Reveal } from "./Reveal";
import { visibleStats, visibleTestimonials } from "@/lib/content";

export function Proof() {
  const track = useRef<HTMLDivElement>(null);
  const go = (d: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const numbers = visibleStats(stats);
  const quotes = visibleTestimonials(testimonials);
  if (!numbers.length && !quotes.length) return null;

  return (
    <section className="bg-lime py-14 text-ink sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {numbers.length > 0 && (
          <Reveal as="dl" className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {numbers.map((s) => (
              <div key={s.label} className="border-t-2 border-ink/20 pt-5">
                <dt className="text-sm font-semibold text-ink/65">{s.label}</dt>
                <dd className="mt-2 text-5xl font-bold tracking-tight sm:text-6xl">{s.value}+</dd>
              </div>
            ))}
          </Reveal>
        )}

        {quotes.length > 0 && (
          <>
            <div className={`flex flex-wrap items-end justify-between gap-4 ${numbers.length ? "mt-20" : ""}`}>
              <h2 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">What clients say</h2>
              <div className="flex gap-2">
                <button type="button" aria-label="Previous testimonial" onClick={() => go(-1)} className="grid size-12 place-items-center rounded-full border-2 border-ink/80 text-lg transition hover:bg-ink hover:text-lime">←</button>
                <button type="button" aria-label="Next testimonial" onClick={() => go(1)} className="grid size-12 place-items-center rounded-full border-2 border-ink/80 text-lg transition hover:bg-ink hover:text-lime">→</button>
              </div>
            </div>
            <div
              ref={track}
              tabIndex={0}
              aria-label="Testimonials"
              onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
              className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none]"
            >
              {quotes.map((t, i) => (
                <figure key={i} className="w-[85%] shrink-0 snap-start rounded-3xl bg-ink p-8 text-white sm:w-[46%] lg:w-[32%]">
                  <span className="text-5xl leading-none text-lime" aria-hidden="true">&ldquo;</span>
                  <blockquote className="mt-2 text-lg">{t.quote}</blockquote>
                  <figcaption className="mt-8 text-sm">
                    <span className="block font-semibold">{t.name}</span>
                    <span className="text-white/55">{t.role}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

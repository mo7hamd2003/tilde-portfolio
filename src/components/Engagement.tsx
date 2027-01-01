import Link from "next/link";
import { engagement } from "@/content/site";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";
import { hasPlaceholder } from "@/lib/content";

export function Engagement() {
  return (
    <section className="bg-cream py-14 text-ink sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead kicker="working-together" title="Ways to work with us." lead="Pick the model that fits where your product is today." light />
        <div className="swipe grid gap-4 md:grid-cols-3">
          {engagement.map((e, i) => (
            <Reveal key={e.name} delay={i * 80}>
              <div className={`flex h-full flex-col rounded-3xl p-8 ${i === 0 ? "bg-ink text-white" : "border border-ink/10 bg-white"}`}>
                <h3 className="text-2xl font-bold">{e.name}</h3>
                <p className={`mt-3 ${i === 0 ? "text-white/70" : "text-ink/65"}`}>{e.text}</p>
                {!hasPlaceholder(e.price) && <p className="mt-8 text-3xl font-bold">{e.price}</p>}
                <p className={`mt-6 border-t pt-5 text-sm ${i === 0 ? "border-white/15 text-white/60" : "border-ink/10 text-ink/60"}`}>
                  Best for: <span className={i === 0 ? "text-white" : "text-ink"}>{e.fit}</span>
                </p>
                <Link href="/contact" className={`mt-8 rounded-full px-6 py-3 text-center font-semibold transition ${i === 0 ? "bg-lime text-ink hover:bg-lime-2" : "border border-ink/20 hover:border-ink"}`}>
                  Talk to us
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

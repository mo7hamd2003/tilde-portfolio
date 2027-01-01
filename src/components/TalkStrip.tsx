import Link from "next/link";
import { talk } from "@/content/site";

export function TalkStrip() {
  return (
    <section className="bg-lime py-12 text-ink sm:py-16">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 sm:px-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{talk.title}</h2>
          <p className="mt-2 text-lg text-ink/70">{talk.body}</p>
        </div>
        <Link href="/contact" className="rounded-full bg-ink px-7 py-4 font-semibold text-white transition hover:bg-ink-3">{talk.button} ↗</Link>
      </div>
    </section>
  );
}

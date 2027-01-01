import Link from "next/link";
import { pages } from "@/content/site";
import { Intro } from "@/components/intro/Intro";
import { Hero } from "@/components/Hero";
import { Problems } from "@/components/Problems";
import { ProjectCards } from "@/components/ProjectCards";
import { ServiceList } from "@/components/ServiceList";
import { SectionHead } from "@/components/SectionHead";
import { TalkStrip } from "@/components/TalkStrip";

export default function Home() {
  return (
    <>
      {/* outside <main>: the intro switches the rest of the page off while it plays */}
      <Intro />
      <main id="main">
        <Hero />
        <section className="py-14 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <SectionHead kicker="work" title={pages.work.title} lead={pages.work.intro} />
            <ProjectCards />
          </div>
        </section>
        <section className="border-t border-white/10 py-14 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <SectionHead kicker="services" title={pages.services.title} />
            <ServiceList />
            <Link href="/services" className="mt-8 inline-block rounded-full border border-white/20 px-6 py-3 font-semibold transition hover:border-lime hover:text-lime">All services →</Link>
          </div>
        </section>
        <Problems />
        <TalkStrip />
      </main>
    </>
  );
}

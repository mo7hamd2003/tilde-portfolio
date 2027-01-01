import type { Metadata } from "next";
import Link from "next/link";
import { pages } from "@/content/site";
import { relatedFaq } from "@/lib/routes";
import { PageHero, primaryButton } from "@/components/PageHero";
import { ProjectCards } from "@/components/ProjectCards";
import { Faq } from "@/components/Faq";
import { TalkStrip } from "@/components/TalkStrip";

const page = pages.work;
export const metadata: Metadata = { title: page.crumb, description: page.description };

export default function Work() {
  return (
    <main id="main">
      <PageHero trail={[{ label: page.crumb }]} title={page.title} intro={page.intro} shape="mobile">
        <Link href="/contact#matcher" className={primaryButton}>Find your fit →</Link>
      </PageHero>
      <section className="py-10 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="sr-only">Projects</h2>
          <ProjectCards demo />
        </div>
      </section>
      <Faq items={relatedFaq(["work"])} />
      <TalkStrip />
    </main>
  );
}

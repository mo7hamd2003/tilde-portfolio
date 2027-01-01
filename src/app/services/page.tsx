import type { Metadata } from "next";
import Link from "next/link";
import { pages } from "@/content/site";
import { relatedFaq } from "@/lib/routes";
import { PageHero, primaryButton } from "@/components/PageHero";
import { ServiceList } from "@/components/ServiceList";
import { Faq } from "@/components/Faq";
import { TalkStrip } from "@/components/TalkStrip";

const page = pages.services;
export const metadata: Metadata = { title: page.crumb, description: page.description };

export default function Services() {
  return (
    <main id="main">
      <PageHero trail={[{ label: page.crumb }]} title={page.title} intro={page.intro} shape="software">
        <Link href="/contact#matcher" className={primaryButton}>Not sure? Find your fit →</Link>
      </PageHero>
      <section className="py-10 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="sr-only">All services</h2>
          <ServiceList detailed />
        </div>
      </section>
      <Faq items={relatedFaq(["services"])} />
      <TalkStrip />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { pages } from "@/content/site";
import { relatedFaq } from "@/lib/routes";
import { PageHero, primaryButton } from "@/components/PageHero";
import { About } from "@/components/About";
import { Process } from "@/components/Process";
import { Engagement } from "@/components/Engagement";
import { Proof } from "@/components/Proof";
import { Faq } from "@/components/Faq";
import { TalkStrip } from "@/components/TalkStrip";

const page = pages.about;
export const metadata: Metadata = { title: page.crumb, description: page.description };

export default function AboutPage() {
  return (
    <main id="main">
      <PageHero trail={[{ label: page.crumb }]} title={page.title} intro={page.intro}>
        <Link href="/contact" className={primaryButton}>Let&apos;s talk ↗</Link>
      </PageHero>
      <About />
      <Process />
      <Proof />
      <Engagement />
      <Faq items={relatedFaq(["about"])} />
      <TalkStrip />
    </main>
  );
}

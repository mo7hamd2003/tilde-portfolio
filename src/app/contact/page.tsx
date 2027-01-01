import type { Metadata } from "next";
import { faq, pages } from "@/content/site";
import { visibleFaq } from "@/lib/content";
import { PageHero, primaryButton } from "@/components/PageHero";
import { Contact } from "@/components/Contact";
import { Matcher } from "@/components/Matcher";
import { Faq } from "@/components/Faq";

const page = pages.contact;
export const metadata: Metadata = { title: page.crumb, description: page.description };

export default function ContactPage() {
  return (
    <main id="main">
      <PageHero trail={[{ label: page.crumb }]} title={page.title} intro={page.intro}>
        <a href="#matcher" className={primaryButton}>Not sure? Find your fit ↓</a>
      </PageHero>
      <Contact />
      <Matcher />
      <Faq items={visibleFaq(faq).map(({ q, a }) => ({ q, a }))} ask={false} />
    </main>
  );
}

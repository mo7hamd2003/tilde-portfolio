import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pages, projects, services } from "@/content/site";
import { relatedFaq, servicePath } from "@/lib/routes";
import { PageHero, primaryButton, quietButton } from "@/components/PageHero";
import { CaseStudy } from "@/components/CaseStudy";
import { Faq } from "@/components/Faq";
import { TalkStrip } from "@/components/TalkStrip";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await find(props);
  return { title: p.name, description: p.summary };
}

export default async function ProjectPage(props: Props) {
  const p = await find(props);
  const service = services.find((s) => s.project === p.id);
  return (
    <main id="main">
      <PageHero trail={[{ label: pages.work.crumb, href: "/work" }, { label: p.name }]} title={p.name} intro={p.summary} shape={p.shape}>
        <Link href="/contact" className={primaryButton}>Build something like this</Link>
        {service && <Link href={servicePath(service.id)} className={quietButton}>{service.name} →</Link>}
      </PageHero>
      <section className="py-10 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">The case study</h2>
          <CaseStudy p={p} />
        </div>
      </section>
      <Faq items={relatedFaq([service?.id ?? "work"])} />
      <TalkStrip />
    </main>
  );
}

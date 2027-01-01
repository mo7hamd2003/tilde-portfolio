import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { matcher, pages, projects, services } from "@/content/site";
import { hasPlaceholder } from "@/lib/content";
import { projectPath, relatedFaq } from "@/lib/routes";
import { PageHero, primaryButton, quietButton } from "@/components/PageHero";
import { AskButton } from "@/components/AskButton";
import { Process } from "@/components/Process";
import { Faq } from "@/components/Faq";
import { TalkStrip } from "@/components/TalkStrip";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return services.find((s) => s.slug === slug) ?? notFound();
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const s = await find(props);
  return { title: s.name, description: s.summary };
}

export default async function ServicePage(props: Props) {
  const s = await find(props);
  const project = projects.find((p) => p.id === s.project);
  return (
    <main id="main">
      <PageHero trail={[{ label: pages.services.crumb, href: "/services" }, { label: s.name }]} title={s.name} intro={s.summary} shape={s.shape}>
        <AskButton type={matcher.serviceToType[s.id]} className={primaryButton}>Ask about {s.short.toLowerCase()}</AskButton>
        <Link href="/contact#matcher" className={quietButton}>Not sure? Find your fit</Link>
      </PageHero>
      <section className="py-10 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">What you get</h2>
            <ul className="space-y-4">
              {s.includes.map((it) => (
                <li key={it} className="flex gap-3 text-lg">
                  <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-lime text-xs font-bold text-ink">✓</span>
                  <span className="text-white/85">{it}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-5">
            <div className="rounded-2xl bg-white/[0.04] p-6">
              <p className="text-sm font-semibold text-white/50">Ideal for</p>
              <p className="mt-2 text-white/85">{s.idealFor}</p>
              {!hasPlaceholder(s.timeline) && <p className="mt-4 text-sm text-white/60">Timeline: {s.timeline}</p>}
            </div>
            {project && (
              <Link href={projectPath(project.id)} className="glow block rounded-2xl border border-white/10 p-6 transition hover:border-lime/50">
                <p className="text-sm font-semibold text-white/50">Related work</p>
                <p className="mt-2 font-semibold">{project.name} →</p>
              </Link>
            )}
          </div>
        </div>
      </section>
      <Process />
      <Faq items={relatedFaq([s.id])} />
      <TalkStrip />
    </main>
  );
}

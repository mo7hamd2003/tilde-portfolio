import Link from "next/link";
import { projects } from "@/content/site";
import { projectPath } from "@/lib/routes";
import { Reveal } from "./Reveal";
import { Demo, StackList } from "./CaseStudy";

// Both projects. `demo` puts the working demo beside each one.
export function ProjectCards({ demo = false }: { demo?: boolean }) {
  return (
    <div className={demo ? "space-y-6" : "grid gap-6 md:grid-cols-2"}>
      {projects.map((p, i) => (
        <Reveal key={p.id} delay={i * 80}>
          <article className={`h-full rounded-3xl border border-white/10 bg-ink-2 p-7 sm:p-10 ${demo ? "grid items-center gap-8 lg:grid-cols-2" : "flex flex-col"}`}>
            {demo && <div className={i % 2 ? "lg:order-2" : ""}><Demo id={p.id} /></div>}
            <div className="flex h-full flex-col justify-center">
              <p className="font-mono text-sm text-lime">{p.label}</p>
              <h3 className="mt-3 text-2xl font-bold sm:text-3xl">{p.name}</h3>
              <p className="mt-4 text-white/70">{p.summary}</p>
              <div className="mt-6"><StackList items={p.stack} /></div>
              <Link href={projectPath(p.id)} className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold transition hover:border-lime hover:text-lime">
                Read the case study →
              </Link>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

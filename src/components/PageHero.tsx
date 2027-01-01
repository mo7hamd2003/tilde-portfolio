import Link from "next/link";
import type { ReactNode } from "react";
import { onboarding } from "@/content/site";
import type { ShapeName } from "./tilly/shapes";
import { TillySpot } from "./TillySpot";

// The top of every inner page: where you are, what it is, and Tilly.
export function PageHero({
  trail,
  title,
  intro,
  shape,
  children,
}: {
  trail: { label: string; href?: string }[];
  title: string;
  intro: string;
  shape?: ShapeName;
  children?: ReactNode;
}) {
  return (
    <section className="noise pt-26 pb-6 sm:pt-34 sm:pb-12">
      <div className="mx-auto grid max-w-7xl items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div>
          <nav aria-label="Breadcrumb" className="mb-5 font-mono text-sm text-white/50">
            <ol className="flex flex-wrap gap-x-2">
              <li><Link href="/" className="hover:text-lime">Home</Link></li>
              {trail.map((t) => (
                <li key={t.label} className="flex gap-2">
                  <span aria-hidden="true">/</span>
                  {t.href ? <Link href={t.href} className="hover:text-lime">{t.label}</Link> : <span aria-current="page" className="text-white/80">{t.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="text-[clamp(2.2rem,6vw,3.6rem)] leading-[1.04] font-bold tracking-tight text-balance">{title}</h1>
          <p className="mt-5 max-w-xl text-lg text-white/70">{intro}</p>
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
        {/* first on phones, so she is seen without scrolling */}
        <TillySpot shape={shape} label={onboarding.mascot} className="h-36 w-full max-lg:order-first sm:h-64 lg:h-88" />
      </div>
    </section>
  );
}

export const primaryButton = "inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3.5 font-semibold text-ink transition hover:bg-lime-2";
export const quietButton = "inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 font-semibold transition hover:border-white/50 hover:bg-white/5";

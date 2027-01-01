import Link from "next/link";
import { brand, nav, projects, services } from "@/content/site";
import { projectPath, servicePath } from "@/lib/routes";
import { Logo } from "./Logo";
import { ReplayIntro } from "./ReplayIntro";
import { ChaseStrip } from "./ChaseStrip";

const link = "text-white/75 hover:text-lime";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0f1113]">
      <ChaseStrip />
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <Logo />
            <p className="mt-5 max-w-xs text-white/55">A small team of developers building websites, web applications and custom software for businesses.</p>
            <Link href="/contact" className="mt-6 inline-block rounded-full bg-lime px-5 py-2.5 font-semibold text-ink transition hover:bg-lime-2">Start a project ↗</Link>
          </div>
          <nav aria-label="Footer">
            <p className="mb-4 text-sm font-semibold text-white/40">Navigate</p>
            <ul className="space-y-2.5">
              <li><Link href="/" className={link}>Home</Link></li>
              {nav.map((n) => <li key={n.href}><Link href={n.href} className={link}>{n.label}</Link></li>)}
            </ul>
          </nav>
          <div>
            <p className="mb-4 text-sm font-semibold text-white/40">Services</p>
            <ul className="space-y-2.5">
              {services.map((s) => <li key={s.id}><Link href={servicePath(s.id)} className={link}>{s.name}</Link></li>)}
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className="mb-4 text-sm font-semibold text-white/40">Work and contact</p>
            <ul className="space-y-2.5">
              {projects.map((p) => <li key={p.id}><Link href={projectPath(p.id)} className={link}>{p.name}</Link></li>)}
              <li><a href={`mailto:${brand.email}`} className={link}>{brand.email}</a></li>
              <li><a href={brand.github} target="_blank" rel="noopener noreferrer" className={link}>GitHub ↗</a></li>
              <li><ReplayIntro /></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 font-mono text-xs text-white/40">
          <span>~/techtilde · built with care</span>
          <span>© {new Date().getFullYear()} TechTilde. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}

import { brand, nav, services } from "@/content/site";
import { Logo } from "./Logo";
import { ReplayIntro } from "./ReplayIntro";
import { ServiceLink } from "./ServiceLink";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0f1113]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <Logo />
            <p className="mt-5 max-w-xs text-white/55">A small team of developers building websites, web applications and custom software for businesses.</p>
            <a href="#contact" className="mt-6 inline-block rounded-full bg-lime px-5 py-2.5 font-semibold text-ink transition hover:bg-lime-2">Start a project ↗</a>
          </div>
          <nav aria-label="Footer">
            <p className="mb-4 text-sm font-semibold text-white/40">Navigate</p>
            <ul className="space-y-2.5">
              {nav.map((n) => <li key={n.href}><a href={n.href} className="text-white/75 hover:text-lime">{n.label}</a></li>)}
            </ul>
          </nav>
          <div>
            <p className="mb-4 text-sm font-semibold text-white/40">Services</p>
            <ul className="space-y-2.5">
              {services.map((s) => <li key={s.id}><ServiceLink id={s.id}>{s.name}</ServiceLink></li>)}
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className="mb-4 text-sm font-semibold text-white/40">Contact</p>
            <ul className="space-y-2.5">
              <li><a href={`mailto:${brand.email}`} className="text-white/75 hover:text-lime">{brand.email}</a></li>
              <li><ReplayIntro /></li>
              <li><a href={brand.github} target="_blank" rel="noopener noreferrer" className="text-white/75 hover:text-lime">GitHub ↗</a></li>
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

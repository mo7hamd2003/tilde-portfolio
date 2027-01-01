"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/content/site";
import { Logo } from "./Logo";
import { SoundToggle } from "./SoundToggle";

export function Header() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const active = (href: string) => path === href || path.startsWith(`${href}/`);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setScrolled(h.scrollTop > 12);
      setProgress(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "border-b border-white/10 bg-ink/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link href="/" aria-label="TechTilde home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-[15px] transition-colors ${
                active(n.href) ? "bg-white/10 text-white" : "text-white/65 hover:text-white"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <SoundToggle />
          <Link
            href="/contact"
            className="hidden rounded-full bg-lime px-5 py-2.5 text-[15px] font-semibold text-ink transition hover:bg-lime-2 sm:inline-flex"
          >
            Let&apos;s talk ↗
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-white/15 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-0.5 w-5 bg-white transition ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-white transition ${open ? "top-1.5 -rotate-45" : "top-2.5"}`} />
            </span>
          </button>
        </div>
      </div>
      <div className="h-0.5 origin-left bg-lime" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />

      {open && (
        <nav aria-label="Mobile" className="h-[calc(100dvh-4.5rem)] overflow-y-auto bg-ink px-5 pt-6 md:hidden">
          {nav.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              aria-current={active(n.href) ? "page" : undefined}
              className={`flex items-center justify-between border-b border-white/10 py-5 text-3xl font-bold ${active(n.href) ? "text-lime" : ""}`}
            >
              {n.label}
              <span className="font-mono text-sm text-lime">0{i + 1}</span>
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

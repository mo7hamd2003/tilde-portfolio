import type { Metadata } from "next";
import Link from "next/link";
import { onboarding, pages } from "@/content/site";
import { primaryButton } from "@/components/PageHero";
import { TillySpot } from "@/components/TillySpot";

const page = pages.notFound;
export const metadata: Metadata = { title: page.title };

export default function NotFound() {
  return (
    <main id="main" className="noise px-5 pt-28 pb-16 text-center sm:pt-36">
      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">{page.title}</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-white/70">{page.intro}</p>
      <TillySpot label={onboarding.mascot} className="mx-auto my-6 h-64 w-full max-w-xl" />
      <Link href="/" className={primaryButton}>{page.button}</Link>
    </main>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { createChase, type Chase } from "./tilly/chase";

// The slim strip at the top of the footer where Tilly chases a bug now and then.
export function ChaseStrip() {
  const svg = useRef<SVGSVGElement>(null);
  const chase = useRef<Chase | null>(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = createChase(svg.current!, { still });
    chase.current = c;
    return () => {
      chase.current = null;
      c.destroy();
    };
  }, []);

  return (
    <div className="relative border-b border-white/10">
      <button
        type="button"
        onClick={() => chase.current?.run()}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-3 focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Send a bug for Tilly to chase
      </button>
      <svg ref={svg} className="block h-[84px] w-full touch-pan-y select-none max-sm:h-[72px]" aria-hidden="true" />
    </div>
  );
}

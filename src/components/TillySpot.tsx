"use client";
import { useEffect, useRef } from "react";
import { Tilly } from "./tilly/engine";
import type { ShapeName } from "./tilly/shapes";
import { play } from "./tilly/sound";

// Tilly's place on a page: she crawls in, then turns into what the page is about.
// With no `shape` she stays a gecko. Tapping her gets a chirp.
export function TillySpot({ shape, label, className = "" }: { shape?: ShapeName; label: string; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const stage = svg.current!;
    stage.textContent = "";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gecko = new Tilly(stage, { still, manual: true });
    let raf = 0, last = 0, timer = 0;

    const become = () => {
      gecko.morph(shape!);
      play("blip");
    };
    const after = (ms: number) => {
      clearTimeout(timer);
      if (shape) timer = window.setTimeout(become, ms);
    };

    if (still) {
      if (shape) gecko.morph(shape);
    } else {
      gecko.enter(() => { gecko.cheer(); after(700); });
      gecko.update(0);
    }

    // animate only while she can be seen
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      // on the home page she waits for the intro to get out of the way
      if (document.documentElement.dataset.intro !== "play") gecko.update(dt);
      raf = requestAnimationFrame(tick);
    };
    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !still) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    watcher.observe(stage);

    const tap = () => {
      play("chirp");
      gecko.cheer();
      if (shape && !still) {
        gecko.morph(null);
        after(2200);
      }
    };
    stage.addEventListener("pointerdown", tap);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      watcher.disconnect();
      stage.removeEventListener("pointerdown", tap);
      gecko.destroy();
    };
  }, [shape]);

  return <svg ref={svg} viewBox="55 45 490 290" role="img" aria-label={label} className={`block cursor-pointer touch-pan-y select-none ${className}`} />;
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { onboarding as ob } from "@/content/site";
import { Tilly, type Pose } from "@/components/tilly/engine";
import type { ShapeName } from "@/components/tilly/shapes";
import { play } from "@/components/tilly/sound";
import { sendPrefill } from "@/lib/prefill";

// Three screens with Tilly before the main page. Plays once per browser session
// (layout.tsx decides before first paint) and can be replayed from the footer.

const KEY = "tt-intro-seen";
const POSES: Pose[] = ["logo", "look", "hunt"];
const LAST = POSES.length - 1;
const formFor = (shape: ShapeName) => ob.forms.find((x) => x.shape === shape)!;

export function Intro() {
  const [phase, setPhase] = useState<"pending" | "open" | "closed">("pending");
  const [leaving, setLeaving] = useState(false);
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<ShapeName | null>(null);
  const chosen = useRef<ShapeName | null>(null); // same, for callbacks that run later
  const [caption, setCaption] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const tilly = useRef<Tilly | null>(null);
  const timers = useRef<number[]>([]);
  const touch = useRef<number | null>(null);
  const exiting = useRef(false); // leaving: ignore further input
  const still = useRef(false); // reduced motion

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const become = useCallback((shape: ShapeName | null) => {
    tilly.current?.morph(shape);
    if (shape) play("blip");
    setCaption(shape ? formFor(shape).caption : "");
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    setPhase(html.dataset.intro === "play" ? "open" : "closed");
    const replay = () => {
      html.dataset.intro = "play";
      window.scrollTo({ top: 0 });
      setLeaving(false);
      setPage(0);
      setPicked(null);
      chosen.current = null;
      setCaption("");
      setPhase("open");
    };
    window.addEventListener("tt:intro", replay);
    return () => window.removeEventListener("tt:intro", replay);
  }, []);

  // Everything that only lasts while the intro is up.
  useEffect(() => {
    const el = root.current, stage = svg.current;
    if (phase !== "open" || !el || !stage) return;
    exiting.current = false;
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // portrait phones have height to spare, so frame her more tightly
    const frame = () => stage.setAttribute("viewBox", window.innerWidth < 560 ? "100 45 400 290" : "55 45 490 290");
    frame();
    window.addEventListener("resize", frame);

    const gecko = new Tilly(stage, { still: still.current });
    tilly.current = gecko;
    gecko.enter(() => gecko.cheer());
    if (!still.current) [...ob.tour, null].forEach((shape, i) => later(2600 + i * 2600, () => become(shape)));

    // keep the page behind out of reach until the intro closes
    const returnTo = document.activeElement as HTMLElement | null;
    const behind = Array.from(document.body.children).filter((c): c is HTMLElement => c instanceof HTMLElement && c !== el && !c.inert);
    behind.forEach((c) => (c.inert = true));
    document.body.style.overflow = "hidden";
    el.focus({ preventScroll: true });

    return () => {
      stop();
      gecko.destroy();
      tilly.current = null;
      window.removeEventListener("resize", frame);
      behind.forEach((c) => (c.inert = false));
      document.body.style.overflow = "";
      if (returnTo && returnTo !== document.body) returnTo.focus({ preventScroll: true });
    };
  }, [phase, become, later, stop]);

  const close = useCallback(() => {
    exiting.current = true;
    stop();
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    if (picked) sendPrefill({ type: formFor(picked).type });
    setLeaving(true);
    later(600, () => {
      document.documentElement.dataset.intro = "done";
      setPhase("closed");
    });
  }, [picked, later, stop]);

  const go = (n: number) => {
    if (exiting.current || n === page || n < 0 || n > LAST) return;
    stop();
    become(null);
    setPage(n);
    // the button just pressed may be hiding: keep focus inside the intro
    root.current?.focus({ preventScroll: true });
    tilly.current?.lap(POSES[n], () => {
      // the choice may change while she is on her way, so read it on arrival
      if (n === 1) later(150, () => become(chosen.current));
      if (n === LAST) {
        later(150, () => become("support"));
        if (still.current) return; // she stays a shield
        later(3000, () => become(null));
        later(4100, () => tilly.current?.catchBug());
      }
    });
  };

  const explore = () => {
    if (exiting.current) return;
    if (still.current) return close();
    exiting.current = true;
    stop();
    become(null);
    tilly.current?.leave();
    later(520, close);
  };

  const choose = (shape: ShapeName) => {
    const next = picked === shape ? null : shape;
    setPicked(next);
    chosen.current = next;
    stop();
    become(next);
  };

  useEffect(() => {
    if (phase !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(page + 1);
      if (e.key === "ArrowLeft") go(page - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (phase === "closed") return null;

  const panel = (n: number) => `intro-panel ${page === n ? "on" : ""}`;

  return (
    <div
      ref={root}
      className={`intro ${leaving ? "intro-gone" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={ob.label}
      tabIndex={-1}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (dx < -60) go(page + 1);
        if (dx > 60) go(page - 1);
      }}
    >
      <div className="intro-col">
        <div className="intro-top">
          {page > 0 ? (
            <button type="button" className="intro-back" onClick={() => go(page - 1)}>{ob.back}</button>
          ) : <span />}
          <div className="intro-segs" role="img" aria-label={`Screen ${page + 1} of ${POSES.length}`}>
            {POSES.map((p, i) => <i key={p} className={i <= page ? "on" : ""} />)}
          </div>
          <button type="button" className="intro-skip" onClick={close}>{ob.skip}</button>
        </div>

        {/* tapping her ends the tour and gets a smile */}
        <div className="intro-stage" onClick={() => { if (page === 0) { stop(); become(null); tilly.current?.cheer(); play("chirp"); } }}>
          <svg ref={svg} viewBox="55 45 490 290" role="img" aria-label={ob.mascot} />
        </div>
        <div className="intro-caption" aria-live="polite">{caption}</div>

        <div className="intro-panels">
          <section className={panel(0)}>
            <h2>{ob.hello.title}</h2>
            <p>{ob.hello.body}</p>
            <button type="button" className="intro-go" onClick={() => go(1)}>{ob.next}</button>
          </section>
          <section className={panel(1)}>
            <h2>{ob.build.title}</h2>
            <div className="intro-choices">
              {ob.forms.map((x) => (
                <button key={x.shape} type="button" aria-pressed={picked === x.shape} onClick={() => choose(x.shape)}>{x.choice}</button>
              ))}
            </div>
            <p className="intro-hint">{ob.build.hint}</p>
            <button type="button" className="intro-go" onClick={() => go(LAST)}>{ob.next}</button>
          </section>
          <section className={panel(LAST)}>
            <h2>{ob.bugs.title}</h2>
            <p>{ob.bugs.body}</p>
            <button type="button" className="intro-go" onClick={explore}>{ob.done}</button>
          </section>
        </div>
      </div>
    </div>
  );
}

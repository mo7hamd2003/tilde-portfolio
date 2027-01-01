"use client";
import Link from "next/link";
import { useState } from "react";
import { matcher, services, projects } from "@/content/site";
import { Reveal } from "./Reveal";
import { matchResult } from "@/lib/content";
import { sendPrefill } from "@/lib/prefill";
import { projectPath } from "@/lib/routes";

export function Matcher() {
  const [answers, setAnswers] = useState<number[]>([]);
  const step = answers.length;
  const done = step >= matcher.steps.length;

  const pick = (n: number) => setAnswers((a) => [...a, n]);
  const back = () => setAnswers((a) => a.slice(0, -1));
  const reset = () => setAnswers([]);

  const result = done ? matchResult(matcher.steps, answers) : null;
  const best = services.find((s) => s.id === result?.serviceId) || services[0];
  const related = projects.find((p) => p.id === best.project);

  const send = () => {
    if (!result) return;
    const { message, timeline } = result;
    sendPrefill({ type: matcher.serviceToType[best.id], message, timeline });
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="matcher" className="py-14 sm:py-32">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Reveal className="overflow-hidden rounded-[2rem] border border-white/10 bg-ink-2">
          <div className="border-b border-white/10 px-7 py-6 sm:px-10">
            <p className="font-mono text-sm text-lime">~/find-your-fit</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Not sure where to start?</h2>
            <p className="mt-2 text-white/65">Four quick questions, and we&apos;ll point you to the right service.</p>
            <div className="mt-6 flex gap-1.5" aria-hidden="true">
              {matcher.steps.map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i < step ? "bg-lime" : i === step ? "bg-white/40" : "bg-white/10"}`} />
              ))}
            </div>
          </div>

          <div className="min-h-[360px] px-7 py-8 sm:px-10" aria-live="polite">
            {!done ? (
              <div key={step} className="animate-[fadeUp_.4s_ease]">
                <p className="text-sm text-white/50">Question {step + 1} of {matcher.steps.length}</p>
                <h3 className="mt-2 text-2xl font-bold">{matcher.steps[step].q}</h3>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {matcher.steps[step].options.map((o, n) => (
                    <button
                      key={o.label}
                      type="button"
                      onClick={() => pick(n)}
                      className="glow rounded-2xl border border-white/10 px-5 py-4 text-left font-medium transition hover:border-lime"
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                {step > 0 && (
                  <button type="button" onClick={back} className="mt-6 text-sm text-white/60 underline-offset-4 hover:text-white hover:underline">
                    ← Back
                  </button>
                )}
              </div>
            ) : (
              <div className="animate-[fadeUp_.4s_ease]">
                <p className="text-sm text-white/50">Our suggestion</p>
                <h3 className="mt-2 text-3xl font-bold text-lime">{best.name}</h3>
                <p className="mt-3 max-w-xl text-lg text-white/75">{best.summary}</p>
                <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                  {best.includes.map((it) => (
                    <li key={it} className="flex gap-2 text-white/80"><span className="text-lime">✓</span>{it}</li>
                  ))}
                </ul>
                <ul className="mt-5 space-y-1.5 border-l-2 border-lime/60 pl-4 text-white/65" aria-label="From your answers">
                  {result!.lines.map((line) => <li key={line}>{line}</li>)}
                </ul>
                {related && (
                  <p className="mt-6 text-white/60">
                    Similar work: <Link className="text-white underline underline-offset-4 hover:text-lime" href={projectPath(related.id)}>{related.name}</Link>
                  </p>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  <button type="button" onClick={send} className="rounded-full bg-lime px-6 py-3 font-semibold text-ink transition hover:bg-lime-2">
                    Send this to us →
                  </button>
                  <button type="button" onClick={reset} className="rounded-full border border-white/20 px-6 py-3 font-semibold transition hover:border-white/50">
                    Start over
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

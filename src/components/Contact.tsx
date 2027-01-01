"use client";
import { useEffect, useState, type FormEvent } from "react";
import { brand, projectTypes, startTimes } from "@/content/site";
import { hasPlaceholder, whatsappLink } from "@/lib/content";
import { Reveal } from "./Reveal";

// Form submissions go to Web3Forms, as on the current site.
// Set NEXT_PUBLIC_WEB3FORMS_KEY in Vercel's environment variables.
const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "";

type Status = { kind: "idle" | "sending" | "ok" | "error"; text?: string };

export function Contact() {
  const [type, setType] = useState(projectTypes[0]);
  const [message, setMessage] = useState("");
  const [timeline, setTimeline] = useState(startTimes[0]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ type?: string; message?: string; timeline?: string }>).detail;
      if (d.type && projectTypes.includes(d.type)) setType(d.type);
      if (d.message) setMessage(d.message);
      if (d.timeline && startTimes.includes(d.timeline)) setTimeline(d.timeline);
    };
    window.addEventListener("tt:prefill", on);
    return () => window.removeEventListener("tt:prefill", on);
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!ACCESS_KEY) {
      setStatus({ kind: "error", text: `The form isn't connected yet. Please email us at ${brand.email}.` });
      return;
    }
    setStatus({ kind: "sending" });
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: ACCESS_KEY, subject: `New ${data.project_type} enquiry`, ...data }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setStatus({ kind: "ok", text: "Thanks! We'll get back to you soon." });
      form.reset();
      setMessage("");
      setType(projectTypes[0]);
      setTimeline(startTimes[0]);
    } catch {
      setStatus({ kind: "error", text: `Something went wrong. Please email us at ${brand.email}.` });
    }
  };

  const field = "w-full rounded-xl border border-white/15 bg-ink px-4 py-3.5 text-base text-white placeholder:text-white/35 transition focus:border-lime focus:outline-none";

  const whatsapp = whatsappLink(brand.whatsapp);

  return (
    <section id="contact" className="noise border-t border-white/10 py-14 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
        <Reveal>
          <p className="mb-4 font-mono text-sm text-lime">~/contact</p>
          <h2 className="text-5xl leading-[1.02] font-bold tracking-tight sm:text-6xl">Let&apos;s make something happen.</h2>
          <p className="mt-6 max-w-md text-lg text-white/70">Tell us what you&apos;re building. A developer, not a salesperson, will reply.</p>
          <dl className="mt-10 space-y-5">
            <div>
              <dt className="text-sm text-white/50">Email</dt>
              <dd><a href={`mailto:${brand.email}`} className="text-xl font-semibold hover:text-lime">{brand.email}</a></dd>
            </div>
            {whatsapp && (
              <div>
                <dt className="text-sm text-white/50">WhatsApp</dt>
                <dd><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-xl font-semibold hover:text-lime">{brand.whatsapp}</a></dd>
              </div>
            )}
            {!hasPlaceholder(brand.location) && (
              <div>
                <dt className="text-sm text-white/50">Based in</dt>
                <dd className="text-xl font-semibold">{brand.location}</dd>
              </div>
            )}
          </dl>
        </Reveal>

        <Reveal delay={100}>
          <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-ink-2 p-6 sm:p-9" aria-label="Project enquiry">
            <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-white/70">Name</span>
                <input id="c-name" name="name" required autoComplete="name" placeholder="Your name" className={field} />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-white/70">Email</span>
                <input id="c-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={field} />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-white/70">Company <span className="text-white/40">(optional)</span></span>
                <input id="c-company" name="company" autoComplete="organization" placeholder="Company name" className={field} />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-white/70">Project type</span>
                <select id="c-type" name="project_type" value={type} onChange={(e) => setType(e.target.value)} className={field}>
                  {projectTypes.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
            </div>
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-medium text-white/70">When would you like to start?</legend>
              <div className="flex flex-wrap gap-2">
                {startTimes.map((t, i) => (
                  <label key={t} className="cursor-pointer">
                    <input id={`c-when-${i}`} type="radio" name="timeline" value={t} checked={timeline === t} onChange={() => setTimeline(t)} className="peer sr-only" />
                    <span className="inline-block rounded-full border border-white/15 px-4 py-2.5 text-sm transition peer-checked:border-lime peer-checked:bg-lime peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-lime">{t}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-medium text-white/70">Message</span>
              <textarea id="c-message" name="message" required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us a little about your project" className={field} />
            </label>
            <button type="submit" disabled={status.kind === "sending"} className="mt-6 w-full rounded-full bg-lime px-6 py-4 font-semibold text-ink transition hover:bg-lime-2 disabled:opacity-60">
              {status.kind === "sending" ? "Sending…" : "Send message ↗"}
            </button>
            <p role="status" className={`mt-4 min-h-6 text-sm ${status.kind === "error" ? "text-red-300" : "text-lime"}`}>{status.text}</p>
            <p className="text-xs text-white/45">Your details are delivered to us through Web3Forms and used only to reply to your enquiry.</p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

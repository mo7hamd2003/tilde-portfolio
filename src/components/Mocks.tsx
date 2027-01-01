"use client";
import { useState } from "react";

// Small working demos of each project, drawn in HTML so they stay sharp and light.
// Swap in real screenshots any time by replacing these with <Image> galleries.

const SECTIONS = ["Hero", "Services", "Projects", "Team", "Contact"];

export function AdminMock() {
  const [order, setOrder] = useState(SECTIONS);
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(SECTIONS.map((s) => [s, s !== "Team"])));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const n = [...order];
    [n[i], n[j]] = [n[j], n[i]];
    setOrder(n);
  };
  return (
    <div className="grid w-full grid-cols-[1.25fr_1fr] gap-2 sm:grid-cols-[1.15fr_1fr] sm:gap-3">
      <div className="rounded-2xl border border-white/10 bg-ink p-2.5 sm:p-4">
        <p className="mb-3 flex items-center justify-between font-mono text-xs text-white/50">
          <span>admin / sections</span>
          <span className="text-lime">● saved</span>
        </p>
        <ul className="space-y-1.5">
          {order.map((s, i) => (
            <li key={s} className="flex items-center gap-1 rounded-lg bg-white/[0.04] px-1.5 py-2 text-[13px] sm:gap-2 sm:px-2.5 sm:text-sm">
              <span className="flex flex-col leading-none">
                <button type="button" aria-label={`Move ${s} up`} onClick={() => move(i, -1)} className="px-1 text-white/40 hover:text-lime disabled:opacity-20" disabled={i === 0}>▲</button>
                <button type="button" aria-label={`Move ${s} down`} onClick={() => move(i, 1)} className="px-1 text-white/40 hover:text-lime disabled:opacity-20" disabled={i === order.length - 1}>▼</button>
              </span>
              <span className={`flex-1 ${on[s] ? "" : "text-white/35 line-through"}`}>{s}</span>
              <button
                type="button"
                role="switch"
                aria-checked={on[s]}
                aria-label={`Show ${s} section`}
                onClick={() => setOn((o) => ({ ...o, [s]: !o[s] }))}
                className={`relative h-6 w-10 rounded-full transition ${on[s] ? "bg-lime" : "bg-white/15"}`}
              >
                <span className={`absolute top-1 size-4 rounded-full bg-white transition-all ${on[s] ? "left-5" : "left-1"}`} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl bg-cream p-3 text-ink" aria-label="Live preview of the website">
        <div className="mb-2 flex gap-1">
          <span className="size-2 rounded-full bg-ink/20" />
          <span className="size-2 rounded-full bg-ink/20" />
          <span className="size-2 rounded-full bg-ink/20" />
        </div>
        <div className="space-y-1.5">
          {order.filter((s) => on[s]).map((s) => (
            <div key={s} className={`animate-[fadeUp_.3s_ease] rounded-md px-2.5 ${s === "Hero" ? "bg-ink py-5 text-white" : "bg-white py-3"}`}>
              <p className="text-[11px] font-bold">{s}</p>
              <div className={`mt-1.5 h-1.5 w-2/3 rounded ${s === "Hero" ? "bg-lime" : "bg-ink/10"}`} />
              {s !== "Hero" && <div className="mt-1 h-1.5 w-1/2 rounded bg-ink/10" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const MENU = {
  en: { title: "Menu", order: "Order on WhatsApp", total: "Total", items: [["Espresso", 3], ["Latte", 4], ["Croissant", 3.5]] },
  ar: { title: "القائمة", order: "اطلب عبر واتساب", total: "المجموع", items: [["إسبريسو", 3], ["لاتيه", 4], ["كرواسون", 3.5]] },
} as const;

export function MenuMock() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [cart, setCart] = useState<number[]>([0, 0, 0]);
  const m = MENU[lang];
  const total = cart.reduce((sum, q, i) => sum + q * (m.items[i][1] as number), 0);
  return (
    <div className="mx-auto w-full max-w-[290px] rounded-[2rem] border-4 border-ink-3 bg-cream p-4 text-ink shadow-xl">
      <div dir={lang === "ar" ? "rtl" : "ltr"}>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-lg font-bold">{m.title}</p>
          <div className="flex rounded-full bg-ink/10 p-0.5 text-xs" dir="ltr">
            {(["en", "ar"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded-full px-3 py-1 font-semibold ${lang === l ? "bg-ink text-white" : ""}`}>
                {l === "en" ? "EN" : "عربي"}
              </button>
            ))}
          </div>
        </div>
        <ul className="space-y-2">
          {m.items.map(([name, price], i) => (
            <li key={i} className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5">
              <span>
                <span className="block text-sm font-semibold">{name}</span>
                <span className="text-xs text-ink/50">${price}</span>
              </span>
              <span className="flex items-center gap-2" dir="ltr">
                <button type="button" aria-label={`Remove one ${name}`} onClick={() => setCart((c) => c.map((q, n) => (n === i ? Math.max(0, q - 1) : q)))} className="grid size-7 place-items-center rounded-full bg-ink/10">−</button>
                <span className="w-3 text-center text-sm tabular-nums">{cart[i]}</span>
                <button type="button" aria-label={`Add one ${name}`} onClick={() => setCart((c) => c.map((q, n) => (n === i ? q + 1 : q)))} className="grid size-7 place-items-center rounded-full bg-lime font-bold">+</button>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-ink/60">{m.total}</span>
          <span className="font-bold tabular-nums" dir="ltr">${total.toFixed(2)}</span>
        </div>
        <div className="mt-3 rounded-full bg-[#25d366] py-2.5 text-center text-sm font-semibold text-white" aria-disabled="true">
          {m.order}
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-ink/45">Demo with sample items</p>
    </div>
  );
}

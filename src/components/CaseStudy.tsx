import type { Project } from "@/content/site";
import { hasPlaceholder } from "@/lib/content";
import { AdminMock, MenuMock } from "./Mocks";

export function Demo({ id }: { id: string }) {
  return (
    <div className="noise flex items-center justify-center rounded-3xl border border-white/10 bg-ink-3/40 p-5 sm:p-10">
      {id === "qr-menus" ? <MenuMock /> : <AdminMock />}
    </div>
  );
}

export function StackList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
      {items.map((t) => (
        <li key={t} className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs text-white/70">{t}</li>
      ))}
    </ul>
  );
}

export function CaseStudy({ p }: { p: Project }) {
  const parts = [
    ["Client", p.client],
    ["The challenge", p.challenge],
    ["What we built", p.solution],
    ["Key features", p.features.join(" · ")],
    ["The result", p.results],
  ].filter(([, v]) => !hasPlaceholder(v));
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <Demo id={p.id} />
      <div>
        <dl className="space-y-6">
          {parts.map(([k, v]) => (
            <div key={k} className="border-l-2 border-lime/60 pl-4">
              <dt className="text-sm font-semibold text-white/50">{k}</dt>
              <dd className="mt-1 text-lg text-white/85">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8"><StackList items={p.stack} /></div>
      </div>
    </div>
  );
}

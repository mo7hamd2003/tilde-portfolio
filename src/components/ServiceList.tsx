import Link from "next/link";
import { services } from "@/content/site";
import { servicePath } from "@/lib/routes";
import { Reveal } from "./Reveal";

// The five services as rows. `detailed` also lists what each one includes.
export function ServiceList({ detailed = false }: { detailed?: boolean }) {
  return (
    <Reveal as="ul" className="divide-y divide-white/10 border-y border-white/10">
      {services.map((s) => (
        <li key={s.id}>
          <Link href={servicePath(s.id)} className="group grid gap-3 py-7 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-start sm:gap-8">
            <h3 className="text-2xl font-bold transition group-hover:text-lime">{s.name}</h3>
            <div>
              <p className="text-white/70">{s.summary}</p>
              {detailed && (
                <ul className="mt-4 space-y-1.5 text-[15px] text-white/55">
                  {s.includes.map((it) => (
                    <li key={it} className="flex gap-2"><span className="text-lime">✓</span>{it}</li>
                  ))}
                </ul>
              )}
            </div>
            <span className="text-lime transition group-hover:translate-x-1 max-sm:hidden" aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}

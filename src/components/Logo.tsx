export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight">
      <span className="grid size-9 place-items-center rounded-lg bg-lime">
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
          <path d="M4 14c2-5 5-5 8-2s6 3 8-2" fill="none" stroke="#141619" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </span>
      <span className={dark ? "text-ink" : "text-white"}>
        tech<span className="text-lime">~</span>tilde
      </span>
    </span>
  );
}

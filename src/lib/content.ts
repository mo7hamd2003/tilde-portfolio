// What the page shows. Anything still written as [[...]] in site.ts is a fact that
// hasn't been supplied, so it is left out until it is filled in.

export const hasPlaceholder = (s: string) => s.includes("[[");

export const stripPlaceholders = (s: string) =>
  s.replace(/\[\[[^\]]*\]\]/g, "").replace(/\s{2,}/g, " ").trim();

export const visibleFaq = <T extends { q: string; a: string }>(faq: T[]) =>
  faq.map((f) => ({ ...f, a: stripPlaceholders(f.a) })).filter((f) => f.a);

export const visibleStats = <T extends { value: string }>(stats: T[]) =>
  stats.filter((s) => !hasPlaceholder(s.value));

export const visibleTestimonials = (list: { quote: string; name: string; role: string }[]) =>
  list
    .filter((t) => !hasPlaceholder(t.quote) && !hasPlaceholder(t.name))
    .map((t) => ({ ...t, role: stripPlaceholders(t.role) }));

export function whatsappLink(value: string): string | null {
  const digits = value.replace(/\D/g, "");
  return hasPlaceholder(value) || !digits ? null : `https://wa.me/${digits}`;
}

type MatchStep = {
  q: string;
  options: { label: string; scores: Record<string, number | undefined>; line?: string; timeline?: string }[];
};

// The first answer picks the service. Each later one adds its own line to the result
// and is passed on to the contact form.
export function matchResult(steps: MatchStep[], answers: number[]) {
  const chosen = answers.map((a, i) => steps[i].options[a]);
  const ranked = Object.entries(chosen[0].scores).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0));
  return {
    serviceId: ranked[0][0],
    lines: chosen.slice(1).flatMap((o) => (o.line ? [o.line] : [])),
    timeline: chosen.reduce((found, o) => o.timeline ?? found, ""),
    message: steps.map((s, i) => `${s.q} ${chosen[i].label}`).join("\n") + "\n\nA bit more about the project: ",
  };
}

// Where word n sits, as a % of its height, while word i is showing. The word just
// shown goes up; every other word waits below, so the motion never reverses.
export function rotatorOffset(n: number, i: number, len: number): -110 | 0 | 110 {
  if (n === i) return 0;
  return n === (i - 1 + len) % len ? -110 : 110;
}

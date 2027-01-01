import { Reveal } from "./Reveal";

export function SectionHead({
  kicker,
  title,
  lead,
  light = false,
  align = "left",
}: {
  kicker: string;
  title: string;
  lead?: string;
  light?: boolean;
  align?: "left" | "center";
}) {
  return (
    <Reveal className={`mb-8 max-w-3xl sm:mb-12 ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className={`mb-4 font-mono text-sm ${light ? "text-lime-700" : "text-lime"}`}>~/{kicker}</p>
      <h2 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">{title}</h2>
      {lead && <p className={`mt-5 text-lg ${light ? "text-ink/70" : "text-white/70"}`}>{lead}</p>}
    </Reveal>
  );
}

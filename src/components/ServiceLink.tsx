"use client";
import { selectService } from "./Problems";

// A link to one service: opens its tab in the Services section.
export function ServiceLink({ id, children }: { id: string; children: string }) {
  return (
    <a
      href="#services"
      onClick={(e) => { e.preventDefault(); selectService(id); }}
      className="text-white/75 hover:text-lime"
    >
      {children}
    </a>
  );
}

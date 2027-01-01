// Every address on the site, worked out from the content.
import { faq, projects, services } from "../content/site.ts";
import { visibleFaq } from "./content.ts";

export const servicePath = (id: string) => `/services/${services.find((s) => s.id === id)!.slug}`;
export const projectPath = (id: string) => `/work/${projects.find((p) => p.id === id)!.slug}`;

export const allPaths = () => [
  "/",
  "/work",
  ...projects.map((p) => projectPath(p.id)),
  "/services",
  ...services.map((s) => servicePath(s.id)),
  "/about",
  "/contact",
];

// Links to sections of the old one-page site, and where each lives now.
export const LEGACY: Record<string, string> = {
  "#services": "/services",
  "#work": "/work",
  "#process": "/about#process",
  "#about": "/about",
  "#faq": "/contact#faq",
  "#contact": "/contact",
  "#matcher": "/contact#matcher",
  ...Object.fromEntries(projects.map((p) => [`#work-${p.id}`, projectPath(p.id)])),
};

export const relatedFaq = (topics: string[]) =>
  visibleFaq(faq)
    .filter((f) => f.topics.some((t) => topics.includes(t)))
    .map(({ q, a }) => ({ q, a }));

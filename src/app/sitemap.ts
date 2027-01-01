import type { MetadataRoute } from "next";
import { allPaths } from "@/lib/routes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://techtilde.com";
  return allPaths().map((path) => ({ url: new URL(path, base).href }));
}

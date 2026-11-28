import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { posts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await originOf();
  const all = await posts();
  return [
    { url: `${origin}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/blog`, changeFrequency: "daily", priority: 0.8 },
    ...all.map((one) => ({ url: `${origin}/blog/${one.slug}`, lastModified: one.updated_at, priority: 0.6 })),
  ];
}

async function originOf(): Promise<string> {
  const all = await headers();
  return `${all.get("x-forwarded-proto") ?? "https"}://${all.get("host")}`;
}

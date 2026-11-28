import type { MetadataRoute } from "next";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const all = await headers();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${all.get("x-forwarded-proto") ?? "https"}://${all.get("host")}/sitemap.xml`,
  };
}

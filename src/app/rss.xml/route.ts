import { posts } from "@/lib/blog";
import { site } from "@/lib/site";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const items = (await posts())
    .slice(0, 50)
    .map(
      (one) => `<item><title>${xml(one.title)}</title><link>${origin}/blog/${one.slug}</link><guid>${origin}/blog/${one.slug}</guid><pubDate>${new Date(one.published_at).toUTCString()}</pubDate><description>${xml(one.description)}</description></item>`,
    )
    .join("");
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(site.name)}</title><link>${origin}/blog</link><description>${xml(site.name)} blog</description>${items}</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}

function xml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

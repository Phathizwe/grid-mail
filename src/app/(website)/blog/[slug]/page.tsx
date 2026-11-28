import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { mediaUrl, post } from "@/lib/blog";
import { site } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const one = await post(slug);
  if (one === null) return {};
  const images = one.cover ? [{ url: mediaUrl(one.cover), alt: one.cover_alt }] : [];
  return {
    title: one.title,
    description: one.description,
    alternates: { canonical: `/blog/${one.slug}` },
    openGraph: { type: "article", title: one.title, description: one.description, publishedTime: one.published_at, images },
    twitter: { card: images.length > 0 ? "summary_large_image" : "summary", title: one.title, description: one.description },
  };
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  await connection();
  const { slug } = await params;
  const one = await post(slug);
  if (one === null) notFound();
  const structured = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: one.title,
    description: one.description,
    datePublished: one.published_at,
    dateModified: one.updated_at,
    ...(one.cover ? { image: mediaUrl(one.cover) } : {}),
    publisher: { "@type": "Organization", name: site.name },
  };
  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-3xl px-5 py-16">
      <Link className="mb-8 inline-block text-sm text-muted-foreground hover:text-foreground" href="/blog">
        Blog
      </Link>
      <article>
        <h1 className="text-4xl font-bold tracking-tight text-balance">{one.title}</h1>
        <time className="mt-3 mb-8 block text-sm text-muted-foreground" dateTime={one.published_at}>
          {new Date(one.published_at).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" })}
        </time>
        {one.cover ? (
          <img
            alt={one.cover_alt}
            className="mb-10 aspect-video w-full rounded-lg object-cover"
            src={mediaUrl(one.cover)}
          />
        ) : null}
        {/* Rendered and made safe when it was published. */}
        <div
          className="prose prose-neutral max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: one.body_html }}
        />
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }}
      />
    </main>
  );
}

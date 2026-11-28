import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { mediaUrl, posts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/rss.xml" } },
};

function day(when: string): string {
  return new Date(when).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogPage() {
  await connection();
  const all = await posts();
  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-3xl px-5 py-16">
      <h1 className="mb-8 text-4xl font-bold tracking-tight">Blog</h1>
      {all.length === 0 ? (
        <p className="grid min-h-64 place-items-center rounded-xl border border-dashed text-muted-foreground">
          No articles yet.
        </p>
      ) : (
        <ul className="divide-y border-y">
          {all.map((one) => (
            <li key={one.slug}>
              <Link
                className="group grid gap-5 py-7 sm:items-center sm:gap-8 sm:has-[img]:grid-cols-[1fr_12rem]"
                href={`/blog/${one.slug}`}
              >
                <div>
                  <time className="text-sm text-muted-foreground" dateTime={one.published_at}>
                    {day(one.published_at)}
                  </time>
                  <h2 className="mt-1.5 mb-2 text-xl font-semibold underline-offset-4 group-hover:underline">
                    {one.title}
                  </h2>
                  <p className="line-clamp-3 text-muted-foreground">{one.description}</p>
                </div>
                {one.cover ? (
                  <img
                    alt={one.cover_alt}
                    className="order-first aspect-3/2 w-full rounded-lg object-cover sm:order-none"
                    loading="lazy"
                    src={mediaUrl(one.cover)}
                  />
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

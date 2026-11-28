import { db } from "./db";

export interface Post {
  slug: string;
  title: string;
  description: string;
  body_html: string;
  cover: string | null;
  cover_alt: string;
  search: string;
  published_at: string;
  updated_at: string;
}

export type PostSummary = Omit<Post, "body_html">;

/** Every article, newest first. */
export async function posts(): Promise<PostSummary[]> {
  const { results } = await (await db())
    .prepare(
      "SELECT slug, title, description, cover, cover_alt, search, published_at, updated_at FROM posts ORDER BY published_at DESC",
    )
    .all<PostSummary>();
  return results;
}

export async function post(slug: string): Promise<Post | null> {
  return (await db()).prepare("SELECT * FROM posts WHERE slug = ?").bind(slug).first<Post>();
}

/** A picture's address on this site. */
export function mediaUrl(name: string): string {
  return `/media/${encodeURIComponent(name)}`;
}

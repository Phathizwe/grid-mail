import { redirect } from "next/navigation";

/**
 * The site's address on its own never answers "not found": until the site has a home page, it opens the blog.
 * A site that is only the blog (or only one section) keeps this, pointed at that section. Building a home page
 * means replacing this file. The redirect is temporary (307), so a home page built later takes over at once.
 */
export default function Home() {
  redirect("/blog");
}

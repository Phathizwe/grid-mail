import { getCloudflareContext } from "@opennextjs/cloudflare";

/** The app's D1 database (bound as DB in wrangler.jsonc). */
export async function db(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  return (env as unknown as { DB: D1Database }).DB;
}

import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Someone asking for a copy of their data or for it to be deleted, from the privacy page's form (/privacy,
 * /privacy/delete). Brainer takes the request: it emails them a link to confirm it's them, and once they do, gives
 * them a file of what the company holds on them, or deletes it and makes sure they're never written to again. Brainer sets this, and the site has it from its next deploy;
 * until then the page gives the company's address to write to instead.
 *
 *   BRAINER_PRIVACY_URL   where a request goes (POST { email, want: "delete" | "copy" }), this company's own
 *   COMPANY_EMAIL         the company's own address, where people write about their data (when it has one)
 */
export async function deletionUrl(): Promise<string | null> {
  const { env } = await getCloudflareContext({ async: true });
  const url = (env as unknown as Record<string, string | undefined>).BRAINER_PRIVACY_URL;
  return url && /^https?:\/\//.test(url) ? url : null;
}

/** The company's own address, from Brainer: where people write about their data, unless lib/privacy.ts names one. */
export async function companyEmail(): Promise<string | null> {
  const { env } = await getCloudflareContext({ async: true });
  const address = (env as unknown as Record<string, string | undefined>).COMPANY_EMAIL;
  return address && address.includes("@") ? address : null;
}

/** Hands one request to Brainer. Whether it was taken. */
export async function askAboutData(email: string, want: "delete" | "copy"): Promise<boolean> {
  const url = await deletionUrl();
  if (!url) return false;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, want }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Whether the store sells (Stripe takes payments), and whether Meta's ads tracking is on: what the page lists. */
export async function siteServices(): Promise<{ store: boolean; meta: boolean }> {
  const { env } = await getCloudflareContext({ async: true });
  const vars = env as unknown as Record<string, string | undefined>;
  return { store: Boolean(vars.BRAINER_STORE_URL), meta: Boolean(vars.META_PIXEL_ID) };
}

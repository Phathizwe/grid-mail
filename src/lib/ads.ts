import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cookies, headers } from "next/headers";
import { CONSENT_COOKIE, readConsent } from "./consent";

/**
 * Ads on Meta. Brainer sets these when the founder connects Meta, and the site
 * has them from its next deploy; until then they're absent and nothing here runs.
 *
 *   META_PIXEL_ID     the pixel the layout loads on every page, once a visitor accepts marketing cookies (components/meta-pixel.tsx)
 *   BRAINER_ADS_URL   where trackSignup reports a signup, for Brainer to pass to Meta
 *   BRAINER_ADS_KEY   which company it's from
 */
async function adsEnv() {
  const { env, ctx } = await getCloudflareContext({ async: true });
  const vars = env as unknown as Record<string, string | undefined>;
  return { pixelId: vars.META_PIXEL_ID, url: vars.BRAINER_ADS_URL, key: vars.BRAINER_ADS_KEY, ctx };
}

/** The pixel's id, or null while Meta isn't connected. */
export async function pixelId(): Promise<string | null> {
  const id = (await adsEnv()).pixelId;
  return id && /^\d+$/.test(id) ? id : null;
}

/**
 * Someone just signed up: tells Meta, from the server, so ads can find more people
 * like them. Call it once, right where the account is made (a route handler or a
 * server action), with their email. It never throws and never slows the signup:
 * the report goes after the response. Only for someone who accepted marketing
 * cookies (lib/consent.ts): without that, nothing about them goes to Meta.
 */
export async function trackSignup(signup: { email?: string; eventId?: string } = {}): Promise<void> {
  try {
    const { url, key, ctx } = await adsEnv();
    if (!url || !key) return;
    const all = await headers();
    const jar = await cookies();
    if (!readConsent(jar.get(CONSENT_COOKIE)?.value)?.marketing) return;
    const report = fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        eventId: signup.eventId ?? crypto.randomUUID(),
        email: signup.email,
        url: all.get("referer") ?? undefined,
        ip: all.get("cf-connecting-ip") ?? all.get("x-forwarded-for")?.split(",")[0]?.trim(),
        userAgent: all.get("user-agent") ?? undefined,
        // Set by the pixel: they tie the signup to the ad that was clicked.
        fbp: jar.get("_fbp")?.value,
        fbc: jar.get("_fbc")?.value,
      }),
    }).catch(() => undefined);
    ctx.waitUntil(report);
  } catch {
    // Ads tracking never breaks a signup.
  }
}

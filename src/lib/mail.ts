import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Email from the company's own address, sent by Brainer. Server only. Replies come back to the company.
 * Brainer sets these, and the site has them from its next deploy:
 *
 *   BRAINER_MAIL_URL   where an email goes
 *   BRAINER_MAIL_KEY   this site's key
 */
export interface Email {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  /** Only List-Unsubscribe and List-Unsubscribe-Post. */
  headers?: Record<string, string>;
}

/** Sends one email, to one person. Whether it went. When Brainer says it was busy (nothing sent), it tries again. */
export async function sendEmail(email: Email): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true });
  const vars = env as unknown as Record<string, string | undefined>;
  const url = vars.BRAINER_MAIL_URL;
  const key = vars.BRAINER_MAIL_KEY;
  if (!url || !key) return false;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify(email),
      });
      if (response.ok) return true;
      // Busy or over a limit for now: nothing was sent, so another try can't send it twice.
      if (response.status !== 503 && response.status !== 429) {
        console.error("sendEmail:", response.status, await response.text().catch(() => ""));
        return false;
      }
    } catch (error) {
      // It may have gone: not tried again.
      console.error("sendEmail:", error);
      return false;
    }
  }
  return false;
}

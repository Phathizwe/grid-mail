import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * What people send through the site's forms (contact, a demo request, a newsletter signup, a job application, a
 * feature request, a survey): handed to Brainer, where the company's team reads and answers each one from the
 * company's address. Server only: call it from a server action or a route, never from the browser. Brainer sets
 * this, and the site has it from its next deploy:
 *
 *   BRAINER_FORMS_URL   where an entry goes, this company's own
 *
 * Ask for an email whenever the person expects an answer. Put a form's other questions in `fields`, by the label
 * the person saw. Add a hidden field bots fill and people don't, and drop the entry when it's filled.
 */
export type FormKind = "contact" | "demo" | "newsletter" | "application" | "feature" | "survey";

export interface FormEntry {
  kind: FormKind;
  email?: string;
  name?: string;
  message?: string;
  /** The form's other answers, by the label the person saw: { "Company size": "11–50" }. */
  fields?: Record<string, string>;
  /** The page it was sent from: "/pricing". */
  page?: string;
}

/** Hands one entry to Brainer. Whether it was taken: when it wasn't, tell the person to try again. */
export async function sendFormEntry(entry: FormEntry): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true });
  const url = (env as unknown as Record<string, string | undefined>).BRAINER_FORMS_URL;
  if (!url || !/^https?:\/\//.test(url)) return false;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (response.ok) return true;
      // Busy or over a limit for now: nothing was kept, so another try can't keep it twice.
      if (response.status !== 503 && response.status !== 429) {
        console.error("sendFormEntry:", response.status, await response.text().catch(() => ""));
        return false;
      }
    } catch (error) {
      console.error("sendFormEntry:", error);
      return false;
    }
  }
  return false;
}

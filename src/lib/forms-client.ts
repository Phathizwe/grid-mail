/**
 * Browser-side sender for the site's four forms. They post to the Grid Mail forms Worker
 * (see /forms-worker). Set NEXT_PUBLIC_FORMS_URL at build time to the Worker's address,
 * e.g. https://gridmail-forms.<account>.workers.dev
 */
const FORMS_URL = process.env.NEXT_PUBLIC_FORMS_URL ?? "";

export interface FormPayload {
  kind: "demo" | "newsletter" | "contact" | "feature";
  email: string;
  name?: string;
  message?: string;
  fields?: Record<string, string>;
  page?: string;
}

export async function postForm(payload: FormPayload): Promise<{ success: boolean; error?: string }> {
  if (!FORMS_URL) return { success: false, error: "This form isn't available right now. Please email grid-mail@brainer.one." };
  try {
    const r = await fetch(`${FORMS_URL.replace(/\/$/, "")}/submit`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) return { success: true };
    const data = (await r.json().catch(() => ({}))) as { error?: string };
    return { success: false, error: data.error || "Something went wrong. Please try again." };
  } catch {
    return { success: false, error: "Couldn't reach the server. Please try again." };
  }
}

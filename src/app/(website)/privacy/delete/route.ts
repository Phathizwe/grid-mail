import { askAboutData } from "@/lib/data-requests";

/**
 * The privacy page's form: "Download my data" or "Delete my data" (the button pressed). The request goes to Brainer
 * (lib/data-requests.ts), which emails the person a link to confirm it's them. Back on /privacy, the page says to
 * check their inbox, or that it didn't go.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const want = form.get("want") === "copy" ? "copy" : "delete";
  const origin = new URL(request.url).origin;
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
  const taken = valid && (await askAboutData(email, want));
  return Response.redirect(`${origin}/privacy?${want === "copy" ? "copy" : "deletion"}=${taken ? "sent" : "failed"}#delete`, 303);
}

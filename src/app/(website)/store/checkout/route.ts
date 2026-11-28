import { currentUser } from "@/lib/current-user";
import { checkout } from "@/lib/store";

/**
 * A buyer chose a price on /store: Brainer makes the checkout on the founder's Stripe account,
 * and the buyer goes to Stripe's page. They come back to /store/thanks (paid) or /store (not).
 * Signed in, what they buy is theirs: entitlements(user).purchases gives it back (a download's link too).
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const priceId = String(form.get("priceId") ?? "");
  const email = String(form.get("email") ?? "").trim() || undefined;
  const origin = new URL(request.url).origin;
  if (priceId === "") {
    return Response.redirect(`${origin}/store`, 303);
  }
  try {
    const user = (await currentUser()) ?? undefined;
    const url = await checkout({
      priceId,
      email,
      user,
      successUrl: `${origin}/store/thanks`,
      cancelUrl: `${origin}/store`,
    });
    return Response.redirect(url, 303);
  } catch {
    return Response.redirect(`${origin}/store?unavailable=1`, 303);
  }
}

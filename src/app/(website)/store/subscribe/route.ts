import { currentUser } from "@/lib/current-user";
import { SIGN_IN_PATH, subscribe } from "@/lib/store";

/**
 * Subscribe (a form on /pricing): Brainer makes the checkout on the founder's Stripe account, as the
 * signed-in user's own customer, and the subscriber goes to Stripe's page. They come back to
 * /store/thanks (subscribed) or /pricing (not). Signed out: sign in first, then back to /pricing.
 */
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const user = await currentUser();
  if (user === null) {
    return Response.redirect(`${origin}${SIGN_IN_PATH}?next=${encodeURIComponent("/pricing")}`, 303);
  }
  const priceId = String((await request.formData()).get("priceId") ?? "");
  if (priceId === "") {
    return Response.redirect(`${origin}/pricing`, 303);
  }
  try {
    return Response.redirect(await subscribe(user, priceId, origin), 303);
  } catch {
    return Response.redirect(`${origin}/pricing?unavailable=1`, 303);
  }
}

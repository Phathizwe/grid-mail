import { currentUser } from "@/lib/current-user";
import { portal, SIGN_IN_PATH } from "@/lib/store";

/** Manage plan (a form): Stripe's page where the signed-in subscriber changes or cancels; back to /pricing. */
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const user = await currentUser();
  if (user === null) {
    return Response.redirect(`${origin}${SIGN_IN_PATH}?next=${encodeURIComponent("/pricing")}`, 303);
  }
  try {
    return Response.redirect(await portal(user, `${origin}/pricing`), 303);
  } catch {
    return Response.redirect(`${origin}/pricing?unavailable=1`, 303);
  }
}

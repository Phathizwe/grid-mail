import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { currentUser } from "@/lib/current-user";
import { order, refreshEntitlements } from "@/lib/store";
import "../store.css";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false },
};

/** Every this many seconds the page looks again, up to TRIES times (about 30 seconds), then stops. */
const EVERY_SECONDS = 2;
const TRIES = 15;

/**
 * Back from Stripe. Only Stripe's webhook to Brainer says something is paid, never this page: a moment
 * after checkout, or later for a slower payment method. A download's link shows once paid; a tip or a
 * service is thanked. A subscription (support or a plan) waits here, looking again every 2 seconds (fresh,
 * never a kept answer), until it's on; it never gates itself, and never says a payment failed.
 */
export default async function ThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; try?: string }>;
}) {
  await connection();
  const { session_id: sessionId, try: tried } = await searchParams;
  const found = sessionId ? await order(sessionId).catch(() => null) : null;
  return (
    <main className="store">
      <h1>Thank you</h1>
      {found === null ? (
        <p>We couldn't find that order.</p>
      ) : found.subscription ? (
        <Subscription
          sessionId={sessionId ?? ""}
          attempt={Math.min(Math.max(Math.trunc(Number(tried ?? 0)) || 0, 0), TRIES)}
          confirmed={found.confirmed}
          paid={found.status === "paid"}
          supporter={found.offer === "support"}
        />
      ) : found.status === "paid" ? (
        found.offer === "tip" ? (
          <p>Thank you for your support. It means a lot. A receipt is on its way to your email.</p>
        ) : found.offer === "service" ? (
          <p>
            Your payment went through{found.productName ? ` for ${found.productName}` : ""}. We'll be in touch
            by email about what's next.
          </p>
        ) : (
          <>
            <p>Your payment went through{found.productName ? ` for ${found.productName}` : ""}.</p>
            {found.downloadUrl ? (
              <a className="store-download" href={found.downloadUrl}>
                Download
              </a>
            ) : null}
            <p>Keep this link: it works for 7 days.</p>
          </>
        )
      ) : found.status === "pending" ? (
        <p>Your payment is being confirmed. Refresh this page in a moment.</p>
      ) : found.status === "refunded" ? (
        <p>
          {found.offer === "download"
            ? "This order was refunded, so its download is no longer available."
            : "This payment was refunded."}
        </p>
      ) : found.status === "disputed" ? (
        <p>
          {found.offer === "download"
            ? "This payment is disputed, so its download is paused. Contact us to sort it out."
            : "This payment is disputed. Contact us to sort it out."}
        </p>
      ) : (
        <p>The payment didn't go through. You haven't been charged.</p>
      )}
      <p>
        <Link href="/store">Back to the store</Link>
      </p>
    </main>
  );
}

/**
 * Whether this checkout's own subscription is on yet: Brainer has it once Stripe's webhook came (another
 * plan the subscriber already had doesn't count). Then what's kept for them is read fresh.
 */
async function Subscription({
  sessionId,
  attempt,
  confirmed,
  paid,
  supporter,
}: {
  sessionId: string;
  attempt: number;
  confirmed: boolean;
  paid: boolean;
  /** Support: no account, nothing unlocked; Stripe's page to change or cancel comes by email (when the store sends email). */
  supporter: boolean;
}) {
  if (confirmed && supporter) {
    return (
      <>
        <p>You're a supporter. Thank you: it means a lot.</p>
        <p>
          You can change or cancel it whenever you like: look for our thank-you email with the link, and if
          it hasn't come, just get in touch and we'll do it for you.
        </p>
      </>
    );
  }
  if (confirmed) {
    const user = await currentUser();
    if (user) await refreshEntitlements(user).catch(() => null);
    return (
      <>
        <p>You're subscribed.</p>
        <p>
          <Link href="/">Start using it</Link>
        </p>
      </>
    );
  }
  const again = `/store/thanks?session_id=${encodeURIComponent(sessionId)}&try=${attempt + 1}`;
  if (attempt < TRIES) {
    return (
      <>
        <meta httpEquiv="refresh" content={`${EVERY_SECONDS};url=${again}`} />
        <p>Confirming your subscription…</p>
      </>
    );
  }
  return (
    <>
      <p>
        {paid
          ? "Your payment went through. Your access will appear in a minute."
          : "Your payment is still being confirmed. This can take a minute."}
      </p>
      <p>
        <Link href={again} prefetch={false}>
          Check again
        </Link>
      </p>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { currentUser } from "@/lib/current-user";
import {
  amountLabel,
  catalog,
  entitlements,
  PERIODS,
  type Period,
  perLabel,
  periodSaving,
  type Price,
  type Product,
  SIGN_IN_PATH,
  sellsSubscriptions,
} from "@/lib/store";
import "../store/store.css";

export const metadata: Metadata = {
  title: "Pricing",
  alternates: { canonical: "/pricing" },
};

/**
 * The founder's plans, read from Brainer on every visit (lib/store.ts), as they built them in Brainer:
 * the Free plan first, then each plan in their order, the most popular one raised, a billing period
 * switch (Monthly, 3 months, 6 months, Yearly: the ones the plans have; ?billing=yearly) with what the
 * longer ones save, the trial, and what each includes. A new plan or price
 * shows with no deploy. Subscribing is as the signed-in user (/store/subscribe); a subscriber manages
 * theirs on Stripe's page (/account/billing). Only for an app that declares paid features (features.json).
 */
export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ feature?: string; unavailable?: string; billing?: string }>;
}) {
  if (!sellsSubscriptions) notFound();
  await connection();
  const { feature, unavailable, billing } = await searchParams;
  const [found, user] = await Promise.all([catalog(), currentUser()]);
  // Only app plans: recurring support is on /store.
  const plans = (found?.products ?? []).filter((product) => product.offer === "plan");
  const free = found?.freePlan ?? null;
  const mine = user ? await entitlements(user).catch(() => null) : null;
  const subscribed = (mine?.subscriptions ?? []).some((one) => ["active", "trialing", "past_due"].includes(one.status));
  // The periods any plan sells at, shortest first; the switch shows them when there's more than one.
  const periods = PERIODS.filter((one) => plans.some((plan) => plan.prices.some((price) => price.interval === one.period)));
  const period: Period = (periods.find((one) => one.query === billing) ?? periods[0])?.period ?? "month";
  const best = (one: Period) => Math.max(0, ...plans.map((plan) => periodSaving(plan, one) ?? 0));
  return (
    <main className="store pricing">
      <h1>Pricing</h1>
      {unavailable ? <p role="alert">That couldn't be done just now. Try again in a moment.</p> : null}
      {feature ? <p role="alert">That needs a subscription.</p> : null}
      {found === null ? <p>Plans can't be shown right now. Try again in a moment.</p> : null}
      {found !== null && plans.length === 0 ? <p>No plans yet.</p> : null}
      {periods.length > 1 ? (
        <nav className="pricing-toggle" aria-label="Billing period">
          {periods.map((one, index) => (
            <Link
              key={one.period}
              href={index === 0 ? "/pricing" : `/pricing?billing=${one.query}`}
              aria-current={period === one.period ? "page" : undefined}
            >
              {one.label}
              {periods.length === 2 && best(one.period) > 0 ? ` · save up to ${best(one.period)}%` : ""}
            </Link>
          ))}
        </nav>
      ) : null}
      <div className="pricing-grid">
        {free && plans.length > 0 ? (
          <section className="pricing-card">
            <h2>{free.name}</h2>
            {free.gives ? <p className="pricing-gives">{free.gives}</p> : null}
            <p className="pricing-price">Free</p>
            {user ? null : (
              <Link className="store-button" href={`${SIGN_IN_PATH}?next=/`}>
                Get started
              </Link>
            )}
            <Includes lines={free.includes} />
          </section>
        ) : null}
        {plans.map((plan) => (
          <Plan key={plan.id} plan={plan} period={period} />
        ))}
      </div>
      {subscribed ? (
        <form method="post" action="/account/billing">
          <button type="submit">Manage your plan</button>
        </form>
      ) : null}
    </main>
  );
}

function Plan({ plan, period }: { plan: Product; period: Period }) {
  // The chosen period's price, or the plan's other one when it has only that.
  const price: Price | undefined =
    plan.prices.find((one) => one.interval === period) ?? plan.prices.find((one) => one.interval !== null);
  const saving = price?.interval ? periodSaving(plan, price.interval) : null;
  return (
    <section className={plan.highlighted ? "pricing-card pricing-card--popular" : "pricing-card"}>
      {plan.highlighted ? <span className="pricing-badge">Most popular</span> : null}
      <h2>{plan.name}</h2>
      {plan.gives ? <p className="pricing-gives">{plan.gives}</p> : plan.description ? <p className="pricing-gives">{plan.description}</p> : null}
      {price ? (
        <p className="pricing-price">
          {amountLabel(price)}
          {price.interval ? <span> / {perLabel(price.interval)}</span> : null}
          {saving ? <em>Save {saving}%</em> : null}
        </p>
      ) : null}
      {price ? (
        <form method="post" action="/store/subscribe">
          <input type="hidden" name="priceId" value={price.id} />
          <button type="submit">{plan.trialDays ? `Start ${plan.trialDays}-day free trial` : "Subscribe"}</button>
        </form>
      ) : null}
      {plan.trialDays ? <p className="pricing-note">No charge for {plan.trialDays} days.</p> : null}
      <Includes lines={plan.includes} />
    </section>
  );
}

function Includes({ lines }: { lines: { label: string }[] }) {
  if (lines.length === 0) return null;
  return (
    <ul className="pricing-includes">
      {lines.map((line) => (
        <li key={line.label}>{line.label}</li>
      ))}
    </ul>
  );
}

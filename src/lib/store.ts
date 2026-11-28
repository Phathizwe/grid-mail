import { getCloudflareContext } from "@opennextjs/cloudflare";
import { redirect } from "next/navigation";
import declared from "../../features.json";

/**
 * The store: what the founder sells on their own Stripe account, read from Brainer on every visit,
 * so a product added, changed or taken off sale shows at once, with no deploy. Brainer sets these
 * when Stripe approves the founder's account, and the site has them from its next deploy; until
 * then they're absent and the store is empty.
 *
 *   BRAINER_STORE_URL   where the store is read from
 *   BRAINER_STORE_KEY   which company it is (server-only: never send it to the browser)
 *
 * The site never holds a Stripe key: checkout is made by Brainer, on the founder's account.
 *
 * What the founder sells (Product.offer): a download (a file, once paid), a tip (the buyer chooses the
 * amount on Stripe's page), a service (paid for, nothing to download), support (monthly, every 3 or 6
 * months, or yearly; no account needed) and plans (unlock the app's paid features; on /pricing, signed in).
 *
 * Paid features (the adding-the-paywall skill): the app declares them in features.json, the founder's
 * subscriptions unlock them, and the app's server asks Brainer what a signed-in user may use:
 *
 *   await requireFeature(await currentUser(), "pro-reports", "/reports")    a page or server action: allowed, or redirected
 *   const denied = await checkFeature(user, "pro-reports")       a route handler: null, or a 401/402 to return
 *   await hasFeature(user, "pro-reports")                        only to change what the page shows
 *   subscribe(user, priceId, origin) · portal(user, returnUrl)   Stripe's checkout and portal, as this user
 *
 * Access belongs to the app's own user (its id, from its session), never to an email. An answer is kept
 * 60 seconds per user; after that Brainer must answer, and when it can't, nothing is allowed.
 */
/**
 * Which store pages these are: Brainer sends tips, services and support only to pages that can show them
 * (2), and knows /pricing shows plans as the founder built them (3: order, most popular, what each
 * includes, the Free plan), and that it shows prices billed every 3 or 6 months, not only monthly and
 * yearly (4).
 */
export const STORE_VERSION = 4;

async function storeEnv(): Promise<{ url: string; key: string } | null> {
  const { env } = await getCloudflareContext({ async: true });
  const vars = env as unknown as Record<string, string | undefined>;
  return vars.BRAINER_STORE_URL && vars.BRAINER_STORE_KEY
    ? { url: vars.BRAINER_STORE_URL.replace(/\/$/, ""), key: vars.BRAINER_STORE_KEY }
    : null;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  const store = await storeEnv();
  if (!store) return null;
  const response = await fetch(`${store.url}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      authorization: `Bearer ${store.key}`,
      "content-type": "application/json",
      "x-brainer-store": String(STORE_VERSION),
      ...init.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`The store answered ${response.status}: ${(await response.text()).slice(0, 200)}`);
  }
  return (await response.json()) as T;
}

export interface Price {
  id: string;
  /** null: paid once. Otherwise how often it bills: every 1, 3, 6 or 12 months. */
  interval: Period | null;
  /** In the currency's smallest unit (cents; whole yen; thousandths of a dinar). A tip's: its suggested amount. */
  amount: number;
  currency: string;
  /** A tip: the buyer chooses the amount on Stripe's page, from the minimum. Null: a fixed price. */
  custom: { preset: number; minimum: number; maximum: number | null } | null;
}

export type Offer = "download" | "tip" | "service" | "support" | "plan";

/** How often a subscription bills. */
export type Period = "month" | "quarter" | "half_year" | "year";

/** Every billing period, shortest first, with its words and how many months it is. */
export const PERIODS: { period: Period; months: number; label: string; per: string; query: string }[] = [
  { period: "month", months: 1, label: "Monthly", per: "month", query: "monthly" },
  { period: "quarter", months: 3, label: "3 months", per: "3 months", query: "quarterly" },
  { period: "half_year", months: 6, label: "6 months", per: "6 months", query: "half-yearly" },
  { period: "year", months: 12, label: "Yearly", per: "year", query: "yearly" },
];

/** "month", "3 months": what a price is per. */
export function perLabel(period: Period): string {
  return PERIODS.find((one) => one.period === period)?.per ?? period;
}

export interface Product {
  id: string;
  kind: "one_time" | "subscription";
  offer: Offer;
  name: string;
  description: string;
  prices: Price[];
  /** Subscriptions: what it gives (the founder's words), and the features it unlocks. */
  gives: string;
  unlocks: string[];
  /** Plans: "Most popular" on /pricing. */
  highlighted: boolean;
  /** Plans: days free before the first charge. */
  trialDays: number | null;
  /** Plans: what it includes, in order, as /pricing lists it (some may still be being built). */
  includes: { label: string }[];
}

/** The Free plan /pricing shows first, when the founder has one (nothing is charged). */
export interface FreePlan {
  name: string;
  gives: string;
  includes: { label: string }[];
}

export interface Catalog {
  products: Product[];
  freePlan: FreePlan | null;
}

/**
 * What's for sale now. Empty while the store isn't set up (or the founder's plan doesn't sell); null
 * when Brainer couldn't be reached, which the page says rather than showing an empty store.
 */
export async function products(): Promise<Product[] | null> {
  return (await catalog())?.products ?? null;
}

/** What's for sale and the Free plan, as /pricing shows them; null when Brainer couldn't be reached. */
export async function catalog(): Promise<Catalog | null> {
  try {
    const found = await call<Catalog>("/products");
    return { products: found?.products ?? [], freePlan: found?.freePlan ?? null };
  } catch (error) {
    console.error("Store: couldn't read the products", error);
    return null;
  }
}

/** Stripe's checkout page for one price: send the buyer there (a 303). */
export async function checkout(input: {
  priceId: string;
  email?: string;
  /** The app's signed-in user: a plan needs one; anything paid once is then theirs too (entitlements' purchases). */
  user?: AppUser;
  successUrl: string;
  cancelUrl: string;
}): Promise<string> {
  const made = await call<{ url: string }>("/checkout", { method: "POST", body: JSON.stringify(input) });
  if (!made) throw new Error("The store isn't set up yet.");
  return made.url;
}

export interface Order {
  status: "pending" | "paid" | "failed" | "refunded" | "disputed";
  productName: string | null;
  /** What was bought: what the thanks page says. */
  offer: Offer | null;
  /** A paid download's file: a link that works for 7 days (also emailed to the buyer). */
  downloadUrl: string | null;
  subscription: boolean;
  /** A subscription: this checkout's own, on, as Stripe's webhook told Brainer. */
  confirmed: boolean;
}

/** A checkout the buyer came back from: paid yet (Brainer hears it from Stripe, never from this page). */
export async function order(sessionId: string): Promise<Order | null> {
  return call<Order>(`/orders/${encodeURIComponent(sessionId)}`);
}

// ---------------------------------------------------------------------------
// Paid features
// ---------------------------------------------------------------------------

/** A feature the app declares in features.json: requireFeature(user, "typo") doesn't compile. */
export type Feature = keyof typeof declared;

/** The app's signed-in user, from its own session (src/lib/current-user.ts): never an email from a form. */
export interface AppUser {
  id: string;
  email: string;
}

export interface Entitlements {
  /** What they may use now. */
  features: Feature[];
  subscriptions: { productId: string | null; status: string; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean }[];
  /** What they paid for once while signed in, still theirs. A download's link is fresh each time (good 7 days). */
  purchases: { productId: string | null; paidAt: string | null; downloadUrl: string | null }[];
  /** The team's test account (Brainer's store { test_access }): paid features for a while, no payment. */
  testFeatures: string[];
  testUntil: string | null;
}

/** Brainer couldn't answer: nothing is allowed until it can. */
export class StoreUnavailable extends Error {}

/** How long one answer is kept for a user: Brainer is asked again after this. */
const KEEP_SECONDS = 60;

function cacheKey(user: AppUser): Request {
  return new Request(`https://store.internal/entitlements/${encodeURIComponent(user.id)}`);
}

/**
 * The Worker's own named cache, where there is one: not in `next dev`. Not caches.default: on Brainer (Workers for
 * Platforms) using that one throws.
 */
async function workerCache(): Promise<Cache | null> {
  const all = (globalThis as { caches?: CacheStorage }).caches;
  return all?.open ? await all.open("store").catch(() => null) : null;
}

/**
 * What this user may use now: kept 60 seconds, then asked of Brainer again. Throws StoreUnavailable when
 * Brainer doesn't answer (or the store isn't set up): every check then refuses.
 */
export async function entitlements(user: AppUser, options: { fresh?: boolean } = {}): Promise<Entitlements> {
  const cache = await workerCache();
  if (cache && !options.fresh) {
    const kept = await cache.match(cacheKey(user)).catch(() => undefined);
    if (kept) return (await kept.json()) as Entitlements;
  }
  let answer: Entitlements | null;
  try {
    answer = await call<Entitlements>(`/entitlements?user=${encodeURIComponent(user.id)}`, {
      signal: AbortSignal.timeout(5000),
    });
  } catch (error) {
    throw new StoreUnavailable(error instanceof Error ? error.message : "The store didn't answer");
  }
  if (answer === null) throw new StoreUnavailable("The store isn't set up yet");
  if (cache) {
    const response = new Response(JSON.stringify(answer), {
      headers: { "content-type": "application/json", "cache-control": `max-age=${KEEP_SECONDS}` },
    });
    await cache.put(cacheKey(user), response).catch(() => undefined);
  }
  return answer;
}

/** The same, never from what's kept: right after checkout or the portal. */
export function refreshEntitlements(user: AppUser): Promise<Entitlements> {
  return entitlements(user, { fresh: true });
}

/** Whether this user may use it: only to change what a page shows (a hidden button locks nothing). */
export async function hasFeature(user: AppUser | null, feature: Feature): Promise<boolean> {
  if (user === null) return false;
  try {
    return (await entitlements(user)).features.includes(feature);
  } catch {
    return false;
  }
}

/** Where someone signed out is sent first: the app's own sign-in page. */
export const SIGN_IN_PATH = "/sign-in";

/**
 * The lock for a page or server action: returns when this user may use the feature. Otherwise it redirects:
 * signed out → sign in, then back to `back` (this page's own path); not subscribed, or Brainer not
 * answering → /pricing.
 */
export async function requireFeature(user: AppUser | null, feature: Feature, back: string): Promise<void> {
  if (user === null) {
    redirect(`${SIGN_IN_PATH}?next=${encodeURIComponent(back)}`);
  }
  if (!(await hasFeature(user, feature))) {
    redirect(`/pricing?feature=${encodeURIComponent(String(feature))}`);
  }
}

/** The lock for a route handler: null when allowed, else the Response to return (401 or 402). */
export async function checkFeature(user: AppUser | null, feature: Feature): Promise<Response | null> {
  if (user === null) return Response.json({ error: "Sign in first." }, { status: 401 });
  if (await hasFeature(user, feature)) return null;
  return Response.json({ error: "This needs a subscription.", feature }, { status: 402 });
}

/** Stripe's checkout for a subscription price, as this user's own customer: its address (redirect there, 303). */
export async function subscribe(user: AppUser, priceId: string, origin: string): Promise<string> {
  return checkout({
    priceId,
    user,
    successUrl: `${origin}/store/thanks`,
    cancelUrl: `${origin}/pricing`,
  });
}

/** Stripe's page where this user changes or cancels their subscription; they come back to returnUrl. */
export async function portal(user: AppUser, returnUrl: string): Promise<string> {
  const made = await call<{ url: string }>("/portal", {
    method: "POST",
    body: JSON.stringify({ user: { id: user.id }, returnUrl }),
  });
  if (!made) throw new Error("The store isn't set up yet.");
  return made.url;
}

/** Whether the app declares any paid feature (features.json): /pricing shows only then. */
export const sellsSubscriptions = Object.keys(declared).length > 0;

/** How many decimals Stripe counts a currency in: 0 (JPY), 2 (USD) or 3 (BHD). */
function currencyDigits(currency: string): number {
  const zero = ["bif", "clp", "djf", "gnf", "jpy", "kmf", "krw", "mga", "pyg", "rwf", "ugx", "vnd", "vuv", "xaf", "xof", "xpf"];
  const three = ["bhd", "jod", "kwd", "omr", "tnd"];
  const code = currency.toLowerCase();
  return zero.includes(code) ? 0 : three.includes(code) ? 3 : 2;
}

function money(amount: number, currency: string): string {
  const value = amount / 10 ** currencyDigits(currency);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(value);
}

/** A price as people read it: "$29.00", "$9.00 / month", "$25.00 / 3 months", "any amount from $3.00". */
export function priceLabel(price: Price): string {
  if (price.custom) return `any amount from ${money(price.custom.minimum, price.currency)}`;
  const text = money(price.amount, price.currency);
  return price.interval === null ? text : `${text} / ${perLabel(price.interval)}`;
}

/** A price for one billing period, without the period: "$19.00". */
export function amountLabel(price: Price): string {
  return money(price.amount, price.currency);
}

/** What a plan's price for a longer period saves against paying monthly as long: 17 (%), or null. */
export function periodSaving(product: Product, period: Period): number | null {
  const months = PERIODS.find((one) => one.period === period)?.months ?? 1;
  const month = product.prices.find((price) => price.interval === "month");
  const other = product.prices.find((price) => price.interval === period);
  if (!month || !other || months === 1) return null;
  const saving = Math.round((1 - other.amount / (month.amount * months)) * 100);
  return saving > 0 ? saving : null;
}

/** What a plan's yearly price saves against twelve months of its monthly one: 17 (%), or null. */
export function yearlySaving(product: Product): number | null {
  return periodSaving(product, "year");
}

/** What a buy button says, by what's sold: "Support" for a tip or support, else "Buy". */
export function buyLabel(product: Product): string {
  return product.offer === "tip" || product.offer === "support" ? "Support" : "Buy";
}

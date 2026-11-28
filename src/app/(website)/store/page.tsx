import type { Metadata } from "next";
import { connection } from "next/server";
import { buyLabel, priceLabel, type Product, products, sellsSubscriptions } from "@/lib/store";
import "./store.css";

export const metadata: Metadata = {
  title: "Store",
  alternates: { canonical: "/store" },
};

/** What's for sale, read from Brainer on every visit (lib/store.ts): no deploy when it changes. */
export default async function StorePage({
  searchParams,
}: {
  searchParams: Promise<{ unavailable?: string }>;
}) {
  await connection();
  const { unavailable } = await searchParams;
  // Plans are bought on /pricing, which is there once the app declares a paid feature (features.json).
  const all = (await products())?.filter((product) => sellsSubscriptions || product.offer !== "plan") ?? null;
  const support = (all ?? []).filter((product) => product.offer === "tip" || product.offer === "support");
  const buy = (all ?? []).filter((product) => product.offer !== "tip" && product.offer !== "support");
  return (
    <main className="store">
      <h1>Store</h1>
      {unavailable ? (
        <p role="alert">That couldn't be bought just now. Try again in a moment.</p>
      ) : null}
      {all === null ? (
        <p>The store can't be reached right now. Try again in a moment.</p>
      ) : all.length === 0 ? (
        <p>Nothing for sale yet.</p>
      ) : null}
      {support.length > 0 && buy.length > 0 ? <h2 className="store-section">Support us</h2> : null}
      <Products list={support} />
      {support.length > 0 && buy.length > 0 ? <h2 className="store-section">Buy</h2> : null}
      <Products list={buy} />
    </main>
  );
}

function Products({ list }: { list: Product[] }) {
  if (list.length === 0) return null;
  return (
    <ul className="store-list">
      {list.map((product) => (
        <li key={product.id}>
          <h2>{product.name}</h2>
          {product.description ? <p>{product.description}</p> : null}
          <div className="store-prices">
            {product.offer === "plan" ? (
              // A plan is bought signed in, as the app's own user: on /pricing.
              <a className="store-button" href="/pricing">
                Subscribe · {product.prices.map(priceLabel).join(" or ")}
              </a>
            ) : (
              // Everything else goes straight to Stripe: a tip's amount is chosen there.
              product.prices.map((price) => (
                <form key={price.id} method="post" action="/store/checkout">
                  <input type="hidden" name="priceId" value={price.id} />
                  <button type="submit">
                    {buyLabel(product)} · {priceLabel(price)}
                  </button>
                </form>
              ))
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

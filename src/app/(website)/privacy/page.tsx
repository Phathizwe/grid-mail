import type { Metadata } from "next";
import { connection } from "next/server";
import { CookieSettingsLink } from "@/components/cookie-banner";
import { companyEmail, deletionUrl, siteServices } from "@/lib/data-requests";
import { privacy } from "@/lib/privacy";

export const metadata: Metadata = {
  title: "Privacy",
  alternates: { canonical: "/privacy" },
};

/**
 * The privacy policy: who runs the site, what it collects and why, who else receives it, how long it's kept, and
 * people's rights, with a form to have their data deleted. What's said about the company is lib/privacy.ts; what the
 * site's setup decides (the store's payments, Meta's ads tracking) is read on every visit, so it's never out of date.
 */
export default async function PrivacyPage({ searchParams }: PageProps<"/privacy">) {
  await connection();
  const [services, canDelete, params, address] = await Promise.all([
    siteServices(),
    deletionUrl(),
    searchParams,
    companyEmail(),
  ]);
  const deletion = params.deletion;
  const copy = params.copy;
  const contact = privacy.contactEmail || address;
  const writeTo = contact ? (
    <a href={`mailto:${contact}`} className="underline">
      {contact}
    </a>
  ) : (
    "us"
  );

  const collects = [
    ...privacy.collects,
    ...(services.store
      ? [
          {
            what: "Your email, and what you bought, when you buy something",
            why: "to take payment, send your receipt and give you what you paid for",
            basis: "to provide what you bought, and our legal duty to keep records",
          },
        ]
      : []),
    {
      what: "Which pages are visited, counted without cookies and without knowing who you are",
      why: "to see what people read, so we can make the site better",
      basis: "our legitimate interest",
    },
    ...(services.meta
      ? [
          {
            what: "That you came from one of our ads, and signed up (only if you accept marketing cookies)",
            why: "to show our ads to people who'll find them useful",
            basis: "your consent",
          },
        ]
      : []),
  ];

  const receivers = [
    { name: "Cloudflare", why: "hosts this site and its data" },
    ...(services.store ? [{ name: "Stripe", why: "takes payments" }] : []),
    ...(services.meta ? [{ name: "Meta", why: "our ads (only with your consent)" }] : []),
    ...(privacy.emailsPeople ? [{ name: "Our email delivery provider", why: "sends our emails" }] : []),
    ...privacy.services,
  ];

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16 text-neutral-800 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-neutral-950 [&_li]:mt-2 [&_p]:mt-3">
      <h1 className="text-3xl font-semibold text-neutral-950">Privacy</h1>
      {privacy.updated && <p className="text-sm text-neutral-500">Last updated {privacy.updated}</p>}
      <p>
        This page explains what {privacy.company} collects about you, why, and what you can ask us to do with it. We
        keep it short and only collect what we need.
      </p>

      <h2>Who we are</h2>
      <p>
        {privacy.company} runs this site{privacy.basedIn ? `, from ${privacy.basedIn}` : ""}.{" "}
        {contact ? <>For anything about your data, write to {writeTo}.</> : <>To have your data deleted, use the form at the end of this page.</>}
      </p>

      <h2>What we collect and why</h2>
      <ul className="list-disc pl-5">
        {collects.map((line) => (
          <li key={line.what}>
            <span className="font-medium text-neutral-950">{line.what}</span>: {line.why}. ({line.basis})
          </li>
        ))}
      </ul>
      {privacy.emailsPeople && (
        <p>
          We sometimes email people who have agreed to hear from us. Every email says how to stop them, and you can
          ask us at any time to stop or to delete what we hold about you.
        </p>
      )}

      <h2>Cookies</h2>
      <p>
        We use the cookies the site needs to work, like keeping you signed in.
        {services.meta
          ? " Marketing cookies are only used if you accept them, and you can change your mind at any time: "
          : " We don't use cookies to track you. "}
        {services.meta && <CookieSettingsLink className="underline" />}
      </p>

      <h2>Who else receives it</h2>
      <p>We never sell your data. These services handle it for us, only to do the job named:</p>
      <ul className="list-disc pl-5">
        {receivers.map((service) => (
          <li key={service.name}>
            <span className="font-medium text-neutral-950">{service.name}</span>: {service.why}
          </li>
        ))}
      </ul>

      <h2>How long we keep it</h2>
      <p>
        Only as long as we need it for the reason we collected it. You can delete your account and what's in it at any
        time. Records of purchases are kept as long as tax law requires. Page-view counts are kept for 90 days.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see the data we hold about you, to correct it, to delete it, to take a copy with you, or to
        object to how we use it. Where you gave consent, you can withdraw it at any time.{" "}
        {contact ? <>Write to {writeTo} and we'll answer within a month.</> : <>Ask us and we'll answer within a month.</>} If you're not happy with our answer, you can complain to the data protection authority
        where you live.
      </p>

      <h2 id="delete">Your data</h2>
      {deletion === "sent" ? (
        <p className="rounded-md bg-neutral-100 p-4">
          Check your inbox: we sent a link to confirm it's you. Once you click it, we delete what we hold about you and
          won't contact you again.
        </p>
      ) : copy === "sent" ? (
        <p className="rounded-md bg-neutral-100 p-4">
          Check your inbox: we sent a link to download what we hold about you. Only you can open it.
        </p>
      ) : canDelete ? (
        <form method="post" action="/privacy/delete" className="mt-3 flex flex-wrap gap-2">
          <label htmlFor="delete-email" className="sr-only">
            Your email
          </label>
          <input
            id="delete-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className="h-10 min-w-0 flex-1 rounded-md border border-black/15 px-3"
          />
          <button
            type="submit"
            name="want"
            value="copy"
            className="h-10 rounded-md border border-black/15 px-4 font-medium"
          >
            Download my data
          </button>
          <button type="submit" name="want" value="delete" className="h-10 rounded-md bg-neutral-900 px-4 font-medium text-white">
            Delete my data
          </button>
          {(deletion === "failed" || copy === "failed") && (
            <p className="w-full text-sm text-red-700">
              That didn't go through. {contact ? <>Try again, or write to {writeTo}.</> : "Try again later."}
            </p>
          )}
          <p className="w-full text-sm text-neutral-500">
            We'll email you a link to confirm it's you, so nobody else can see or delete your data.
          </p>
        </form>
      ) : (
        <p>
          Write to {writeTo} from the address we have for you, and we'll send you a copy of what we hold about you or
          delete it.
        </p>
      )}
    </main>
  );
}

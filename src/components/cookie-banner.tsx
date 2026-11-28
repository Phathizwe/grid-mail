"use client";

import { useEffect, useState } from "react";
import { type Consent, type ConsentKind, MARKETING_COOKIES, saveConsent } from "@/lib/consent";

/** The event the footer's "Cookie settings" link sends to open the banner again. */
export const OPEN_COOKIE_SETTINGS = "open-cookie-settings";

const KINDS: Record<ConsentKind, { label: string; about: string }> = {
  analytics: { label: "Analytics", about: "Helps us see how the site is used." },
  marketing: { label: "Marketing", about: "Lets our ads know you came from them, so they reach people like you." },
};

/**
 * The cookie banner: shown while the visitor hasn't answered, and again from "Cookie settings". Only on a
 * site that has something to ask about (`kinds`): with no tracker, the layout renders none. Accepting and
 * rejecting are one click each, side by side and alike; "Manage preferences" sets each kind on its own.
 * An answer reloads the page, so a tracker loads only once agreed to and is gone once turned off.
 */
export function CookieBanner({ kinds, consent }: { kinds: ConsentKind[]; consent: Consent | null }) {
  const [open, setOpen] = useState(consent === null);
  const [managing, setManaging] = useState(false);
  const [choice, setChoice] = useState<Consent>(consent ?? { analytics: false, marketing: false });

  useEffect(() => {
    const reopen = () => {
      setManaging(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
  }, []);

  if (!open) return null;

  const answer = (next: Consent) => {
    saveConsent(next);
    if (!next.marketing) {
      // Cookies a tracker set before are removed with it (on this host and the site's own domain).
      const domain = location.hostname.split(".").slice(-2).join(".");
      for (const name of MARKETING_COOKIES) {
        document.cookie = `${name}=; Path=/; Max-Age=0`;
        document.cookie = `${name}=; Path=/; Max-Age=0; Domain=.${domain}`;
      }
    }
    setOpen(false);
    location.reload();
  };
  const all = (agreed: boolean) => ({ analytics: agreed, marketing: agreed });

  return (
    <div
      role="dialog"
      aria-label="Cookie settings"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-xl border border-black/10 bg-white p-5 text-sm text-neutral-800 shadow-lg"
    >
      <p className="font-medium text-neutral-950">Cookies</p>
      <p className="mt-1 text-neutral-600">
        We use cookies that keep the site working. With your OK, we'd also use a few more, as below. You can change
        your mind any time from "Cookie settings" at the bottom of the page.{" "}
        <a href="/privacy" className="underline">
          Privacy
        </a>
      </p>
      {managing && (
        <ul className="mt-4 space-y-3">
          <li className="flex items-start justify-between gap-4">
            <span>
              <span className="font-medium text-neutral-950">Necessary</span>
              <span className="block text-neutral-600">Keeps you signed in and remembers this choice.</span>
            </span>
            <span className="shrink-0 text-neutral-500">Always on</span>
          </li>
          {kinds.map((kind) => (
            <li key={kind} className="flex items-start justify-between gap-4">
              <label htmlFor={`consent-${kind}`}>
                <span className="font-medium text-neutral-950">{KINDS[kind].label}</span>
                <span className="block text-neutral-600">{KINDS[kind].about}</span>
              </label>
              <input
                id={`consent-${kind}`}
                type="checkbox"
                className="mt-1 h-4 w-4 shrink-0"
                checked={choice[kind]}
                onChange={(event) => setChoice({ ...choice, [kind]: event.target.checked })}
              />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {/* Rejecting is as easy and as visible as accepting. */}
        <button
          type="button"
          onClick={() => answer(all(false))}
          className="h-9 flex-1 rounded-md bg-neutral-900 px-4 font-medium text-white"
        >
          Reject all
        </button>
        <button
          type="button"
          onClick={() => answer(all(true))}
          className="h-9 flex-1 rounded-md bg-neutral-900 px-4 font-medium text-white"
        >
          Accept all
        </button>
        {managing ? (
          <button
            type="button"
            onClick={() => answer(choice)}
            className="h-9 w-full rounded-md border border-black/15 px-4 font-medium"
          >
            Save my choices
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setManaging(true)}
            className="h-9 w-full rounded-md border border-black/15 px-4 font-medium"
          >
            Manage preferences
          </button>
        )}
      </div>
    </div>
  );
}

/** "Cookie settings": opens the banner again. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}
    >
      Cookie settings
    </button>
  );
}

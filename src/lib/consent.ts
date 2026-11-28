/**
 * Cookie consent: what a visitor agreed to, kept in one first-party cookie, `consent`. Read on the server
 * (the layout loads a tracker only once its kind is agreed to) and written in the browser
 * (components/cookie-banner.tsx). Necessary cookies (signing in, the consent cookie itself) need no
 * consent and aren't asked about.
 *
 *   analytics   analytics that sets cookies or identifies a visitor (none in the starter: Brainer's page
 *               views, /_v.js, use no cookies and keep no one's identity)
 *   marketing   ads tracking: Meta's pixel (components/meta-pixel.tsx) and reporting signups (lib/ads.ts)
 *
 * The cookie says its version: when what's asked about changes, bump CONSENT_VERSION and everyone is
 * asked again. No cookie, an older version or one that can't be read: nothing agreed to.
 */

export const CONSENT_COOKIE = "consent";
export const CONSENT_VERSION = 1;
/** Six months, then the visitor is asked again. */
const KEEP_SECONDS = 60 * 60 * 24 * 182;

export type ConsentKind = "analytics" | "marketing";

export interface Consent {
  analytics: boolean;
  marketing: boolean;
}

/** What the visitor agreed to, from the cookie's value; null when they haven't answered (ask them). */
export function readConsent(value: string | undefined | null): Consent | null {
  // "1.a0.m1": the version, then each kind, 1 or 0.
  const match = /^(\d+)\.a([01])\.m([01])$/.exec(value ?? "");
  if (!match || Number(match[1]) !== CONSENT_VERSION) return null;
  return { analytics: match[2] === "1", marketing: match[3] === "1" };
}

/** The cookie's value for this answer. */
export function consentValue(consent: Consent): string {
  return `${CONSENT_VERSION}.a${consent.analytics ? 1 : 0}.m${consent.marketing ? 1 : 0}`;
}

/** The visitor's answer, kept in the browser (only call it there). */
export function saveConsent(consent: Consent): void {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${consentValue(consent)}; Path=/; Max-Age=${KEEP_SECONDS}; SameSite=Lax${secure}`;
}

/** The cookies Meta's pixel set, removed when marketing is turned off. */
export const MARKETING_COOKIES = ["_fbp", "_fbc"];

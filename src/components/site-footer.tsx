"use client";

import Link from "next/link";
import { CookieSettingsLink } from "./cookie-banner";
import { NewsletterSignup } from "./newsletter-signup";

/**
 * The links every page ends with: the privacy page, and "Cookie settings" on a site that asks about cookies. The
 * site's own footer, once it has one, takes these two links in and this goes from the website layout.
 */
export function SiteFooter({ cookies }: { cookies: boolean }) {
  return (
    <footer className="mt-auto w-full border-t border-border bg-background">
      <div className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
        <div className="mb-12 pb-8 border-b border-border">
          <NewsletterSignup />
        </div>
        <div className="flex justify-center gap-4 text-xs text-neutral-500">
          <Link href="/privacy" className="hover:underline">
            Privacy
          </Link>
          {cookies && <CookieSettingsLink className="hover:underline" />}
        </div>
      </div>
    </footer>
  );
}

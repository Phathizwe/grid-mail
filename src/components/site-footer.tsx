import Link from "next/link";
import { CookieSettingsLink } from "./cookie-banner";

/**
 * The links every page ends with: the privacy page, and "Cookie settings" on a site that asks about cookies. The
 * site's own footer, once it has one, takes these two links in and this goes from the website layout.
 */
export function SiteFooter({ cookies }: { cookies: boolean }) {
  return (
    <footer className="mt-auto flex justify-center gap-4 px-6 py-6 text-xs text-neutral-500">
      <Link href="/privacy" className="hover:underline">
        Privacy
      </Link>
      {cookies && <CookieSettingsLink className="hover:underline" />}
    </footer>
  );
}

import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { CookieBanner } from "@/components/cookie-banner";
import { MetaPixel } from "@/components/meta-pixel";
import { pixelId } from "@/lib/ads";
import { CONSENT_COOKIE, type ConsentKind, readConsent } from "@/lib/consent";
import { site } from "@/lib/site";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  // Wherever the site is served, its pages' links and share pictures point there.
  const all = await headers();
  return {
    metadataBase: new URL(`${all.get("x-forwarded-proto") ?? "https"}://${all.get("host") ?? "localhost"}`),
    // Every page names itself; the site's name is added here, once.
    title: { default: site.name, template: `%s · ${site.name}` },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const pixel = await pixelId();
  const consent = readConsent((await cookies()).get(CONSENT_COOKIE)?.value);
  // What the banner asks about: each tracker the site has. None: no banner.
  const kinds: ConsentKind[] = pixel ? ["marketing"] : [];
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        {/* A tracker loads only once its kind is agreed to (lib/consent.ts). */}
        {pixel && consent?.marketing && <MetaPixel pixelId={pixel} />}
        {kinds.length > 0 && <CookieBanner kinds={kinds} consent={consent} />}
      </body>
    </html>
  );
}

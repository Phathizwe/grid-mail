import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { pixelId } from "@/lib/ads";

// The website's frame: every page in (website) sits inside it. The landing page's design (whatever wraps its
// sections) goes here once, so each page of the site is part of it; this plain footer is only a placeholder.
export default async function WebsiteLayout({ children }: { children: ReactNode }) {
  const cookies = (await pixelId()) !== null;
  return (
    <>
      {children}
      <SiteFooter cookies={cookies} />
    </>
  );
}

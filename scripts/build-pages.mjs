// Builds a static copy of the site for GitHub Pages in .pages-build/, output in ./out.
// The Cloudflare app is untouched. Server-only parts (API routes, database, checkout) are left out of the static copy.
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { execSync } from "node:child_process";

const tmp = ".pages-build";
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp);
for (const f of ["src", "public", "package.json", "package-lock.json", "tsconfig.json", "components.json", "postcss.config.mjs", "cloudflare-env.d.ts", "features.json"]) {
  if (existsSync(f)) cpSync(f, `${tmp}/${f}`, { recursive: true });
}
const app = `${tmp}/src/app`;
for (const p of ["api", "(website)/blog", "(website)/privacy/delete", "(website)/store", "(website)/pricing", "account", "media", "rss.xml", "(app)", "sitemap.ts", "robots.ts"]) {
  rmSync(`${app}/${p}`, { recursive: true, force: true });
}
// Root layout without request headers, cookies or the ads pixel.
let root = readFileSync(`${app}/layout.tsx`, "utf8");
writeFileSync(`${app}/layout.tsx`, `import type { Metadata } from "next";
import { site } from "@/lib/site";
import "./globals.css";
export const metadata: Metadata = { title: { default: site.name, template: \`%s · \${site.name}\` } };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className="h-full antialiased"><body className="min-h-full flex flex-col">{children}</body></html>);
}
`);
writeFileSync(`${app}/(website)/layout.tsx`, `import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
export default function WebsiteLayout({ children }: { children: ReactNode }) {
  return (<>{children}<SiteFooter cookies={false} /></>);
}
`);

// Privacy page: no request-time data on a static host.
let pv = readFileSync(`${app}/(website)/privacy/page.tsx`, "utf8");
pv = pv.replace('import { connection } from "next/server";\n', "")
  .replace('import { companyEmail, deletionUrl, siteServices } from "@/lib/data-requests";\n', "")
  .replace('export default async function PrivacyPage({ searchParams }: PageProps<"/privacy">) {\n  await connection();', 'export default async function PrivacyPage() {')
  .replace(/const \[services, canDelete, params, address\] = await Promise\.all\(\[[\s\S]*?\]\);/, 'const services = { store: false, meta: false }; const canDelete = false; const params: Record<string, string | undefined> = {}; const address = "grid-mail@brainer.one";');
writeFileSync(`${app}/(website)/privacy/page.tsx`, pv);
const base = process.env.PAGES_BASE_PATH ?? "";
writeFileSync(`${tmp}/next.config.ts`, `import type { NextConfig } from "next";
const nextConfig: NextConfig = { output: "export", trailingSlash: true, images: { unoptimized: true }, basePath: ${JSON.stringify(base)}, assetPrefix: ${JSON.stringify(base)}, turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } }, env: { NEXT_PUBLIC_BASE_PATH: ${JSON.stringify(base)} } };
export default nextConfig;
`);
execSync("npm ci --no-audit --no-fund", { cwd: tmp, stdio: "inherit" });
execSync("npx next build", { cwd: tmp, stdio: "inherit" });
rmSync("out", { recursive: true, force: true });
cpSync(`${tmp}/out`, "out", { recursive: true });
writeFileSync("out/.nojekyll", "");
if (existsSync("out/index.html")) writeFileSync("out/404.html", readFileSync("out/index.html"));

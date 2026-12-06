import { writeFile } from "node:fs/promises";
import { defineConfig } from "astro/config";

const indexable = process.env.BASIS_INDEXABLE === "true";
const site = process.env.BASIS_SITE_URL
  ? new URL(process.env.BASIS_SITE_URL)
  : undefined;
if (site && (site.origin === "null" || site.href !== site.origin + "/")) {
  throw new Error("BASIS_SITE_URL must be an origin without a path.");
}
if (indexable && site?.protocol !== "https:") {
  throw new Error("Indexable builds require an HTTPS BASIS_SITE_URL.");
}

const globalHeaders = [
  "Referrer-Policy: strict-origin-when-cross-origin",
  "X-Content-Type-Options: nosniff",
  "X-Frame-Options: DENY",
  "Permissions-Policy: camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy: default-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'",
];
if (!indexable)
  globalHeaders.push("X-Robots-Tag: noindex, nofollow, noarchive");

export default defineConfig({
  output: "static",
  trailingSlash: "always",
  site: site?.origin,
  build: { inlineStylesheets: "never" },
  devToolbar: { enabled: false },
  vite: {
    build: { assetsInlineLimit: 0 },
    define: { "import.meta.env.BASIS_INDEXABLE": JSON.stringify(indexable) },
  },
  integrations: [
    {
      name: "basis-static-metadata",
      hooks: {
        "astro:build:done": async ({ dir }) => {
          const robots = indexable
            ? `User-agent: *\nAllow: /\nSitemap: ${new URL("/sitemap.xml", site)}\n`
            : "User-agent: *\nDisallow: /\n";
          const headers = [
            `/*\n  ${globalHeaders.join("\n  ")}`,
            "/_astro/*\n  Cache-Control: public, max-age=31536000, immutable",
            ...["media", "fonts"].map(
              (path) => `/${path}/*\n  Cache-Control: public, max-age=86400`,
            ),
          ];
          await Promise.all([
            writeFile(new URL("robots.txt", dir), robots),
            writeFile(new URL("_headers", dir), headers.join("\n\n") + "\n"),
          ]);
        },
      },
    },
  ],
});

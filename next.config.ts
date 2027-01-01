import type { NextConfig } from "next";

/** Keeps the Vercel preview out of search results. See src/lib/preview.ts. */
const isPreviewSite = process.env.VERCEL === "1";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  headers() {
    return isPreviewSite ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : [];
  },
  redirects() {
    return [
      // Short link for print and QR codes. Temporary, so it can point to a future package later.
      { source: "/retreat", destination: "/beyond-the-sacred-days", permanent: false },
    ];
  },
};

export default nextConfig;

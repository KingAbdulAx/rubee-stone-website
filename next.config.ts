import type { NextConfig } from "next";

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
  redirects() {
    return [
      // Short link for print and QR codes. Temporary, so it can point to a future package later.
      { source: "/retreat", destination: "/beyond-the-sacred-days", permanent: false },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from "next";

/**
 * Haven Estates is exported as a fully static site (no server, no paid
 * services). The `out/` folder can be deployed to Cloudflare Pages,
 * Netlify or Vercel on their free plans.
 */
const nextConfig: NextConfig = {
  output: "export",
  // Emit /about/index.html instead of /about.html so every static host
  // serves refreshed routes reliably.
  trailingSlash: true,
  images: {
    // The default image optimiser needs a server; static export serves
    // images as-is.
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

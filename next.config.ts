import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

/**
 * Haven Estates is exported as a fully static site (no server, no paid
 * services). The `out/` folder can be deployed to Cloudflare Workers (static assets), Cloudflare Pages,
 * Netlify or Vercel on their free plans.
 */
const nextConfig = (phase: string): NextConfig => ({
  // Static export for production builds. In development it is left off so
  // that addresses of listings created in the admin dashboard fall through
  // to the not-found page (which renders them), exactly as on a static host.
  output: phase === PHASE_PRODUCTION_BUILD ? "export" : undefined,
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
});

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  turbopack: {
    root: process.cwd(),
  },
  // Allow Cloudflare quick tunnels (and similar HTTPS tunnels) to load
  // Next.js dev assets when testing Meta OAuth locally.
  allowedDevOrigins: [
    "systematic-careers-maritime-preferred.trycloudflare.com",
    "*.trycloudflare.com",
  ],
};

export default nextConfig;

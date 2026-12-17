import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false, // The badge covers the page on small screens. Errors still show.
  // Development only: lets VS Code dev tunnels load the app and submit forms.
  // A tunnel can report either address, so both are listed for Server Actions.
  ...(isDev && {
    allowedDevOrigins: ["**.devtunnels.ms"],
    experimental: {
      serverActions: {
        allowedOrigins: ["localhost:3000", "**.devtunnels.ms"],
      },
    },
  }),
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

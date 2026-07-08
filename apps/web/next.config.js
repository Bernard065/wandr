/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@wandr/types", "@wandr/utils"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.r2.cloudflarestorage.com",
      },
      {
        protocol: "https",
        hostname: process.env.NEXT_PUBLIC_R2_PUBLIC_DOMAIN ?? "media.wandr.app",
      },
    ],
  },
};

module.exports = nextConfig;

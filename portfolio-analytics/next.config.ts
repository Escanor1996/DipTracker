import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // @ts-ignore: Next.js dev server requested this exactly to resolve cross-origin restriction
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
};

export default nextConfig;

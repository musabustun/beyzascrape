import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    allowedDevOrigins: ['34.12.49.245', 'localhost:3000', 'localhost:3001'],
  }
};

export default nextConfig;
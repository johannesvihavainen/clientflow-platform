import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The web directory is the application root in this repository.
  turbopack: { root: process.cwd() },
};

export default nextConfig;

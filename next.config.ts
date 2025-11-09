import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@copilotkit/runtime'],
  },
};

export default nextConfig;

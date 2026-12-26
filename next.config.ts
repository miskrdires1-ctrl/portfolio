import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Render metadata into <head> for every user agent instead of streaming it into
  // <body> and hoisting it on the client, which intermittently raced hydration.
  htmlLimitedBots: /.*/,
  serverExternalPackages: ['@prisma/client', 'prisma', 'pdfkit'],
  experimental: {
    serverActions: {
      bodySizeLimit: '90mb',
    },
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;

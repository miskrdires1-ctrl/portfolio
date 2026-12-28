import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Render metadata into <head> for every user agent instead of streaming it into
  // <body> and hoisting it on the client, which intermittently raced hydration.
  htmlLimitedBots: /.*/,
  serverExternalPackages: ['@prisma/client', 'prisma', 'pdfkit'],
  // pdfkit 0.21 loads its standard fonts and ICC profile through dynamic requires /
  // fs paths that file tracing cannot see, so copy them into the CV function bundle.
  outputFileTracingIncludes: {
    '/api/cv': ['./node_modules/pdfkit/js/standard-fonts/**/*', './node_modules/pdfkit/js/data/**/*'],
  },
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

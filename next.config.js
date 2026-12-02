/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow a separate build output dir so `next build` can run while `next dev`
  // is serving (they otherwise race over `.next` on Windows).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'plus.unsplash.com' },
    ],
  },
  async redirects() {
    return [
      // Consolidated support pages (kept as permanent-ish 307s so links never 404).
      { source: '/help', destination: '/support', permanent: false },
      { source: '/contact', destination: '/support', permanent: false },
      // Legacy docs path.
      { source: '/docs', destination: '/api-docs', permanent: false },
    ];
  },
};

module.exports = nextConfig;

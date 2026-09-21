/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Deploy builds should only compile/ship the app; lint and type checks run in
  // CI (`npm run lint`) rather than adding minutes to every Netlify deploy.
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  swcMinify: true,
  productionBrowserSourceMaps: false,
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
  experimental: {
    // Tree-shake icon/query barrels so route bundles (and build time) shrink.
    optimizePackageImports: ['lucide-react', '@heroicons/react', '@headlessui/react', '@tanstack/react-query'],
  },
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

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'images.pexels.com' },
      { protocol: 'https', hostname: 'img.clerk.com' },
      { protocol: 'https', hostname: '*.s3.amazonaws.com' },
      { protocol: 'https', hostname: '*.s3.*.amazonaws.com' },
      { protocol: 'https', hostname: '*.amazonaws.com' },
    ],
  },
};

const withPWA = require('@ducanh2912/next-pwa').default({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
  fallbacks: {
    document: '/offline',
  },
  workboxOptions: {
    disableDevLogs: true,
  },
});

function buildConfig() {
  if (process.env.ANALYZE === 'true') {
    try {
      const withBundleAnalyzer = require('@next/bundle-analyzer')({ enabled: true });
      return withBundleAnalyzer(withPWA(nextConfig));
    } catch {
      console.warn(
        '[next.config] ANALYZE=true was set but @next/bundle-analyzer is not installed. Run: npm i -D @next/bundle-analyzer'
      );
      return withPWA(nextConfig);
    }
  }
  return withPWA(nextConfig);
}

module.exports = buildConfig();

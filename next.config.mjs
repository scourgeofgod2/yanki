/** @type {import('next').NextConfig} */
const nextConfig = {
  // TypeScript hatalarını yoksay
  typescript: {
    ignoreBuildErrors: true,
  },
  // ESLint kontrolünü build sırasında kapat
  eslint: {
    ignoreDuringBuilds: true,
  },
  // RAM tasarrufu
  productionBrowserSourceMaps: false,
  // Next 16'da swcMinify varsayılan açıktır, yazmaya gerek yok.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
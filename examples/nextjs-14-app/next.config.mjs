import { withIntlayer } from 'next-intlayer/server';

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['intlayer', '@intlayer/types'],
  experimental: {
    optimizePackageImports: ['intlayer', '@intlayer/types'],
  },
};

export default withIntlayer(nextConfig);

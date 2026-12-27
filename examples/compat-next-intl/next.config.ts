import { createNextIntl } from '@intlayer/next-intl/plugin';
import type { NextConfig } from 'next';

const withIntlayer = createNextIntl();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);

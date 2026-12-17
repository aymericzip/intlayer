import type { FC } from 'react';
import { LandingList } from '~/components/LandingPage/HeroSection/LandingList';

/**
 * Animated list of the Intlayer products, placed under the hero of every
 * landing page so each product links to the others.
 */
export const ProductStrip: FC = () => (
  <div className="w-full border-b border-neutral py-3">
    <LandingList />
  </div>
);

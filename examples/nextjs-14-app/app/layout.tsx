import type { FC, ReactNode } from 'react';

/**
 * Root layout without `<html>`: the locale layout and `not-found.tsx` render
 * their own, each with the `lang` of its locale. Next.js 14 has no
 * `global-not-found.tsx`, and the 404 of URLs no route matches is the
 * `not-found.tsx` of this root layout.
 */
const RootLayout: FC<{ children: ReactNode }> = ({ children }) => children;

export default RootLayout;

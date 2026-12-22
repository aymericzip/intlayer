'use client';

import { useSearchParams } from 'next/navigation';
import { type FC, type ReactNode, Suspense } from 'react';

type SearchParamsBoundaryProps = {
  /** Renders with the query string of the page. */
  children: (searchParams: URLSearchParams) => ReactNode;
};

const WithSearchParams: FC<SearchParamsBoundaryProps> = ({ children }) =>
  children(new URLSearchParams(useSearchParams()));

/**
 * Reads the query string without leaving the static HTML empty: the page is
 * pre-rendered without a query string, so the fallback renders the same
 * children with no parameter, then the browser renders them with the real one.
 */
export const SearchParamsBoundary: FC<SearchParamsBoundaryProps> = ({
  children,
}) => (
  <Suspense fallback={children(new URLSearchParams())}>
    <WithSearchParams>{children}</WithSearchParams>
  </Suspense>
);

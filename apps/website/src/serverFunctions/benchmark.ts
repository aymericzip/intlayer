import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import {
  BENCHMARK_FRAMEWORKS,
  getBenchmarkComparison,
} from '~/utils/getBenchmarkComparison';

/** Comparison of every framework, resolved while the pages are prerendered. */
export const loadBenchmarkComparison = createServerFn()
  .validator((data: { locale: string }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(({ data: { locale } }) =>
    getBenchmarkComparison(locale, BENCHMARK_FRAMEWORKS)
  );

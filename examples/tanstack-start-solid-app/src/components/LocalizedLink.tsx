import {
  Link as RouterLink,
  useNavigate as useRouterNavigate,
} from '@tanstack/solid-router';
import { localize } from 'solid-intlayer/navigation';

/**
 * TanStack Router's `Link` for the current locale. `to` takes routes with or
 * without their `/{-$locale}` prefix: Intlayer adds it, and sets the `locale`
 * param. Pass `locale` to link to another locale.
 */
export const Link = localize(RouterLink, { prefix: '{-$locale}' });

/**
 * TanStack Router's `useNavigate` for the current locale: `navigate` takes
 * the same `to` as `Link`, and a `locale` to go to another locale.
 */
export const useNavigate = localize(useRouterNavigate, {
  prefix: '{-$locale}',
});

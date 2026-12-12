import { Link } from '@tanstack/react-router';
import { localize } from 'react-intlayer/navigation';

/**
 * TanStack Router's `Link` for the current locale. `to` takes routes with or
 * without their `/{-$locale}` prefix (`'/about'`): Intlayer adds it, and sets
 * the `locale` param. Pass `locale` to link to another locale.
 */
export const LocalizedLink = localize(Link, { prefix: '{-$locale}' });

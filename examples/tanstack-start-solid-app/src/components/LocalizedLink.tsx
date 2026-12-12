import { Link } from '@tanstack/solid-router';
import { localize } from 'solid-intlayer/navigation';

/**
 * TanStack Router's `Link` for the current locale. `to` takes routes with or
 * without their `/{-$locale}` prefix (`'/about'`): Intlayer adds it, and sets
 * the `locale` param. Pass `locale` to link to another locale.
 */
const LocalizedLink = localize(Link, { prefix: '{-$locale}' });

export { LocalizedLink as Link };

import { localize } from 'vue-intlayer/navigation';
import { NuxtLink } from '#components';

/**
 * `NuxtLink` for the current locale: `to="/about"` goes to `/fr/about` in
 * French. Pass `locale` to link to another locale.
 */
export default localize(NuxtLink);

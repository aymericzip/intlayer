import { localize } from 'vue-intlayer/navigation';
import { RouterLink } from 'vue-router';

/**
 * `RouterLink` for the current locale: `to="/home"` goes to `/fr/home` in
 * French. Pass `locale` to link to another locale.
 */
export const LocalizedLink = localize(RouterLink);

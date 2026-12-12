/**
 * Localized navigation: `localize` wraps your router's links and navigation
 * functions (Expo Router's `Link`, `router`) so their destinations follow the
 * current locale, and `useLocalizeHref` localizes single destinations.
 */
export {
  type LocalizeHref,
  localize,
  useLocalizeHref,
} from 'react-intlayer/navigation';

/**
 * `react-i18next/augment-react`: type-only module widening React's HTML
 * `children` so `<Trans>` can nest interpolation objects. It keeps
 * react-i18next's augmentation and has no runtime code.
 */
import type * as UpstreamAugmentReact from 'react-i18next/augment-react';

/** The upstream augmentation module, kept so its declarations apply. */
export type AugmentReact = typeof UpstreamAugmentReact;

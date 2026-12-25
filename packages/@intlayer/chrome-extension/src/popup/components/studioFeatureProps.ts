import type { SiteScope } from '@intlayer/api/siteFeatures';

/** Props of the features whose test reads a list of Studio. */
export type StudioFeatureProps = {
  /** Origin of the backend of the Studio instance. */
  backendUrl: string;
  /** Origin of the Studio instance. */
  studioUrl: string;
  scope: SiteScope;
  /** Whether the user asked for the list. */
  isOpen: boolean;
  onOpen: () => void;
};

import type { FC } from 'react';
import { StudioScreen } from './StudioScreen';
import type { StudioScreenName } from './studioScreens';

type StudioWindowProps = { name: StudioScreenName; alt: string };

/** Static Studio capture in a window, for the hero of a page. */
export const StudioWindow: FC<StudioWindowProps> = ({ name, alt }) => (
  <div className="overflow-hidden rounded-xl border border-text/10 bg-background shadow-lg md:rounded-2xl">
    <StudioScreen name={name} alt={alt} />
  </div>
);

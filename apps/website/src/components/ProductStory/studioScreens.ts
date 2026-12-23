import experimentsDark from './screens/experiments.dark.webp';
import experimentsLight from './screens/experiments.light.webp';
import flagsOffDark from './screens/flags-off.dark.webp';
import flagsOffLight from './screens/flags-off.light.webp';
import flagsOnDark from './screens/flags-on.dark.webp';
import flagsOnLight from './screens/flags-on.light.webp';
import hoverDark from './screens/hover.dark.webp';
import hoverLight from './screens/hover.light.webp';
import listDark from './screens/list.dark.webp';
import listLight from './screens/list.light.webp';
import liveDark from './screens/live.dark.webp';
import liveLight from './screens/live.light.webp';
import resultsDark from './screens/results.dark.webp';
import resultsLight from './screens/results.light.webp';
import selectedDark from './screens/selected.dark.webp';
import selectedLight from './screens/selected.light.webp';

/** Size of the captures, taken at twice the density of a 1440px screen. */
export const SCREEN_WIDTH = 2880;
export const SCREEN_HEIGHT = 1720;

/** Captures of Intlayer Studio, with sample data, in both themes. */
export const STUDIO_SCREENS = {
  list: { light: listLight, dark: listDark },
  'flags-off': { light: flagsOffLight, dark: flagsOffDark },
  'flags-on': { light: flagsOnLight, dark: flagsOnDark },
  experiments: { light: experimentsLight, dark: experimentsDark },
  results: { light: resultsLight, dark: resultsDark },
  hover: { light: hoverLight, dark: hoverDark },
  selected: { light: selectedLight, dark: selectedDark },
  live: { light: liveLight, dark: liveDark },
} as const;

export type StudioScreenName = keyof typeof STUDIO_SCREENS;

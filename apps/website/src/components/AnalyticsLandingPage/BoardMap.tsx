import { useHasBecomeVisible } from '@intlayer/design-system/hooks';
import { type FC, lazy, type MouseEvent, Suspense } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import type { BoardRow } from './sampleAudience';

const WorldMap = lazy(() =>
  import('@intlayer/design-system/world-map').then((module) => ({
    default: module.WorldMap,
  }))
);

type BoardMapProps = {
  countries: readonly BoardRow[];
  selectedCountry?: string;
  onSelect: (country: string) => void;
};

/** Holds the place of the map, whose outlines weigh more than the page. */
const MapPlaceholder: FC = () => (
  <div aria-hidden className="aspect-960/470 animate-pulse bg-text/4" />
);

/** World map of Studio, where a country with visitors filters the board. */
export const BoardMap: FC<BoardMapProps> = ({
  countries,
  selectedCountry,
  onSelect,
}) => {
  const { mapLabel, visitors } = useIntlayer('analytics-audience-board');
  const { locale } = useLocale();
  const { elementRef, hasBecomeVisible } =
    useHasBecomeVisible<HTMLDivElement>();
  const shownCountries = selectedCountry
    ? countries.filter(({ key }) => key === selectedCountry)
    : countries;

  const selectCountry = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof SVGElement)) return;
    const country = event.target.dataset.country;

    if (country && countries.some(({ key }) => key === country)) {
      onSelect(country);
    }
  };

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- pointer shortcut: the same countries are buttons in the list
    <div ref={elementRef} className="cursor-pointer" onClick={selectCountry}>
      {hasBecomeVisible ? (
        <Suspense fallback={<MapPlaceholder />}>
          <WorldMap
            rows={shownCountries.map(({ key, value }) => ({
              key,
              users: value,
            }))}
            locale={locale}
            usersLabel={visitors.value.toLocaleLowerCase(locale)}
            chartLabel={mapLabel.value}
          />
        </Suspense>
      ) : (
        <MapPlaceholder />
      )}
    </div>
  );
};

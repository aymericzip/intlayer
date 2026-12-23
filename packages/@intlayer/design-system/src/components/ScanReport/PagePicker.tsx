'use client';

import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { Container } from '../Container';
import { Checkbox, SearchInput } from '../Input';
import { ScrollFade } from '../ScrollFade';

/** Pages the backend accepts in one audit. */
const MAX_PAGES = 10;

/** Path of a URL, or the URL itself when it cannot be parsed. */
const getPath = (url: string): string => {
  const parsedUrl = URL.parse(url);
  return parsedUrl ? `${parsedUrl.pathname}${parsedUrl.search}` : url;
};

type PagePickerProps = {
  urls: string[];
  isStarting: boolean;
  onStart: (selectedUrls: string[]) => void;
  onCancel: () => void;
};

/** List of the pages of a site, to choose the ones to audit. */
export const PagePicker: FC<PagePickerProps> = ({
  urls,
  isStarting,
  onStart,
  onCancel,
}) => {
  const {
    title,
    description,
    cancelButton,
    searchPlaceholder,
    selectedLabel,
    startButton,
    startingButton,
    maxLimitReached,
  } = useIntlayer('url-discovery-list');
  const [selectedUrls, setSelectedUrls] = useState(() =>
    urls.slice(0, MAX_PAGES)
  );
  const [query, setQuery] = useState('');

  const isLimitReached = selectedUrls.length >= MAX_PAGES;
  const normalizedQuery = query.trim().toLowerCase();
  const listedUrls = urls.filter((url) =>
    url.toLowerCase().includes(normalizedQuery)
  );

  const toggleUrl = (url: string) =>
    setSelectedUrls((current) =>
      current.includes(url)
        ? current.filter((selectedUrl) => selectedUrl !== url)
        : [...current, url]
    );

  return (
    <section className="flex flex-col gap-5 border-t border-text/10 p-6 @3xl:px-10 @3xl:py-8">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-medium text-text">{title}</h3>
        <p className="text-sm text-muted-foreground">
          {urls.length} {description}
        </p>
      </div>

      <SearchInput
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={searchPlaceholder.value}
        aria-label={searchPlaceholder.value}
      />

      <Container
        roundedSize="xl"
        border
        borderColor="neutral"
        background="none"
        className="overflow-hidden"
      >
        <ScrollFade className="max-h-80">
          <ul className="flex flex-col p-2">
            {listedUrls.map((url) => {
              const isSelected = selectedUrls.includes(url);

              return (
                <li key={url}>
                  <Checkbox
                    name={url}
                    size="xs"
                    checked={isSelected}
                    disabled={!isSelected && isLimitReached}
                    onChange={() => toggleUrl(url)}
                    labelClassName="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-text/4"
                    label={
                      <span dir="ltr" className="truncate font-mono">
                        {getPath(url)}
                      </span>
                    }
                  />
                </li>
              );
            })}
          </ul>
        </ScrollFade>
      </Container>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <p className="me-auto text-sm text-muted-foreground">
          <bdi dir="ltr" className="tabular-nums">
            {selectedUrls.length} / {MAX_PAGES}
          </bdi>{' '}
          {selectedLabel}
          {isLimitReached && urls.length > MAX_PAGES && (
            <span className="ms-3">{maxLimitReached}</span>
          )}
        </p>
        <Button
          label={cancelButton.value}
          variant="outline"
          color="text"
          roundedSize="full"
          onClick={onCancel}
        >
          {cancelButton}
        </Button>
        <Button
          label={startButton.value}
          color="text"
          roundedSize="full"
          isLoading={isStarting}
          disabled={isStarting || selectedUrls.length === 0}
          onClick={() => onStart(selectedUrls)}
        >
          {isStarting ? startingButton : startButton}
        </Button>
      </div>
    </section>
  );
};

import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { FileText, Plus } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { SAMPLE_LOCALES } from './checkoutContent';

type ContentEntry = {
  key: string;
  title: string;
  tag: string;
  updatedAt: string;
  /** Number of languages filled, in the order of the project. */
  languageCount: number;
};

const CONTENT_ENTRIES: readonly ContentEntry[] = [
  {
    key: 'checkout',
    title: 'Checkout',
    tag: 'shop',
    updatedAt: '2026-12-22',
    languageCount: 2,
  },
  {
    key: 'hero-banner',
    title: 'Hero banner',
    tag: 'home',
    updatedAt: '2026-12-21',
    languageCount: 4,
  },
  {
    key: 'oak-chair-care',
    title: 'Oak chair care',
    tag: 'blog',
    updatedAt: '2026-12-20',
    languageCount: 4,
  },
  {
    key: 'product-card',
    title: 'Product card',
    tag: 'shop',
    updatedAt: '2026-12-20',
    languageCount: 4,
  },
  {
    key: 'navigation',
    title: 'Navigation',
    tag: 'layout',
    updatedAt: '2026-12-19',
    languageCount: 4,
  },
  {
    key: 'emails',
    title: 'Emails',
    tag: 'emails',
    updatedAt: '2026-12-16',
    languageCount: 3,
  },
  {
    key: 'returns',
    title: 'Returns',
    tag: 'legal',
    updatedAt: '2026-12-13',
    languageCount: 4,
  },
  {
    key: 'faq',
    title: 'FAQ',
    tag: 'help',
    updatedAt: '2026-12-10',
    languageCount: 4,
  },
];

const ROW_GRID =
  'grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_5rem] items-center gap-3 px-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.2fr)_6rem]';

type ContentListProps = {
  /** Entry under the pointer. */
  activeKey?: string;
  /** Entries that can be opened, by key. */
  onOpen: Partial<Record<string, () => void>>;
};

/** Content list of Studio: one row per entry, with the languages it has. */
export const ContentList: FC<ContentListProps> = ({ activeKey, onOpen }) => {
  const { locale } = useLocale();
  const {
    panelTitle,
    contentColumn,
    tagsColumn,
    languagesColumn,
    updatedColumn,
    createLabel,
  } = useIntlayer('studio-story-ui');
  const dateFormat = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col px-3 md:px-6">
      <div className="flex h-14 shrink-0 items-center justify-between md:h-16">
        <span className="text-lg font-medium">{panelTitle}</span>
        <Button label={createLabel.value} Icon={Plus} color="text" size="sm">
          {createLabel}
        </Button>
      </div>
      <Container
        roundedSize="lg"
        background="none"
        border
        className="overflow-hidden border-neutral/20"
      >
        <div
          className={cn(ROW_GRID, 'h-8 text-xs text-muted-foreground md:h-10')}
        >
          <span>{contentColumn}</span>
          <span className="hidden md:block">{tagsColumn}</span>
          <span>{languagesColumn}</span>
          <span>{updatedColumn}</span>
        </div>
        {CONTENT_ENTRIES.map(
          ({ key, title, tag, updatedAt, languageCount }) => (
            <div
              key={key}
              className={cn(
                ROW_GRID,
                'relative h-8.5 border-t border-neutral/20 transition-colors duration-300 md:h-12',
                onOpen[key] && 'focus-within:bg-text/10 hover:bg-text/10',
                key === activeKey && 'bg-text/10'
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                {onOpen[key] ? (
                  <button
                    type="button"
                    onClick={onOpen[key]}
                    className="cursor-pointer truncate font-medium outline-none after:absolute after:inset-0"
                  >
                    {title}
                  </button>
                ) : (
                  <span className="truncate font-medium">{title}</span>
                )}
              </span>
              <span className="hidden md:block">
                <span className="rounded-full bg-text/5 px-2.5 py-0.5 text-xs text-muted-foreground">
                  {tag}
                </span>
              </span>
              <span className="flex gap-1.5 font-mono text-xs font-bold uppercase">
                {SAMPLE_LOCALES.map((sampleLocale, localeIndex) => (
                  <span
                    key={sampleLocale}
                    className={cn(
                      localeIndex >= languageCount &&
                        'font-normal text-muted-foreground'
                    )}
                  >
                    {sampleLocale}
                  </span>
                ))}
              </span>
              <span className="text-xs text-muted-foreground">
                {dateFormat.format(new Date(updatedAt))}
              </span>
            </div>
          )
        )}
      </Container>
    </div>
  );
};

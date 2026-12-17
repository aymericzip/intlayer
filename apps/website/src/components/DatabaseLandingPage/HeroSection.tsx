import {
  App_Dashboard_Database,
  Website_Doc_Database_Path,
} from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import {
  LanguagesIcon,
  MonitorSmartphoneIcon,
  ShieldCheckIcon,
} from 'lucide-react';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { LocaleKey, WindowFrame } from '~/components/ProductLanding/layout';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductHero } from '~/components/ProductLanding/ProductHero';
import {
  SAMPLE_RECORD,
  SAMPLE_RECORD_LOCALES,
  SAMPLE_SOURCE_LOCALE,
  type SampleRecordLocale,
} from './sampleRecord';

type RecordFieldProps = {
  name: string;
  /** Marks a field wrapped in `translatable()`. */
  isTranslatable?: boolean;
  children: ReactNode;
};

/** One field of the record: its name, then its value. */
const RecordField: FC<RecordFieldProps> = ({
  name,
  isTranslatable = false,
  children,
}) => (
  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
    <dt className="flex items-baseline gap-2 font-mono text-xs text-muted-foreground">
      {name}
      {isTranslatable && <span className="text-text/40">t()</span>}
    </dt>
    <dd className="min-w-0 text-sm text-foreground">{children}</dd>
  </div>
);

/** A `blogPost` record, readable in each locale of the sample project. */
const RecordPreview: FC = () => {
  const { preview } = useIntlayer('database-landing');
  const [selectedLocale, setSelectedLocale] =
    useState<SampleRecordLocale>(SAMPLE_SOURCE_LOCALE);

  const isSourceLocale = selectedLocale === SAMPLE_SOURCE_LOCALE;
  const publishedAt = new Intl.DateTimeFormat(selectedLocale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(SAMPLE_RECORD.publishedAt));

  return (
    <WindowFrame
      title={`blogPost / ${SAMPLE_RECORD.id}`}
      aside={
        <fieldset
          aria-label={preview.localeFilter.value}
          className="m-0 flex min-w-0 items-center gap-1 border-0 p-0"
        >
          {SAMPLE_RECORD_LOCALES.map((locale) => (
            <button
              key={locale}
              type="button"
              aria-pressed={locale === selectedLocale}
              onClick={() => setSelectedLocale(locale)}
              className="cursor-pointer rounded outline-none focus-visible:ring-2 focus-visible:ring-text/40"
            >
              <LocaleKey locale={locale} isActive={locale === selectedLocale} />
            </button>
          ))}
        </fieldset>
      }
    >
      <dl className="divide-y divide-text/10">
        <RecordField name="slug">
          <span className="font-mono text-xs">{SAMPLE_RECORD.slug}</span>
        </RecordField>
        <RecordField name="title" isTranslatable>
          <span lang={selectedLocale} className="font-medium">
            {SAMPLE_RECORD.title[selectedLocale]}
          </span>
        </RecordField>
        <RecordField name="excerpt" isTranslatable>
          <span lang={selectedLocale} className="text-muted-foreground">
            {SAMPLE_RECORD.excerpt[selectedLocale]}
          </span>
        </RecordField>
        <RecordField name="publishedAt">
          <span className="tabular-nums">{publishedAt}</span>
        </RecordField>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-text/10 px-4 py-3">
        <code className="font-mono text-xs text-muted-foreground">
          {`db.blogPost.get(postId, { locale: '${selectedLocale}' })`}
        </code>
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs',
            isSourceLocale
              ? 'border border-text/15 text-muted-foreground'
              : 'bg-text text-text-opposite'
          )}
        >
          {isSourceLocale ? preview.written : preview.autoFilled}
        </span>
      </div>
    </WindowFrame>
  );
};

export const HeroSection: FC = () => {
  const { hero } = useIntlayer('database-landing');

  return (
    <ProductHero
      eyebrow={hero.eyebrow}
      title={hero.title}
      description={hero.description}
      actions={
        <>
          <ProductAction
            isPrimary
            to={Website_Doc_Database_Path}
            label={hero.documentation.value}
          >
            {hero.documentation}
          </ProductAction>
          <ProductAction
            to={App_Dashboard_Database}
            label={hero.dashboard.value}
          >
            {hero.dashboard}
          </ProductAction>
        </>
      }
      meta={[
        { key: 'typed', icon: <ShieldCheckIcon />, label: hero.meta.typed },
        {
          key: 'auto-fill',
          icon: <LanguagesIcon />,
          label: hero.meta.autoFill,
        },
        {
          key: 'everywhere',
          icon: <MonitorSmartphoneIcon />,
          label: hero.meta.everywhere,
        },
      ]}
      visual={<RecordPreview />}
    />
  );
};

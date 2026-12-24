import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  BLOG_POSTS,
  SAMPLE_LOCALES,
  type SampleLocale,
} from '~/components/DatabaseLandingPage/blogPosts';

const DISPLAYED_POSTS = BLOG_POSTS.slice(0, 4);

const LOCALE_CHOICES = SAMPLE_LOCALES.map((locale) => ({
  value: locale,
  label: <span className="font-mono text-xs">{locale}</span>,
}));

/** Records of the sample table, in the chosen language. */
export const RecordsVisual: FC = () => {
  const { languageLabel } = useIntlayer('database-section');
  const [selectedLocale, setSelectedLocale] = useState<SampleLocale>('en');

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-xs text-muted-foreground">
          blogPost
        </span>
        <ChoiceTabs
          label={languageLabel.value}
          choices={LOCALE_CHOICES}
          selected={selectedLocale}
          onSelect={setSelectedLocale}
        />
      </div>
      <ul className="divide-y divide-text/10 border-t border-text/10">
        {DISPLAYED_POSTS.map(({ slug, title, author }) => (
          <li key={slug} className="flex flex-col gap-1 py-2.5 md:py-3">
            <span
              lang={selectedLocale}
              dir="auto"
              className="truncate text-start text-sm font-medium text-foreground"
            >
              {title[selectedLocale]}
            </span>
            <span className="flex justify-between gap-4 text-xs text-muted-foreground">
              <bdi dir="ltr" className="truncate font-mono">
                {slug}
              </bdi>
              <span className="shrink-0">{author}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

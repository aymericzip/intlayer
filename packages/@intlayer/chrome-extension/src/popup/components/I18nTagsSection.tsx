import { StatusMark } from '@intlayer/design-system/scan-report';
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { PageDetectionResult } from '../../detector/types';

const TagRow: FunctionComponent<{
  label: ComponentChildren;
  isValid: boolean;
  value: ComponentChildren;
}> = ({ label, isValid, value }) => (
  <li className="flex min-w-0 items-center gap-3">
    <StatusMark status={isValid ? 'success' : 'error'} />
    <bdi className="shrink-0 text-text">{label}</bdi>
    <span className="ms-auto truncate text-xs text-muted-foreground">
      <bdi>{value}</bdi>
    </span>
  </li>
);

/** SEO i18n tags found in the page head (lang, dir, canonical, hreflang…). */
export const I18nTagsSection: FunctionComponent<{
  detection: PageDetectionResult;
}> = ({ detection }) => {
  const { missing, present, tagsCount, localizedInternalLinks } =
    useIntlayer('i18n-tags-section');

  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      <TagRow
        label="html lang"
        isValid={Boolean(detection.htmlLang)}
        value={detection.htmlLang ?? missing}
      />
      <TagRow
        label="html dir"
        isValid={detection.isHtmlDirValid}
        value={
          detection.htmlDir ?? (detection.isHtmlDirValid ? 'ltr' : missing)
        }
      />
      <TagRow
        label="canonical"
        isValid={Boolean(detection.canonicalHref)}
        value={detection.canonicalHref ? present : missing}
      />
      <TagRow
        label="hreflang"
        isValid={detection.hreflangs.length > 0}
        value={
          detection.hreflangs.length > 0
            ? tagsCount({ count: detection.hreflangs.length })
            : missing
        }
      />
      <TagRow
        label="x-default"
        isValid={detection.hasXDefault}
        value={detection.hasXDefault ? present : missing}
      />
      <TagRow
        label="og:locale"
        isValid={Boolean(detection.ogLocale)}
        value={detection.ogLocale ?? missing}
      />
      {detection.internalAnchorCount > 0 && (
        <TagRow
          label={localizedInternalLinks}
          isValid={detection.localizedAnchorCount > 0}
          value={`${detection.localizedAnchorCount}/${detection.internalAnchorCount}`}
        />
      )}
    </ul>
  );
};

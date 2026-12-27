import { describe, expect, it } from 'bun:test';
import { buildCreativeWorkJsonLd } from './buildCreativeWorkJsonLd';
import {
  buildDatasetJsonLd,
  MINIMUM_DATASET_DESCRIPTION_LENGTH,
} from './buildDatasetJsonLd';
import { buildItemListJsonLd } from './buildItemListJsonLd';
import { buildOrganizationJsonLd } from './buildOrganizationJsonLd';
import {
  buildSoftwareApplicationJsonLd,
  getSoftwareApplicationId,
  INTLAYER_AGGREGATE_RATING,
} from './buildSoftwareApplicationJsonLd';
import { buildSoftwareFeaturePageJsonLd } from './buildSoftwareFeaturePageJsonLd';
import { buildWebsiteJsonLd } from './buildWebsiteJsonLd';
import { normalizeJsonLdUrl } from './normalizeJsonLdUrl';

const websiteParams = {
  url: 'https://intlayer.org',
  searchUrl: 'https://intlayer.org/doc/search',
  locales: ['en', 'fr'],
  keywords: ['i18n', 'localization'],
  rssUrl: 'https://intlayer.org/feed.xml',
};

const creativeWorkParams = {
  name: 'Blog',
  description: 'Discover all topics related to Intlayer.',
  content: '# Blog',
  keywords: 'i18n',
  audienceType: 'Developers',
};

const softwareApplicationParams = {
  name: 'Intlayer',
  url: 'https://intlayer.org',
  description: 'i18n library with AI integration.',
  softwareVersion: '9.1.0',
  keywords: ['i18n'],
  audienceType: 'Developers',
};

describe('buildWebsiteJsonLd', () => {
  it('adds a DataFeed node with a description when an RSS URL is provided', () => {
    const { subjectOf } = buildWebsiteJsonLd(websiteParams);

    // Google validates DataFeed as a Dataset subtype, which makes both `name`
    // and `description` required fields.
    expect(subjectOf?.['@type']).toBe('DataFeed');
    expect(subjectOf?.name).toBeTruthy();
    expect(subjectOf?.description.length).toBeGreaterThanOrEqual(
      MINIMUM_DATASET_DESCRIPTION_LENGTH
    );
  });

  it('lets the caller override the RSS feed name and description', () => {
    const { subjectOf } = buildWebsiteJsonLd({
      ...websiteParams,
      rssName: 'Custom feed',
      rssDescription: 'Custom description',
    });

    expect(subjectOf?.name).toBe('Custom feed');
    expect(subjectOf?.description).toBe('Custom description');
  });

  it('omits the DataFeed node when no RSS URL is provided', () => {
    const websiteJsonLd = buildWebsiteJsonLd({
      ...websiteParams,
      rssUrl: undefined,
    });

    expect(websiteJsonLd).not.toHaveProperty('subjectOf');
  });
});

describe('buildSoftwareApplicationJsonLd', () => {
  it('always emits the offers node required by the rich result', () => {
    const { offers } = buildSoftwareApplicationJsonLd(
      softwareApplicationParams
    );

    expect(offers).toMatchObject({
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    });
  });

  it('omits the aggregateRating when no rating is provided', () => {
    const { aggregateRating } = buildSoftwareApplicationJsonLd(
      softwareApplicationParams
    );

    expect(aggregateRating).toBeUndefined();
  });

  it('emits an aggregateRating within its own rating scale when provided', () => {
    const { aggregateRating } = buildSoftwareApplicationJsonLd({
      ...softwareApplicationParams,
      ...INTLAYER_AGGREGATE_RATING,
    });

    expect(aggregateRating?.['@type']).toBe('AggregateRating');
    expect(aggregateRating?.ratingCount).toBeGreaterThan(0);
    expect(Number(aggregateRating?.ratingValue)).toBeGreaterThanOrEqual(
      aggregateRating?.worstRating ?? 0
    );
    expect(Number(aggregateRating?.ratingValue)).toBeLessThanOrEqual(
      aggregateRating?.bestRating ?? 0
    );
  });

  it('honours caller-provided offers and rating values', () => {
    const { offers, aggregateRating } = buildSoftwareApplicationJsonLd({
      ...softwareApplicationParams,
      offersPrice: '19.00',
      offersPriceCurrency: 'EUR',
      ratingValue: '4.5',
      ratingCount: 12,
      reviewCount: 8,
    });

    expect(offers.price).toBe('19.00');
    expect(offers.priceCurrency).toBe('EUR');
    expect(aggregateRating?.ratingValue).toBe('4.5');
    expect(aggregateRating?.ratingCount).toBe(12);
    expect(aggregateRating?.reviewCount).toBe(8);
  });

  // Call sites concatenate `Website_Home` (which ends with a slash) with a
  // leading-slash path, so the builder receives doubled slashes.
  it('collapses doubled slashes in every emitted URL', () => {
    const softwareApplicationJsonLd = buildSoftwareApplicationJsonLd({
      ...softwareApplicationParams,
      url: 'https://intlayer.org/',
      authorUrl: 'https://intlayer.org/',
      logoUrl: 'https://intlayer.org//assets/logo.png',
      githubUrl: 'https://github.com//aymericzip/intlayer',
      mainEntityUrl: 'https://intlayer.org//translate',
    });

    expect(softwareApplicationJsonLd.author.logo).toBe(
      'https://intlayer.org/assets/logo.png'
    );
    expect(softwareApplicationJsonLd.publisher.logo).toBe(
      'https://intlayer.org/assets/logo.png'
    );
    expect(softwareApplicationJsonLd.image).toBe(
      'https://intlayer.org/thumbnail.jpeg'
    );
    expect(softwareApplicationJsonLd.author.sameAs).toEqual([
      'https://github.com/aymericzip/intlayer',
    ]);
    expect(softwareApplicationJsonLd.mainEntityOfPage).toBe(
      'https://intlayer.org/translate'
    );
  });
});

describe('buildOrganizationJsonLd', () => {
  it('collapses doubled slashes in the logo and sameAs URLs', () => {
    const organizationJsonLd = buildOrganizationJsonLd({
      url: 'https://intlayer.org/',
      logoUrl: 'https://intlayer.org//assets/logo.png',
      slogan: 'i18n made simple',
      knowsAbout: ['i18n'],
      sameAs: ['https://github.com//aymericzip/intlayer'],
      availableLanguages: ['en', 'fr'],
    });

    expect(organizationJsonLd.logo.url).toBe(
      'https://intlayer.org/assets/logo.png'
    );
    expect(organizationJsonLd.sameAs).toEqual([
      'https://github.com/aymericzip/intlayer',
    ]);
  });
});

describe('normalizeJsonLdUrl', () => {
  it('preserves the protocol separator and protocol-relative prefixes', () => {
    expect(normalizeJsonLdUrl('https://intlayer.org//cover.png')).toBe(
      'https://intlayer.org/cover.png'
    );
    expect(normalizeJsonLdUrl('//cdn.intlayer.org//cover.png')).toBe(
      '//cdn.intlayer.org/cover.png'
    );
    expect(normalizeJsonLdUrl('https://intlayer.org/cover.png')).toBe(
      'https://intlayer.org/cover.png'
    );
  });

  it('collapses runs longer than two slashes', () => {
    expect(normalizeJsonLdUrl('https://intlayer.org///doc//search')).toBe(
      'https://intlayer.org/doc/search'
    );
  });

  it('passes undefined through untouched', () => {
    expect(normalizeJsonLdUrl(undefined)).toBeUndefined();
  });
});

describe('buildCreativeWorkJsonLd', () => {
  it('formats valid dates as Schema.org YYYY-MM-DD', () => {
    const { datePublished, dateModified } = buildCreativeWorkJsonLd({
      ...creativeWorkParams,
      datePublished: new Date('2024-12-24'),
      dateModified: new Date('2025-06-29'),
    });

    expect(datePublished).toBe('2024-12-24');
    expect(dateModified).toBe('2025-06-29');
  });

  it('omits unparsable frontmatter dates instead of throwing', () => {
    // `2024-24-12` — a real typo in the blog frontmatter — used to bubble up a
    // `RangeError: Invalid Date` that aborted the whole static export.
    const buildWithInvalidDate = () =>
      buildCreativeWorkJsonLd({
        ...creativeWorkParams,
        datePublished: new Date('2024-24-12'),
        dateModified: new Date('2024-24-12'),
      });

    expect(buildWithInvalidDate).not.toThrow();
    expect(buildWithInvalidDate().datePublished).toBeUndefined();
    expect(buildWithInvalidDate().dateModified).toBeUndefined();
  });

  it('omits dates that were never provided', () => {
    const { datePublished, dateModified } =
      buildCreativeWorkJsonLd(creativeWorkParams);

    expect(datePublished).toBeUndefined();
    expect(dateModified).toBeUndefined();
  });
});

describe('buildCreativeWorkJsonLd', () => {
  it('formats valid dates as Schema.org YYYY-MM-DD', () => {
    const { datePublished, dateModified } = buildCreativeWorkJsonLd({
      ...creativeWorkParams,
      datePublished: new Date('2024-12-24'),
      dateModified: new Date('2025-06-29'),
    });

    expect(datePublished).toBe('2024-12-24');
    expect(dateModified).toBe('2025-06-29');
  });

  it('omits unparsable frontmatter dates instead of throwing', () => {
    // `2024-24-12` — a real typo in the blog frontmatter — used to bubble up a
    // `RangeError: Invalid Date` that aborted the whole static export.
    const buildWithInvalidDate = () =>
      buildCreativeWorkJsonLd({
        ...creativeWorkParams,
        datePublished: new Date('2024-24-12'),
        dateModified: new Date('2024-24-12'),
      });

    expect(buildWithInvalidDate).not.toThrow();
    expect(buildWithInvalidDate().datePublished).toBeUndefined();
    expect(buildWithInvalidDate().dateModified).toBeUndefined();
  });

  it('omits dates that were never provided', () => {
    const { datePublished, dateModified } =
      buildCreativeWorkJsonLd(creativeWorkParams);

    expect(datePublished).toBeUndefined();
    expect(dateModified).toBeUndefined();
  });
});

describe('buildItemListJsonLd', () => {
  const items = [
    { name: 'Bundle size', description: 'Load only the content a page uses.' },
    { name: 'Maintainability', description: 'Scope the content per feature.' },
  ];

  it('numbers the entries in the order they are given', () => {
    const { itemListElement, numberOfItems } = buildItemListJsonLd({ items });

    expect(numberOfItems).toBe(items.length);
    expect(itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, ...items[0] },
      { '@type': 'ListItem', position: 2, ...items[1] },
    ]);
  });

  it('omits the list name rather than declaring it empty', () => {
    expect(buildItemListJsonLd({ items })).not.toHaveProperty('name');
    expect(buildItemListJsonLd({ items, name: 'Why Intlayer' }).name).toBe(
      'Why Intlayer'
    );
  });
});

describe('buildDatasetJsonLd', () => {
  const datasetParams = {
    name: 'GitHub commits comparison',
    description:
      'Number of commits on the default branch of each compared repository.',
  };

  it('emits the fields Google Dataset Search requires', () => {
    const dataset = buildDatasetJsonLd(datasetParams);

    expect(dataset['@type']).toBe('Dataset');
    expect(dataset.name).toBe(datasetParams.name);
    expect(dataset.description.length).toBeGreaterThanOrEqual(
      MINIMUM_DATASET_DESCRIPTION_LENGTH
    );
    expect(dataset.creator).toEqual({
      '@type': 'Organization',
      name: 'Intlayer',
    });
  });

  it('omits the value of a variable that is not known yet', () => {
    const { variableMeasured } = buildDatasetJsonLd({
      ...datasetParams,
      variableMeasured: [
        { name: 'next-intl', value: 1200, unitText: 'commits' },
        { name: 'react-i18next', value: null, unitText: 'commits' },
      ],
    });

    expect(variableMeasured).toEqual([
      {
        '@type': 'PropertyValue',
        name: 'next-intl',
        value: 1200,
        unitText: 'commits',
      },
      { '@type': 'PropertyValue', name: 'react-i18next', unitText: 'commits' },
    ]);
  });

  it('declares each distribution as a DataDownload with normalized URLs', () => {
    const { distribution, isBasedOn } = buildDatasetJsonLd({
      ...datasetParams,
      isBasedOn: ['https://api.github.com//repos'],
      distribution: [
        {
          contentUrl: 'https://example.com//report.json',
          encodingFormat: 'application/json',
        },
      ],
    });

    expect(isBasedOn).toEqual(['https://api.github.com/repos']);
    expect(distribution).toEqual([
      {
        '@type': 'DataDownload',
        contentUrl: 'https://example.com/report.json',
        encodingFormat: 'application/json',
      },
    ]);
  });

  it('leaves out every optional field that is not provided', () => {
    expect(Object.keys(buildDatasetJsonLd(datasetParams))).toEqual([
      '@context',
      '@type',
      'name',
      'description',
      'creator',
      'isAccessibleForFree',
    ]);
  });

  it('completes a description too short for Google, e.g. in Chinese', () => {
    const shortDescription =
      '比较 React 和 Next.js 中最受欢迎的国际化库的性能。';
    const { description } = buildDatasetJsonLd({
      name: 'I18n 性能基准测试 (Next.js)',
      description: shortDescription,
      variableMeasured: [{ name: '包大小' }, { name: '加载时间' }],
    });

    expect(shortDescription.length).toBeLessThan(
      MINIMUM_DATASET_DESCRIPTION_LENGTH
    );
    expect(description.startsWith(shortDescription)).toBe(true);
    expect(description).toContain('I18n 性能基准测试 (Next.js)');
    expect(description.length).toBeGreaterThanOrEqual(
      MINIMUM_DATASET_DESCRIPTION_LENGTH
    );
  });

  it('keeps a description that is already long enough untouched', () => {
    expect(buildDatasetJsonLd(datasetParams).description).toBe(
      datasetParams.description
    );
  });
});

describe('buildSoftwareFeaturePageJsonLd', () => {
  const featurePageParams = {
    name: 'Intlayer Markdown',
    url: 'https://intlayer.org//markdown',
    description: 'Cross-framework markdown renderer.',
    keywords: ['markdown'],
    audienceType: 'Developers',
    applicationUrl: 'https://intlayer.org/',
  };

  // A SoftwareApplication node without its own rating is an invalid Google
  // Software App item, so feature pages must never emit one.
  it('emits a WebPage that is not a Software App rich result candidate', () => {
    const featurePageJsonLd = buildSoftwareFeaturePageJsonLd(featurePageParams);

    expect(featurePageJsonLd['@type']).toBe('WebPage');
    expect(JSON.stringify(featurePageJsonLd)).not.toContain(
      'SoftwareApplication'
    );
    expect(featurePageJsonLd).not.toHaveProperty('aggregateRating');
    expect(featurePageJsonLd.url).toBe('https://intlayer.org/markdown');
  });

  it('references the application node by the @id it declares', () => {
    const applicationJsonLd = buildSoftwareApplicationJsonLd({
      ...softwareApplicationParams,
      url: 'https://intlayer.org',
    });
    const { about } = buildSoftwareFeaturePageJsonLd(featurePageParams);

    expect(about['@id']).toBe(applicationJsonLd['@id']);
    expect(getSoftwareApplicationId('https://intlayer.org')).toBe(
      'https://intlayer.org/#software'
    );
  });
});

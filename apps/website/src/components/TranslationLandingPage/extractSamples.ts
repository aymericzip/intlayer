import type { Framework } from '~/components/LandingPage/FeaturesSection/FrameworkContext';

type ExtractSample = {
  componentPath: string;
  contentPath: string;
  lang: 'tsx' | 'ts' | 'vue' | 'svelte';
  /** Component with its texts written in it. */
  before: string;
  /** Same component, once `intlayer extract` has run. */
  after: string;
  /** `key` of the content file. */
  dictionaryKey: string;
};

/** Frameworks `intlayer extract` was run on to write the samples below. */
export const EXTRACT_FRAMEWORKS = [
  'next',
  'react',
  'vue',
  'svelte',
  'angular',
  'preact',
  'solid',
] as const satisfies readonly Framework[];

type ExtractFramework = (typeof EXTRACT_FRAMEWORKS)[number];

const getJSXSample = (packagePath: string): ExtractSample => ({
  componentPath: 'src/BookingCard.tsx',
  contentPath: 'src/bookingCard.content.ts',
  lang: 'tsx',
  dictionaryKey: 'booking-card',
  before: `export const BookingCard = () => {
  return (
    <section>
      <h2>Dinner for two</h2>
      <p>Free cancellation until noon.</p>
      <button type="submit">Book</button>
    </section>
  );
};`,
  after: `import { useIntlayer } from "${packagePath}";

export const BookingCard = () => {
  const content = useIntlayer("booking-card");

  return (
    <section>
      <h2>{content.dinnerForTwo}</h2>
      <p>{content.freeCancellationUntilNoon}</p>
      <button type="submit">{content.book}</button>
    </section>
  );
};`,
});

const EXTRACT_SAMPLES: Record<ExtractFramework, ExtractSample> = {
  next: getJSXSample('next-intlayer'),
  react: getJSXSample('react-intlayer'),
  preact: getJSXSample('preact-intlayer'),
  solid: getJSXSample('solid-intlayer'),
  vue: {
    componentPath: 'src/BookingCard.vue',
    contentPath: 'src/bookingCard.content.ts',
    lang: 'vue',
    dictionaryKey: 'booking-card',
    before: `<template>
  <section>
    <h2>Dinner for two</h2>
    <p>Free cancellation until noon.</p>
    <button type="submit">Book</button>
  </section>
</template>`,
    after: `<script setup>
import { useIntlayer } from "vue-intlayer";
const content = useIntlayer("booking-card");
</script>

<template>
  <section>
    <h2>{{ content.dinnerForTwo }}</h2>
    <p>{{ content.freeCancellationUntilNoon }}</p>
    <button type="submit">{{ content.book }}</button>
  </section>
</template>`,
  },
  svelte: {
    componentPath: 'src/BookingCard.svelte',
    contentPath: 'src/bookingCard.content.ts',
    lang: 'svelte',
    dictionaryKey: 'booking-card',
    before: `<section>
  <h2>Dinner for two</h2>
  <p>Free cancellation until noon.</p>
  <button type="submit">Book</button>
</section>`,
    after: `<script>
  import { useIntlayer } from "svelte-intlayer";
  const content = useIntlayer("booking-card");
</script>

<section>
  <h2>{$content.dinnerForTwo}</h2>
  <p>{$content.freeCancellationUntilNoon}</p>
  <button type="submit">{$content.book}</button>
</section>`,
  },
  angular: {
    componentPath: 'src/booking-card.component.ts',
    contentPath: 'src/booking-card.component.content.ts',
    lang: 'ts',
    dictionaryKey: 'booking-card-component',
    before: `@Component({
  selector: "app-booking-card",
  template: \`
    <section>
      <h2>Dinner for two</h2>
      <p>Free cancellation until noon.</p>
      <button type="submit">Book</button>
    </section>
  \`,
})
export class BookingCardComponent {}`,
    after: `import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-booking-card",
  template: \`
    <section>
      <h2>{{ content().dinnerForTwo }}</h2>
      <p>{{ content().freeCancellationUntilNoon }}</p>
      <button type="submit">{{ content().book }}</button>
    </section>
  \`,
})
export class BookingCardComponent {
  content = useIntlayer("booking-card-component");
}`,
  },
};

const isExtractFramework = (
  framework: Framework
): framework is ExtractFramework =>
  EXTRACT_FRAMEWORKS.some((supported) => supported === framework);

/** Sample of a framework, or the React one when it cannot be extracted. */
export const getExtractSample = (framework: Framework): ExtractSample =>
  EXTRACT_SAMPLES[isExtractFramework(framework) ? framework : 'react'];

/** Content file written by `intlayer extract`. */
export const getExtractedContent = (dictionaryKey: string): string =>
  `import { type Dictionary, t } from "intlayer";

export default {
  key: "${dictionaryKey}",
  content: {
    dinnerForTwo: t({ en: "Dinner for two" }),
    freeCancellationUntilNoon: t({
      en: "Free cancellation until noon.",
    }),
    book: t({ en: "Book" }),
  },
} satisfies Dictionary;`;

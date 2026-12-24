import type { CompatLibraryId } from './compatLibraries';

type SampleFile = {
  path: string;
  lang: 'tsx' | 'ts' | 'vue' | 'svelte' | 'json' | 'text' | 'diff';
  code: string;
};

export type CompatSample = {
  /** Component of the project, left as it is. */
  component: SampleFile;
  /** Message file of the project, left as it is. */
  messages: SampleFile;
  /** Configuration of the bundler, as a diff. */
  bundler: SampleFile;
  /** Rule telling Intlayer where the message files are. */
  contentRule: string;
};

const NESTED_MESSAGES = `{
  "booking": {
    "title": "Dinner for two",
    "policy": "Free cancellation until noon.",
    "submit": "Book"
  }
}`;

const FLAT_MESSAGES = `{
  "title": "Dinner for two",
  "policy": "Free cancellation until noon.",
  "submit": "Book"
}`;

type ViteDiffOptions = {
  /** Import of the plugin of the framework. */
  frameworkImport: string;
  frameworkPlugin: string;
  adapterPlugin: string;
  adapterPackage: string;
};

const getViteDiff = ({
  frameworkImport,
  frameworkPlugin,
  adapterPlugin,
  adapterPackage,
}: ViteDiffOptions): SampleFile => ({
  path: 'vite.config.ts',
  lang: 'diff',
  code: ` import { defineConfig } from "vite";
 ${frameworkImport}
+import { ${adapterPlugin} } from "${adapterPackage}/plugin";

 export default defineConfig({
-  plugins: [${frameworkPlugin}],
+  plugins: [${frameworkPlugin}, ${adapterPlugin}()],
 });`,
});

const REACT_IMPORT = 'import react from "@vitejs/plugin-react";';

export const COMPAT_SAMPLES: Record<CompatLibraryId, CompatSample> = {
  'react-i18next': {
    component: {
      path: 'src/BookingCard.tsx',
      lang: 'tsx',
      code: `import { useTranslation } from "react-i18next";

export const BookingCard = () => {
  const { t } = useTranslation("booking");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("policy")}</p>
      <button type="submit">{t("submit")}</button>
    </section>
  );
};`,
    },
    messages: {
      path: 'src/locales/en.json',
      lang: 'json',
      code: NESTED_MESSAGES,
    },
    bundler: getViteDiff({
      frameworkImport: REACT_IMPORT,
      frameworkPlugin: 'react()',
      adapterPlugin: 'reactI18nextVitePlugin',
      adapterPackage: '@intlayer/react-i18next',
    }),
    contentRule: `{
      format: "i18next",
      content: ({ locale }) => \`./src/locales/\${locale}.json\`,
      splitKeys: true,
    }`,
  },
  'next-intl': {
    component: {
      path: 'src/BookingCard.tsx',
      lang: 'tsx',
      code: `import { useTranslations } from "next-intl";

export const BookingCard = () => {
  const t = useTranslations("booking");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("policy")}</p>
      <button type="submit">{t("submit")}</button>
    </section>
  );
};`,
    },
    messages: {
      path: 'messages/en.json',
      lang: 'json',
      code: NESTED_MESSAGES,
    },
    bundler: {
      path: 'next.config.ts',
      lang: 'diff',
      code: ` import type { NextConfig } from "next";
-import createNextIntlPlugin from "next-intl/plugin";
+import createNextIntlPlugin from "@intlayer/next-intl/plugin";

 const withNextIntl = createNextIntlPlugin();

 const nextConfig: NextConfig = {};

 export default withNextIntl(nextConfig);`,
    },
    contentRule: `{
      format: "next-intl",
      content: ({ locale }) => \`./messages/\${locale}.json\`,
    }`,
  },
  'react-intl': {
    component: {
      path: 'src/BookingCard.tsx',
      lang: 'tsx',
      code: `import { FormattedMessage } from "react-intl";

export const BookingCard = () => (
  <section>
    <h2>
      <FormattedMessage id="booking.title" />
    </h2>
    <p>
      <FormattedMessage id="booking.policy" />
    </p>
    <button type="submit">
      <FormattedMessage id="booking.submit" />
    </button>
  </section>
);`,
    },
    messages: {
      path: 'src/lang/en.json',
      lang: 'json',
      code: `{
  "booking.title": "Dinner for two",
  "booking.policy": "Free cancellation until noon.",
  "booking.submit": "Book"
}`,
    },
    bundler: getViteDiff({
      frameworkImport: REACT_IMPORT,
      frameworkPlugin: 'react()',
      adapterPlugin: 'reactIntlVitePlugin',
      adapterPackage: '@intlayer/react-intl',
    }),
    contentRule: `{
      format: "react-intl",
      content: ({ locale }) => \`./src/lang/\${locale}.json\`,
    }`,
  },
  'vue-i18n': {
    component: {
      path: 'src/BookingCard.vue',
      lang: 'vue',
      code: `<script setup lang="ts">
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("booking.title") }}</h2>
    <p>{{ t("booking.policy") }}</p>
    <button type="submit">{{ t("booking.submit") }}</button>
  </section>
</template>`,
    },
    messages: {
      path: 'src/locales/en.json',
      lang: 'json',
      code: NESTED_MESSAGES,
    },
    bundler: getViteDiff({
      frameworkImport: 'import vue from "@vitejs/plugin-vue";',
      frameworkPlugin: 'vue()',
      adapterPlugin: 'vueI18nVitePlugin',
      adapterPackage: '@intlayer/vue-i18n',
    }),
    contentRule: `{
      format: "vue-i18n",
      content: ({ locale }) => \`./src/locales/\${locale}.json\`,
    }`,
  },
  lingui: {
    component: {
      path: 'src/BookingCard.tsx',
      lang: 'tsx',
      code: `import { Trans } from "@lingui/react/macro";

export const BookingCard = () => (
  <section>
    <h2>
      <Trans id="booking.title">Dinner for two</Trans>
    </h2>
    <p>
      <Trans id="booking.policy">Free cancellation until noon.</Trans>
    </p>
    <button type="submit">
      <Trans id="booking.submit">Book</Trans>
    </button>
  </section>
);`,
    },
    messages: {
      path: 'src/locales/en/messages.po',
      lang: 'text',
      code: `msgid "booking.title"
msgstr "Dinner for two"

msgid "booking.policy"
msgstr "Free cancellation until noon."

msgid "booking.submit"
msgstr "Book"`,
    },
    bundler: {
      path: 'vite.config.ts',
      lang: 'diff',
      code: ` import { defineConfig } from "vite";
 import react from "@vitejs/plugin-react";
-import { lingui } from "@lingui/vite-plugin";
+import { lingui } from "@intlayer/lingui/plugin";

 export default defineConfig({
   plugins: [
     react({
       babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
     }),
     lingui(),
   ],
 });`,
    },
    contentRule: `{
      format: "lingui",
      content: ({ key, locale }) => \`./src/locales/\${locale}/\${key}.po\`,
    }`,
  },
  'svelte-i18n': {
    component: {
      path: 'src/BookingCard.svelte',
      lang: 'svelte',
      code: `<script lang="ts">
  import { _ } from "svelte-i18n";
</script>

<section>
  <h2>{$_("booking.title")}</h2>
  <p>{$_("booking.policy")}</p>
  <button type="submit">{$_("booking.submit")}</button>
</section>`,
    },
    messages: {
      path: 'src/locales/en/booking.json',
      lang: 'json',
      code: FLAT_MESSAGES,
    },
    bundler: getViteDiff({
      frameworkImport: 'import { svelte } from "@sveltejs/vite-plugin-svelte";',
      frameworkPlugin: 'svelte()',
      adapterPlugin: 'svelteI18nVitePlugin',
      adapterPackage: '@intlayer/svelte-i18n',
    }),
    contentRule: `{
      format: "icu",
      content: ({ key, locale }) => \`./src/locales/\${locale}/\${key}.json\`,
    }`,
  },
  'next-i18next': {
    component: {
      path: 'src/BookingCard.tsx',
      lang: 'tsx',
      code: `import { useTranslation } from "next-i18next";

export const BookingCard = () => {
  const { t } = useTranslation("booking");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("policy")}</p>
      <button type="submit">{t("submit")}</button>
    </section>
  );
};`,
    },
    messages: {
      path: 'public/locales/en/booking.json',
      lang: 'json',
      code: FLAT_MESSAGES,
    },
    bundler: {
      path: 'next.config.ts',
      lang: 'diff',
      code: ` import type { NextConfig } from "next";
-import { i18n } from "./next-i18next.config";
+import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

-const nextConfig: NextConfig = { i18n };
+const withIntlayer = createNextI18nPlugin();
+
+const nextConfig: NextConfig = {};

-export default nextConfig;
+export default withIntlayer(nextConfig);`,
    },
    contentRule: `{
      format: "i18next",
      content: ({ key, locale }) => \`./public/locales/\${locale}/\${key}.json\`,
    }`,
  },
  'nuxtjs-i18n': {
    component: {
      path: 'components/BookingCard.vue',
      lang: 'vue',
      code: `<template>
  <section>
    <h2>{{ $t("booking.title") }}</h2>
    <p>{{ $t("booking.policy") }}</p>
    <button type="submit">{{ $t("booking.submit") }}</button>
  </section>
</template>`,
    },
    messages: {
      path: 'locales/en.json',
      lang: 'json',
      code: NESTED_MESSAGES,
    },
    bundler: {
      path: 'nuxt.config.ts',
      lang: 'diff',
      code: ` export default defineNuxtConfig({
-  modules: ["@nuxtjs/i18n"],
+  modules: ["nuxt-intlayer"],
 });`,
    },
    contentRule: `{
      format: "vue-i18n",
      content: ({ locale }) => \`./locales/\${locale}.json\`,
    }`,
  },
  'ngx-translate': {
    component: {
      path: 'src/app/booking-card.component.ts',
      lang: 'ts',
      code: `import { Component } from "@angular/core";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-booking-card",
  imports: [TranslatePipe],
  template: \`
    <section>
      <h2>{{ "booking.title" | translate }}</h2>
      <p>{{ "booking.policy" | translate }}</p>
      <button type="submit">{{ "booking.submit" | translate }}</button>
    </section>
  \`,
})
export class BookingCardComponent {}`,
    },
    messages: {
      path: 'src/i18n/en/booking.json',
      lang: 'json',
      code: FLAT_MESSAGES,
    },
    bundler: {
      path: 'angular.json',
      lang: 'diff',
      code: ` {
   "architect": {
     "build": {
-      "builder": "@angular/build:application",
+      "builder": "angular-intlayer:application",
       "options": {
+        "plugins": ["@intlayer/ngx-translate/esbuild"],
         "browser": "src/main.ts"
       }
     },
     "serve": {
-      "builder": "@angular/build:dev-server"
+      "builder": "angular-intlayer:dev-server"
     }
   }
 }`,
    },
    contentRule: `{
      format: "i18next",
      content: ({ key, locale }) => \`./src/i18n/\${locale}/\${key}.json\`,
    }`,
  },
  i18next: {
    component: {
      path: 'src/bookingCard.ts',
      lang: 'ts',
      code: `import i18next from "i18next";

export const renderBookingCard = () => {
  const title = document.createElement("h2");
  title.textContent = i18next.t("booking:title");

  const policy = document.createElement("p");
  policy.textContent = i18next.t("booking:policy");

  document.querySelector("#booking")?.append(title, policy);
};`,
    },
    messages: {
      path: 'src/locales/en.json',
      lang: 'json',
      code: NESTED_MESSAGES,
    },
    bundler: {
      path: 'vite.config.ts',
      lang: 'diff',
      code: ` import { defineConfig } from "vite";
+import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

 export default defineConfig({
+  plugins: [i18nextVitePlugin()],
 });`,
    },
    contentRule: `{
      format: "i18next",
      content: ({ locale }) => \`./src/locales/\${locale}.json\`,
      splitKeys: true,
    }`,
  },
};

/**
 * Configuration of Intlayer for a project already translated.
 *
 * @param contentRule - Rule telling where the message files are.
 */
export const getCompatConfiguration = (
  contentRule: string
): string => `import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    ${contentRule},
  ],
};

export default config;`;

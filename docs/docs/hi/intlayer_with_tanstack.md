---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - अपने ऐप को अनुवाद करने का पूर्ण गाइड"
description: "TanStack Start में Intlayer सेट करें: रूट में लोकेल पैरामीटर, SSR-सुरक्षित अनुवादित कंटेंट, स्थानीयकृत head मेटाडेटा, hreflang और साइटमैप।"
keywords:
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - TanStack Start
  - React
  - i18n
  - TypeScript
  - लोकेल रूटिंग
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "अज्ञात उपसर्गों और पथों के लिए वास्तविक 404 स्टेटस लौटाएं। `contentDir` और `compiler.output` के बजाय content rules का उपयोग करें"
  - version: 9.12.0
    date: 2026-12-12
    changes: "मेटाडेटा `await getIntlayer` से पढ़ें, जो deprecated `getIntlayerAsync` की जगह लेता है। स्थानीयकृत लिंक और नेविगेशन के लिए `localize` का उपयोग"
  - version: 9.8.2
    date: 2026-11-17
    changes: "LocalizedLink में सापेक्ष गंतव्य और params reducer बनाए रखें, भाषा स्विचर में मॉडिफ़ायर कुंजी वाले क्लिक को अनदेखा करें"
  - version: 9.4.0
    date: 2026-08-25
    changes: "रूट के head फ़ंक्शन में मेटाडेटा डिक्शनरी के स्टैटिक, डायनामिक और कैश्ड डायनामिक रिज़ॉल्यूशन की तुलना"
  - version: 8.9.0
    date: 2026-05-04
    changes: "सॉलिड useIntlayer API उपयोग को सीधे प्रॉपर्टी एक्सेस में अपडेट करें"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init कमांड जोड़ें"
  - version: 7.4.0
    date: 2025-12-11
    changes: "validatePrefix पेश करें और चरण 14 जोड़ें: स्थानीयकृत रूट्स के साथ 404 पेज हैंडल करना।"
  - version: 7.3.9
    date: 2025-12-05
    changes: "चरण 13 जोड़ें: अपने सर्वर एक्शन्स में लोकेल प्राप्त करें (वैकल्पिक)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "चरण 13 जोड़ें: Nitro को अनुकूलित करें"
  - version: 7.1.0
    date: 2025-11-17
    changes: "getPrefix फ़ंक्शन जोड़कर उपसर्ग डिफ़ॉल्ट को ठीक करें useLocalizedNavigate, LocaleSwitcher और LocalizedLink का उपयोग करें।"
  - version: 6.5.2
    date: 2025-10-03
    changes: "दस्तावेज़ अपडेट करें"
  - version: 5.8.1
    date: 2025-09-09
    changes: "TanStack Start के लिए जोड़ा गया"
author: aymericzip
---

# Intlayer का उपयोग करके अपनी TanStack Start वेबसाइट का अनुवाद करें

## विषय-सूची

<TOC/>

TanStack Start ऐप में Intlayer जोड़ें: हर भाषा के लिए अलग URL (`/about`, `/fr/about`), अनुवादित पेज और metadata, भाषा स्विचर और स्थानीयकृत sitemap।

## विकल्पों पर इन्टलेयर क्यों?

Intlayer `react-i18next`, `use-intl` और `paraglide` से क्या अलग करता है:

<AccordionGroup>
<Accordion header="पूर्ण TanStack Start कवरेज">

स्थानीयकृत routing, locale cookie, अनुवादित metadata, sitemap और भाषा के अनुसार content loading TanStack Start के साथ काम करते हैं, server rendering और pre-rendering सहित।

</Accordion>
<Accordion header="बंडल का आकार">

पेज सिर्फ़ वही content लोड करता है जो उसके components इस्तेमाल करते हैं, पूरी JSON फ़ाइल नहीं।

</Accordion>
<Accordion header="रखरखाव">

हर फ़ीचर अपना content अपने ही फ़ोल्डर में रखता है। फ़ोल्डर को duplicate या delete करें, अनुवाद भी साथ जाते हैं। Content typed है: गलत key type error के रूप में दिखती है।

</Accordion>
<Accordion header="एआई एजेंट">

आपके agent को component और उसका टेक्स्ट साथ-साथ मिलते हैं, इसलिए उसे कम context चाहिए। CLI छूटे हुए अनुवाद जाँचता है, और ये टूल agent को docs और commands देते हैं:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)

</Accordion>
<Accordion header="स्वचालन">

`intlayer fill` छूटे हुए content का अनुवाद आपके चुने हुए LLM से करता है, आपके CI/CD में भी: आप सिर्फ़ अपने AI provider को भुगतान करते हैं। Compiler आपके components का टेक्स्ट निकालता है, और Intlayer Studio background में अनुवाद करता है:

- [वेब प्लेटफ़ॉर्म](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
<Accordion header="प्रदर्शन">

Components से जुड़ी बड़ी JSON फ़ाइलें loading और re-render को धीमा कर सकती हैं। Intlayer content को build के समय तैयार करता है।

</Accordion>
<Accordion header="गैर-डेवलपर्स के साथ विस्तार">

अनुवादक और copywriters टेक्स्ट को विज़ुअल एडिटर में बदलते हैं, जिसे आप खुद host कर सकते हैं, या Intlayer Studio में। Content आपके repository में, remote, या दोनों जगह रखा जा सकता है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [पूर्ण सीएमएस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![TanStack Start (React) पर gzip में लाइब्रेरी का आकार: react-intlayer 4.8 KiB, lingui 3.7, use-intl 13.0 और react-i18next 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

TanStack Start पर मापा गया ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md))। फ़ीचर-दर-फ़ीचर तुलना के लिए [Intlayer क्यों](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md) देखें।

## TanStack Start एप्लिकेशन में Intlayer सेट अप करने के लिए चरण-दर-चरण मार्गदर्शिका

<Tabs defaultTab="video">
  <Tab label="वीडियो" value="video">

<iframe title="TanStack Start के लिए सबसे अच्छा i18n समाधान? Intlayer खोजें" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="कोड" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="डेमो कोडसैंडबॉक्स - Intlayer का उपयोग करके अपने एप्लिकेशन को अंतर्राष्ट्रीयकृत कैसे करें"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="डेमो" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="डेमो - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub पर [एप्लिकेशन टेम्पलेट](https://github.com/aymericzip/intlayer-tanstack-start-template) देखें।

किसी मौजूदा TanStack Start ऐप से शुरू करें, या [TanStack Start क्विक स्टार्ट](https://tanstack.com/start/latest/docs/framework/react/quick-start) से नया ऐप बनाएँ।

<Steps>
<Step number={1} title="`intlayer init` के साथ क्विक सेटअप">

अपने प्रोजेक्ट के रूट में `init` कमांड चलाएँ:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

यह आपके फ्रेमवर्क और पैकेज मैनेजर को पहचानता है, फिर:

- आपके stack के लिए Intlayer पैकेज इंस्टॉल करता है
- `intlayer.config.ts` कॉन्फ़िगरेशन फ़ाइल बनाता है
- Intlayer टाइप्स को `tsconfig.json` में और `.intlayer` को `.gitignore` में जोड़ता है
- `vite.config.ts` में `intlayer()` प्लगइन जोड़ता है और TanStack Router को `.content` फ़ाइलों को routes मानने से रोकता है
- रूट डॉक्यूमेंट को `IntlayerProvider` से रैप करता है; जब locale URL का हिस्सा हो, तो आपके routes `{-$locale}` में ले जाता है
- अगर आपका प्रोजेक्ट ESLint, oxlint या Prettier इस्तेमाल करता है, तो Intlayer के lint और Prettier प्लगइन रजिस्टर करता है

`--interactive` के साथ, यह यह भी पूछता है कि locale आपके URLs में कैसे दिखे और आप अपना कंटेंट कैसे डिक्लेयर करते हैं, फिर आपको वैकल्पिक टूल जोड़ने देता है: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है। सभी विकल्पों और सब-कमांड के लिए [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो चरण 2 से 4 तक पूरे हो चुके हैं: बनी हुई फ़ाइलें जाँचें और `intlayer.config.ts` में अपने locales जोड़ें, फिर चरण 5 पर जाएँ।

</Step>
<Step number={2} title="Intlayer पैकेज इंस्टॉल करें">

अपने पैकेज मैनेजर से पैकेज इंस्टॉल करें:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  कॉन्फ़िगरेशन, [content फ़ाइलें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md), अनुवाद और [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)।

- **react-intlayer**
  React के लिए provider और hooks।

- **vite-intlayer**
  Vite प्लगइन, जो विज़िटर की भाषा भी पहचानता है और redirect करता है।

</Step>
<Step number={3} title="अपने प्रोजेक्ट का कॉन्फ़िगरेशन">

### आर्किटेक्चर

स्थानीयकृत routes `{-$locale}` segment के नीचे रहते हैं, इसलिए हर भाषा का अपना URL होता है:

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### कॉन्फ़िगरेशन

अपनी ऐप की भाषाएँ घोषित करें:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> इसी फ़ाइल में routing mode, अनुवादित URL, cookie का नाम और बाकी विकल्प सेट होते हैं:

- [कॉन्फ़िगरेशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Step>
<Step number={4} title="अपने Vite कॉन्फ़िगरेशन में Intlayer को एकीकृत करें">

`intlayer()` प्लगइन जोड़ें:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});

export default config;
```

> यह आपकी content फ़ाइलें compile करता है और development के दौरान उन पर नज़र रखता है।

</Step>
<Step number={5} title="रूट लेआउट बनाएं">

`useParams` URL से locale पढ़ता है, जो `<html>` पर `lang` और `dir` सेट करता है और `IntlayerProvider` को मिलता है:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="लोकेल लेआउट बनाएं">

एक लेआउट बनाएं जो लोकेल उपसर्ग को संभालता है और सत्यापन करता है।

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // घोषित लोकेल नहीं है (`/xx`, `/concept`): बिना रीडायरेक्ट के, उसी जगह 404 लौटाएं
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> यहाँ, `{-$locale}` एक गतिशील रूट पैरामीटर है जो वर्तमान लोकेल से बदल दिया जाता है। यह नोटेशन स्लॉट को वैकल्पिक बनाता है, जिससे यह `'prefix-no-default'` आदि जैसे रूटिंग मोड के साथ काम करने की अनुमति देता है।

> ध्यान रखें कि यदि आप एक ही रूट में कई गतिशील खंडों का उपयोग करते हैं (जैसे, `/{-$locale}/other-path/$anotherDynamicPath/...`), तो यह स्लॉट समस्याएँ पैदा कर सकता है।
> `'prefix-all'` मोड के लिए, आप इसके बजाय स्लॉट को `$locale` में बदलना पसंद कर सकते हैं।
> `'no-prefix'` या `'search-params'` मोड के लिए, आप स्लॉट को पूरी तरह से हटा सकते हैं।

</Step>
<Step number={7} title="अपनी सामग्री घोषित करें">

अनुवादों को संग्रहीत करने के लिए अपनी सामग्री घोषणाएं बनाएं और प्रबंधित करें:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un उदाहरण de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> आपके content declarations आपके एप्लिकेशन में कहीं भी परिभाषित हो सकते हैं: प्रोजेक्ट की सभी `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` फ़ाइलें पढ़ी जाती हैं। उन्हें कहाँ खोजा जाए यह सीमित करने के लिए, [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) का उपयोग करें।

> अधिक विवरण के लिए, [सामग्री घोषणा दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) देखें।

- [सामग्री घोषणा दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

</Step>
<Step number={8} title="लोकेल-जागरूक घटक और हुक बनाएं">

तीन तरीकों में से एक चुनें: एक छोटा component (सबसे हल्का), `localize()` (router के types बनाए रखता है) या plugin का `navigation` option (कोई import बदलने की ज़रूरत नहीं, मौजूदा apps के लिए)।

<Tabs group="localized-link">
  <Tab label="Component" value="component">

एक component जो `{-$locale}` segment जोड़ता है और `locale` param सेट करता है:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

कोड से navigate करते समय destination को इसी तरह localize करें। नीचे दिए गए hook के साथ, `navigate({ to: "/about" })` `/fr/about` पर ले जाता है:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

TanStack Router के `Link` और `navigate` को `localize` से रैप करें, ताकि वे वर्तमान लोकेल में नेविगेट करें:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` TanStack के types बनाए रखता है, और `prefix` की वजह से `to` आपके routes को `{-$locale}` segment के साथ या उसके बिना स्वीकार करता है: `to="/about"` और `to="/{-$locale}/about"` दोनों सुझाए जाते हैं, और अनजान route एक type error है। Intlayer prefix जोड़ता है और `locale` param सेट करता है: फ़्रेंच में `/fr/about`, डिफ़ॉल्ट लोकेल में `/about`।

- किसी दूसरे लोकेल से लिंक करने के लिए `locale` पास करें: `<LocalizedLink to="/about" locale="es" />` `/es/about` से लिंक करता है, और `navigate({ to: "/about", locale: "es" })` वहाँ ले जाता है।
- runtime पर बना path, जैसे language switcher का `to={pathWithoutLocale}`, भी स्वीकार होता है और स्थानीयकृत होता है।
- `prefix` वह segment है जिसमें आपके routes का लोकेल होता है: ज़रूरी segment के लिए `"$locale"` (`prefix-all` mode)। `no-prefix` और `search-params` modes में इसे अनदेखा किया जाता है: paths वैसे ही रहते हैं, और `search-params` `?locale=` जोड़ता है।
- `prefix` के साथ `params` और `search` को destination के मुकाबले जाँचा नहीं जाता। TanStack की जाँचें बनाए रखने के लिए `prefix` के बिना `localize(Link)` का उपयोग करें और route pattern लिखें: `to="/{-$locale}/about"`।
- Relative destinations (`.`, `..`), दूसरी साइटें और फ़ाइलें जैसी हैं वैसी ही रहती हैं।

> `localize` किसी भी router component या hook के साथ काम करता है (React Router के `Link` और `NavLink`, Next.js के `Link` और `useRouter`...) और हर Intlayer framework package में मौजूद है। अलग तरीके से localize करने के लिए एक mapper पास करें: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`।

  </Tab>
  <Tab label="Plugin" value="plugin">

`navigation` option build के समय, केवल आपके कोड में, `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) को localize करता है: imports वैसे ही रहते हैं और `<Link to="/{-$locale}/about">` `/fr/about` पर ले जाता है।

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
  ],
});
```

`prefix` वह segment है जिसमें आपके routes का लोकेल होता है: इस गाइड में `{-$locale}`, ज़रूरी segment के लिए `$locale` (`prefix-all` mode)। शुरू होने पर, अगर आपके routes इससे या आपके `routing.mode` से मेल नहीं खाते, तो Intlayer चेतावनी देता है।

plugin के साथ लिंक वर्तमान लोकेल का पालन करते हैं। किसी दूसरी भाषा के लिंक के लिए, जैसे language switcher में, `localize()` और उसका `locale` prop इस्तेमाल करें (पिछला tab)।

  </Tab>
</Tabs>

#### कौन सा approach चुनना चाहिए?

|                  | Component                  | `localize()`                                              | Plugin                           |
| ---------------- | -------------------------- | --------------------------------------------------------- | -------------------------------- |
| वज़न              | सबसे हल्का                   | थोड़ा runtime overhead, थोड़ा बड़ा bundle                    | हल्का runtime, build के समय जुड़ता है |
| Type safety      | आपके लिखे types जितना सख़्त    | routes जाँचे जाते हैं, `prefix` के साथ `params` और `search` नहीं | हर `to` में `{-$locale}` ज़रूरी      |
| Customization    | पूरा, code आपका है           | mapper के ज़रिए                                             | सिर्फ़ preset options              |
| बदलने वाले imports | हर `Link` और `useNavigate` | हर `Link` और `useNavigate`                                | कोई नहीं                          |
| किसके लिए सही     | पूरा नियंत्रण                 | TanStack के types के साथ साफ़ code                           | मौजूदा codebase को migrate करना   |

</Step>
<Step number={9} title="अपने पृष्ठों में Intlayer का उपयोग करें">

> कंपोनेंट के भीतर डिफ़ॉल्ट रूप से **`useIntlayer`** का उपयोग करें: यह कंटेंट पढ़ने का अनुशंसित तरीका है, और कंपाइलर इसे रेंडर हो रहे लोकेल पर हल कर देता है। `getIntlayer` का उपयोग केवल React ट्री के बाहर करें: रूट के `head`, लोडर और सर्वर फ़ंक्शन में।

अपने एप्लिकेशन में अपने सामग्री शब्दकोशों तक पहुंचें:

#### स्थानीयकृत होम पेज

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> यदि आप अपने कंटेंट को `string` attribute में उपयोग करना चाहते हैं, जैसे `alt`, `title`, `href`, `aria-label`, आदि, तो आप फ़ंक्शन का मान उपयोग कर सकते हैं:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> `useIntlayer` hook के बारे में अधिक जानने के लिए, [दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/useIntlayer.md) देखें।

- [useIntlayer हुक दस्तावेज़ | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="एक लोकेल स्विचर कंपोनेंट बनाएं">

उपयोगकर्ताओं को भाषा बदलने की अनुमति देने के लिए एक कंपोनेंट बनाएं:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* लोकेल - जैसे FR */}
              {localeEl}
            </span>
            <span>
              {/* वर्तमान लोकेल में भाषा - जैसे Francés वर्तमान लोकेल को Locales.SPANISH पर सेट करके */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* अपने स्वयं के लोकेल में भाषा - जैसे Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* अंग्रेजी में भाषा - जैसे French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> `useLocale` hook के बारे में अधिक जानने के लिए, [दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/useLocale.md) देखें।

- [useLocale हुक दस्तावेज़ | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="HTML विशेषताएं प्रबंधन">

चरण 5 की तरह, root component URL से locale पढ़ता है और server तथा client दोनों पर `<html>` पर `lang` और `dir` सेट करता है:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="मिडलवेयर जोड़ें">

v9 से `intlayer()` प्लगइन में एक proxy शामिल है। बिना locale वाले URL पर यह पहले locale cookie, फिर ब्राउज़र की भाषाएँ पढ़ता है और सही भाषा पर redirect करता है। अपने API routes को अलग रखने के लिए `ignore` का उपयोग करें।

> ध्यान दें कि production में `intlayerProxy` का उपयोग करने के लिए, आपको `vite-intlayer` package को `devDependencies` से `dependencies` में स्विच करना होगा।

> इसे बंद करने के लिए `intlayer.config.ts` में `routing.enableProxy` को `false` करें।

- [v9 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

</Step>
<Step number={13} title="अपने मेटाडेटा को अंतर्राष्ट्रीयकृत करें">

<Tabs>

<Tab label="स्थिर समाधान" value="static">

`getIntlayer` **merged** dictionary के विरुद्ध synchronously resolve करता है, वह जो प्रत्येक घोषित लोकेल को रखता है। `head` synchronous रहता है और कुछ भी await नहीं किया जाता है, लेकिन संपूर्ण बहुभाषी dictionary ब्राउज़र को भेजे गए route chunk में pull की जाती है।

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // इस route के लिए पथ

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Canonical link: वर्तमान स्थानीयकृत पृष्ठ की ओर इशारा करता है
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Google को सभी स्थानीयकृत संस्करणों के बारे में बताएं
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: अमेलित भाषाओं में उपयोगकर्ताओं के लिए
        // डिफ़ॉल्ट fallback लोकेल परिभाषित करें (आमतौर पर आपकी प्राथमिक भाषा)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

छोटे मेटाडेटा dictionaries, कुछ लोकेल के लिए, या prototyping के दौरान सर्वोत्तम है।

</Tab>

<Tab label="गतिशील समाधान" value="dynamic">

`await` के साथ, `getIntlayer` (**v9.11+**) केवल माँगे गए locale का chunk लोड करता है, जब dictionary का `importMode` `dynamic` या `fetch` हो।

route के `loader` में dictionary resolve करें और `head` में `loaderData` से पढ़ें। `staleTime: Infinity` के साथ router इसे एक बार resolve करता है और फिर अपने cache से देता है।

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // अन्य matched routes के साथ समानांतर में resolved, head critical path से बाहर
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // दिए गए लोकेल के लिए dictionary कभी नहीं बदलता है: chunk को एक बार resolve करें
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // इस route के लिए पथ

    return {
      links: [
        // Canonical link: वर्तमान स्थानीयकृत पृष्ठ की ओर इशारा करता है
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Google को सभी स्थानीयकृत संस्करणों के बारे में बताएं
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: अमेलित भाषाओं में उपयोगकर्ताओं के लिए
        // डिफ़ॉल्ट fallback लोकेल परिभाषित करें (आमतौर पर आपकी प्राथमिक भाषा)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` को loader settle होने से पहले call किया जा सकता है, इसलिए `loaderData` को संभवतः `undefined` के रूप में typed किया जाता है। optional chaining रखें, या एक fallback title return करें।

इसकी कीमत developer experience है: content `loaderData` के ज़रिए loader से `head` तक जाता है।

> `head` में सीधे `await getIntlayer` क्यों नहीं? `head` हर route match पर चलता है: इससे अतिरिक्त requests होंगी और document render में देरी होगी, जिससे **LCP** खराब होता है।

</Tab>

</Tabs>

#### किस resolution को चुनना चाहिए?

|               | स्थिर समाधान      | गतिशील समाधान                           |
| ------------- | ---------------- | --------------------------------------- |
| API           | `getIntlayer`    | `loader` में `await getIntlayer` (v9.11+) |
| `head` सिग्नेचर | सिंक्रोनस          | सिंक्रोनस, `loaderData` पढ़ता है            |
| भेजे गए लोकेल    | सभी घोषित लोकेल   | केवल अनुरोधित लोकेल                        |
| क्लाइंट नेविगेशन  | हल करने को कुछ नहीं | राउटर कैश से मिलता है                      |
| डेवलपर अनुभव    | सबसे सरल          | कंटेंट `loaderData` से पास होता है           |

</Step>
<Step number={14} title="अपने server actions में locale को प्राप्त करें">

server functions और API endpoints में `intlayer` का `getLocale` request का locale पढ़ता है।

यहाँ TanStack Start के server functions का उपयोग करके एक उदाहरण दिया गया है:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // अनुरोध से cookie प्राप्त करें (डिफ़ॉल्ट: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // अनुरोध से header प्राप्त करें (डिफ़ॉल्ट: 'x-intlayer-locale')
    // Accept-Language negotiation का उपयोग करके fallback
    getHeader: (name) => getRequestHeader(name),
  });

  // getIntlayer() का उपयोग करके कुछ content प्राप्त करें
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="नहीं मिले पृष्ठों का प्रबंधन करें">

locale prefix बदल देता है कि TanStack Router not found पेज कैसे trigger करता है।

#### लोकेल उपसर्गों के साथ TanStack Router के 404 हैंडलिंग को समझना

स्थानीयकृत routes को तीन चीज़ें चाहिए:

1. **समर्पित 404 रूट**: 404 UI प्रदर्शित करने के लिए एक विशिष्ट रूट
2. **रूट-स्तरीय सत्यापन**: लोकेल उपसर्गों को मान्य करता है और अज्ञात उपसर्गों के लिए 404 लौटाता है
3. **कैच-ऑल रूट**: लोकेल खंड के भीतर किसी भी बेमेल पथ को कैप्चर करता है

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// यह एक समर्पित /[locale]/404 रूट बनाता है
// इसका उपयोग प्रत्यक्ष रूट के रूप में और अन्य फ़ाइलों में घटक के रूप में आयात दोनों के लिए किया जाता है
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// अलग से निर्यात किया गया ताकि `route.tsx` इसे `notFoundComponent` के रूप में उपयोग कर सके
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad रूट रेंडर होने से पहले चलता है (सर्वर और क्लाइंट दोनों पर)
  // लोकेल उपसर्ग को मान्य करने के लिए यह आदर्श स्थान है
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // घोषित लोकेल नहीं है (`/xx`, `/concept`): बिना रीडायरेक्ट के, उसी जगह 404 लौटाएं
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent तब कहा जाता है जब कोई चाइल्ड रूट मौजूद नहीं होता
  // उदा., /en/non-existent-page /en लेआउट के भीतर इसे ट्रिगर करता है
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// $ (स्प्लैट/कैच-ऑल) रूट किसी भी पथ से मेल खाता है जो अन्य रूट्स से मेल नहीं खाता
// उदा., /en/some/deeply/nested/invalid/path
// यह सुनिश्चित करता है कि लोकेल के भीतर सभी बेमेल पथ 404 पृष्ठ दिखाते हैं
// इसके बिना, बेमेल गहरे पथ एक खाली पृष्ठ या त्रुटि दिखा सकते हैं
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` layout का `notFoundComponent` रेंडर करता है और 404 स्टेटस भेजता है
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="अपने घटकों की सामग्री निकालें" isOptional={true}> isOptional={true}>

मौजूदा ऐप में आपको टेक्स्ट हाथ से नहीं ले जाना पड़ता।

`intlayer extract` उसे आपके components से निकालता है और हर एक के पास एक `.content` फ़ाइल लिखता है। Compiler यही काम हर build पर करता है।

- [कंपाइलर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [एक्सट्रैक्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

विकल्प `intlayer.config.ts` के `compiler` सेक्शन में हैं:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... आपका शेष कॉन्फ़िगरेशन
  compiler: {
    /**
     * इंगित करता है कि क्या कंपाइलर सक्षम होना चाहिए।
     */
    enabled: true,

    /**
     * इंगित करता है कि क्या घटकों को बदलने के बाद सहेजा जाना चाहिए। उस तरह से, कंपाइलर को ऐप बदलने के लिए केवल एक बार चलाया जा सकता है, और फिर इसे हटाया जा सकता है।
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="निकालें कमांड">

अपने घटकों को बदलने और सामग्री निकालने के लिए एक्सट्रैक्टर चलाएँ

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value="बैबेल कंपाइलर">

 <Tabs>
 <Tab value='intlayer >= 9'>

> Compiler `intlayer()` प्लगइन का हिस्सा है: कुछ जोड़ने की ज़रूरत नहीं।

 </Tab>
 <Tab value='intlayer < 9'>

`intlayerCompiler` प्लगइन शामिल करने के लिए अपना `vite.config.ts` अपडेट करें:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

फिर ऐप को build करें, या development में चलाएँ:

```bash packageManager="npm"
npm run build # या npm run dev
```

```bash packageManager="pnpm"
pnpm run build # या pnpm run dev
```

```bash packageManager="yarn"
yarn build # या yarn dev
```

```bash packageManager="bun"
bun run build # या bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="पूर्व-प्रस्तुत करें और साइटमैप जनरेट करें">

Intlayer का `generateSitemap` ऐसा sitemap बनाता है जिसमें आपके स्थानीयकृत routes शामिल होते हैं।

> यह `xhtml:link` (hreflang) entries जोड़ता है जो किसी पेज के सभी भाषा संस्करणों (`/about`, `/fr/about`, `/es/about`) को जोड़ती हैं, ताकि search engines सही संस्करण दिखाएँ।

इसे उपयोग करने के लिए, आपको पहले अपनी `vite.config.ts` को कॉन्फ़िगर करना होगा ताकि आपके स्थानीयकृत routes के लिए प्री-रेंडरिंग सक्षम हो सके और डिफ़ॉल्ट TanStack Start sitemap जनरेशन को अक्षम किया जा सके।

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... अन्य imports

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... अन्य plugins
    tanstackStart({
      // ... अन्य config
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

फिर, एक `src/routes/sitemap[.]xml.ts` route बनाएं जो `generateSitemap` function का उपयोग करता है:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="TypeScript कॉन्फ़िगर करें">

अपने content पर autocompletion और type errors पाने के लिए generated types शामिल करें।

`intlayer init` यह आपके लिए कर देता है:

```json5 fileName="tsconfig.json"
{
  // ... आपकी मौजूदा कॉन्फ़िगरेशन
  include: [
    // ... आपकी मौजूदा includes
    ".intlayer/**/*.ts", // ऑटो-जेनरेट किए गए types को शामिल करें
  ],
}
```

</Step>

</Steps>

### Git कॉन्फ़िगरेशन

`.intlayer` फ़ोल्डर आपकी content फ़ाइलों से generate होता है, इसलिए इसे Git से बाहर रखें।

`intlayer init` यह आपके लिए कर देता है:

```plaintext fileName=".gitignore"
# Intlayer द्वारा उत्पन्न फ़ाइलों को अनदेखा करें
.intlayer
```

## VS Code Extension

VS Code के लिए Intlayer एक्सटेंशन इंस्टॉल करें:

- [VS Code Marketplace से Install करें](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Home.tsx में useIntlayer पर F12 दबाने से content फ़ाइल home.content.ts खुलती है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

यह extension निम्नलिखित प्रदान करता है:

- **Autocompletion** translation keys के लिए।
- **Real-time error detection** missing translations के लिए।
- **Inline previews** translated content का।
- **Quick actions** आसानी से translations बनाने और update करने के लिए।

Extension के उपयोग के बारे में अधिक विवरण के लिए, [Intlayer VS Code Extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) देखें।

- [Intlayer VS Code Extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

## आगे बढ़ें

अनुवादक चलती हुई ऐप में ही टेक्स्ट बदल सकते हैं, या कोड से बाहर Intlayer Studio में:

![विज़ुअल एडिटर: ऐप में चुना गया टेक्स्ट और साइड पैनल में उसके अंग्रेज़ी, फ़्रेंच और स्पेनिश मान](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

## दस्तावेज़ संदर्भ

- [Intlayer दस्तावेज़](https://intlayer.org)
- [Tanstack Start दस्तावेज़](https://tanstack.com/start/latest)
- [useIntlayer hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/useIntlayer.md)
- [useLocale hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/useLocale.md)
- [Content Declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)
- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="TanStack Start अनुप्रयोगों के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

TanStack Start की अपनी कोई i18n परत नहीं है:

- **`i18next` / `react-i18next`** और **`react-intl`**: रनटाइम JSON लोडिंग वाली लाइब्रेरी।
- **`Intlayer`**: हर component के पास या [केंद्रीकृत](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md) content, build के समय compile, typed keys, स्थानीयकृत routing, sitemap, AI अनुवाद, visual editor और Intlayer Studio के साथ।

TanStack Start पर अंतर routing और server rendering में है: Intlayer file-based router, `head` और pre-rendering से जुड़ता है। [Intlayer क्यों](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md) और [TanStack Start i18n benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md) देखें।

- [Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)
- [TanStack Start के लिए सबसे अच्छा i18n: 2027 बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md)

</Question>
<Question title="i18n मेरे TanStack Start बंडल आकार को कितना बढ़ाता है?">

पेज वह text डाउनलोड नहीं करता जिसे वह दिखाता नहीं: compiler `useIntlayer` calls को component द्वारा इस्तेमाल की जाने वाली entries से बदल देता है, और [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) उन्हें भाषा के अनुसार बाँटती हैं। Intlayer bundle और पेज का आकार 50% तक घटाता है। [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) और [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md) देखें।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [TanStack Start के लिए सबसे अच्छा i18n: 2027 बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md)

</Question>
<Question title="क्या मैं अपने घटकों को फिर से लिखे बिना react-i18next या react-intl से माइग्रेट कर सकता हूँ?">

हाँ। [Compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) वही API देते हैं जो `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` और `Lingui` देते हैं, लेकिन Intlayer dictionaries पढ़ते हैं। आपके components जैसे हैं वैसे ही रहते हैं। धीरे-धीरे `useIntlayer` पर जाने के लिए [migration guides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration.md) देखें।

- [react-i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_react-i18next_to_intlayer.md)
- [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)
- [संगतता एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON translation files को रख सकता हूं?">

हाँ। किसी [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) में अपनी JSON या gettext PO फ़ाइलें बताएं, और Intlayer उन्हें वहीं पढ़ता और लिखता है। v9 में [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) और [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) प्लगइन का उपयोग करें। `.content` फ़ाइलों को भी [भाषा के अनुसार](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) बांटा जा सकता है।

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

</Question>
<Question title="क्या मुझे अपनी content को key by key move करना होगा?">

नहीं। [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) आपके components से टेक्स्ट निकालता है और हर एक के बगल में `.content` फ़ाइल लिखता है।

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) हर build पर यही करता है।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

दोनों static analysis पर निर्भर हैं: जो text केवल runtime पर होता है, जैसे API error codes या CMS fields, उसे फिर भी घोषित करना पड़ता है। बड़े codebase में compiler को दिखने वाले text और `className="active"` जैसी logic में फ़र्क करने के लिए कुछ annotations भी चाहिए। [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) के साथ आप परिणाम खुद जाँचते हैं।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: `useIntlayer` key की content फ़ाइल खोलता है, component का टेक्स्ट निकालता है, और `build`, `fill` और `test` चलाता है।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: दूसरे editors में वही navigation, keys के preview और autocompletion के साथ।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: आपके AI assistant को मौजूदा docs पढ़ने और `intlayer fill` जैसे commands चलाने देता है।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: आपके AI agent को आपका routing setup और content के प्रकार सिखाते हैं।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` नियम hardcoded टेक्स्ट को चिह्नित करता है।

</Question>
<Question title="क्या Intlayer TanStack Start में सर्वर साइड रेंडरिंग और प्रीरेंडर का समर्थन करता है?">

हाँ। content SSR के दौरान resolve होता है, और चरण 17 हर स्थानीयकृत route के लिए एक static document pre-render करता है, स्थानीयकृत sitemap के साथ।

</Question>
<Question title="hreflang टैग और स्थानीयकृत साइटमैप कैसे जोड़ें?">

`src/routes/sitemap[.]xml.ts` route में `generateSitemap` function `xhtml:link` entries जोड़ता है जो हर पेज के भाषा संस्करणों को जोड़ती हैं (चरण 17)। `head` metadata के लिए चरण 13 देखें।

</Question>
<Question title="क्या मुझे URL में लोकेल शामिल करना अनिवार्य है?">

नहीं। `routing.mode` में `"prefix-no-default"` (डिफ़ॉल्ट: `/about` और `/fr/about`), `"prefix-all"`, `"no-prefix"` और `"search-params"` मान्य हैं। हर भाषा का [अपना domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_domains.md) भी हो सकता है। हर स्थिति में `getMultilingualUrls` `hreflang` लिंक बनाता है। [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="वर्तमान रूट को बनाए रखने वाला भाषा स्विचर कैसे बनाएं?">

`useLocale` मौजूदा locale, उपलब्ध locales और `setLocale` देता है, जो चुनाव को सहेजता है। `locale` prop वाला `LocalizedLink` मौजूदा पेज के उस भाषा वाले संस्करण से जोड़ता है (चरण 10)।

</Question>
<Question title="स्थानीयकृत मार्गों पर 404 पृष्ठों को कैसे संभालें?">

चरण 15 में बताया गया है। `validatePrefix` बताता है कि locale segment घोषित locale है या नहीं, इसलिए `/xx/about` असली 404 लौटाता है। इसके बिना अज्ञात prefix resolve हो जाता है और search engines एक duplicate पेज index करते हैं।

</Question>
<Question title="AI के साथ TanStack Start ऐप का स्वचालित अनुवाद कैसे करें?">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) चलाएं। यह आपके अपने AI provider और API key से बचे हुए content का अनुवाद करता है। [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) में `--git-diff` जोड़ें ताकि केवल branch में बदली हुई चीज़ों का अनुवाद हो।

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [अनुवाद के लिए Intlayer CI/CD इंटीग्रेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)

</Question>
<Question title="क्या Intlayer बहुवचन, लिंग और समृद्ध पाठ (rich text) का समर्थन करता है?">

हाँ: [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md), [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md), शर्तें, [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md), और संख्याओं, तिथियों और मुद्राओं के लिए [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)।

- [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md)
- [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md)
- [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)

</Question>
<Question title="अनुवादक कोड को छुए बिना सामग्री को कैसे संपादित कर सकते हैं?">

[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) में वे चलती हुई ऐप के किसी टेक्स्ट पर क्लिक करते हैं, और बदलाव आपकी content फ़ाइलों में लिखा जाता है। [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) में content कोड के बाहर मैनेज होता है, और [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) बिना deployment के ऐप को अपडेट करता है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Question>
<Question title="विज़ुअल एडिटर की क्या लागत है? यदि मुझे इसकी आवश्यकता नहीं है तो क्या यह ज़रूरत से ज़्यादा है?">

अगर आप [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) चालू नहीं करते, तो कोई लागत नहीं।

- [Intlayer विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)

चालू करने पर यह लगभग 5 KB जोड़ता है, जो सिर्फ़ एडिटर सक्रिय होने पर लोड होता है। इंटरफ़ेस खुद एक अलग ऐप में चलता है।

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, Apache 2.0 लाइसेंस के तहत, व्यावसायिक प्रोजेक्ट्स सहित। इसमें लाइब्रेरी, CLI, compiler और विज़ुअल एडिटर शामिल हैं। Hosted Intlayer Studio एक वैकल्पिक paid सेवा है, और आप इसे [खुद भी host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) कर सकते हैं।

- [स्वयं होस्ट (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

</Question>

</FAQ>

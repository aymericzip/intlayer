---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl बनाम next-i18next बनाम Intlayer (2027 तुलना)"
description: "Next.js 16 App Router पर next-intl, next-i18next 16 और Intlayer: Server Components, proxy.ts, bundle साइज़, content leakage और typed keys।"
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - अंतर्राष्ट्रीयकरण
  - ब्लॉग
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl बनाम next-i18next बनाम Intlayer: 2027 में कौन सी Next.js i18n लाइब्रेरी?

![next-intl बनाम next-i18next बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

तीनों लाइब्रेरी Next.js 16 App Router ऐप का अनुवाद करती हैं, Server Components और `proxy.ts` समेत। फ़र्क इस बात में है कि content कहाँ रहता है, उसका कितना हिस्सा ब्राउज़र तक पहुँचता है, और typing व splitting का कितना काम आपको खुद जोड़ना पड़ता है।

पूरे सेटअप के लिए [next-intl ट्यूटोरियल](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_using_next-intl.md) या [next-i18next ट्यूटोरियल](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_using_next-i18next.md) देखें।

- [next-intl ट्यूटोरियल](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_using_next-intl.md)
- [next-i18next ट्यूटोरियल](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_using_next-i18next.md)

<TOC/>

## संक्षेप में

- **पहले से next-i18next या i18next पर हैं**: next-i18next ही रखें। वर्शन 16 App Router को सपोर्ट करता है (Server Components में `getT()`, Client Components में `useT()`, `proxy.ts` के लिए `createProxy()`), और साथ में i18next का पूरा plugin ecosystem भी देता है।
- **नया App Router ऐप, सबसे ज़्यादा documented विकल्प**: next-intl। इसका `useTranslations` Client Components में और non-async Server Components में काम करता है, और यह ICU मैसेज natively पढ़ता है।
- **कई पेज और locales, और आपको फ़र्क पड़ता है कि हर पेज क्या डाउनलोड करता है**: Intlayer। Next.js बेंचमार्क में केवल `next-intlayer` और उसके दो compat adapters ने, मैसेज हाथ से बाँटे बिना, हर पेज पर दूसरे पेजों का content 0% और दूसरे locales का content 0% रखा। Layout में मैसेज लोड करने पर next-intl और next-i18next ने लगभग 90% ऐसा content भेजा जो दूसरे पेजों का था।
- **Typed keys जिन्हें आपको maintain न करना पड़े**: Intlayer अपने types content फ़ाइलों से generate करता है। next-intl (`AppConfig` के ज़रिए) और i18next (`CustomTypeOptions` के ज़रिए) keys को एक declaration से type करते हैं, जिसे आपको sync में रखना पड़ता है।
- **अनुवाद किसी TMS या एजेंसी से ICU JSON के रूप में आते हैं**: next-intl। next-i18next को `i18next-icu` plugin चाहिए। Intlayer `format: "icu"` से ICU पढ़ता है, लेकिन translator को एक catalog देने से पहले उसकी per-component फ़ाइलों के लिए tooling चाहिए।

Intlayer की सीमाएँ: इसे एक build plugin चाहिए, इसका ecosystem छोटा है, और components में बिखरा content किसी TMS को सौंपना ज़्यादा मुश्किल है। इसके compat adapters next-intl या next-i18next API को बनाए रखते हैं, इसलिए migration की शुरुआत rewrite से नहीं होती (FAQ देखें)।

## फ़ीचर तुलना

| फ़ीचर                        | `next-intl`                                         | `next-i18next` 16                 | Intlayer (`next-intlayer`)                           |
| :-------------------------- | :-------------------------------------------------- | :-------------------------------- | :--------------------------------------------------- |
| Content कहाँ रहता है          | हर locale के लिए एक JSON                             | हर locale और namespace के लिए JSON | components के बगल में `.content.ts` (या JSON, Markdown) |
| Server Components           | `useTranslations` (sync), `getTranslations` (async) | `getT()` (awaited)                | `useIntlayer` (sync)                                 |
| Client Components           | `useTranslations`                                   | `useT()`                          | `useIntlayer`, server वाला ही import                 |
| `proxy.ts` में locale routing | `createMiddleware(routing)`                         | `createProxy(config)`             | `intlayerProxy`                                      |
| हर पेज के लिए content लोडिंग   | मैनुअल: हर route पर मैसेज का subset पास करें              | मैनुअल: हर पेज के लिए namespaces      | अपने आप, build plugin करता है                          |
| Typed keys                  | Opt-in (`AppConfig`)                                | Opt-in (`CustomTypeOptions`)      | Default रूप से generate                                |
| Missing अनुवाद               | Runtime fallback                                    | Runtime fallback                  | Build warnings, CI में `npx intlayer content test`     |
| ICU मैसेज                     | Native                                              | `i18next-icu` plugin              | `format: "icu"`                                      |
| Rich text                   | `t.rich`                                            | `<Trans>`                         | content में JSX, Markdown और HTML                      |
| hreflang / sitemap          | Alternate `Link` header, sitemap हाथ से              | हाथ से                             | `getMultilingualUrls` helper                         |
| AI अनुवाद                    | Built-in नहीं                                        | Built-in नहीं                      | आपकी अपनी API key के साथ `intlayer fill`              |
| Visual editing              | किसी external TMS के ज़रिए                            | किसी external TMS के ज़रिए          | Local visual editor, वैकल्पिक CMS                      |
| Ecosystem                   | बड़ा                                                 | सबसे बड़ा (i18next)                 | छोटा                                                 |

## Bundle साइज़ और content leakage

[Next.js बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md) हर लाइब्रेरी के साथ एक ही 10-पेज, 10-locale App Router ऐप बनाता है और मापता है कि एक पेज क्या डाउनलोड करता है। इस run के वर्शन: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10।

- [Next.js बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

मुख्य आँकड़े (gzip):

| सेटअप                              | लाइब्रेरी साइज़ | पेज JS औसत | दूसरे locale का leak | दूसरे पेज का leak | कंपोनेंट औसत |
| :-------------------------------- | -----------: | --------: | -----------------: | -------------: | --------: |
| बेस (i18n के बिना)                  |            - |  141.0 KB |               0.0% |           0.0% |    0.9 KB |
| `next-intl` (static)              |      14.7 KB |  153.6 KB |               4.2% |          89.8% |   21.8 KB |
| `next-intl` (dynamic)             |      14.7 KB |  153.6 KB |               9.7% |          89.9% |   21.8 KB |
| `@intlayer/next-intl` (compat)    |       8.0 KB |  148.7 KB |               0.0% |           0.0% |    8.1 KB |
| `next-i18next` (static)           |      19.7 KB |  218.5 KB |               0.0% |          89.8% |   78.5 KB |
| `next-i18next` (dynamic)          |      19.7 KB |  169.5 KB |              50.0% |          89.8% |   26.1 KB |
| `@intlayer/next-i18next` (compat) |       9.4 KB |  150.7 KB |               0.0% |           0.0% |    9.7 KB |
| `next-intlayer` (native Intlayer) |       5.5 KB |  141.3 KB |               0.0% |           0.0% |    6.9 KB |

"दूसरे पेज का leak" किसी पेज पर मौजूद अनुवादित content का वह हिस्सा है जो दूसरे routes का है। "दूसरे locale का leak" वह हिस्सा है जो दूसरी भाषाओं में लिखा है। 10-पेज, 10-locale ऐप में सब कुछ भेजने का मतलब है कि एक विज़िट जितना content render करती है, उसका 100 गुना तक डाउनलोड करती है।

![Architecture के अनुसार सैद्धांतिक content leakage](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl और next-i18next**: layout में मैसेज लोड करने पर किसी पेज को मिलने वाले content का लगभग 90% हिस्सा दूसरे पेजों का होता है। Per-route scoping इसे हटा देती है (`NextIntlClientProvider` से पहले `pick`, next-i18next में namespaces), लेकिन इसे कोई लागू नहीं करवाता। `common` key पढ़ने वाला एक shared component `common` को हर route की dependency बना देता है।
- **Dynamic loading वाला next-i18next** इस run में अब भी 50% content दूसरे locales का भेज रहा था। Layout में `getResources(i18n, namespaces, languages)` को explicit arguments के साथ कॉल करें: उनके बिना हर भाषा HTML में serialize हो जाती है।
- **Intlayer** build के समय हर component का content resolve करता है, इसलिए एक पेज में केवल उसका अपना content, उसके अपने locale में होता है, और कुछ नहीं। इसकी कीमत है build plugin (`@intlayer/swc` या `@intlayer/babel`) और config में `importMode: "dynamic"`।

Raw नतीजे [बेंचमार्क repository](https://github.com/intlayer-org/benchmark-i18n) में हैं।

## Server Components और proxy.ts

तीनों लाइब्रेरी App Router Server Components को natively सपोर्ट करती हैं। फ़र्क API के आकार में है:

- **next-intl**: `useTranslations` non-async Server Components में काम करता है। `getTranslations` async components और `generateMetadata` को कवर करता है।
- **next-i18next 16**: `next-i18next/server` का `getT()` Server Components में await किया जाता है, और `next-i18next/client` का `useT()` Client Components के लिए है। दोनों trees में इस्तेमाल होने वाले component को इनमें से एक चुनना पड़ता है।
- **Intlayer**: `useIntlayer` server पर synchronous है। 9.4 से `next-intlayer` का वही import server और client दोनों components में काम करता है।

हर लाइब्रेरी में एक ही server component:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ hi: "काउंटर", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 ने `middleware.ts` का नाम बदलकर `proxy.ts` कर दिया। हर लाइब्रेरी में locale detection और redirects:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Locales और routing mode `intlayer.config.ts` में सेट होते हैं।

  </Tab>
</Tabs>

## Content का संगठन और TMS workflow

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Central catalogs (next-intl, next-i18next) को Crowdin, Phrase या Lokalise जैसे किसी TMS में export करना आसान है, और integrations पहले से मौजूद हैं। इसकी कीमत ऐप बढ़ने के साथ दिखती है: हर locale के लिए एक shared फ़ाइल, ऐसी keys जिन्हें delete करने की कोई हिम्मत नहीं करता, और हाथ से maintain की गई per-route scoping।

Intlayer हर dictionary को उसके component के बगल में रखता है, इसलिए content कोड के साथ ही move और delete होता है। इसका trade-off TMS है: जो tool हर locale के लिए एक flat JSON की उम्मीद करता है, उसके लिए एक export स्टेप चाहिए। Intlayer यह workflow खुद कवर करता है: `intlayer fill` (आपकी अपनी key से AI अनुवाद), एक visual editor और एक CLI जो CI में missing अनुवादों की रिपोर्ट देता है।

## लोकप्रियता और गतिविधि

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer एक monorepo है, इसलिए इसके commits की गिनती में हर framework package, CLI और docs शामिल हैं। इसे गतिविधि का संकेत मानें, quality का नहीं।

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Downloads उन लाइब्रेरियों के पक्ष में जाते हैं जो पहले आईं: जिस भी प्रोजेक्ट ने सालों पहले इन्हें चुना, वह हर CI run पर आज भी इन्हें install करता है। AI assistants भी इसे बढ़ाते हैं, क्योंकि वे वही लाइब्रेरी सुझाते हैं जो उन्होंने training में सबसे ज़्यादा देखीं।

## निष्कर्ष

तीनों लाइब्रेरी App Router को कवर करती हैं। next-i18next i18next ecosystem और उसके साथ आने वाली टीम की आदतों को बनाए रखती है। जब ऐप छोटा या मध्यम आकार का हो और catalogs central हों, तो next-intl सबसे सरल और अच्छी तरह documented विकल्प बनी रहती है। Intlayer per-page splitting, key types और missing-translation checks खुद करता है, जिसकी कीमत एक build plugin और एक नया ecosystem है।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Next.js App Router के लिए next-intl या i18next?">

दोनों काम करती हैं। next-intl App Router के लिए ही डिज़ाइन की गई थी: एक request config, दोनों तरफ़ `useTranslations` और ICU मैसेज। i18next, next-i18next 16 के ज़रिए, बड़ा plugin ecosystem और `react-i18next` वाली ही API लाती है। अगर आपकी टीम या आपके दूसरे ऐप पहले से i18next इस्तेमाल करते हैं, तो इसे चुनें।

</Question>

<Question title="क्या next-i18next, Server Components को सपोर्ट करता है?">

हाँ, वर्शन 16 से natively। Server Components में `next-i18next/server` का `getT()`, Client Components में `next-i18next/client` का `useT()` और `I18nProvider`, और routing के लिए `next-i18next/proxy` का `createProxy()` इस्तेमाल करें। Pages Router API `next-i18next/pages` में चली गई है। वर्शन 16 से पहले लिखी गई गाइड `i18next` और `react-i18next` को हाथ से जोड़ती हैं, जिसकी अब ज़रूरत नहीं है।

</Question>

<Question title="किसका bundle सबसे छोटा है?">

ऊपर के बेंचमार्क में i18n runtime का वज़न `next-intlayer` के लिए 5.5 KB, next-intl के लिए 14.7 KB और next-i18next के लिए 19.7 KB (gzip) था। पेजों का औसत सबसे अच्छी स्थिति में 141.3 KB, 153.6 KB और 169.5 KB रहा, जबकि i18n के बिना यह 141.0 KB था। Runtime साइज़ से ज़्यादा content scoping मायने रखती है: leakage वाले columns देखें।

</Question>

<Question title="क्या मैं components दोबारा लिखे बिना next-intl या next-i18next से migrate कर सकता हूँ?">

ज़्यादातर हाँ। `@intlayer/next-intl` `useTranslations` और `getTranslations` को बनाए रखता है, और `@intlayer/next-i18next` `getT`, `useT` और `createProxy` को। दोनों आपके मौजूदा मैसेज पढ़ते हैं, और बेंचमार्क में दोनों ने मूल लाइब्रेरी से छोटे runtime के साथ 0% leakage हासिल किया।

- [`@intlayer/next-intl` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md)
- [`@intlayer/next-i18next` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-i18next.md)

</Question>

<Question title="कौन सी लाइब्रेरी Next.js 16 के proxy.ts को सपोर्ट करती हैं?">

तीनों। next-intl का `createMiddleware` `proxy.ts` से जैसा है वैसा ही export होता है। next-i18next 16 `createProxy` देता है, और Next.js 15 और पुराने वर्शन के लिए `createMiddleware` रखता है। Intlayer `intlayerProxy` export करता है।

</Question>

</FAQ>

## आगे पढ़ें

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n बेंचमार्क का overview, सभी frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)
- [Next.js 16 में Intlayer सेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
- [next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-intl_vs_intlayer.md)
- [i18next बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18next_vs_intlayer.md)
- [React i18n लाइब्रेरी कैसे चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_react_i18n_library.md)
- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "Next.js 16 में next-intl: App Router सेटअप गाइड"
description: "Next.js 16 में next/root-params और proxy.ts के साथ next-intl सेट करें, Next.js 14 और 15 में फ़र्क देखें, फिर Intlayer से अनुवाद ऑटोमेट करें।"
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - अंतर्राष्ट्रीयकरण
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Next.js 16 (App Router) में next-intl कैसे सेट करें

Next.js 16.3 से next-intl, locale को `next/root-params` से पढ़ता है। `setRequestLocale` के बिना भी आपके पेज static रहते हैं। पहला भाग इसे सेट करता है, दूसरे भाग में Intlayer उसी ऐप का कंटेंट निकालता और अनुवाद करता है।

## विषय सूची

<TOC/>

## आपके Next.js वर्शन के साथ क्या बदलता है

| Next.js     | Routing फ़ाइल    | next-intl, locale कैसे पढ़ता है            | पेज static रखने के लिए                                             |
| :---------- | :-------------- | :------------------------------------- | :-------------------------------------------------------------- |
| 16.3+       | `proxy.ts`      | `next/root-params`                     | root layout में `generateStaticParams`                            |
| 16.0 से 16.2 | `proxy.ts`      | `next/root-params`, flag के साथ         | root layout में `generateStaticParams`                            |
| 15.5        | `middleware.ts` | `next/root-params`, flag के साथ         | root layout में `generateStaticParams`                            |
| 15.4 तक     | `middleware.ts` | `requestLocale`, जिसे middleware भेजता है | `generateStaticParams`, और हर layout और पेज में `setRequestLocale` |

यह flag `next.config.ts` में `experimental: { rootParams: true }` है। `requestLocale` और `setRequestLocale` नए वर्शन पर भी काम करते हैं, लेकिन next-intl अब इन्हें legacy कहता है।

## भाग 1: next-intl सेट करें

अगर सेटअप कोई coding agent लिख रहा है, तो उसे यह prompt दें और नीचे के स्टेप्स से नतीजा जाँचें:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="next-intl इंस्टॉल करें">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

फिर इसका plugin रजिस्टर करें। यह `src/i18n/request.ts` को अपने आप ढूँढ लेता है।

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Locales और proxy.ts घोषित करें">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Proxy, locale को पहले URL से, फिर `NEXT_LOCALE` cookie से, फिर ब्राउज़र की भाषा से लेता है।

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="getRequestConfig से मैसेज लोड करें">

हर locale के लिए एक JSON फ़ाइल बनाएँ। Keys का पहला स्तर namespace होता है।

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

Request config इन्हें लोड करता है। यही फ़ाइल आपके Next.js वर्शन पर निर्भर करती है।

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 और बाद के वर्शन'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` का नाम `[locale]` फ़ोल्डर से आता है। 16.3 से पहले `rootParams` flag चालू करें, वरना build इसी import पर फ़ेल हो जाता है।

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 और पहले के वर्शन'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

हर layout और पेज में, next-intl के किसी भी दूसरे function से पहले `setRequestLocale(locale)` कॉल करें। जिस पेज में यह छूट जाता है, वह हर request पर render होता है।

 </Tab>
</Tabs>

</Step>
<Step number={4} title="अपने routes को app/[locale] में ले जाएँ">

`[locale]/layout.tsx` को root layout होना चाहिए, यानी वह जो `<html>` render करता है। वरना `locale` root param नहीं होता।

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` सारे मैसेज ब्राउज़र को भेजता है, दूसरे पेजों के भी। बड़े ऐप में इसे `messages` prop दें, जिसमें सिर्फ़ वे namespaces हों जिनकी पेज को ज़रूरत है।

</Step>
<Step number={5} title="अपने मैसेज पढ़ें: useTranslations बनाम getTranslations">

| कहाँ                                                   | API                                                     |
| :---------------------------------------------------- | :------------------------------------------------------ |
| Async Server Components, `generateMetadata`           | `await getTranslations("about")`                        |
| Client Components, वे Server Components जो async नहीं हैं | `useTranslations("about")`                              |
| Server Actions, Route Handlers                        | `await getTranslations({ locale, namespace: "about" })` |

Server Actions और Route Handlers में root params नहीं होते, इसलिए वहाँ locale खुद पास करें।

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

नतीजा जाँचने के लिए `next build` चलाएँ। हर पेज हर locale के लिए एक बार `●` के साथ दिखना चाहिए। `ƒ` का मतलब है कि वह हर request पर render होता है।

`hreflang`, sitemap और `robots.txt` के लिए [अंतर्राष्ट्रीयकरण और SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/internationalization_and_SEO.md) देखें।

- [अंतर्राष्ट्रीयकरण और SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/internationalization_and_SEO.md)

## भाग 2: Intlayer से कंटेंट ऑटोमेट करें

next-intl आपके मैसेज दिखाता है। Keys लिखना, strings को JSON में ले जाना और हर फ़ाइल का अनुवाद करना अब भी आपका काम है। Intlayer आपके `useTranslations` calls को बदले बिना यह काम संभाल सकता है।

<Steps>
<Step number={1} title="intlayer init चलाएँ">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

यह next-intl को पहचानता है और चार चीज़ें बदलता है:

| क्या                  | बदलाव                                                                                                        |
| :------------------- | :----------------------------------------------------------------------------------------------------------- |
| Packages             | `intlayer`, `next-intlayer` और `@intlayer/next-intl` जोड़ता है, और `next-intl` को `devDependencies` में ले जाता है |
| `next.config.ts`     | Plugin को `@intlayer/next-intl/plugin` से import करता है                                                       |
| `intlayer.config.ts` | नई फ़ाइल, जिसमें आपके locales और JSON मैसेज का path होता है                                                         |
| Types, `.gitignore`  | जनरेट किया गया `.intlayer` फ़ोल्डर जोड़ता है                                                                      |

आपके components, routes और JSON फ़ाइलें वैसी ही रहती हैं।

</Step>
<Step number={2} title="Routing जाँचें">

आपके कोड के `next-intl` imports का जवाब अब [`@intlayer/next-intl` adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md) देता है। `init` के बाद दो बातें जाँचें:

- `intlayer.config.ts` में `routing.enableProxy` को `true` करें। आपकी `proxy.ts` अब Intlayer से होकर चलती है, और जब तक यह `false` है, वह कुछ नहीं करती।
- Adapter अभी `next/root-params` नहीं पढ़ता। अपने layouts और पेजों को static रखने के लिए उनमें `setRequestLocale` कॉल करें, जैसे Next.js 15.4 पर।

- [`@intlayer/next-intl` adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md)

</Step>
<Step number={3} title="Hard-coded टेक्स्ट निकालें">

अपना component सामान्य टेक्स्ट के साथ लिखें, फिर चलाएँ:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

टेक्स्ट एक content फ़ाइल में चला जाता है, और component उसे वहीं से पढ़ता है:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

डिफ़ॉल्ट रूप से टेक्स्ट component के बगल की `.content.ts` फ़ाइल में जाता है। सब कुछ अपनी next-intl JSON फ़ाइलों में रखने के लिए एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) जोड़ें:

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)

</Step>
<Step number={4} title="या यह काम compiler पर छोड़ दें">

[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) Next.js के build के दौरान टेक्स्ट निकालता है और आपके components को नहीं छूता। `@intlayer/babel` इंस्टॉल करें, फिर इसे चालू करें:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| आप चाहते हैं                                        | इस्तेमाल करें          |
| :----------------------------------------------- | :----------------- |
| हर बदलाव की समीक्षा करना, या मौजूदा ऐप को साफ़ करना | `intlayer extract` |
| सामान्य टेक्स्ट लिखना और keys कभी न संभालना           | Compiler           |

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

</Step>
<Step number={5} title="जो बाकी है उसका अनुवाद करें">

```bash
npx intlayer fill
```

`fill`, `intlayer.config.ts` में सेट किए गए AI provider और key से बाकी locales का अनुवाद करता है, और आपके मौजूदा अनुवाद बनाए रखता है। इसे production build से पहले चलाएँ: नई content फ़ाइल में सिर्फ़ आपका डिफ़ॉल्ट locale होता है, और बाकी locales आने तक TypeScript उसे स्वीकार नहीं करता। `npx intlayer test` बताता है कि क्या बाकी है, जैसे आपके CI में।

- [`fill` कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [`test` कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/test.md)

</Step>
<Step number={6} title="अपना editor और agent सेट करें">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) `useTranslations` और `getTranslations` को समझता है। किसी key के अनुवाद पढ़ने के लिए उस पर hover करें, मैसेज खोलने के लिए उस पर क्लिक करें, और लाइन के अंत में दिखने वाले hint से टेक्स्ट निकालें।

[Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md) और [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) आपके coding agent को Intlayer का documentation और commands देते हैं, इसलिए आप उससे कह सकते हैं: "pricing पेज का टेक्स्ट निकालो और अनुवाद करो"।

- [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)

</Step>
</Steps>

[next-intl template](https://github.com/aymericzip/next-intl-template) एक पूरा ऐप है जो इसी adapter पर चलता है।

## Bundle size: next-intl और adapter

[Next.js बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md) हर सेटअप (`next-intl` 4.14.2) के साथ एक ही 10-पेज, 10-locale ऐप बनाता है और मापता है कि ब्राउज़र तक क्या पहुँचता है।

- [Next.js बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

मुख्य आँकड़े (gzip):

| सेटअप                              | लाइब्रेरी साइज़ | पेज JS औसत | दूसरे locale का leak | दूसरे पेज का leak |
| :-------------------------------- | -----------: | --------: | -----------------: | -------------: |
| बेस (i18n के बिना)                  |            - |  141.0 KB |               0.0% |           0.0% |
| `next-intl`                       |      14.7 KB |  153.6 KB |               4.2% |          89.8% |
| `@intlayer/next-intl` (compat)    |       8.0 KB |  148.7 KB |               0.0% |           0.0% |
| `next-intlayer` (native Intlayer) |       5.5 KB |  141.3 KB |               0.0% |           0.0% |

`next-intl` सेटअप में सारे मैसेज एक साझा layout में लोड होते हैं। इसी वजह से किसी पेज को भेजे गए टेक्स्ट का 89.8% दूसरे पेजों का होता है।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या next-intl के साथ अब भी setRequestLocale की ज़रूरत है?">

Next.js 16.3 से नहीं, अगर `src/i18n/request.ts` locale को `next/root-params` से पढ़ती है। 15.5 से 16.2 तक पहले `experimental.rootParams` चालू करें। पुराने वर्शन पर इसे हर उस layout और पेज में कॉल करें जिसे आप static रखना चाहते हैं।

</Question>

<Question title="क्या next-intl, Next.js 16 और proxy.ts के साथ काम करता है?">

हाँ। Next.js 16 में `middleware.ts` का नाम बदलकर `proxy.ts` हो गया है। फ़ाइल का कंटेंट नहीं बदलता।

</Question>

<Question title="क्या मुझे NextIntlClientProvider की ज़रूरत है?">

सिर्फ़ उन Client Components के लिए जो next-intl के hooks कॉल करते हैं। Server Components सीधे request config पढ़ते हैं।

</Question>

<Question title="क्या Intlayer इस्तेमाल करने के लिए मुझे अपना next-intl कोड दोबारा लिखना होगा?">

नहीं। `@intlayer/next-intl` का API वही है, इसलिए आपके `useTranslations` और `getTranslations` calls बने रहते हैं। आप एक-एक component करके `useIntlayer` पर जा सकते हैं, या कभी नहीं।

</Question>

<Question title="next-intl या next-i18next?">

दोनों App Router के साथ काम करते हैं। next-intl ICU मैसेज इस्तेमाल करता है, next-i18next i18next का format और plugins। [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md) देखें।

</Question>

</FAQ>

## आगे पढ़ें

- [next-intl से Intlayer पर माइग्रेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md)
- [Next.js 16 के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
- [`intlayer init` रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)
- [i18n बेंचमार्क सूट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

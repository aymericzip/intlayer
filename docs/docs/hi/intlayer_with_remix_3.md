---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - अपने ऐप का अनुवाद करने के लिए संपूर्ण गाइड"
description: "Remix 3 में Intlayer सेट करें: राउटर मिडलवेयर में लोकेल पहचान, अनुवादित रूट हैंडलर और व्यू, और स्थानीयकृत URL।"
keywords:
  - अंतर्राष्ट्रीयकरण
  - प्रलेखन
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - वेब मानक
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "स्थानीयकृत लिंक जोड़े गए: `localizeHref`, `localize(redirect)` और `remix-intlayer` JSX runtime"
  - version: 9.5.5
    date: 2026-09-19
    changes: "remix-intlayer मिडलवेयर और हुक्स का उपयोग"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Remix 3 के लिए प्रारंभिक दस्तावेज़"
author: aymericzip
---

# Intlayer का उपयोग करके अपनी Remix 3 वेबसाइट का अनुवाद करें

**Intlayer** के साथ **Remix 3** ऐप में i18n सेट करें: लोकेल-अवेयर रूटिंग, टाइप-सेफ़ कंटेंट डिक्लेरेशन और सर्वर पर रेंडर होने वाले JSX घटक, Node.js, Bun, Deno और Cloudflare Workers पर।

## Remix 3 क्या है?

**Remix 3** एक **कंपोज़ेबल, रनटाइम-स्वतंत्र वेब फ़्रेमवर्क है जो पूरी तरह वेब मानकों पर बना है**। यह किसी बंडलर या मालिकाना सर्वर API से बंधा नहीं है और एक-उद्देश्य वाले पैकेजों के रूप में आता है:

- **`remix/fetch-router`** (या `remix/router`): Fetch API (`Request` और `Response`) पर निर्मित हल्का, मानक-अनुरूप रूटिंग।
- **`remix/component`**: एक JSX घटक मॉडल (`jsxImportSource: "remix/component"`). एक घटक एक सेटअप फ़ंक्शन है जो एक रेंडर फ़ंक्शन लौटाता है, इसलिए यह React जैसा दिखता है लेकिन स्थिति को सामान्य JavaScript क्लोजर में रखता है।
- **`remix/middleware/render`**: प्रत्येक अनुरोध पर `context.render(<Page />)` स्थापित करता है, जो JSX ट्री को HTML `Response` में स्ट्रीम करता है।
- **`remix/node-fetch-server`**: Bun, Deno और एज रनटाइम के मूल समर्थन के साथ Node.js के लिए सर्वर एडेप्टर।
- **`remix/cookie`**: क्रिप्टोग्राफ़िक रूप से सुरक्षित कुकी पार्सिंग और क्रमांकन।

**`remix-intlayer`** एक लोकेल मिडलवेयर और `react-intlayer` के `useIntlayer` / `useDictionary` / `useLocale` हुक्स जोड़ता है, जो Remix अनुरोध संदर्भ से बंधे होते हैं। **Intlayer** के साथ आपको संकलन-समय सुरक्षा, स्वचालित AI अनुवाद, शून्य-ओवरहेड सर्वर रेंडरिंग और लोकेल रूटिंग मिलती है।

## सामग्री तालिका

<TOC/>

## विकल्पों के बजाय Intlayer क्यों चुनें?

`i18next` या कस्टम अनुवाद लोडर की तुलना में Intlayer देता है:

<AccordionGroup>
<Accordion header="पूर्ण Remix 3 और वेब मानक कवरेज">

`remix-intlayer` वेब मानकों (`Request`, `Response`, `Headers`, `URL`) पर बने मिडलवेयर के रूप में Remix 3 के Fetch राउटर में जुड़ता है। यह URL पथ, कुकीज़ या `Accept-Language` हेडर से लोकेल पढ़ता है और उसे हैंडलर, व्यू और `remix/component` घटकों को देता है, बिना इसे इधर-उधर पास किए या आपको किसी रनटाइम में बाँधे।

</Accordion>
<Accordion header="टाइप-सुरक्षित सामग्री घोषणाएं">

न ढीली JSON कुंजियाँ, न रनटाइम पर गायब कुंजी से क्रैश। TypeScript हर घोषित लोकेल की जाँच करता है और अनुवाद गायब या अमान्य होने पर बिल्ड के समय चेतावनी देता है।

![home.content.ts में TypeScript त्रुटि: en अनुवाद गायब है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="सर्वर पर शून्य बंडल ओवरहेड">

Remix 3 सर्वर पर JSX रेंडर करता है और HTML स्ट्रीम करता है, इसलिए आउटपुट में केवल अनुरोधित लोकेल का टेक्स्ट पहुँचता है। जब तक किसी घटक को `clientEntry` चिह्नित न किया जाए, हाइड्रेशन बंडल या अनुवाद कैटलॉग की ज़रूरत नहीं।

</Accordion>
<Accordion header="AI एजेंट और स्वचालन तैयार">

कंटेंट डिक्लेरेशन (`.content.ts`) आपके रूट लॉजिक के पास रहते हैं, जिससे बड़े भाषा मॉडल (LLM) को कम संदर्भ चाहिए। `intlayer fill` और `intlayer test` आपके अपने AI प्रदाता की लागत पर CI/CD में अनुवाद स्वचालित करते हैं।

</Accordion>
<Accordion header="दृश्य संपादक और Intlayer Studio">

स्व-होस्टेड [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) और [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) से गैर-तकनीकी संपादक, अनुवादक और कॉपीराइटर कोड को फिर से तैनात किए बिना सामग्री अपडेट कर सकते हैं।

![विज़ुअल एडिटर: ऐप में चुना गया टेक्स्ट और साइड पैनल में उसके अंग्रेज़ी, फ़्रेंच और स्पेनिश मान](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## चरण-दर-चरण गाइड

<Tabs defaultTab="code">
  <Tab label="कोड" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer का उपयोग करके अपने एप्लिकेशन का अंतर्राष्ट्रीयकरण कैसे करें"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="डेमो" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Remix 3 टेम्पलेट"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub पर [एप्लिकेशन टेम्पलेट](https://github.com/aymericzip/intlayer-remix-3-template) देखें।

<Steps>
<Step number={1} title="निर्भरताएँ स्थापित करें">

अपने पसंदीदा पैकेज मैनेजर का उपयोग करके `intlayer`, `remix-intlayer` और `remix` (संस्करण 3) स्थापित करें:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: मुख्य अंतर्राष्ट्रीयकरण इंजन जो कॉन्फ़िगरेशन प्रबंधन, शब्दकोश घोषणा (`t()`, `Dictionary`), CLI उपकरण और रनटाइम दुभाषिया प्रदान करता है।
- **`remix-intlayer`**: Remix 3 एकीकरण: `intlayer()` राउटर मिडलवेयर जो प्रत्येक अनुरोध के लोकेल को हल करता है, और `useIntlayer`, `useDictionary` और `useLocale` हुक्स जो इसे बाद में कहीं भी पढ़ते हैं।
- **`remix`**: एकीकृत Remix 3 फ्रेमवर्क पैकेज जो `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render`, और `remix/node-fetch-server` का निर्यात करता है।

</Step>
<Step number={2} title="Intlayer कॉन्फ़िगर करें">

### आर्किटेक्चर

`intlayer()` को `createRouter()` में `render()` से पहले रजिस्टर किया जाता है। यह राउटर के मिलान से पहले लोकेल प्रीफ़िक्स हटा देता है, इसलिए `src/routes.ts` हर रूट को बिना `:locale` सेगमेंट के एक बार घोषित करता है। अनुरोध का बाकी हिस्सा `AsyncLocalStorage` दायरे में चलता है, इसलिए `useIntlayer` / `useLocale` बिना तर्क के लोकेल पढ़ते हैं। कंटेंट डिक्लेरेशन `src/` में आपके व्यू के पास रहते हैं:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### कॉन्फ़िगरेशन

अपनी समर्थित भाषाओं और अंतर्राष्ट्रीयकरण सेटिंग्स को घोषित करने के लिए अपने प्रोजेक्ट के रूट में `intlayer.config.ts` बनाएँ:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.HINDI],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.HINDI],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.HINDI],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> अतिरिक्त कॉन्फ़िगरेशन सेटिंग्स के लिए, [कॉन्फ़िगरेशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [कॉन्फ़िगरेशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Step>
<Step number={3} title="अपनी बहुभाषी सामग्री घोषित करें">

अपनी स्थानीयकृत सामग्री को एक `.content.ts` फ़ाइल में घोषित करें:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      hi: "Remix 3 में आपका स्वागत है",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      hi: "देशी i18n के साथ एक कंपोज़ेबल, वेब-मानक अनुप्रयोग।",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      hi: "भाषा बदलें:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer JSON, YAML और CommonJS घोषणा प्रारूपों का भी समर्थन करता है। [सामग्री घोषणा दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) देखें।

- [सामग्री घोषणा दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

![Home.tsx में useIntlayer पर F12 दबाने से content फ़ाइल home.content.ts खुलती है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Intlayer शब्दकोश बनाएँ">

TypeScript प्रकार और रनटाइम रजिस्ट्रियां उत्पन्न करने के लिए शब्दकोश परिभाषाओं को संकलित करें:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

यह आपकी सामग्री को `.intlayer` आर्टिफैक्ट निर्देशिका में संकलित करता है, जिससे पूर्ण TypeScript स्वतः पूर्णता और तीव्र शब्दकोश लुकअप सक्षम होता है।

</Step>
<Step number={5} title="Intlayer मिडलवेयर जोड़ें">

Remix 3 `createRouter({ middleware: [...] })` के माध्यम से एक कंपोजेबल मिडलवेयर पाइपलाइन प्रदान करता है।

`remix-intlayer` `intlayer()` मिडलवेयर देता है, जो `next-intlayer` और `vite-intlayer` प्रॉक्सी का Remix समकक्ष है। हर आने वाले अनुरोध के लिए यह:

1. `routing.mode` (डिफ़ॉल्ट `prefix-no-default`) के अनुसार **लोकेल को रूट करता है**। बिना लोकेल प्रीफ़िक्स वाला URL पहचाने गए लोकेल (स्टोरेज कुकी `INTLAYER_LOCALE` या कस्टम हेडर `x-intlayer-locale`, फिर मानक `Accept-Language` नेगोशिएशन, फिर आपका `defaultLocale`) के स्थानीयकृत URL पर रीडायरेक्ट होता है, जब तक उस लोकेल को प्रीफ़िक्स की ज़रूरत न हो। `/fr/about` जैसा प्रीफ़िक्स वाला URL फ़्रेंच में **`/about` रूट से** सर्व होता है, `/en/about` को `/about` पर रीडायरेक्ट किया जाता है, और `routing.rewrite` नियम दोनों दिशाओं में लागू होते हैं (`/fr/about` → `/fr/a-propos`)। `search-params` मोड में URL लोकेल को `?locale=` के रूप में रखता है। स्टैटिक एसेट और, `routing.domains` सेटअप में, लोकेल डोमेन अन्य इंटीग्रेशन की तरह संभाले जाते हैं।
2. **लोकेल हल करता है** और उसे Remix अनुरोध संदर्भ में `locale`, `defaultLocale` और `availableLocales` के साथ `context.intlayer` (या `context.get(Intlayer)`) के रूप में रखता है।
3. कॉन्फ़िगर की गई कुकी / हेडर से **लोकेल को बनाए रखता है**, ताकि अगले अनुरोध वही लोकेल हल करें।

इसलिए हर रूटिंग मोड में रूट बिना `:locale` सेगमेंट के एक बार घोषित होते हैं। अनुरोध का बाकी हिस्सा अनुरोध संदर्भ से बंधे `AsyncLocalStorage` दायरे में चलता है, इसलिए हुक्स रूट हैंडलर, व्यू और `remix/component` घटकों में बिना तर्क के लोकेल पढ़ते हैं:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// मिडलवेयर के बाद कहीं भी
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` या `useIntlayer("faq", { item: 2 })` एक कॉल के लिए अनुरोध लोकेल को ओवरराइड करते हैं, और `useDictionary(homeContent)` एक कुंजी के बजाय एक आयातित शब्दकोश पढ़ता है। एक अनुरोध के बाहर हुक्स डिफ़ॉल्ट लोकेल पर वापस आ जाते हैं।

> मिडलवेयर सर्वर शुरू होने पर Intlayer शब्दकोशों को भी तैयार करता है, ताकि एक छूटा हुआ `intlayer build` रजिस्ट्री को खाली न छोड़े।

> केवल locale रिज़ॉल्यूशन रखने और रूटिंग को स्वयं संभालने के लिए `intlayer.config.ts` में `routing.enableProxy: false` सेट करें। `intlayer({ ignore })` मेल खाने वाले अनुरोधों (उदाहरण के लिए, एक API प्रीफ़िक्स) को अपरिवर्तित छोड़ देता है, और `intlayer({ isDevServer })` यह नियंत्रित करता है कि डिफ़ॉल्ट `enableProxy` ऑटो मोड में संग्रहीत locale रीडायरेक्ट को निर्धारित करता है या नहीं।

</Step>
<Step number={6} title="टाइप-सुरक्षित रूट्स परिभाषित करें">

`remix/routes` के `route()` से अपने एप्लिकेशन रूट परिभाषित करें। उन्हें बिना लोकेल सेगमेंट के एक बार घोषित करें। मिडलवेयर इन्हीं से हर भाषा सर्व करता है:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` पूरे एप्लिकेशन में टाइप-सेफ़ URL जनरेशन देता है, और `getLocalizedPath` उन पर रूटिंग मोड लागू करता है:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="JSX के साथ स्थानीयकृत पृष्ठों को रेंडर करें">

Remix 3 `remix/component` के JSX घटकों के साथ UI को रेंडर करता है। एक घटक एक **सेटअप फ़ंक्शन** है जो एक `Handle` प्राप्त करता है और एक **रेंडर फ़ंक्शन** लौटाता है। सेटअप प्रति इंस्टेंस एक बार चलता है, रेंडर प्रत्येक अपडेट पर चलता है, और प्रॉप्स को `handle.props` के माध्यम से पढ़ा जाता है।

एक साझा `Document` शेल से शुरू करें जो मिडलवेयर द्वारा हल किए गए लोकेल से `<html lang="..." dir="...">` विशेषताओं को सेट करता है:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

फिर होम पेज बनाएं। यह `useIntlayer` से स्थानीयकृत शब्दकोश पढ़ता है और `pathname` prop से भाषा स्विचर रेंडर करता है, जिसे राउटर चरण 8 में पास करता है:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX React नहीं है: `class` जैसा है वैसा ही लिखा जाता है (`className` भी स्वीकार किया जाता है), और पुन: रेंडरिंग को `handle.update()` के साथ स्पष्ट रूप से ट्रिगर किया जाता है। प्रक्षेपित मान स्वचालित रूप से बच जाते हैं। Intlayer हुक्स अनुरोध दायरे को पढ़ने वाले सादे फ़ंक्शन हैं, इसलिए उन्हें सेटअप फ़ंक्शन या रेंडर फ़ंक्शन दोनों से बुलाया जा सकता है।

</Step>
<Step number={8} title="राउटर और सर्वर को कनेक्ट करें">

Intlayer मिडलवेयर के आगे `remix/middleware/render` से `render()` मिडलवेयर जोड़ें। यह प्रत्येक अनुरोध पर `context.render(node, init)` स्थापित करता है, जो JSX ट्री को HTML `Response` में स्ट्रीम करता है (शुरुआत में `<!DOCTYPE html>` जोड़ता है और `Content-Type` हेडर सेट करता है):

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` दूसरे तर्क के रूप में एक वैकल्पिक `ResponseInit` स्वीकार करता है, उदा. `context.render(<NotFoundPage />, { status: 404 })`। हल किया गया लोकेल हैंडलर से `context.intlayer.locale` के रूप में पहुँचा जा सकता है, उदाहरण के लिए `Response.json` पेलोड बनाने के लिए।

अंत में, एक मानक `fetch` हैंडलर के माध्यम से राउटर को प्रदर्शित करें। वही राउटर Node.js, Bun, Deno और Cloudflare Workers पर चलता है:

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`सर्वर http://localhost:${PORT} पर चल रहा है`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="अंतरराष्ट्रीयकृत लिंक" isOptional={true}>

middleware फ़्रेंच visitors को `/about` से `/fr/about` पर redirect करता है। सीधे localized URL से लिंक करें: redirect बचता है और search engines को सही URL मिलता है। यह component अपने `href` को request के लोकेल के लिए localize करता है:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

बाहरी लिंक, relative paths (`#faq`, `../`) और फ़ाइलें (`/logo.png`) जैसी हैं वैसी ही रहती हैं।

<Tabs group="localized-link">
  <Tab label="Component" value="component">

किसी route handler में redirect को इसी तरह localize करें। नीचे दिए function के साथ `localizedRedirect("/about")` `/fr/about` पर redirect करता है:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

किसी route handler में `redirect` (`remix/response/redirect`) को `localize` से wrap करें: `localizedRedirect("/about")` `/fr/about` पर redirect करता है।

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- किसी दूसरे लोकेल पर redirect करने के लिए `locale` पास करें: `localize(redirect, { locale: "es" })("/about")` `/es/about` पर redirect करता है।

  </Tab>
  <Tab label="Plugin" value="plugin">

JSX import source के रूप में `remix/component` की जगह `remix-intlayer` इस्तेमाल करें: आपके views के `<a>` elements render के समय localize होते हैं, `LocalizedLink` के बिना, और `<a href="/about">` `/fr/about` पर ले जाता है।

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

plugin के साथ लिंक request के लोकेल का पालन करते हैं। किसी दूसरी भाषा का लिंक, जैसे language switcher में, उस भाषा को `hreflang` से बताता है: `<a href="/about" hreflang="es">` `/es/about` पर ले जाता है। redirects के लिए `localize(redirect)` इस्तेमाल करें (पिछला tab)।

  </Tab>
</Tabs>

</Step>
<Step number={10} title="अनुवाद का ऑडिट करें और स्वतः भरें">

Intlayer अनुपलब्ध अनुवादों का ऑडिट करने और AI का उपयोग करके उन्हें स्वचालित रूप से भरने के लिए एक CLI प्रदान करता है:

```bash packageManager="npm"
# लापता अनुवादों का ऑडिट करें
npx intlayer test

# AI का उपयोग करके छूटे हुए अनुवाद भरें
npx intlayer fill
```

```bash packageManager="pnpm"
# लापता अनुवादों का ऑडिट करें
pnpm dlx intlayer test

# AI का उपयोग करके छूटे हुए अनुवाद भरें
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# लापता अनुवादों का ऑडिट करें
yarn dlx intlayer test

# AI का उपयोग करके छूटे हुए अनुवाद भरें
yarn dlx intlayer fill
```

```bash packageManager="bun"
# लापता अनुवादों का ऑडिट करें
bun x intlayer test

# AI का उपयोग करके छूटे हुए अनुवाद भरें
bun x intlayer fill
```

</Step>
</Steps>

## TypeScript कॉन्फ़िगरेशन

JSX को `remix/component` रनटाइम पर इंगित करें और सुनिश्चित करें कि आपकी `tsconfig.json` में उत्पन्न `.intlayer` प्रकार शामिल हैं:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` के कारण ही `<HomePage />` React के बजाय Remix के `createElement` पर हल होता है।

## निष्कर्ष

Remix 3 और Intlayer आपको खुले वेब मानकों पर बना हल्का, पूरी तरह टाइप्ड और रनटाइम-पोर्टेबल स्टैक देते हैं, स्थानीयकृत मार्केटिंग पेजों से लेकर वैश्विक रूप से वितरित, एज पर रेंडर होने वाली सेवाओं तक।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Remix 3 में user की भाषा कैसे detect करें?">

`createRouter()` में `render()` से पहले `intlayer()` register करें। default routing mode में यह पहले URL prefix इस्तेमाल करता है। उसके न होने पर, यह stored locale (`INTLAYER_LOCALE` cookie या `x-intlayer-locale` header), फिर `Accept-Language`, फिर आपका `defaultLocale` पढ़ता है। result को request में कहीं भी `useLocale()` से, या handler में `context.intlayer.locale` के रूप में पढ़ें।

</Question>

<Question title="Remix 3 app में hreflang tags कैसे जोड़ें?">

अपने document component के `<head>` में हर locale के लिए एक `<link rel="alternate">` render करें। `intlayer` का `getMultilingualUrls` हर declared locale के लिए किसी path का localized URL return करता है:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

हर URL के आगे अपनी site का origin लगाएँ, क्योंकि search engines absolute `hreflang` links की उम्मीद करते हैं।

</Question>

<Question title="क्या Intlayer Cloudflare Workers या Bun पर Remix 3 के साथ काम करता है?">

हाँ। `remix-intlayer` एक Fetch router middleware है, इसलिए वही router Node.js, Bun, Deno और Cloudflare Workers पर चलता है। यह `node:async_hooks` के `AsyncLocalStorage` में request locale रखता है। Cloudflare Workers पर, यह module उपलब्ध हो इसके लिए अपनी Wrangler configuration में `nodejs_compat` compatibility flag enable करें।

</Question>

</FAQ>

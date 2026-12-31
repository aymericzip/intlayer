---
createdAt: 2025-11-20
updatedAt: 2026-12-30
priority: 9
title: "SvelteKit i18n - अपने ऐप को अनुवाद करने का पूर्ण गाइड"
description: "SvelteKit में Intlayer सेट करें: hooks से लोकेल रूटिंग, load फ़ंक्शन और कंपोनेंट में अनुवादित कंटेंट, hreflang और साइटमैप।"
keywords:
  - अंतरराष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - SvelteKit
  - JavaScript
  - SSR
slugs:
  - doc
  - environment
  - sveltekit
applicationTemplate: https://github.com/aymericzip/intlayer-sveltekit-template
applicationShowcase: https://sveltekit.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "`hooks.server.ts` में `createIntlayerWebProxyHandler` के साथ लोकल प्रॉक्सी चलाना और गाइड को SvelteKit 3 के लिए अपडेट करना। `contentDir` और `compiler.output` के बजाय content rules का उपयोग करें"
  - version: 9.12.0
    date: 2026-12-11
    changes: "स्थानीयकृत लिंक और नेविगेशन के लिए `localize` का उपयोग"
  - version: 9.11.0
    date: 2026-12-08
    changes: "SvelteKit 3 / SvelteKit 2 टैब जोड़े गए और उदाहरणों को Svelte 5 सिंटैक्स में अपडेट किया गया"
  - version: 8.9.0
    date: 2026-05-04
    changes: "सॉलिड useIntlayer API उपयोग को सीधे प्रॉपर्टी एक्सेस में अपडेट करें"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init कमांड जोड़ें"
  - version: 7.1.10
    date: 2025-11-20
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# Intlayer का उपयोग करके अपनी SvelteKit वेबसाइट का अनुवाद करें

<Tabs defaultTab="code">
  <Tab label="कोड" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-sveltekit-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="डेमो" value="demo">

<iframe
  src="https://sveltekit.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="डेमो - intlayer-sveltekit-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## सामग्री सूची

<TOC/>

## विकल्पों पर इन्टलेयर क्यों?

`svelte-i18n` या `i18next` जैसे मुख्य समाधानों की तुलना में, Intlayer एक ऐसा समाधान है जो एकीकृत अनुकूलन के साथ आता है जैसे:

<AccordionGroup>
<Accordion header="पूर्ण SvelteKit कवरेज">

**बहुभाषी routing**, **SSR support** और SvelteKit में internationalization (i18n) को scale करने के लिए ज़रूरी सब कुछ।

</Accordion>
<Accordion header="Bundle size">

पेज सिर्फ़ वही content लोड करता है जो उसके components इस्तेमाल करते हैं, पूरी JSON फ़ाइल नहीं। Svelte पर मापा गया लाइब्रेरी आकार, gzip ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md)): `svelte-intlayer` के लिए 3.8 KiB, `svelte-i18n` के लिए 16.6 KiB, `paraglide-js` के लिए 1.8 KiB।

![Svelte पर मापा गया लाइब्रेरी आकार, gzip: svelte-intlayer के लिए 3.8 KiB, svelte-i18n के लिए 16.6 KiB, paraglide-js के लिए 1.8 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="रखरखाव">

हर फ़ीचर अपना content अपने ही फ़ोल्डर में रखता है। फ़ोल्डर को duplicate या delete करें, अनुवाद भी साथ जाते हैं। Content typed है: गलत key type error के रूप में दिखती है।

</Accordion>
<Accordion header="AI Agent">

आपके agent को component और उसका टेक्स्ट साथ-साथ मिलते हैं, इसलिए उसे कम context चाहिए। CLI छूटे हुए अनुवाद जाँचता है, और ये टूल agent को docs और commands देते हैं:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)

</Accordion>
<Accordion header="Automation">

`intlayer fill` छूटे हुए content का अनुवाद आपके चुने हुए LLM से करता है, आपके CI/CD में भी: आप सिर्फ़ अपने AI provider को भुगतान करते हैं। Compiler आपके components का टेक्स्ट निकालता है, और Intlayer Studio background में अनुवाद करता है:

- [वेब प्लेटफ़ॉर्म](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
<Accordion header="प्रदर्शन">

Components से जुड़ी बड़ी JSON फ़ाइलें loading और re-render को धीमा कर सकती हैं। Intlayer content को build के समय तैयार करता है।

</Accordion>
<Accordion header="किसी भी देव के साथ स्केलिंग">

अनुवादक और copywriters टेक्स्ट को विज़ुअल एडिटर में बदलते हैं, जिसे आप खुद host कर सकते हैं, या Intlayer Studio में। Content आपके repository में, remote, या दोनों जगह रखा जा सकता है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## SvelteKit एप्लिकेशन में Intlayer सेटअप करने के लिए चरण-दर-चरण मार्गदर्शिका

शुरू करने के लिए, एक नया SvelteKit प्रोजेक्ट बनाएं। यहाँ अंतिम संरचना है जिसे हम बनाएंगे:

शुरुआत करने के लिए, एक नया SvelteKit project बनाएं। यहाँ अंतिम structure है जो हम बनाएंगे:

```bash
.
├── intlayer.config.ts
├── package.json
├── src
│   ├── app.d.ts
│   ├── app.html
│   ├── hooks.server.ts
│   ├── lib
│   │   └── components
│   │       ├── LanguageSwitcher.svelte
│   │       └── LocalizedLink.svelte
│   ├── params.ts                 # SvelteKit 2: params/locale.ts
│   └── routes
│       ├── [[locale=locale]]
│       │   ├── +layout.svelte
│       │   ├── +layout.ts
│       │   ├── +page.svelte
│       │   ├── +page.ts
│       │   ├── about
│       │   │   ├── +page.svelte
│       │   │   ├── +page.ts
│       │   │   └── page.content.ts
│       │   ├── Header.content.ts
│       │   ├── Header.svelte
│       │   ├── home.content.ts
│       │   └── layout.content.ts
│       ├── +layout.svelte
│       └── layout.css
├── static
│   ├── favicon.svg
│   └── robots.txt
├── tsconfig.json
└── vite.config.ts
```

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
- `vite.config.ts` में `intlayer()` प्लगइन जोड़ता है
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
npm install intlayer svelte-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer svelte-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer svelte-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer svelte-intlayer
bun add vite-intlayer --save-dev
```

- **intlayer**: मुख्य i18n पैकेज।
- **svelte-intlayer**: Svelte/SvelteKit के लिए context providers और stores प्रदान करता है।
- **vite-intlayer**: Vite प्लगइन जो content declarations को build प्रक्रिया के साथ एकीकृत करता है।

</Step>
<Step number={3} title="अपने प्रोजेक्ट का कॉन्फ़िगरेशन">

अपने प्रोजेक्ट रूट में एक config फ़ाइल बनाएं:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

</Step>
<Step number={4} title="अपने Vite कॉन्फ़िगरेशन में Intlayer को एकीकृत करें">

`vite.config.ts` में Intlayer plugin जोड़ें। यह आपकी content फ़ाइलों को transpile करता है।

```typescript fileName="vite.config.ts"
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(), // क्रम महत्वपूर्ण है, Intlayer को SvelteKit से पहले रखा जाना चाहिए
    sveltekit({ adapter: adapter() }), // SvelteKit 3: svelte.config.js के विकल्प
  ],
});
```

> SvelteKit 3 अपने विकल्प (`adapter`, `prerender`…) `sveltekit({...})` से पढ़ता है और `svelte.config.js` फ़ाइल को अस्वीकार करता है, और `tsconfig.json` `$app/tsconfig` को extend करता है। SvelteKit 2 में, विकल्प `svelte.config.js` में रखें, `sveltekit()` को बिना argument के कॉल करें और `./.svelte-kit/tsconfig.json` को extend करें।

</Step>
<Step number={5} title="अपनी सामग्री घोषित करें">

`src` में कहीं भी content फ़ाइलें बनाएँ (जैसे `src/lib/content`, या अपने components के पास)। `t()` function हर locale के लिए एक value रखता है:

```ts fileName="src/features/hero/hero.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero-section",
  content: {
    title: t({
      en: "Welcome to SvelteKit",
      fr: "Bienvenue sur SvelteKit",
      es: "Bienvenido a SvelteKit",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

</Step>
<Step number={6} title="अपने Components में Intlayer का उपयोग करें">

`useIntlayer` एक reactive store लौटाता है जो SSR और client-side navigation दोनों में मौजूदा locale का अनुसरण करता है।

> **नोट:** `useIntlayer` एक Svelte store लौटाता है: उसकी value पढ़ने के लिए आगे `$` लगाएँ (जैसे `$content.title`)।

```svelte fileName="src/lib/components/Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  // "hero-section" वह key है जो चरण 5 में परिभाषित की गई है
  const content = useIntlayer("hero-section");
  const Title = $derived($content.title);
</script>

<!-- सामग्री को सरल सामग्री के रूप में रेंडर करें -->
<h1>{$content.title}</h1>
<!-- संपादक का उपयोग करके सामग्री को संपादन योग्य बनाने के लिए -->
<h1><Title /></h1>
<!-- सामग्री को स्ट्रिंग के रूप में प्रस्तुत करने के लिए -->
<div aria-label={$content.title.value}></div>
<div aria-label={$content.title.toString()}></div>
<div aria-label={String($content.title)}></div>
```

</Step>
<Step number={7} title="रूटिंग सेट करें" isOptional={true}>

Locale-आधारित routing locale को URL में रखती है (`/en/about`, `/fr/about`), जिससे SEO और user experience बेहतर होता है।

```bash
.
└─── src
    ├── app.d.ts                  # locale प्रकार को परिभाषित करें
    ├── hooks.server.ts           # locale रूटिंग प्रबंधित करें
    ├── params.ts                 # locale पैरामीटर को परिभाषित करें (SvelteKit 2: params/locale.ts)
    └── routes
        ├── [[locale=locale]]     # locale सेट करने के लिए route group में लपेटें
        │   ├── +layout.svelte    # रूट के लिए स्थानीय लेआउट
        │   ├── +layout.ts
        │   ├── +page.svelte
        │   ├── +page.ts
        │   └── about
        │       ├── +page.svelte
        │       └── +page.ts
        └── +layout.svelte         # फोंट और वैश्विक शैलियों के लिए रूट लेआउट
```

</Step>
<Step number={8} title="सर्वर-साइड लोकल डिटेक्शन (हुक्स) को संभालें">

SSR को server पर locale चाहिए। इसे URL prefix तय करता है: `/fr/about` visitors और crawlers दोनों के लिए French में render होता है। बिना prefix वाले URL पर Intlayer proxy सहेजा हुआ locale (cookie) या `Accept-Language` header पढ़कर redirect करता है: कोई French visitor `/about` से `/fr/about` पर पहुँचता है।

Vite plugin `intlayer()` इस प्रॉक्सी को dev सर्वर पर चलाता है। प्रोडक्शन सर्वर पर, इसे `src/hooks.server.ts` में `createIntlayerWebProxyHandler` के साथ चलाएँ:

```typescript fileName="src/hooks.server.ts"
import { building, dev } from "$app/env";
import * as builtConfiguration from "@intlayer/config/built";
import type { Handle } from "@sveltejs/kit/hooks";
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from "intlayer";
import { createIntlayerWebProxyHandler } from "vite-intlayer/web-proxy-handler";

type ProxyConfiguration = Parameters<
  typeof createIntlayerWebProxyHandler
>[0]["configuration"];

const runIntlayerProxy = createIntlayerWebProxyHandler({
  // आपके प्रोजेक्ट का बिल्ड किया गया कॉन्फ़िगरेशन (बिना secrets)
  configuration: builtConfiguration as unknown as ProxyConfiguration,
  isDevServer: dev,
  // सर्वर endpoints को लोकल प्रीफ़िक्स नहीं मिलता
  ignore: (request) => request.url?.startsWith("/api/"),
});

export const handle: Handle = async ({ event, resolve }) => {
  let proxyHeaders = new Headers();

  // प्रीरेंडर किया गया पेज सभी विज़िटर्स के लिए एक बार रेंडर होता है: लोकल सिर्फ़ उसका URL तय करता है
  if (!building) {
    const outcome = runIntlayerProxy({
      url: event.url,
      headers: event.request.headers,
    });

    // लोकल redirect, जैसे "/about" → "/fr/about"
    if (outcome.kind === "response") return outcome.response;
    proxyHeaders = outcome.headers;
  }

  // URL प्रीफ़िक्स को प्राथमिकता: "/fr" बिना cookie वाले crawler के लिए भी फ़्रेंच में दिखता है
  const locale = getLocaleFromPath(event.url.pathname) ?? defaultLocale;
  event.locals.locale = locale;

  // src/app.html का <html lang dir>
  const response = await resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace("%lang%", getLocaleLang(locale))
        .replace("%dir%", getHTMLTextDir(locale)),
  });

  // प्रॉक्सी द्वारा तय किए गए लोकल का Set-Cookie
  for (const [name, value] of proxyHeaders) {
    response.headers.append(name, value);
  }

  return response;
};
```

फिर `src/app.html` में `%lang%` और `%dir%` placeholders जोड़ें:

```html fileName="src/app.html"
<!doctype html>
<html lang="%lang%" dir="%dir%">
  <head>
    %sveltekit.head%
  </head>
  <body>
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

> प्रॉक्सी आपके कॉन्फ़िगरेशन के `routing` सेक्शन (प्रीफ़िक्स मोड, cookie या header में स्टोरेज) का पालन करता है। देखें [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)।

- [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

> SvelteKit 2: `Handle` को `@sveltejs/kit` से, और `building` व `dev` को `$app/environment` से import करें।

> `adapter-node` के साथ, प्रीरेंडर किए गए पेज `handle` चलने से पहले static फ़ाइलों के रूप में serve होते हैं: प्रॉक्सी केवल बाकी URLs पर लागू होता है।

यदि locale कॉन्फ़िगर नहीं किया गया है, तो हम 404 त्रुटि लौटाना चाहते हैं। इसे आसान बनाने के लिए, हम एक `match` फ़ंक्शन बना सकते हैं जो जांचे कि locale मान्य है या नहीं:

<Tabs group="sveltekit-version">
<Tab label="SvelteKit 3" value="sveltekit-3">

```ts fileName="src/params.ts"
import { defineParams } from "@sveltejs/kit/params";
import { locales } from "intlayer";

export const params = defineParams({
  locale: (param) => locales.find((locale) => locale === param),
});
```

</Tab>
<Tab label="SvelteKit 2" value="sveltekit-2">

```ts fileName="src/params/locale.ts"
import { locales, type Locale } from "intlayer";

export const match = (param: string): param is Locale =>
  locales.includes(param as Locale);
```

</Tab>
</Tabs>

> **नोट:** सुनिश्चित करें कि आपकी `src/app.d.ts` में locale परिभाषा शामिल है:
>
> ```typescript
> declare global {
>   namespace App {
>     interface Locals {
>       locale: import("intlayer").Locale;
>     }
>   }
> }
> ```

`+layout.svelte` फ़ाइल के लिए, हम सब कुछ हटा सकते हैं, केवल स्थैतिक सामग्री रखने के लिए, जो i18n से संबंधित नहीं है:

```svelte fileName="src/routes/+layout.svelte"
<script lang="ts">
	 import './layout.css';

    let { children } = $props();
</script>

<div class="app">
	{@render children()}
</div>

<style>
	.app {
    /*  */
	}
</style>
```

फिर `[[locale=locale]]` group के अंतर्गत एक page और layout बनाएँ। वे जिन `layout` और `home` keys को पढ़ते हैं, उन्हें चरण 5 की तरह `layout.content.ts` और `home.content.ts` में declare किया जाता है:

```ts fileName="src/routes/[[locale=locale]]/+layout.ts"
import { defaultLocale } from "intlayer";
import type { LayoutLoad } from "./$types";

export const prerender = true;

export const load: LayoutLoad = ({ params }) => ({
  // "params.locale" एक घोषित लोकल है, जिसे src/params.ts जाँचता है
  locale: params.locale ?? defaultLocale,
});
```

```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
<script lang="ts">
	import { untrack } from 'svelte';
	import { useIntlayer, setupIntlayer } from "svelte-intlayer";
	import Header from './Header.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// रूट से locale के साथ Intlayer को इनिशियलाइज़ करें
	const intlayer = setupIntlayer(untrack(() => data.locale));
	// locales के बीच नेविगेट करते समय locale को सिंक में रखें
	$effect.pre(() => {
		intlayer.setLocale(data.locale);
	});
	// लेआउट सामग्री शब्दकोश का उपयोग करें
	const layoutContent = useIntlayer('layout');
</script>

<Header />

<main>
	{@render children()}
</main>

<footer>
	<p>
		{$layoutContent.footer.prefix.value}{' '}
		<a href="https://svelte.dev/docs/kit">{$layoutContent.footer.linkLabel.value}</a>{' '}
		{$layoutContent.footer.suffix.value}
	</p>
</footer>

<style>
  /*  */
</style>
```

```ts fileName="src/routes/[[locale=locale]]/+page.ts"
export const prerender = true;
```

```svelte fileName="src/routes/[[locale=locale]]/+page.svelte"
<script lang="ts">
	import { useIntlayer } from "svelte-intlayer";

	// होम कंटेंट डिक्शनरी का उपयोग करें
	const homeContent = useIntlayer('home');
</script>

<svelte:head>
	<title>{$homeContent.title.value}</title>
</svelte:head>

<section>
	<h1>
		{$homeContent.title}
	</h1>
</section>

<style>
  /*  */
</style>
```

</Step>
<Step number={9} title="अंतरराष्ट्रीयकृत लिंक" isOptional={true}>

SEO के लिए, यह अनुशंसा की जाती है कि आप अपने routes को locale के साथ prefix करें (जैसे, `/en/about`, `/fr/about`)। यह component स्वचालित रूप से किसी भी लिंक के साथ वर्तमान locale को prefix करता है।

```svelte fileName="src/lib/components/LocalizedLink.svelte"
<script lang="ts">
  import type { Snippet } from "svelte";
  import { localizeHref } from "intlayer";
  import { useLocale } from "svelte-intlayer";

  let { href = "", children }: { href?: string; children?: Snippet } = $props();
  const { locale } = useLocale();

  // वर्तमान locale के साथ URL को prefix करने में मदद करता है
  const localizedHref = $derived(localizeHref(href, $locale));
</script>

<a href={localizedHref}>
  {@render children?.()}
</a>
```

SvelteKit 3 ने `$lib` alias हटा दिया है। कंपोनेंट import करने के लिए, `package.json` में `#lib` subpath import घोषित करें (SvelteKit 2: `$lib/components/LocalizedLink.svelte`):

```json fileName="package.json"
{
  "imports": {
    "#lib/*": "./src/lib/*"
  }
}
```

```svelte fileName="src/routes/[[locale=locale]]/Header.svelte"
<script lang="ts">
  import LocalizedLink from "#lib/components/LocalizedLink.svelte";
</script>

<LocalizedLink href="/about">हमारे बारे में</LocalizedLink>
```

बाहरी लिंक, relative paths (`#faq`, `../`) और फ़ाइलें (`/logo.png`) जैसी हैं वैसी ही रहती हैं।

<Tabs group="localized-link">
  <Tab label="Component" value="component">

कोड से navigate करते समय destination को इसी तरह localize करें। नीचे दिए गए hook के साथ, `localizedGoto("/about")` `/fr/about` पर ले जाता है:

```typescript fileName="src/lib/useLocalizedGoto.ts"
import { goto } from "$app/navigation";
import { localizeHref } from "intlayer";
import { get } from "svelte/store";
import { useLocale } from "svelte-intlayer";

export const useLocalizedGoto = () => {
  const { locale } = useLocale();

  return (url: string, options?: Parameters<typeof goto>[1]) =>
    goto(localizeHref(url, get(locale)), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

कोड से नेविगेट करने के लिए SvelteKit के `goto` को `localize` से रैप करें: `localizedGoto("/about")` `/fr/about` पर ले जाता है।

```typescript fileName="src/lib/navigation.ts"
import { goto } from "$app/navigation";
import { localize } from "svelte-intlayer/navigation";

export const localizedGoto = localize(goto);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

`navigation` option build के समय, केवल आपके कोड में, `goto` (`$app/navigation`) को localize करता है: imports वैसे ही रहते हैं और `goto("/about")` `/fr/about` पर ले जाता है।

```ts fileName="vite.config.ts"
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { svelteKitNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [intlayer({ navigation: svelteKitNavigation() }), sveltekit()],
});
```

  </Tab>
</Tabs>

</Step>
<Step number={10} title="भाषा स्विचर" isOptional={true}>

उपयोगकर्ताओं को भाषाएँ बदलने की अनुमति देने के लिए, URL को अपडेट करें।

```svelte fileName="src/lib/components/LanguageSwitcher.svelte"
<script lang="ts">
  import { getLocalizedUrl, getLocaleName } from 'intlayer';
  import { useLocale } from "svelte-intlayer";
  import { page } from '$app/state';
  import { goto } from '$app/navigation';

  const { locale, setLocale, availableLocales } = useLocale({
    onLocaleChange: (newLocale) => {
      const localizedPath = getLocalizedUrl(page.url.pathname, newLocale);
      // scroll की स्थिति और focus बनाए रखता है (SvelteKit 2: noScroll: true, keepFocus: true)
      goto(localizedPath, { reset: false });
    },
  });
</script>

<ul class="locale-list">
  {#each availableLocales as localeEl}
    <li>
      <a
        href={getLocalizedUrl(page.url.pathname, localeEl)}
        onclick={(e) => {
          e.preventDefault();
          setLocale(localeEl); // स्टोर में locale सेट करेगा और onLocaleChange को ट्रिगर करेगा
        }}
        class:active={$locale === localeEl}
      >
        {getLocaleName(localeEl)}
      </a>
    </li>
  {/each}
</ul>

<style>
  /* */
</style>
```

</Step>
<Step number={11} title="बैकएंड प्रॉक्सी जोड़ें" isOptional={true}>

`intlayer()` plugin Vite के dev और preview सर्वर पर लोकल प्रॉक्सी चलाता है, और प्रोडक्शन में `hooks.server.ts` इसे चलाता है (चरण 8)। कुछ requests को बिना बदले छोड़ने के लिए, जैसे आपके API routes, दोनों को एक `ignore` फ़ंक्शन दें:

> Intlayer v9 से `intlayerProxy()` `intlayer()` plugin में शामिल है और डिफ़ॉल्ट रूप से सक्षम है (`routing.enableProxy: true`)। इसे अलग से register करना अब वैकल्पिक है: यह backward compatibility और plugins का क्रम नियंत्रित करने के लिए रखा गया है। इसे बंद करने के लिए `routing.enableProxy: false` सेट करें। [v9 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v9.md) देखें।

- [v9 रिलीज़ नोट्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v9.md)

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { sveltekit } from "@sveltejs/kit/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    sveltekit(),
  ],
});
```

</Step>
<Step number={12} title="विज़ुअल एडिटर और Intlayer Studio सेट करें" isOptional={true}>

intlayer संपादक सेट करने के लिए, आपको [intlayer संपादक दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) का पालन करना होगा।

- [intlayer संपादक दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)

Intlayer Studio सेट करने के लिए, आपको [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) का पालन करना होगा।

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

intlayer संपादक चयनकर्ता को विज़ुअलाइज़ करने में सक्षम होने के लिए, आपको अपने intlayer कंटेंट में component सिंटैक्स का उपयोग करना होगा।

```svelte fileName="Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("component"); // सामग्री को component के रूप में उपयोग करें

  const Component = $derived($content.component);
</script>

<div>

  <!-- सामग्री को सरल सामग्री के रूप में रेंडर करें -->
  <h1>{$content.title}</h1>

  <!-- सामग्री को एक component के रूप में रेंडर करें (संपादक के लिए आवश्यक) -->
  <Component />
</div>
```

</Step>
<Step number={13} title="अपने घटकों की सामग्री निकालें" isOptional={true}>

हज़ारों मौजूदा files को हाथ से बदलने में समय लगता है।

Intlayer का [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) / [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) आपके components को बदलकर उनका content निकालता है।

- [कंपाइलर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [एक्सट्रैक्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

इसे सेट करने के लिए, आप अपनी `intlayer.config.ts` फ़ाइल में एक `compiler` अनुभाग जोड़ सकते हैं:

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
 <Tab value='निकालें कमांड'>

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
 <Tab value='बैबेल कंपाइलर'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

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

अपने घटकों को बदलने और सामग्री निकालने के लिए अपना एप्लिकेशन बिल्ड करें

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

</Steps>

### Git कॉन्फ़िगरेशन

यह अनुशंसित है कि Intlayer द्वारा उत्पन्न फ़ाइलों को ignore किया जाए।

```plaintext fileName=".gitignore"
# Intlayer द्वारा उत्पन्न फ़ाइलों को ignore करें
.intlayer
```

### आगे बढ़ें

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="SvelteKit अनुप्रयोगों के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

- **`svelte-i18n`** और **`typesafe-i18n`**: store-आधारित message catalogs, जिन्हें load functions में हाथ से जोड़ा जाता है।
- **`Paraglide`**: मज़बूत typing वाले compiled messages, जो केवल message layer पर केंद्रित हैं।
- **`Intlayer`**: सबसे उन्नत समाधान। Content आपके codebase में कहीं भी declare होता है ([हर component के पास या centralized](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md)) और build time पर compile होता है, साथ में locale-aware routing, server-side locale detection, AI translation, visual editor और Intlayer Studio।

SvelteKit में अंतर server-side हिस्सों में दिखता है: hooks में locale detection, localized links और editor integration हर project में अलग से जोड़ने के बजाय library के साथ आते हैं। [Intlayer क्यों](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md) और [Svelte i18n benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md) देखें।

- [Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)
- [2027 में Svelte के लिए सर्वश्रेष्ठ i18n समाधान - बेंचमार्क रिपोर्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md)

</Question>
<Question title="i18n मेरे SvelteKit बंडल आकार को कितना बढ़ाता है?">

नेमस्पेस-आधारित समाधानों की तुलना में बहुत कम, क्योंकि एक पृष्ठ कभी भी उस कैटलॉग को डाउनलोड नहीं करता है जिसे वह रेंडर नहीं करता है। Server पर render हुआ markup अपना content server पर ही resolve करता है। Svelte पर मापा गया लाइब्रेरी आकार, gzip: `svelte-intlayer` के लिए 3.8 KiB, `svelte-i18n` के लिए 16.6 KiB, `paraglide-js` के लिए 1.8 KiB। [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) और [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md) देखें।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [2027 में Svelte के लिए सर्वश्रेष्ठ i18n समाधान - बेंचमार्क रिपोर्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md)

</Question>
<Question title="क्या मैं अपने घटकों को फिर से लिखे बिना svelte-i18n या typesafe-i18n से माइग्रेट कर सकता हूँ?">

काफ़ी हद तक हाँ। Content को ले जाने के लिए [Svelte I18n migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md) का पालन करें। आप धीरे-धीरे भी migrate कर सकते हैं: [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) आपके मौजूदा JSON catalogs को source of truth रखता है और उनसे Intlayer dictionaries बनाता है, इसलिए एक-एक component बदलते समय दोनों layers sync में रहती हैं।

- [Svelte I18n माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md)
- [Sync JSON प्लगइन: अपनी i18n JSON फ़ाइलें रखें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON translation files को रख सकता हूं?">

हाँ। [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) आपकी `/messages/{locale}/{namespace}.json` फ़ाइलों को सत्य का स्रोत बनाए रखता है और दोनों दिशाओं में उनसे Intlayer dictionaries बनाता है। [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) gettext catalogs के लिए भी ऐसा ही करता है, और [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) आपको locales को एक फ़ाइल में समूहीकृत करने के बजाय भाषा के अनुसार content को विभाजित करने देते हैं।

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

</Question>
<Question title="क्या मुझे अपनी content को key by key move करना होगा?">

नहीं। `npx intlayer extract` चलाएं और Intlayer आपकी फ़ाइलों को पढ़ता है, उपयोगकर्ता के अनुकूल स्ट्रिंग्स निकालता है, और प्रत्येक के बगल में एक `.content` फ़ाइल लिखता है, जिससे आप कैटलॉग में मैन्युअल रूप से कॉपी करने के बजाय एक diff की समीक्षा करते हैं।

पूर्ण स्वचालन के लिए, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) बिल्ड समय पर यही काम करता है: प्रत्येक परिवर्तन पर कोड स्कैन करता है, शब्दकोश उत्पन्न करता है और HMR के साथ सिंक करता है।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

कंपाइलर को चालू करने से पहले दो सीमाएं जानने योग्य हैं। यह स्थिर विश्लेषण द्वारा काम करता है, इसलिए जो स्ट्रिंग्स केवल रनटाइम पर मौजूद होती हैं, जैसे कि API त्रुटि कोड या CMS फ़ील्ड, वे पहुंच से बाहर रहती हैं। और इसे `className="active"` या स्थिति कोड जैसे एप्लिकेशन लॉजिक से उपयोगकर्ता के सामने आने वाले टेक्स्ट को अलग करना होगा, जिसके लिए एक बड़े कोडबेस में कुछ एनोटेशन की आवश्यकता होती है। [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) आपको लूप में रखकर दोनों से बचाता है।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: किसी `useIntlayer` key से उसे declare करने वाली content फ़ाइल पर जाएँ, component से content extract करें, और command palette या Intlayer tab से build, fill, test, push और pull चलाएँ।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: LSP बोलने वाले किसी भी editor में वही सुविधा: go to definition, find all references, अनुवादित value का hover preview, keys और fields का autocompletion, और कहीं भी declare न हुई key पर warning। यह `i18next`, `react-i18next`, `next-intl` और `use-intl` calls भी resolve करता है, जो migration में मदद करता है।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: Intlayer documentation और CLI को Cursor, VS Code, Claude Desktop, Claude Code और ChatGPT के लिए उपलब्ध कराता है, ताकि assistant अनुमान के बजाय मौजूदा docs से जवाब दे और `intlayer fill` जैसे commands खुद चला सके।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: `intlayer-config`, `intlayer-cli` और `intlayer-content` जैसी skills, और हर framework के लिए एक, जो agent को आपका routing setup और content node types सिखाती हैं।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` hardcoded strings पकड़ता है; static dictionary keys और unused content के लिए और rules हैं।

</Question>
<Question title="क्या मैं `useIntlayer` से लौटे content को destructure कर सकता हूँ?">

हाँ, `$derived` के ज़रिए। `useIntlayer` एक Svelte store लौटाता है, इसलिए `const { title } = useIntlayer("home")` से `undefined` मिलता है। पहले store को `$` से पढ़ें, फिर उसे destructure करें:

```svelte
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
  const { title } = $derived($content);
</script>

<h1>{title}</h1>
```

`$derived` हर field को locale के साथ sync में रखता है। इसके बिना, `const { title } = $content` content को केवल एक बार पढ़ता है और locale बदलने पर update नहीं होता।

</Question>
<Question title="क्या Intlayer SvelteKit में सर्वर साइड रेंडरिंग और प्रीरेंडर के साथ काम करता है?">

हाँ। चरण 8 `hooks.server.ts` में server-side locale detection समझाता है, इसलिए पहले HTML response में ही सही भाषा होती है, जिसे search engines और social crawlers पढ़ते हैं। Prerendered routes अपना content build time पर resolve करते हैं।

</Question>
<Question title="स्थानीयकृत रूट और लिंक कैसे सेट करें?">

चरण 7 और 9 इसे समझाते हैं। रूट ट्री में एक locale सेगमेंट और लिंक के लिए `localizeHref` नेविगेशन को सक्रिय भाषा में रखते हैं, और `routing.mode` तय करता है कि डिफ़ॉल्ट locale पर प्रीफ़िक्स लगेगा या नहीं। देखें [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="Svelte में भाषा स्विचर कैसे बनाएं?">

चरण 10 component दिखाता है। `useLocale` सक्रिय locale, declared locales और एक setter देता है जो चुनाव को cookie में सहेजता है, जबकि `getLocalizedUrl` मौजूदा path को फिर से लिखता है ताकि भाषा बदलने के बाद पाठक उसी page पर रहे।

</Question>
<Question title="AI के साथ SvelteKit ऐप का स्वचालित अनुवाद कैसे करें?">

`npx intlayer fill` चलाएं। यह कमांड आपके चुने हुए LLM का उपयोग करके आपके अपने प्रदाता और API कुंजी के साथ लापता अनुवादों को भरता है, और `--git-diff` बदली गई फ़ाइलों तक संचालन को सीमित करता है। [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) और [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) देखें।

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

[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) के माध्यम से, जो किसी को भी सीधे चलते हुए ऐप में टेक्स्ट संपादित करने देता है, या [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) के माध्यम से, जो सामग्री को अलग करता है ताकि कोड को फिर से तैनात किए बिना उसे अपडेट किया जा सके।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, MIT लाइसेंस के तहत, व्यावसायिक उपयोग सहित। होस्टेड Studio एक वैकल्पिक सशुल्क सेवा है जिसे [स्वयं होस्ट (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) भी किया जा सकता है।

- [स्वयं होस्ट (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

</Question>

</FAQ>

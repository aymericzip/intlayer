---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "लोड ऑप्टिमाइज़ेशन - बिना इंतज़ार डायनेमिक अनुवाद दिखाएँ"
description: "जानें कि Intlayer डायनेमिक डिक्शनरी पहले से लोड करके शुरुआती लोड, क्लाइंट नेविगेशन और locale बदलने पर बिना लोडिंग fallback के टेक्स्ट कैसे दिखाता है।"
keywords:
  - लोड ऑप्टिमाइज़ेशन
  - डायनेमिक डिक्शनरी
  - Suspense
  - हाइड्रेशन
  - प्रीलोड
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Svelte, Lit, vanilla और Solid के पेज हाइड्रेशन से पहले अपनी डिक्शनरी का इंतज़ार करते हैं; collections और variants प्रीलोड होते हैं"
  - version: 9.10.0
    date: 2026-12-03
    changes: "TanStack Start, React Router, Nuxt और SolidStart के लिए सर्वर द्वारा घोषित chunk प्रीलोड जोड़े गए। शुरुआती दस्तावेज़: chunk समूह, शुरुआती प्रीलोड, नेविगेशन में प्रतीक्षा और Next.js में सर्वर से क्लाइंट ट्रांसफ़र"
author: aymericzip
---

# लोड ऑप्टिमाइज़ेशन: बिना इंतज़ार डायनेमिक अनुवाद दिखाएँ

[बंडल ऑप्टिमाइज़ेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) तय करता है कि उपयोगकर्ता **क्या** डाउनलोड करते हैं: केवल मौजूदा पेज का कंटेंट, मौजूदा locale में। लोड ऑप्टिमाइज़ेशन तय करता है कि यह कंटेंट **कब** पहुँचे, ताकि पेज को इंतज़ार न करना पड़े।

- [बंडल ऑप्टिमाइज़ेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)

**कुछ कॉन्फ़िगर करने की ज़रूरत नहीं है।** यहाँ बताई गई हर चीज़ प्रोडक्शन बिल्ड में अपने-आप लागू होती है। उसी import से वही `useIntlayer` कॉल रखें; पेज की ज़रूरी डिक्शनरी की सूची नहीं बनानी पड़ती।

## विषय सूची

<TOC />

## डायनेमिक मोड में लोडिंग क्यों मायने रखती है

`importMode: 'static'` (डिफ़ॉल्ट) में कंपोनेंट का कंटेंट उसके JavaScript chunk में शामिल होता है। रेंडर के समय टेक्स्ट पहले से उपलब्ध रहता है।

`importMode: 'dynamic'` में हर डिक्शनरी locale के अनुसार छोटे JSON chunk में बँटती है। अंग्रेज़ी पढ़ने वाला विज़िटर फ़्रेंच कंटेंट डाउनलोड नहीं करता। बदले में, टेक्स्ट दिखाने से पहले chunk डाउनलोड करना पड़ता है।

ऑप्टिमाइज़ेशन के बिना, डाउनलोड कंपोनेंट रेंडर होने पर ही शुरू होता है। पेज इन चरणों से गुज़रता है:

<Steps spacing="sm">
<Step number={1}>

रूट का JavaScript डाउनलोड होकर चलता है।

</Step>
<Step number={2}>

कंपोनेंट रेंडर होकर अपनी डिक्शनरी माँगता है।

</Step>
<Step number={3}>

डिक्शनरी अभी नहीं है, इसलिए कंपोनेंट सस्पेंड होता है और लोडिंग fallback (या कुछ भी नहीं) दिखता है।

</Step>
<Step number={4}>

डिक्शनरी आती है और कंपोनेंट दोबारा रेंडर होता है, इस बार टेक्स्ट के साथ।

</Step>
</Steps>

चरण 3 उपयोगकर्ता को दिखता है। React 19 में इसमें कम से कम **300 ms** लगते हैं: Suspense fallback दिखने के बाद React झिलमिलाहट रोकने के लिए कंटेंट को 300 ms रोकता है, भले डिक्शनरी 10 ms बाद आ जाए।

यह इंतज़ार तीन मौकों पर हो सकता है:

| समय                          | लोड ऑप्टिमाइज़ेशन के बिना                                                                                                                    |
| :--------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| **पहला लोड (SSR + हाइड्रेशन)** | सर्वर HTML में टेक्स्ट रेंडर कर चुका है, पर ब्राउज़र को डिक्शनरी का पता तभी चलता है जब उसका JavaScript चलता है, फिर वह हाइड्रेशन से पहले उनका इंतज़ार करता है। |
| **क्लाइंट नेविगेशन**             | लिंक पर क्लिक करने पर नया पेज डिक्शनरी से पहले रेंडर होता है और fallback दिखता है।                                                                  |
| **locale बदलना**             | टेक्स्ट बदलने से पहले नए locale की डिक्शनरी डाउनलोड होनी चाहिए।                                                                                 |

लोड ऑप्टिमाइज़ेशन पहले दो इंतज़ार हटाता है और तीसरे को यथासंभव कम करता है।

![Load optimization के बिना component render होने के बाद dictionary डाउनलोड होती है और तब तक fallback दिखता है। Optimization के साथ यह route के JavaScript के साथ ही डाउनलोड होती है और कोई fallback नहीं दिखता](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## Intlayer क्या करता है

किसी भी फ़्रेमवर्क में तीन सिद्धांत लागू होते हैं:

1. **डाउनलोड जल्दी शुरू करना**, जैसे ही डिक्शनरी इस्तेमाल करने वाला कोड लोड हो, रेंडर का इंतज़ार किए बिना।
2. **पेज दिखाने से पहले कंटेंट का इंतज़ार करना**, ताकि वह टेक्स्ट के बिना रेंडर न हो।
3. **सर्वर की जानकारी का इस्तेमाल करना**: सर्वर ने पेज रेंडर किया है, इसलिए वह पढ़ी गई डिक्शनरी भेज सकता है (Next.js) या ब्राउज़र को बता सकता है कि कौन-सी डिक्शनरी तुरंत डाउनलोड करनी है (Vite सर्वर फ़्रेमवर्क)।

इसका आधार हर डायनेमिक डिक्शनरी के लिए बनी फ़ाइलें हैं: हर locale की JSON फ़ाइल और locale को उसके loader से जोड़ने वाली एंट्री फ़ाइल।

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

बिल्ड के समय `useIntlayer` कॉल इस एंट्री को पढ़ने के लिए बदली जाती है:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

इसके बाद फ़्रेमवर्क तय करता है कि loader कब बुलाएँ और पेज कब रेंडर करें। यहीं तरीके अलग होते हैं।

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (सिंगल-पेज ऐप)

Vite से बने React, Vue, Svelte, Solid, Preact, Lit और vanilla ऐप पर लागू होता है।

**1. पेज के हर सेक्शन के लिए एक अनुरोध।** बिल्ड के समय Intlayer हर lazy-loaded पेज की डिक्शनरी locale के अनुसार एक chunk में रखता है। साझा डिक्शनरी मुख्य chunk में या केवल संबंधित पेजों के साझा chunk में जाती है। कोई पेज दूसरे पेज का कंटेंट डाउनलोड नहीं करता।

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. पेज कोड लोड होते ही डाउनलोड शुरू।** डिक्शनरी का हर एंट्री मॉड्यूल evaluate होते ही विज़िटर का locale लोड करता है:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. राउटर कंटेंट का इंतज़ार करता है।** Intlayer ऐप की `import()` कॉल को wrap करता है: पेज के साथ डिक्शनरी भी लोड होती है और Promise तभी पूरी होती है जब वे मेमोरी में हों:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

डिक्शनरी chunk और पेज कोड एक साथ माँगे जाते हैं। दोनों तैयार होने पर पेज बिना fallback रेंडर होता है। राउटर hover पर पेज prefetch करे तो डिक्शनरी भी साथ आती है।

**4. पहला पेज HTML से प्रीलोड होता है।** Intlayer `index.html` में छोटी script जोड़ता है जो locale पहचानकर शुरुआती डिक्शनरी मुख्य JavaScript के समानांतर लोड करती है:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, vanilla और Solid पहले रेंडर से पहले इंतज़ार करते हैं।** डिक्शनरी लोड होते समय React, Preact और Vue सर्वर का टेक्स्ट स्क्रीन पर बनाए रखते हैं। बाकी फ्रेमवर्क उसे मिटा देते, इसलिए आपकी मुख्य फ़ाइल पहले पेज की डिक्शनरी का इंतज़ार करती है, जिन्हें HTML पहले ही माँग चुका है:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

इसके लिए top-level `await` का उपयोग होता है, जिसे Vite का डिफ़ॉल्ट `build.target` सपोर्ट करता है। पुराने target (जैसे `es2020`) के साथ पेज तुरंत रेंडर होता है और डिक्शनरी आने पर उसका टेक्स्ट भरता है।

**6. Collections और variants भी प्रीलोड होते हैं।** हर एंट्री का अपना chunk होता है। Svelte, Lit, vanilla और Solid ऐप में Intlayer वे एंट्री प्रीलोड करता है जिनका नाम आपके कोड में है, जैसे `useIntlayer("hero", { variant: "promo" })`। जब selector केवल रनटाइम पर पता चलता है, जैसे `() => ({ variant })`, तब यह प्रीलोड करता है:

- `default` variant, अगर वह मौजूद हो;
- नहीं तो सभी variants, अधिकतम पाँच;
- collection के किसी एक item के लिए कुछ नहीं, ताकि एक item के लिए पूरा collection कभी डाउनलोड न हो।

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start, Vite पर बना है, इसलिए **Vite** टैब वाले ऑप्टिमाइज़ेशन मिलते हैं: chunk समूह, कोड के साथ डाउनलोड और डिक्शनरी की प्रतीक्षा करने वाली `import()` कॉल।

TanStack Router हर रूट को अलग chunk में बाँटकर `import()` से लोड करता है। Intlayer इस कॉल को wrap करता है, ताकि डिक्शनरी तैयार होने के बाद ही रूट तैयार हो:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**क्लाइंट नेविगेशन।** `defaultPreload: "intent"` के साथ लिंक पर hover करने से रूट कोड और डिक्शनरी प्रीलोड होते हैं। क्लिक पर पेज तुरंत दिखता है।

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**पहला लोड।** सर्वर पेज को टेक्स्ट के साथ रेंडर करता है, और `<head>` में उन डिक्शनरी chunk की घोषणा करता है जिन्हें पेज ने विज़िटर के locale में पढ़ा:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

Browser इन्हें route के code के साथ-साथ डाउनलोड करता है, इसलिए hydration के समय ये मौजूद रहती हैं: न अतिरिक्त round trip, न fallback। लागत प्रति chunk एक HTML tag है, browser में कोई JavaScript नहीं जुड़ता।

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

ये फ़्रेमवर्क Vite पर बने हैं, इसलिए इन्हें **Vite** टैब वाले बिल्ड ऑप्टिमाइज़ेशन मिलते हैं: chunk समूह, और पेज कोड लोड होते ही डाउनलोड शुरू।

**पहला लोड।** TanStack Start की तरह, सर्वर फ़्रेमवर्क के अपने head के ज़रिए उन डिक्शनरी chunk की घोषणा करता है जिन्हें पेज ने विज़िटर के locale में पढ़ा:

| फ़्रेमवर्क           | चैनल                                                    |
| :--------------- | :----------------------------------------------------- |
| **React Router** | React 19 का `preloadModule`, `<head>` में hoist किया गया |
| **Nuxt**         | Nuxt का head मैनेजर, आपके `cdnURL` या `app.baseURL` के साथ |
| **SolidStart**   | Solid के सर्वर assets, `<head>` में inject किए गए          |

ब्राउज़र chunk को पेज के JavaScript के साथ डाउनलोड करता है, इसलिए हाइड्रेशन उनका इंतज़ार नहीं करता।

**Client navigation.** Nuxt और SolidStart हर page को Intlayer द्वारा wrap किए गए `import()` से load करते हैं, इसलिए page अपनी dictionaries के साथ render होता है। React Router route modules को अपने runtime से load करता है, इसलिए dictionaries route module चलने पर request होती हैं। इससे एक round trip बढ़ता है, और इस दौरान पिछला page स्क्रीन पर रहता है: कोई fallback नहीं।

> Astro सर्वर को क्लाइंट से पहले बिल्ड करता है, इसलिए सर्वर क्लाइंट chunk के नाम नहीं जान सकता: उसके पेज पहले की तरह हाइड्रेट होते हैं और island कोड चलने के बाद डिक्शनरी डाउनलोड करते हैं। SvelteKit में अभी सर्वर-साइड घोषणा नहीं है, लेकिन उसके पेज हाइड्रेशन से पहले अपनी डिक्शनरी का इंतज़ार करते हैं: इसमें एक अतिरिक्त round trip लगता है, और टेक्स्ट स्क्रीन पर बना रहता है।

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` सब सेट कर देता है। कंपोनेंट या layout में कुछ जोड़ना नहीं पड़ता।

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. क्लाइंट नेविगेशन।** केवल ब्राउज़र बंडल में, Intlayer हर डिक्शनरी एंट्री को लोड पूरा करने से पहले मौजूदा locale की प्रतीक्षा करवाता है:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js अगले पेज के मॉड्यूल आने तक उसे नहीं दिखाता, prefetch में भी। पेज टेक्स्ट के साथ, बिना fallback रेंडर होता है। `<Link>` prefetch से डिक्शनरी क्लिक से पहले डाउनलोड हो जाती है।

**2. पहला लोड (सर्वर से क्लाइंट ट्रांसफ़र)।** सर्वर HTML बनाने के लिए क्लाइंट कंपोनेंट की डिक्शनरी पढ़ता है। Intlayer इन्हें HTML स्ट्रीम में भेजता है ताकि ब्राउज़र फिर डाउनलोड न करे:

1. सर्वर रेंडर के दौरान Intlayer मौजूदा locale की हर डायनेमिक डिक्शनरी रिकॉर्ड करता है जिसे क्लाइंट कंपोनेंट पढ़ता है।
2. उन्हें इस्तेमाल करने वाले markup से पहले छोटी inline script में लिखता है।
3. ब्राउज़र कंपोनेंट इसी script से कंटेंट पढ़ते हैं। हाइड्रेशन बिना डिक्शनरी अनुरोध शुरू होता है।

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

Script में केवल वही मौजूदा-locale कंटेंट होता है जिसे पेज ने सच में पढ़ा। सर्वर कंपोनेंट की डिक्शनरी शामिल नहीं होती, क्योंकि टेक्स्ट पहले से HTML में है। बचत अनुरोधों में होती है, बाइट में नहीं।

> इन optimizations के लिए webpack के साथ Next.js 15, या webpack अथवा Turbopack के साथ Next.js 16 चाहिए। Next.js 14, और Turbopack वाले Next.js 15, को इनमें से कोई नहीं मिलता।

 </Tab>
</Tabs>

## फ़्रेमवर्क के अनुसार समर्थन

| फ़्रेमवर्क                                                     | समूह बनाना | जल्दी डाउनलोड | fallback के बिना नेविगेशन | बिना इंतज़ार पहला लोड |
| :--------------------------------------------------------- | :-------: | :----------: | :--------------------: | :-----------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |    ✅     |      ✅      |           ✅           |         ➖          |
| **TanStack Start**                                         |    ✅     |      ✅      |           ✅           |  ✅ (chunk प्रीलोड)  |
| **React Router**                                           |    ✅     |      ✅      |   ✅ (+1 round trip)   |  ✅ (chunk प्रीलोड)  |
| **Nuxt**                                                   |    ✅     |      ✅      |           ✅           |  ✅ (chunk प्रीलोड)  |
| **SolidStart**                                             |    ✅     |      ✅      |           ✅           |  ✅ (chunk प्रीलोड)  |
| **Astro**                                                  |    ✅     |      ✅      |           ➖           |         ❌          |
| **Next.js 16** (Turbopack और webpack)                      |    ➖     |      ✅      |           ✅           |   ✅ (HTML में कंटेंट)   |
| **Next.js 15** (webpack)                                   |    ➖     |      ✅      |           ✅           |   ✅ (HTML में कंटेंट)   |
| **Next.js 14**, और Turbopack के साथ **15**                  |    ➖     |      ❌      |           ❌           |         ❌          |

- ➖: लागू नहीं। Vite SPA में सर्वर रेंडर नहीं होता, Astro साइटें पूरे पेजों के बीच नेविगेट करती हैं, और Next.js अपने chunk खुद समूहित करता है।
- SvelteKit को **Vite** टैब के बिल्ड ऑप्टिमाइज़ेशन मिलते हैं, और उसके पेज डिक्शनरी मेमोरी में आने पर हाइड्रेट होते हैं। इसमें लगने वाला समय अभी मापा नहीं गया है।
- **chunk प्रीलोड**: सर्वर पेज के डिक्शनरी chunk की घोषणा करता है, जिन्हें ब्राउज़र पेज के JavaScript के साथ डाउनलोड करता है। **HTML में कंटेंट**: सर्वर कंटेंट खुद भेजता है, इसलिए ब्राउज़र कोई अनुरोध नहीं करता।

## मापे गए परिणाम

50 ms नेटवर्क लेटेंसी के साथ प्रोडक्शन बिल्ड में माप:

| स्थिति                      | पहले                           | बाद में                    |
| :------------------------- | :---------------------------- | :----------------------- |
| Next.js 16, क्लाइंट नेविगेशन   | 307 ms, fallback के साथ        | 4 से 10 ms, बिना fallback |
| Next.js 16, SSR पेज हाइड्रेशन | ~345 ms, डिक्शनरी अनुरोधों के साथ | ~262 ms, बिना अनुरोध      |
| Vite SPA, क्लाइंट नेविगेशन     | 361 ms, fallback के साथ        | 58 ms, बिना fallback     |
| TanStack Start, हाइड्रेशन    | 210 ms                        | 168 ms (स्टैटिक: 170 ms)   |
| React Router, हाइड्रेशन      | 181 ms                        | 137 ms (स्टैटिक: 135 ms)   |
| Nuxt, हाइड्रेशन              | 241 ms                        | 185 ms (स्टैटिक: 184 ms)   |
| SolidStart, हाइड्रेशन        | 192 ms                        | 133 ms (स्टैटिक: 128 ms)   |

Vite सर्वर फ़्रेमवर्क का हाइड्रेशन HTTP/2 पर मापा गया। रनटाइम लागत डायनेमिक मोड में प्रति पेज लगभग **100 से 170 बाइट** JavaScript है और स्टैटिक मोड में **शून्य**। Vite सर्वर फ़्रेमवर्क के chunk प्रीलोड कोई JavaScript नहीं जोड़ते, केवल HTML में हर chunk के लिए एक `<link>` टैग।

## locale बदलना

locale बदलने पर Intlayer मौजूदा पेज के नए locale की डिक्शनरी हर सेक्शन के लिए एक अनुरोध से डाउनलोड करता है, फिर टेक्स्ट अपडेट करता है।

दूसरे locale पहले से लोड नहीं होते। अधिकतर विज़िटर भाषा नहीं बदलते। सभी को प्रीलोड करने से डायनेमिक मोड का मुख्य लाभ खत्म होगा: केवल विज़िटर का locale डाउनलोड करना।

Next.js में पिछली locale के लिए भेजा गया कंटेंट HTML में रहता है पर कभी दिखाया नहीं जाता: हर dictionary अपनी key **और** locale (`about-page.fr`, `about-page.es`) के तहत रखी जाती है, इसलिए स्पैनिश component केवल स्पैनिश कंटेंट पढ़ता है।

## बेहतर तरीके

- **छोटे कंपोनेंट के बजाय पेज सेक्शन के अनुसार समूह बनाएँ।** Header, कीमत तालिका, FAQ जैसे हर सेक्शन की एक डिक्शनरी अनुरोध घटाती है और उपयोगी chunk बनाती है। एक key वाली `.content` फ़ाइलें Intlayer मिला देता है।
- **छोटा साझा कंटेंट स्टैटिक रखें।** हर पेज की नेविगेशन और footer को डायनेमिक मोड से कम लाभ मिलता है। वहाँ `importMode: 'static'` और लंबे कंटेंट या कई locale वाले ऐप में `'dynamic'` रखें।
- **राउटर को prefetch करने दें।** Hover या दृश्य में आने पर prefetch से डिक्शनरी भी आती है और क्लिक पर तुरंत रेंडर होता है।
- **नेटवर्क टैब जाँचें।** प्रोडक्शन नेविगेशन में डिक्शनरी chunk और पेज JavaScript साथ डाउनलोड होने चाहिए। सर्वर-रेंडर Next.js पेज का हाइड्रेशन बिना डिक्शनरी अनुरोध होना चाहिए, और TanStack Start, React Router, Nuxt या SolidStart पेज के HTML में उसके डिक्शनरी chunk `<link rel="modulepreload">` के रूप में दिखने चाहिए।
- **HTTP/2 पर सर्व करें।** HTTP/1.1 पर ब्राउज़र प्रति होस्ट छह कनेक्शन खोलते हैं। जो पेज पहले से छह script प्रीलोड करता है (जैसा Nuxt अक्सर करता है), वह सातवें अनुरोध में, चाहे वह कुछ भी हो, एक round trip की देरी करता है।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या कोड या कॉन्फ़िगरेशन बदलना होगा?">

नहीं। उसी package से `useIntlayer` बुलाते रहें। Next.js में कॉन्फ़िगरेशन को `withIntlayer` से wrap करना यहाँ बताए सभी काम सक्षम कर देता है।

</Question>
<Question title="क्या यह डेवलपमेंट में भी लागू होता है?">

नहीं। ये ऑप्टिमाइज़ेशन प्रोडक्शन बिल्ड में चलते हैं। डेवलपमेंट में तेज़ rebuild के लिए डिक्शनरी ज़रूरत पर लोड होती है।

</Question>
<Question title="क्या सर्वर से क्लाइंट ट्रांसफ़र HTML का आकार बढ़ाता है?">

थोड़ा, उतना कंटेंट जिसे ब्राउज़र वैसे भी डाउनलोड करता। केवल मौजूदा locale की डायनेमिक डिक्शनरी शामिल होती हैं जिन्हें सर्वर रेंडर में क्लाइंट कंपोनेंट पढ़ते हैं। Next.js सर्वर कंपोनेंट की डिक्शनरी शामिल नहीं होती: टेक्स्ट पहले से HTML में है।

</Question>
<Question title="मेरा Nuxt या TanStack Start पेज पहले लोड पर अब भी अपनी डिक्शनरी का अनुरोध क्यों करता है?">

Server इनकी पहले से घोषणा करता है, पर कंटेंट नहीं भेजता। ये page के JavaScript के साथ ही डाउनलोड होती हैं, इसलिए hydration इनका इंतज़ार नहीं करता। Next.js की तरह कंटेंट HTML में भेजने के लिए server के पास वही chunk होना चाहिए जिसे browser पढ़ता है, जबकि Vite server builds पूरी dictionary पढ़ते हैं।

</Question>
<Question title="क्या यह `getStaticProps` जैसा है?">

सिद्धांत वही है: सर्वर इस्तेमाल किया डेटा ब्राउज़र को देता है ताकि दोबारा न लाना पड़े। यहाँ कोड लिखना नहीं पड़ता। Intlayer रेंडर में पढ़ी डिक्शनरी पहचानकर ठीक वही भेजता है।

</Question>
<Question title="क्या स्टैटिक मोड में फ़ायदा होता है?">

स्टैटिक मोड को इसकी ज़रूरत नहीं: कंटेंट पहले से कंपोनेंट के JavaScript में है, इंतज़ार नहीं होता। लोड ऑप्टिमाइज़ेशन छोटे डाउनलोड बनाए रखते हुए डायनेमिक मोड को स्क्रीन पर स्टैटिक जैसा बनाता है।

</Question>

</FAQ>

---
createdAt: 2024-08-12
updatedAt: 2026-12-12
priority: 8
title: "Intlayer कैसे काम करता है: आर्किटेक्चर का अवलोकन"
description: जानें कि Intlayer आंतरिक रूप से कैसे काम करता है। समझें कि Intlayer को शक्तिशाली बनाने वाली संरचना और घटक क्या हैं।
keywords:
  - Intlayer
  - यह कैसे काम करता है
  - आर्किटेक्चर
  - घटक
  - आंतरिक कार्यप्रणाली
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 9.11.0
    date: 2026-12-12
    changes: "deprecated `getIntlayerAsync` की जगह `await getIntlayer` का उपयोग"
  - version: 9.10.0
    date: 2026-12-07
    changes: "संगतता एडेप्टर जोड़े, पैकेजों को श्रेणी के अनुसार समूहित किया, डिपेंडेंसी ग्राफ़ अपडेट किया, @intlayer/editor-react को @intlayer/design-system में मर्ज किया"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# Intlayer कैसे काम करता है

## विषय सूची

<TOC/>

## अवलोकन

Intlayer के पीछे मुख्य विचार यह है कि प्रति-कंपोनेंट सामग्री प्रबंधन को अपनाया जाए। तो Intlayer का विचार यह है कि आपको अपनी सामग्री को अपनी कोडबेस में कहीं भी घोषित करने की अनुमति दी जाए, जैसे कि आपके कंपोनेंट के समान डायरेक्टरी में।

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

ऐसा करने के लिए, Intlayer की भूमिका आपके प्रोजेक्ट में मौजूद सभी विभिन्न प्रारूपों में आपकी `सामग्री घोषणा फ़ाइलों` को ढूंढना है, और फिर उनसे `डिक्शनरीज़` उत्पन्न करना है।

तो इसमें दो मुख्य चरण होते हैं:

- निर्माण चरण
- व्याख्या चरण

### डिक्शनरीज़ निर्माण चरण

निर्माण चरण तीन तरीकों से किया जा सकता है:

- CLI का उपयोग करके `npx intlayer build` के साथ
- [vscode एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) का उपयोग करके
- ऐप प्लगइन्स का उपयोग करके जैसे [`vite-intlayer` पैकेज](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/vite-intlayer/exports.md), या उनके [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/next-intlayer/exports.md) के लिए समकक्ष। जब आप इन प्लगइन्स में से किसी एक का उपयोग करते हैं, तो Intlayer स्वचालित रूप से आपके डिक्शनरीज़ का निर्माण करेगा जब आप अपना एप्लिकेशन शुरू (डेव) या निर्माण (प्रोड) करेंगे।

1. सामग्री फ़ाइलों की घोषणा
   - सामग्री फ़ाइलें विभिन्न प्रारूपों में परिभाषित की जा सकती हैं, जैसे TypeScript, ECMAScript, CommonJS, या JSON।
   - सामग्री फ़ाइलें प्रोजेक्ट में कहीं भी परिभाषित की जा सकती हैं, जो बेहतर रखरखाव और स्केलेबिलिटी की अनुमति देती हैं। सामग्री फ़ाइलों के लिए फ़ाइल एक्सटेंशन सम्मेलनों का पालन करना महत्वपूर्ण है। यह एक्सटेंशन डिफ़ॉल्ट रूप से `*.content.{js|cjs|mjs|ts|tsx|json}` है, लेकिन इसे [कॉन्फ़िगरेशन फ़ाइल](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) में संशोधित किया जा सकता है।

2. `डिक्शनरीज़` का निर्माण
   - डिक्शनरीज़ सामग्री फ़ाइलों से उत्पन्न होती हैं। डिफ़ॉल्ट रूप से, Intlayer डिक्शनरीज़ प्रोजेक्ट की `.intlayer/dictionaries` डायरेक्टरी में उत्पन्न होती हैं।
   - ये डिक्शनरीज़ विभिन्न प्रारूपों में उत्पन्न होती हैं ताकि सभी आवश्यकताओं को पूरा किया जा सके और एप्लिकेशन के प्रदर्शन को अनुकूलित किया जा सके।

3. शब्दकोश प्रकार की पीढ़ी

4. डिक्शनरी प्रकारों का निर्माण
   आपके `डिक्शनरीज़` के आधार पर, Intlayer प्रकार उत्पन्न करेगा ताकि उन्हें आपके एप्लिकेशन में उपयोग किया जा सके।

- डिक्शनरी प्रकार Intlayer `content declaration files` से उत्पन्न होते हैं। डिफ़ॉल्ट रूप से, Intlayer डिक्शनरी प्रकार प्रोजेक्ट की `.intlayer/types` डायरेक्टरी में उत्पन्न होते हैं।

- Intlayer [मॉड्यूल वृद्धि](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) एक TypeScript सुविधा है जो आपको Intlayer के लिए अतिरिक्त प्रकार परिभाषित करने की अनुमति देती है। यह विकास अनुभव को आसान बनाता है उपलब्ध तर्कों या आवश्यक तर्कों का सुझाव देकर।
  उत्पन्न प्रकारों में, Intlayer डिक्शनरी प्रकार या यहां तक कि भाषा कॉन्फ़िगरेशन प्रकार `types/intlayer.d.ts` फ़ाइल में जोड़े जाते हैं, और अन्य पैकेजों द्वारा उपयोग किए जाते हैं। ऐसा करने के लिए, यह आवश्यक है कि `tsconfig.json` फ़ाइल को प्रोजेक्ट की `types` डायरेक्टरी को शामिल करने के लिए कॉन्फ़िगर किया गया हो।

### डिक्शनरीज़ की व्याख्या चरण

Intlayer का उपयोग करके, आप अपने एप्लिकेशन में `useIntlayer` हुक का उपयोग करके अपनी सामग्री तक पहुंच सकते हैं।

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

यह हुक आपके लिए लोकेल का पता लगाने का प्रबंधन करेगा और वर्तमान लोकेल के लिए सामग्री लौटाएगा। इस हुक का उपयोग करके, आप मार्कडाउन की व्याख्या कर सकते हैं, बहुवचन प्रबंधन कर सकते हैं, और भी बहुत कुछ।

> Intlayer की सभी विशेषताओं को देखने के लिए, आप [डिक्शनरी दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) पढ़ सकते हैं।

- [डिक्शनरी दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

## दूरस्थ सामग्री

Intlayer आपको सामग्री को स्थानीय रूप से घोषित करने और फिर उन्हें CMS में निर्यात करने की अनुमति देता है ताकि आपकी गैर-तकनीकी टीम द्वारा इसे संपादित किया जा सके।

इसलिए आप CMS से सामग्री को अपनी एप्लिकेशन में पुश और पुल कर सकेंगे, जैसे कि आप अपने कोड के लिए Git के साथ करते हैं।

CMS का उपयोग करके बाहरी डिक्शनरीज़ के लिए, Intlayer एक बुनियादी फ़ेच ऑपरेशन करता है ताकि दूरस्थ डिक्शनरीज़ को पुनः प्राप्त किया जा सके और उन्हें आपकी स्थानीय डिक्शनरीज़ के साथ मर्ज किया जा सके। यदि आपके प्रोजेक्ट पर कॉन्फ़िगर किया गया है, तो Intlayer स्वचालित रूप से एप्लिकेशन शुरू होने (डेव) / निर्माण (प्रोड) के समय CMS से सामग्री प्राप्त करने का प्रबंधन करेगा।

## दृश्य संपादक

Intlayer एक दृश्य संपादक भी प्रदान करता है जो आपको अपनी सामग्री को दृश्य तरीके से संपादित करने की अनुमति देता है। यह [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) बाहरी `intlayer-editor` पैकेज में उपलब्ध है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)

![विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.gif?raw=true)

- सर्वर एक सरल Express एप्लीकेशन है जो क्लाइंट से अनुरोधों को सुनता है और आपकी एप्लीकेशन की सामग्री, जैसे `dictionaries` और कॉन्फ़िगरेशन को प्राप्त करता है ताकि इसे क्लाइंट साइड पर सुलभ बनाया जा सके।
- दूसरी ओर, क्लाइंट एक React एप्लीकेशन है जिसका उपयोग विजुअल इंटरफेस का उपयोग करके आपकी सामग्री के साथ इंटरैक्ट करने के लिए किया जाता है।

- सर्वर एक सरल Express एप्लिकेशन है जो क्लाइंट से अनुरोध सुनता है और आपकी एप्लिकेशन की सामग्री, जैसे कि `dictionaries` और कॉन्फ़िगरेशन, को पुनः प्राप्त करता है ताकि इसे क्लाइंट साइड पर सुलभ बनाया जा सके।
- दूसरी ओर, क्लाइंट एक React एप्लिकेशन है जिसका उपयोग दृश्य इंटरफ़ेस के माध्यम से आपकी सामग्री के साथ इंटरैक्ट करने के लिए किया जाता है।
  जब आप `useIntlayer` का उपयोग करके अपनी सामग्री को कॉल करते हैं और संपादक सक्षम होता है, तो यह स्वचालित रूप से आपकी स्ट्रिंग्स को `IntlayerNode` नामक एक Proxy ऑब्जेक्ट के साथ लपेट देता है। यह नोड `window.postMessage` का उपयोग करता है ताकि एक रैप्ड iframe के साथ संवाद किया जा सके जिसमें विज़ुअल एडिटर इंटरफ़ेस होता है।  
  संपादक की ओर, संपादक इन संदेशों को सुनता है और आपकी सामग्री के साथ वास्तविक इंटरैक्शन का अनुकरण करता है, जिससे आप सीधे अपने एप्लिकेशन के संदर्भ में टेक्स्ट संपादित कर सकते हैं।

## ऐप निर्माण अनुकूलन

आपके एप्लिकेशन के बंडल आकार को अनुकूलित करने के लिए, Intlayer दो प्लगइन्स प्रदान करता है: `@intlayer/babel` और `@intlayer/swc` प्लगइन्स।  
Babel और SWC प्लगइन्स आपके एप्लिकेशन के Abstract Syntax Tree (AST) का विश्लेषण करके Intlayer फ़ंक्शंस के कॉल्स को अनुकूलित कोड से बदलते हैं। यह प्रक्रिया उत्पादन में आपके अंतिम बंडल को हल्का बनाती है क्योंकि यह सुनिश्चित करती है कि केवल वे डिक्शनरीज़ आयात हों जो वास्तव में उपयोग की जा रही हैं, चंकिंग को अनुकूलित करती है और बंडल का आकार कम करती है।

Babel और SWC plugins आपके एप्लिकेशन के Abstract Syntax Tree (AST) का विश्लेषण करके Intlayer फ़ंक्शन की कॉल को अनुकूलित कोड से बदलते हैं। यह प्रक्रिया आपके अंतिम bundle को production में हल्का करती है, यह सुनिश्चित करके कि केवल वे dictionaries import की जाती हैं जो वास्तव में उपयोग की जाती हैं, chunking को अनुकूलित करती हैं और bundle size को कम करती हैं।

डेवलपमेंट मोड में, Intlayer डिक्शनरीज़ के लिए केंद्रीकृत स्थिर आयात का उपयोग करता है ताकि विकास अनुभव को सरल बनाया जा सके।

[कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) में `importMode = "dynamic"` विकल्प को सक्रिय करके, Intlayer डिक्शनरीज़ को लोड करने के लिए डायनेमिक आयात का उपयोग करेगा। यह विकल्प डिफ़ॉल्ट रूप से अक्षम है ताकि एप्लिकेशन को रेंडर करते समय असिंक्रोनस प्रोसेसिंग से बचा जा सके।

- [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

> `@intlayer/babel` डिफ़ॉल्ट रूप से `vite-intlayer` पैकेज पर उपलब्ध है,

> `@intlayer/swc` डिफ़ॉल्ट रूप से `next-intlayer` पैकेज पर स्थापित नहीं है क्योंकि SWC प्लगइन्स अभी भी Next.js पर प्रयोगात्मक हैं।

अपने एप्लिकेशन के निर्माण को कॉन्फ़िगर करने का तरीका देखने के लिए, आप [कॉन्फ़िगरेशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) पढ़ सकते हैं।

- [कॉन्फ़िगरेशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

## पैकेज

Intlayer कई पैकेजों से बना है, जिनमें से प्रत्येक का अनुवाद प्रक्रिया में एक विशिष्ट भूमिका है। यहां इस पैकेज की संरचना का एक ग्राफिकल प्रतिनिधित्व है:

<Tabs group="framework">
  <Tab label="React" value="react">

![intlayer के पैकेज: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![intlayer के पैकेज: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![intlayer के पैकेज: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![intlayer के पैकेज: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![intlayer के पैकेज: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![intlayer के पैकेज: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![intlayer के पैकेज: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![intlayer के पैकेज: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="बैकएंड" value="backend">

![intlayer के पैकेज: बैकएंड](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="डेवलपर टूल्स" value="dev-tools">

![intlayer के पैकेज: डेवलपर टूल्स](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

`intlayer` पैकेज का उपयोग एप्लिकेशन में सामग्री फ़ाइलों में सामग्री घोषित करने के लिए किया जाता है।

### फ़्रंटएंड फ़्रेमवर्क

<Tabs group="framework">
  <Tab label="React" value="react">

`react-intlayer` पैकेज का उपयोग Intlayer डिक्शनरीज़ की व्याख्या करने और उन्हें React एप्लिकेशन में उपयोगी बनाने के लिए किया जाता है।

  </Tab>
  <Tab label="Next.js" value="nextjs">

`next-intlayer` पैकेज का उपयोग `react-intlayer` के ऊपर एक लेयर के रूप में किया जाता है ताकि Intlayer डिक्शनरीज़ को Next.js एप्लिकेशन में उपयोगी बनाया जा सके। इसमें Next.js वातावरण में Intlayer को काम करने के लिए आवश्यक सुविधाएँ शामिल हैं, जैसे अनुवाद मिडलवेयर, रूटिंग, या `next.config.js` फ़ाइल कॉन्फ़िगरेशन।

  </Tab>
  <Tab label="Vue" value="vue">

`vue-intlayer` पैकेज का उपयोग Intlayer डिक्शनरीज़ की व्याख्या करने और उन्हें Vue एप्लिकेशन में उपयोगी बनाने के लिए किया जाता है।

  </Tab>
  <Tab label="Nuxt" value="nuxt">

`nuxt-intlayer` पैकेज Nuxt मॉड्यूल के रूप में है ताकि Intlayer डिक्शनरीज़ को Nuxt एप्लिकेशन में उपयोगी बनाया जा सके। यह Intlayer को Nuxt वातावरण में काम करने के लिए आवश्यक सुविधाओं को एकीकृत करता है, जैसे अनुवाद मिडलवेयर, रूटिंग, या `nuxt.config.js` फ़ाइल कॉन्फ़िगरेशन।

  </Tab>
  <Tab label="Svelte" value="svelte">

`svelte-intlayer` पैकेज का उपयोग Intlayer डिक्शनरीज़ की व्याख्या करने और उन्हें Svelte एप्लिकेशन में उपयोगी बनाने के लिए किया जाता है।

  </Tab>
  <Tab label="Solid" value="solid">

`solid-intlayer` पैकेज का उपयोग Intlayer डिक्शनरीज़ की व्याख्या करने और उन्हें Solid.js एप्लिकेशन में उपयोगी बनाने के लिए किया जाता है।

  </Tab>
  <Tab label="Preact" value="preact">

`preact-intlayer` पैकेज का उपयोग Intlayer डिक्शनरीज़ की व्याख्या करने और उन्हें Preact एप्लिकेशन में उपयोगी बनाने के लिए किया जाता है।

  </Tab>
  <Tab label="Angular" value="angular">

`angular-intlayer` पैकेज का उपयोग Intlayer डिक्शनरीज़ की व्याख्या करने और उन्हें Angular एप्लिकेशन में उपयोगी बनाने के लिए किया जाता है।

  </Tab>
  <Tab label="Astro" value="astro">

`astro-intlayer` पैकेज Intlayer को Astro एप्लिकेशनों में इंटीग्रेट करने के लिए आवश्यक टूल प्रदान करता है। यह locale-आधारित राउटिंग और डिक्शनरी प्रबंधन को कॉन्फ़िगर करता है।

  </Tab>
  <Tab label="Remix" value="remix">

`remix-intlayer` पैकेज Intlayer को Remix एप्लिकेशनों में इंटीग्रेट करने के लिए आवश्यक टूल प्रदान करता है। यह locale-आधारित राउटिंग, सर्वर-साइड संदर्भ और डिक्शनरी प्रबंधन को कॉन्फ़िगर करता है।

  </Tab>
  <Tab label="React Native" value="react-native">

`react-native-intlayer` पैकेज Intlayer को Metro बंडलर के साथ काम करने के लिए प्लगइन्स को एकीकृत करने वाले उपकरण प्रदान करता है।

  </Tab>
  <Tab label="Lit" value="lit">

`lit-intlayer` पैकेज Lit अनुप्रयोगों में Intlayer शब्दकोशों की व्याख्या करने और उनका उपयोग करने के लिए उपकरण और घटक प्रदान करता है।

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer` पैकेज वैनिला JavaScript, HTML या PHP अनुप्रयोगों में Intlayer को एकीकृत करने के लिए उपकरण प्रदान करता है।

  </Tab>
</Tabs>

### बैकएंड फ़्रेमवर्क

<Tabs group="backend">
  <Tab label="Express" value="express">

`express-intlayer` पैकेज का उपयोग Express.js बैकएंड पर Intlayer का उपयोग करने के लिए किया जाता है।

  </Tab>
  <Tab label="Fastify" value="fastify">

`fastify-intlayer` पैकेज Fastify एप्लिकेशनों के लिए एक प्लगइन प्रदान करता है जो internationalization को संभालता है। यह उपयोगकर्ता की locale का पता लगाता है और request ऑब्जेक्ट को सजाता है।

  </Tab>
  <Tab label="Hono" value="hono">

`hono-intlayer` पैकेज अंतर्राष्ट्रीयकरण को संभालने के लिए Hono अनुप्रयोगों के लिए एक मिडलवेयर प्रदान करता है। यह उपयोगकर्ता के लोकेल का पता लगाता है और संदर्भ ऑब्जेक्ट को भरता है।

  </Tab>
  <Tab label="Elysia" value="elysia">

`elysia-intlayer` पैकेज Elysia एप्लिकेशनों के लिए एक प्लगइन प्रदान करता है जो internationalization को संभालता है। यह उपयोगकर्ता की locale का पता लगाता है और route context में एक `intlayer` ऑब्जेक्ट इंजेक्ट करता है।

  </Tab>
  <Tab label="AdonisJS" value="adonis">

`adonis-intlayer` पैकेज AdonisJS अनुप्रयोगों के लिए अंतर्राष्ट्रीयकरण को संभालने के लिए एक मिडलवेयर प्रदान करता है। यह उपयोगकर्ता के लोकेल का पता लगाता है और अनुवाद फ़ंक्शन प्रदान करता है।

  </Tab>
</Tabs>

### संगतता एडेप्टर

संगतता एडेप्टर किसी मौजूदा i18n लाइब्रेरी का API बनाए रखते हैं और उसे Intlayer डिक्शनरी से सर्व करते हैं, ताकि आप अपने कंपोनेंट्स को दोबारा लिखे बिना माइग्रेट कर सकें।

- [संगतता एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- `@intlayer/i18next` पैकेज `i18next` का API (`init`, `t`, `changeLanguage`) उपलब्ध कराता है। [i18next एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/i18next.md) देखें।
- `@intlayer/react-i18next` पैकेज `react-i18next` का API (`useTranslation`, `Trans`, `I18nextProvider`) उपलब्ध कराता है। [react-i18next एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md) देखें।
- `@intlayer/next-i18next` पैकेज `next-i18next` का API (`appWithTranslation`, `serverSideTranslations`, `useTranslation`) उपलब्ध कराता है। [next-i18next एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-i18next.md) देखें।

  </Tab>
  <Tab label="next-intl" value="next-intl">

- `@intlayer/next-intl` पैकेज `next-intl` का API (`useTranslations`, `getTranslations`, `NextIntlClientProvider`) उपलब्ध कराता है। [next-intl एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md) देखें।
- `@intlayer/use-intl` पैकेज `use-intl` का API (`useTranslations`, `useFormatter`, `IntlProvider`) उपलब्ध कराता है। `@intlayer/next-intl` इसी पर आधारित है।

  </Tab>
  <Tab label="react-intl" value="react-intl">

`@intlayer/react-intl` पैकेज `react-intl` का API (`useIntl`, `FormattedMessage`, `IntlProvider`) उपलब्ध कराता है। [react-intl एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-intl.md) देखें।

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

`@intlayer/vue-i18n` पैकेज `vue-i18n` का API (`createI18n`, `useI18n`) उपलब्ध कराता है। [vue-i18n एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/vue-i18n.md) देखें।

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

`@intlayer/nuxtjs-i18n` पैकेज `@nuxtjs/i18n` का API (`useI18n`, `useLocalePath`, `NuxtLinkLocale`) उपलब्ध कराता है। [@nuxtjs/i18n एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/nuxtjs-i18n.md) देखें।

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

`@intlayer/svelte-i18n` पैकेज `svelte-i18n` का API (`_`, `locale`, `format`) उपलब्ध कराता है। [svelte-i18n एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md) देखें।

  </Tab>
  <Tab label="Lingui" value="lingui">

`@intlayer/lingui` पैकेज `Lingui` का API (`useLingui`, `Trans`, `I18nProvider`) उपलब्ध कराता है। [Lingui एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/lingui.md) देखें।

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

`@intlayer/ngx-translate` पैकेज `ngx-translate` का API (`TranslateService`, `TranslatePipe`, `provideTranslateService`) उपलब्ध कराता है। [ngx-translate एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/ngx-translate.md) देखें।

  </Tab>
</Tabs>

### आंतरिक पैकेज

ये पैकेज दूसरे Intlayer पैकेजों को चलाते हैं। आमतौर पर आपको इन्हें खुद इंस्टॉल करने की ज़रूरत नहीं होती।

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

`@intlayer/core` पैकेज मुख्य Intlayer पैकेज है। इसमें अनुवाद और शब्दकोश प्रबंधन कार्य शामिल हैं। `@intlayer/core` मल्टीप्लेटफॉर्म है और अन्य पैकेजों द्वारा शब्दकोशों की व्याख्या करने के लिए उपयोग किया जाता है।

  </Tab>
  <Tab label="@intlayer/cli" value="cli">

`@intlayer/cli` पैकेज एक NPM पैकेज है जिसका उपयोग Intlayer कमांड लाइन इंटरफेस से संबंधित स्क्रिप्ट्स को घोषित करने के लिए किया जाता है। यह सभी Intlayer CLI कमांड्स की एकरूपता सुनिश्चित करता है। यह पैकेज विशेष रूप से [intlayer-cli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer-cli/exports.md) और [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/exports.md) पैकेजों द्वारा उपयोग किया जाता है।

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

`@intlayer/engine` पैकेज सामग्री फ़ाइलों की निगरानी के लिए उपयोग किया जाता है और प्रत्येक संशोधन पर संशोधित शब्दकोश को पुनः उत्पन्न करता है।

  </Tab>
  <Tab label="@intlayer/dictionaries-entry" value="dictionaries-entry">

`@intlayer/dictionaries-entry` पैकेज Intlayer शब्दकोशों का एंट्री पथ लौटाता है: इसके रूट से मर्ज किए गए शब्दकोश, और इसके `/unmerged`, `/remote`, `/dynamic` और `/fetch` सबपाथ से अनमर्ज, रिमोट, डायनामिक और fetch शब्दकोश। चूंकि ब्राउज़र से फ़ाइल सिस्टम की खोज असंभव है, इसलिए Webpack या Rollup जैसे बंडलर्स का उपयोग करके शब्दकोशों का एंट्री पथ प्राप्त करना संभव नहीं है। यह पैकेज और इसके सबपाथ alias किए जाने के लिए डिज़ाइन किए गए हैं, जिससे Vite, Webpack, और Turbopack जैसे विभिन्न बंडलर्स में बंडलिंग अनुकूलन की अनुमति मिलती है।

  </Tab>
  <Tab label="@intlayer/config" value="config">

`@intlayer/config` पैकेज का उपयोग Intlayer सेटिंग्स को कॉन्फ़िगर करने के लिए किया जाता है, जैसे उपलब्ध भाषाएं, Next.js मिडलवेयर पैरामीटर, या एकीकृत संपादक सेटिंग्स।

  </Tab>
  <Tab label="@intlayer/types" value="types">

`@intlayer/types` पैकेज में Intlayer पैकेजों द्वारा साझा किए जाने वाले TypeScript टाइप्स होते हैं।

  </Tab>
  <Tab label="@intlayer/api" value="api">

`@intlayer/api` पैकेज बैकएंड के साथ इंटरैक्ट करने के लिए एक API SDK है।

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

`@intlayer/backend-contract` पैकेज Intlayer बैकएंड API के रूट्स और स्कीमा का वर्णन करता है। इसे बैकएंड, `@intlayer/api` और OpenAPI डॉक्यूमेंटेशन साझा करते हैं।

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

`@intlayer/editor` पैकेज शब्दकोश संपादक से संबंधित उपयोगिताएँ प्रदान करता है। इसमें विशेष रूप से Intlayer संपादक के साथ एक एप्लिकेशन को इंटरफेस करने के लिए API और शब्दकोशों को संचालित करने के लिए उपयोगिताएँ शामिल हैं। यह पैकेज क्रॉस-प्लेटफ़ॉर्म है।

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

`@intlayer/design-system` पैकेज CMS और विज़ुअल एडिटर के बीच UI कंपोनेंट्स साझा करता है। यह `@intlayer/design-system/editor` से React states, contexts और hooks भी प्रदान करता है, जो किसी एप्लिकेशन को विज़ुअल एडिटर से जोड़ते हैं।

  </Tab>
</Tabs>

### Devtools

आपके टर्मिनल, कोड एडिटर, लिंटर और AI एजेंट्स के लिए टूल्स।

<Tabs group="devtools">
  <Tab label="intlayer-cli" value="intlayer-cli">

`intlayer-cli` पैकेज का उपयोग `npx intlayer dictionaries build` कमांड का उपयोग करके शब्दकोश उत्पन्न करने के लिए किया जा सकता है। यदि `intlayer` पहले से इंस्टॉल है, तो CLI स्वचालित रूप से इंस्टॉल हो जाता है और यह पैकेज आवश्यक नहीं है।

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

`@intlayer/mcp` पैकेज एक MCP (मॉडल संदर्भ प्रोटोकॉल) सर्वर प्रदान करता है जो Intlayer इकोसिस्टम के लिए अनुकूलित AI-संचालित IDE सहायता प्रदान करता है। यह स्वचालित रूप से दस्तावेज़ीकरण लोड करता है और Intlayer CLI के साथ एकीकृत होता है।

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

`@intlayer/lsp` पैकेज Intlayer के लिए Language Server Protocol (LSP) सर्वर प्रदान करता है। यह परिभाषा पर जाएं, संदर्भ खोजें, होवर पूर्वावलोकन, शब्दकोश कुंजियों का स्वतः-पूर्ण और निदान चेतावनियों जैसी IDE सुविधाएं लाता है।

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

`eslint-plugin-intlayer` पैकेज अनुवाद न किए गए स्ट्रिंग्स को पकड़ने, शब्दकोश परिभाषाओं को सत्यापित करने और i18n सर्वोत्तम प्रथाओं को लागू करने के लिए ESLint और oxlint नियम प्रदान करता है।

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

`prettier-plugin-intlayer` पैकेज आपकी कंटेंट डिक्लेरेशन फ़ाइलों को फ़ॉर्मेट करता है: यह `t()` के लोकेल, `plural()` की कैटेगरी और `enu()` की शर्तों को क्रम में लगाता है। [Prettier प्लगइन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/prettier.md) देखें।

  </Tab>
</Tabs>

### एक्सटेंशन पैकेज

वैकल्पिक पैकेज जो Intlayer में फ़ीचर जोड़ते हैं या आपके बंडल को ऑप्टिमाइज़ करते हैं।

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

`intlayer-editor` पैकेज का उपयोग विज़ुअल एडिटर का उपयोग करने की अनुमति देने के लिए किया जाता है। यह पैकेज, वैकल्पिक, एप्लिकेशनों में इंस्टॉल किया जा सकता है और इसे `react-intlayer` पैकेज द्वारा उपयोग किया जाएगा।  
यह दो भागों में विभाजित है: सर्वर और क्लाइंट।

क्लाइंट में UI तत्व शामिल हैं जो `react-intlayer` द्वारा उपयोग किए जाएंगे।

सर्वर, जो Express पर आधारित है, विज़ुअल एडिटर अनुरोधों को प्राप्त करने और सामग्री फ़ाइलों को प्रबंधित या संशोधित करने के लिए उपयोग किया जाता है।

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

`@intlayer/ai` पैकेज Intlayer अनुप्रयोगों के लिए SDK क्षमताएं प्रदान करता है, जो स्वचालित अनुवाद और AI-संचालित सामग्री निर्माण को सक्षम बनाता है।

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

`@intlayer/analytics` पैकेज सामग्री इंप्रेशन मेट्रिक्स, पृष्ठ/लोकेल और नोड-स्तरीय विश्लेषण एकत्र करने के लिए उपकरण प्रदान करता है, और सामग्री A/B परीक्षण को सक्षम करता है।

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

`@intlayer/babel` पैकेज Vite और Webpack आधारित एप्लिकेशनों के लिए शब्दकोशों की बंडलिंग को अनुकूलित करने वाले उपकरण प्रदान करता है।

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

`@intlayer/swc` पैकेज Next.js एप्लिकेशनों के लिए शब्दकोशों की बंडलिंग को अनुकूलित करने वाले उपकरण प्रदान करता है।

  </Tab>
  <Tab label="@intlayer/vue-compiler" value="vue-compiler">

`@intlayer/vue-compiler` पैकेज Intlayer कंपाइलर और `extract` कमांड को Vue फ़ाइलें प्रोसेस करने देता है।

  </Tab>
  <Tab label="@intlayer/svelte-compiler" value="svelte-compiler">

`@intlayer/svelte-compiler` पैकेज Intlayer कंपाइलर और `extract` कमांड को Svelte फ़ाइलें प्रोसेस करने देता है।

  </Tab>
</Tabs>

### फ़्रेमवर्क संगतता पैकेज

ये पैकेज Intlayer को आपके बंडलर के साथ इंटीग्रेट करते हैं।

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Intlayer को [Vite बंडलर](https://vite.dev/guide/why.html#why-bundle-for-production) के साथ एकीकृत करने के लिए Vite प्लगइन के साथ-साथ उपयोगकर्ता की पसंदीदा लोकेल का पता लगाने, कुकीज़ प्रबंधन, और URL रीडायरेक्शन को संभालने के लिए मिडलवेयर शामिल करता है।

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

`@intlayer/webpack` पैकेज का उपयोग Webpack आधारित एप्लिकेशन को Intlayer के साथ काम करने के लिए Webpack कॉन्फ़िगरेशन प्रदान करने के लिए किया जाता है। यह पैकेज एक मौजूदा Webpack एप्लिकेशन में जोड़ने के लिए एक प्लगइन भी प्रदान करता है।

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

`react-scripts-intlayer` कमांड और प्लगइन्स शामिल करता है जो Create React App आधारित एप्लिकेशन के साथ Intlayer को एकीकृत करने के लिए हैं। ये प्लगइन्स [craco](https://craco.js.org/) पर आधारित हैं और [Webpack](https://webpack.js.org/) बंडलर के लिए अतिरिक्त कॉन्फ़िगरेशन शामिल करते हैं।

  </Tab>
</Tabs>

### प्लगइन्स

प्लगइन्स आपकी कॉन्फ़िगरेशन फ़ाइल के `plugins` फ़ील्ड में जोड़े जाते हैं।

<Tabs group="plugins">
  <Tab label="@intlayer/sync-json-plugin" value="sync-json-plugin">

`@intlayer/sync-json-plugin` पैकेज आपकी JSON अनुवाद फ़ाइलों को Intlayer डिक्शनरी के साथ सिंक रखता है। [sync JSON प्लगइन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) देखें।

  </Tab>
  <Tab label="@intlayer/sync-po-plugin" value="sync-po-plugin">

`@intlayer/sync-po-plugin` पैकेज gettext `.po` फ़ाइलों के लिए यही काम करता है। [sync PO प्लगइन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) देखें।

  </Tab>
</Tabs>

## हमारी स्मार्ट डाक्यूमेंटेशन के साथ चैट करें

- [हमारी स्मार्ट डाक्यूमेंटेशन से अपने सवाल पूछें](https://intlayer.org/doc/chat)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="शब्दकोश कब बनाए जाते हैं: बिल्ड समय पर या रनटाइम पर?">

बिल्ड समय पर। Intlayer प्लगइन `.content.ts` फ़ाइलों को स्कैन करता है, उन्हें अनुकूलित शब्दकोशों में संकलित करता है, और उन्हें `.intlayer` फ़ोल्डर में लिखता है। विकास परिवेश में, जब भी आप फ़ाइल सहेजते हैं तो यह प्रक्रिया स्वचालित रूप से चलती है।

</Question>
<Question title="i18n मेरे बंडल आकार को कितना बढ़ाता है?">

नेमस्पेस-आधारित सेटअपों की तुलना में बहुत कम, क्योंकि एक पृष्ठ कभी भी उस कैटलॉग को डाउनलोड नहीं करता है जिसे वह रेंडर नहीं करता है। सर्वर पर रेंडर किया गया मार्कअप सर्वर पर ही अपनी सामग्री को हल करता है, और बिल्ड-टाइम कंपाइलर `useIntlayer` कॉल को घटक द्वारा उपयोग की जाने वाली सटीक शब्दकोश प्रविष्टियों से बदल देता है, इसलिए अप्रयुक्त कुंजियों और भाषाओं को हटा दिया जाता है। [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) शेष को प्रति लोकेल विभाजित करते हैं। पारंपरिक विकल्पों की तुलना में, Intlayer बंडल और पृष्ठ आकार को 50% तक कम करता है। [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) और [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) देखें।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

</Question>
<Question title="क्या मैं अपने घटकों को फिर से लिखे बिना i18next, next-intl या react-i18next से माइग्रेट कर सकता हूँ?">

हाँ, और इसके दो रास्ते हैं। आप [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md) या [next-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md) के साथ सामग्री को धीरे-धीरे स्थानांतरित कर सकते हैं। या आप अपने वर्तमान API को पूरी तरह से बनाए रख सकते हैं: [संगतता एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` और `Lingui` के समान API प्रदान करते हैं, लेकिन Intlayer शब्दकोशों द्वारा संचालित होते हैं, जिससे केवल आयात बदलते हैं और घटक कोड समान रहता है।

- [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)
- [next-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md)
- [संगतता एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON translation files को रख सकता हूं?">

हाँ। [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) आपकी `/messages/{locale}/{namespace}.json` फ़ाइलों को सत्य का स्रोत बनाए रखता है और दोनों दिशाओं में उनसे Intlayer dictionaries बनाता है। [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) gettext catalogs के लिए भी ऐसा ही करता है, और [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) आपको locales को एक फ़ाइल में समूहीकृत करने के बजाय भाषा के अनुसार content को विभाजित करने देते हैं।

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

</Question>
<Question title="क्या मुझे अपनी content को key by key move करना होगा?">

नहीं। `npx intlayer extract` चलाएं और Intlayer आपकी source files को पढ़ता है, user facing strings को निकालता है और प्रत्येक के बगल में एक `.content` file लिखता है, इसलिए आप strings को एक catalog में एक-एक करके कॉपी करने के बजाय एक diff की समीक्षा करते हैं। [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) देखें।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

पूरी तरह से स्वचालित वर्कफ़्लो के लिए, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) JSX, TSX, Vue और Svelte कोड पर निर्माण समय के दौरान भी यही करता है, प्रत्येक परिवर्तन पर शब्दकोश उत्पन्न करता है जिससे कुंजियों को मैन्युअल रूप से बनाए रखने की आवश्यकता समाप्त हो जाती है।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: `useIntlayer` कुंजी से उसे घोषित करने वाली सामग्री फ़ाइल पर जाएं, घटकों से सामग्री निकालें, और कमांड पैलेट या Intlayer टैब से build, fill, test, push और pull चलाएं।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: LSP का समर्थन करने वाले किसी भी संपादक में समान सुविधा, परिभाषा पर जाएं, अनुवादित मान का पूर्वावलोकन देखें, और कुंजी पूर्णता प्राप्त करें। `i18next`, `react-i18next`, `next-intl` और `use-intl` कॉल का भी समर्थन करता है।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code और ChatGPT के लिए Intlayer दस्तावेज़ और CLI प्रदान करता है।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: केंद्रित कौशल जैसे `intlayer-config`, `intlayer-cli` और `intlayer-content`।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` नियम हार्डकोडेड स्ट्रिंग्स को चिह्नित करता है।

</Question>
<Question title=".intlayer फ़ोल्डर क्या है और क्या मुझे इसे git में कमिट करना चाहिए?">

यह फ़ोल्डर जनरेट किया गया आउटपुट है: संकलित शब्दकोश और जनरेट किए गए TypeScript प्रकार। यह पूरी तरह से आपकी सामग्री फ़ाइलों से उत्पन्न होता है, इसलिए इसे `.gitignore` में जोड़ा जाना चाहिए और CI/CD में `intlayer build` कमांड के माध्यम से पुनः बनाया जाना चाहिए।

</Question>
<Question title="सक्रिय लोकेल कैसे निर्धारित किया जाता है?">

`routing.storage` में सूचीबद्ध स्रोतों से, क्रम में: URL उपसर्ग जब `routing.mode` उसका उपयोग करता है, फिर कुकी, फिर `Accept-Language` हेडर, और फिर आपकी डिफ़ॉल्ट लोकेल। उपयोगकर्ता द्वारा स्पष्ट रूप से चुनी गई लोकेल सहेज ली जाती है, इसलिए वह अगली विज़िट में भी बनी रहती है। [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="स्थानीय और दूरस्थ (remote) शब्दकोशों में क्या अंतर है?">

एक स्थानीय शब्दकोश आपके कोडबेस में घोषित किया जाता है और आपके एप्लिकेशन के साथ संकलित किया जाता है। एक रिमोट शब्दकोश [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_CMS.md) में प्रबंधित किया जाता है और रनटाइम पर हल किया जाता है, इसलिए यह बिना डिप्लॉयमेंट के बदल सकता है। दोनों को एक ही हुक्स के माध्यम से पढ़ा जाता है, और जब रिमोट सामग्री उपलब्ध नहीं होती तो वह स्थानीय घोषणा पर वापस आ जाती है।

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_CMS.md)

</Question>
<Question title="क्या Intlayer TypeScript के बिना काम करता है?">

हाँ। सामग्री फ़ाइलें TypeScript, JavaScript, ESM, CommonJS, या JSON में लिखी जा सकती हैं। हालाँकि, TypeScript आपके संपादक में स्वचालित प्रकार-जांच और कुंजी पूर्णता के लाभों को अनलॉक करता है।

</Question>
<Question title="सर्वर रेंडरिंग और क्लाइंट रेंडरिंग समान सामग्री को कैसे साझा करते हैं?">

सर्वर सीधे सर्वर-रेंडर किए गए घटकों की सामग्री को हल करता है, इसलिए उन घटकों के लिए क्लाइंट को कोई शब्दकोश नहीं भेजा जाता है। क्लाइंट घटक केवल ब्राउज़र में अन्तरक्रियाशीलता के लिए आवश्यक शब्दकोश प्राप्त करते हैं।

</Question>
<Question title="Intlayer भाषा-संबंधी हाइड्रेशन बेमेल त्रुटियों (hydration mismatch) से कैसे बचता है?">

भाषा सर्वर पर एक बार तय की जाती है और क्लाइंट प्रदाता को दी जाती है, बजाय इसके कि इसे ब्राउज़र में फिर से खोजा जाए, जिससे सर्वर और क्लाइंट HTML आउटपुट पूरी तरह मेल खाते हैं।

</Question>
<Question title="क्या मैं Intlayer को global provider के बिना उपयोग कर सकता हूँ?">

हाँ। `getIntlayer` और `getDictionary` साधारण functions हैं जिन्हें किसी provider की ज़रूरत नहीं होती, और `useIntlayer` भी provider के बाहर काम करता है। जब कोई locale नहीं दिया जाता, तो ये server पर वर्तमान request का locale resolve करते हैं (Express, Fastify, Hono, AdonisJS, Elysia, Remix और Astro के Intlayer middleware, या React Server Components में `IntlayerProvider` के माध्यम से), फिर आपके locale switcher द्वारा browser में संग्रहीत locale, फिर `defaultLocale`। `await` के साथ, `getIntlayer` request के locale की प्रतीक्षा भी कर सकता है जब वह केवल asynchronous रूप से पढ़ा जा सके, जैसे Next.js के `headers()` और `cookies()`। हर request अपनी cookies और headers resolve करती है, इसलिए एक साथ आने वाले users कभी locale साझा नहीं करते। देखें [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getIntlayer.md)।

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getIntlayer.md)

अंतर reactivity और rendering cost का है, content का नहीं:

- **provider के साथ**, locale framework की state में रहता है। हर `useIntlayer` उसे subscribe करता है, इसलिए locale बदलने पर components बिना reload के वहीं re-render होते हैं। server-rendered page पर, provider client को वही locale देता है जो server ने render किया, इसलिए markup हमेशा मेल खाता है। इसकी कीमत है bundle में provider का code और हर बदलाव पर उसके consumers का re-render।
- **provider के बिना**, एक read एक memoized function call है: कोई context lookup नहीं, कोई subscription नहीं, और एक ही `key + locale` के लिए वही object लौटता है। locale बदलने पर कुछ भी re-render नहीं होता: नया locale अगले call पर दिखता है, आमतौर पर navigation या reload के बाद। संग्रहीत locale एक बार पढ़ा जाता है और अगले बदलाव तक cache रहता है, जो पहले से Intlayer वाले bundle में लगभग 100 bytes (gzip) जोड़ता है। समझौता उन server-rendered pages पर है जो किसी request integration के बाहर हैं: server `defaultLocale` render करता है जबकि browser संग्रहीत locale पढ़ता है, जिससे hydration mismatch हो सकता है।

उन interactive apps के लिए provider रखें जो locale वहीं बदलते हैं या server पर render करते हैं। backends, scripts, URL से locale लेने वाले static pages (उसे स्पष्ट रूप से पास करें), या content को एक बार पढ़ने वाले code के लिए provider के बिना काम करें।

</Question>
<Question title="अनुवाद जोड़ते समय क्या मुझे फिर से रीबिल्ड करने की आवश्यकता है?">

डेवलपमेंट में नहीं: प्लगइन आपकी सामग्री फ़ाइलों की निगरानी करता है और सहेजने पर प्रभावित शब्दकोशों को फिर से बनाता है। प्रोडक्शन में शब्दकोश बिल्ड का हिस्सा होते हैं, जब तक कि सामग्री रिमोट न हो, उस स्थिति में [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_CMS.md) और [लाइव सिंक](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/live.md) बिना डिप्लॉयमेंट के बदलाव लागू करते हैं।

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_CMS.md)
- [लाइव सिंक](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/live.md)

</Question>

</FAQ>

---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "AI कोडिंग एजेंट के लिए Intlayer Agent Skills"
description: "अपने AI कोडिंग एजेंट को Intlayer skills दें: कंटेंट, मेटाडेटा, साइटमैप और server actions के लिए सेटअप गाइड।"
keywords:
  - Intlayer
  - Agent Skills
  - AI एजेंट
  - Internationalization
  - डॉक्यूमेंटेशन
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# Agent Skills

## सेटअप

### CLI का उपयोग करके

`intlayer init skills` Agent Skills सेटअप करने का सबसे आसान तरीका है। यह आपके वातावरण का पता लगाता है और आपके प्लेटफ़ॉर्म के लिए ज़रूरी कॉन्फ़िगरेशन फ़ाइलें इंस्टॉल करता है।

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Vercel Skill SDK का उपयोग करके

```bash
npx skills add aymericzip/intlayer-skills
```

### VS Code एक्सटेंशन का उपयोग करके

1. कमांड पैलेट खोलें (Ctrl+Shift+P या Cmd+Shift+P)।
2. `Intlayer: Setup AI Agent Skills` टाइप करें।
3. उस प्लेटफ़ॉर्म को चुनें जिसका आप उपयोग करते हैं (उदा. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, आदि)।
4. वे Agent Skills चुनें जिन्हें आप इंस्टॉल करना चाहते हैं (उदा. `Next.js`, `React`, `Content`, `Compiler`, `Configuration`)।
5. Enter दबाएं।

## Agent Skills सूची

**intlayer-config**

- एजेंट को आपके प्रोजेक्ट की i18n सेटिंग्स सिखाता है, ताकि वह लोकेल, रूटिंग पैटर्न और फ़ॉलबैक रणनीतियाँ सटीक रूप से कॉन्फ़िगर कर सके।

**intlayer-cli**

- एजेंट को कमांड लाइन से खुद अनुवाद प्रबंधित करने देता है: गायब अनुवादों का ऑडिट, डिक्शनरी बिल्ड और कंटेंट सिंक।

**intlayer-angular**

- एजेंट को Angular की सर्वोत्तम प्रथाओं के अनुसार रिएक्टिव i18n पैटर्न और signals लागू करना सिखाता है।

**intlayer-astro**

- सर्वर-साइड अनुवाद और Astro के विशिष्ट स्थानीयकृत रूटिंग पैटर्न को कवर करता है।

**intlayer-content**

- एजेंट को प्लुरलाइज़ेशन, कंडीशन और markdown जैसे कंटेंट नोड्स से समृद्ध, डायनामिक, स्थानीयकृत डिक्शनरी बनाना सिखाता है।

**intlayer-next-js**

- Next.js के Server और Client components में i18n को SEO ऑप्टिमाइज़ेशन और स्थानीयकृत रूटिंग के साथ कवर करता है।

**intlayer-react**

- किसी भी React-आधारित वातावरण में डिक्लेरेटिव i18n components और hooks को कवर करता है।

**intlayer-preact**

- एजेंट को `useIntlayer` hook के साथ हल्के, स्थानीयकृत Preact components लिखना सिखाता है।

**intlayer-solid**

- उच्च प्रदर्शन वाले स्थानीयकृत कंटेंट के लिए SolidJS की फ़ाइन-ग्रेन्ड रिएक्टिविटी का उपयोग करता है।

**intlayer-svelte**

- एजेंट को Svelte और SvelteKit ऐप्स में रिएक्टिव, टाइप-सेफ़ स्थानीयकृत कंटेंट के लिए Svelte stores और idiomatic सिंटैक्स का उपयोग सिखाता है।

**intlayer-remote-content**

- एजेंट को रिमोट कंटेंट इंटीग्रेट और प्रबंधित करने देता है, जिसमें Intlayer Studio के ज़रिए लाइव सिंक और रिमोट अनुवाद शामिल हैं।

**intlayer-usage**

- एजेंट को i18n के लिए सबसे कुशल प्रोजेक्ट संरचना और कंटेंट डिक्लेरेशन वर्कफ़्लो सिखाता है।

**intlayer-vue**

- स्थानीयकृत वेब ऐप्स के लिए Composables और Nuxt सपोर्ट सहित Vue पैटर्न को कवर करता है।

**intlayer-compiler**

- एजेंट अनुवाद योग्य strings सीधे आपके कोड में लिखता है: कंटेंट अपने आप निकाला जाता है, बिना मैन्युअल डिक्शनरी फ़ाइलों के।

**intlayer-bundle-optimization**

- एजेंट को `build.purge` से डिक्शनरी के इस्तेमाल न होने वाले फ़ील्ड हटाकर, `build.minify` से कुंजियाँ छोटी करके और `importMode` से डिक्शनरी लोड करने का तरीका चुनकर बंडल का आकार घटाना सिखाता है।

**intlayer-dynamic-dictionaries**

- एजेंट को कई कंटेंट फ़ाइलों को एक ही डिक्शनरी कुंजी के तहत रखना और `useIntlayer` में `item` से कलेक्शन का कोई आइटम या `variant` से कंटेंट का कोई वेरिएंट चुनना सिखाता है।

**intlayer-lit**

- एजेंट को `useIntlayer` और `useLocale` ReactiveControllers के साथ Lit वेब कंपोनेंट्स का अनुवाद करना सिखाता है।

**intlayer-vanilla**

- एजेंट को `vanilla-intlayer` के साथ, bundler के साथ या उसके बिना, सादे JavaScript / TypeScript पेजों को स्थानीयकृत करने में सक्षम बनाता है।

**intlayer-remix**

- एजेंट को Remix 3 राउटर middleware और अनुरोध-स्कोप वाले `useIntlayer` / `useLocale` हुक प्रदान करता है।

**intlayer-backend**

- एजेंट को एक साझा middleware + `t` / `getIntlayer` पैटर्न के माध्यम से Express, Fastify, Hono, NestJS, AdonisJS और Elysia में सर्वर प्रतिक्रियाओं का अनुवाद करने में सक्षम बनाता है।

**intlayer-dev-tools**

- एजेंट को आपके कोड के आसपास Intlayer टूलिंग सेट करने देता है: हार्डकोडेड स्ट्रिंग्स के लिए ESLint नियम, Language Server, VS Code और Chrome एक्सटेंशन, MCP सर्वर और CI/CD अनुवाद जाँच।

**intlayer-markdown**

- एजेंट को Markdown सामग्री (`md()`, `.content.md` फ़ाइलें, बाहरी फ़ाइलें) घोषित करना और उसे MDX कंपोनेंट्स, एक ग्लोबल `MarkdownProvider`, Suspense और सर्वर-साइड पार्सिंग के साथ रेंडर करना सिखाता है।

**intlayer-compat**

- एजेंट को मूल API बनाए रखने वाले compat एडेप्टर्स के साथ i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n या Lingui से माइग्रेट करने में मार्गदर्शन करता है, ताकि अनुवाद कॉल्स को दोबारा लिखने की आवश्यकता न हो।

**intlayer-database**

- एजेंट को Zod में बहुभाषी टेबल परिभाषित करना, `@intlayer/db` से डेटा पढ़ना और लिखना, Auto Fill से अनुवाद कराना और उपयोगकर्ताओं को ब्राउज़र से अपने रिकॉर्ड बदलने की सुविधा देना सिखाता है।

**intlayer-analytics**

- एजेंट को `@intlayer/analytics` से पेज व्यू और दिखाए गए कंटेंट को ट्रैक करना, `useTracker` से goals ट्रैक करना और हर वेरिएंट के A/B टेस्ट नतीजे पढ़ना सिखाता है।

**intlayer-feature-flags**

- एजेंट को `intlayer.config.ts` में टाइप के साथ फ़ीचर फ़्लैग घोषित करना, हर फ़्रेमवर्क में `useFlag` या `getFlag` से उनकी वैल्यू पढ़ना और दोबारा बिल्ड किए बिना Live Content के ज़रिए Studio से उनकी वैल्यू बदलना सिखाता है।

**intlayer-ab-testing**

- एजेंट को कंटेंट या कोड पर A/B टेस्ट चलाना सिखाता है: एक्सपेरिमेंट घोषित करना, हर ग्रुप के लिए एक वेरिएंट लिखना, विज़िटर चुनना, लक्ष्य ट्रैक करना और टेस्ट समाप्त करना।

**intlayer-live-content**

- एजेंट को `intlayer live` सेट अप, डिप्लॉय और डीबग करना सिखाता है, ताकि Studio के बदलाव दोबारा बिल्ड किए बिना चल रहे ऐप तक पहुँचें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="कौन से AI coding agents Intlayer Agent Skills का इस्तेमाल कर सकते हैं?">

`intlayer init skills` Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro और अन्य को support करती है। संभव होने पर यह आपका platform खुद detect कर लेती है। वरना, उसका नाम खुद दें:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Intlayer skills मेरे project में कहाँ install होती हैं?">

हर skill एक folder होती है जिसमें एक `SKILL.md` file होती है, और इसे आपके agent की skills directory में रखा जाता है: Claude Code के लिए `.claude/skills`, Cursor के लिए `.cursor/skills`, Windsurf के लिए `.windsurf/skills`, GitHub Copilot के लिए `.github/skills`। अगर आप चाहते हैं कि आपकी team के agents एक ही instructions follow करें, तो इन्हें commit करें।

</Question>

<Question title="Intlayer upgrade करने के बाद Intlayer Agent Skills कैसे update करें?">

`npx intlayer upgrade` चलाएँ। package और configuration migration के साथ, यह आपके project और उसके workspaces में पहले से install की गई Intlayer skills को भी refresh करता है। पहली बार में न चुनी गई skills जोड़ने के लिए आप `npx intlayer init skills` दोबारा भी चला सकते हैं। [upgrade command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/upgrade.md) देखें।

</Question>

</FAQ>

---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: प्रोजेक्ट में Intlayer सेट करें"
description: "किसी मौजूदा प्रोजेक्ट में Intlayer जोड़ने के लिए intlayer init चलाएँ: यह आपका फ़्रेमवर्क या मौजूदा i18n लाइब्रेरी पहचानता है, पैकेज इंस्टॉल करता है, कॉन्फ़िगरेशन लिखता है और आपका बंडलर जोड़ता है।"
keywords:
  - प्रारंभ
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci GitLab CI, Bitbucket Pipelines और Codeberg के pipelines बनाता है"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`compiler.output` और sync plugins के बजाय content rules लिखें"
  - version: 9.12.1
    date: 2026-12-18
    changes: "init editor जोड़ा गया। init database जोड़ा गया। init analytics जोड़ा गया"
  - version: 9.11.0
    date: 2026-12-09
    changes: "फ्रेमवर्क सेटअप, i18n लाइब्रेरी पहचान, इंटरैक्टिव सवाल और init repository का दस्तावेज़ीकरण"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init अब lint / Prettier प्लगइन भी रजिस्टर करता है; init ai जोड़ा गया; TanStack रूट्स में .content फ़ाइलें अनदेखी की जाती हैं"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init अब केवल पैकेज इंस्टॉल करता है और फ़्रेमवर्क सेट करता है; हर चरण के लिए अलग सब-कमांड; टर्मिनल के बिना --interactive विफल होता है"
  - version: 9.5.6
    date: 2026-09-21
    changes: "init infra सब-कमांड जोड़ें"
  - version: 8.6.4
    date: 2026-03-31
    changes: "--no-gitignore विकल्प जोड़ा गया"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init कमांड जोड़ा गया"
author: aymericzip
---

# Intlayer प्रारंभ करें

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` किसी मौजूदा प्रोजेक्ट में Intlayer जोड़ता है। यह आपका फ़्रेमवर्क, पैकेज मैनेजर और वह i18n लाइब्रेरी पहचानता है जो आप पहले से इस्तेमाल कर रहे हैं, फिर पैकेज इंस्टॉल करता है और आपके लिए सेटअप लिखता है। इसके बाद, अपना कंटेंट डिक्लेयर करने के लिए अपने फ़्रेमवर्क की गाइड फ़ॉलो करें।

बाकी सब कुछ (AI अनुवाद, CI workflows, एजेंट skills, MCP सर्वर, एडिटर टूल, Studio, विज़ुअल एडिटर, एनालिटिक्स, डेटाबेस, इंफ्रास्ट्रक्चर) वैकल्पिक है: इसे [`--interactive` की चेकलिस्ट](#इंटरैक्टिव-मोड) से चुनें, या इसका [अलग सबकमांड](#एक-एक-स्टेप-में-सेटअप) चलाएँ।

## विषय सूची

<TOC/>

## यह क्या करता है

प्रोजेक्ट रूट से चलाने पर, `intlayer init`:

1. आपके stack के लिए **पैकेज इंस्टॉल करता है** (जैसे `intlayer`, `react-intlayer`, `vite-intlayer`) और पुराने Intlayer पैकेज अपडेट करता है।
2. **कॉन्फ़िगरेशन फ़ाइल बनाता है**: `intlayer.config.ts`, या JavaScript प्रोजेक्ट में `intlayer.config.mjs`। मौजूदा कॉन्फ़िगरेशन फ़ाइल कभी ओवरराइट नहीं होती।
3. **TypeScript कॉन्फ़िगर करता है**: Intlayer के टाइप (`.intlayer/**/*.ts`) हर `tsconfig.json` में जोड़ता है।
4. **`.gitignore` अपडेट करता है**: जनरेट किया गया `.intlayer` फ़ोल्डर मौजूदा फ़ाइल में जोड़ता है (`--no-gitignore` से छोड़ें)।
5. **आपका फ़्रेमवर्क जोड़ता है**, [नीचे दी गई तालिका](#फ़्रेमवर्क-सेटअप) देखें।
6. **lint और फ़ॉर्मैटिंग प्लगइन रजिस्टर करता है**: अगर प्रोजेक्ट ESLint (9+) या oxlint से lint करता है, या Prettier से फ़ॉर्मैट करता है, तो यह `eslint-plugin-intlayer` / `prettier-plugin-intlayer` इंस्टॉल करके आपके कॉन्फ़िगरेशन में जोड़ता है। जिस कॉन्फ़िगरेशन को यह सुरक्षित रूप से नहीं बदल सकता, उसके लिए पेस्ट करने वाला snippet दिखाता है।

जनरेट किया गया कॉन्फ़िगरेशन सिर्फ़ अंग्रेज़ी, या मिलने वाली JSON message फ़ाइलों के locales डिक्लेयर करता है। अपने locales `internationalization.locales` में जोड़ें ([कॉन्फ़िगरेशन रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md))।

### फ़्रेमवर्क सेटअप

| फ़्रेमवर्क                                                                        | `init` क्या बदलता है                                                                                                                                                                       |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                            | `next.config.ts` को `withIntlayer()` से रैप करता है, `proxy.ts` बनाता है (Next.js 16 से पहले `middleware.ts`), आपके पेज `app/[locale]` में ले जाता है और रूट layout को `IntlayerProvider` से रैप करता है |
| Next.js Pages Router                                                          | `next.config.ts` को `withIntlayer()` से रैप करता है                                                                                                                                         |
| TanStack Start (React)                                                        | `vite.config.ts` में `intlayer()` जोड़ता है, `routes/` में `.content` फ़ाइलों को अनदेखा करता है, आपके routes `{-$locale}` में ले जाता है और रूट डॉक्यूमेंट को `IntlayerProvider` से रैप करता है                 |
| Vite ऐप्स (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | `vite.config.ts` में `intlayer()` प्लगइन जोड़ता है, और TanStack Router के साथ `routes/` में `.content` फ़ाइलों को अनदेखा करता है                                                                     |
| Nuxt                                                                          | `nuxt.config.ts` में `nuxt-intlayer` मॉड्यूल जोड़ता है                                                                                                                                         |
| Astro                                                                         | `astro.config.mjs` में `intlayer()` इंटीग्रेशन जोड़ता है                                                                                                                                        |
| React Native / Expo                                                           | `metro.config.js` में Intlayer Metro प्लगइन जोड़ता है, या फ़ाइल बनाता है                                                                                                                        |
| Express, Fastify, Hono, Elysia, NestJS (Express पर)                           | आपके सर्वर की entry फ़ाइल में Intlayer middleware रजिस्टर करता है                                                                                                                               |

- पेज और routes किसी locale सेगमेंट के नीचे तभी जाते हैं जब locale URL का हिस्सा हो (`prefix-no-default` या `prefix-all` [routing](#विकल्प))।
- जो कोड सुरक्षित रूप से बदला नहीं जा सकता, वह जैसा है वैसा रहता है: कमांड बताता है कि हाथ से क्या जोड़ना है।
- `--no-framework-setup` प्रोजेक्ट सेटअप छोड़ देता है: कॉन्फ़िग फ़ाइल, `tsconfig.json`, `.gitignore` और फ़्रेमवर्क फ़ाइलें।

### किसी दूसरी i18n लाइब्रेरी से माइग्रेट करना

अगर प्रोजेक्ट पहले से कोई i18n लाइब्रेरी इस्तेमाल करता है (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), तो `init` उसके पीछे Intlayer जोड़ता है:

- मेल खाता `@intlayer/*` compat adapter इंस्टॉल करता है
- मूल लाइब्रेरी को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- मिले हुए locales और आपकी message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है, जैसे `{ format: 'next-intl' }`
- adapter प्लगइन को `vite.config.ts`, `astro.config.mjs`, `next.config.ts` या `nuxt.config.ts` में जोड़ता है
- आपके routes, providers और layouts को नहीं छूता

आपकी अनुवाद कॉल पहले की तरह काम करती रहती हैं। हर लाइब्रेरी के लिए [माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration.md) देखें।

## इंटरैक्टिव मोड

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) से आप चुन सकते हैं कि क्या सेट अप करना है:

1. **सेटअप स्टेप्स की चेकलिस्ट**, GitHub App, Chrome एक्सटेंशन, विज़ुअल एडिटर, एनालिटिक्स, डेटाबेस और इंफ्रास्ट्रक्चर को छोड़कर सभी पहले से चुने हुए (lint और Prettier तभी जब प्रोजेक्ट उन्हें पहले से इस्तेमाल करता हो):
   - **Codebase**: पैकेज, प्रोजेक्ट सेटअप, AI अनुवाद, CI pipelines, GitHub App
   - **DevTools**: VS Code एक्सटेंशन, lint नियम, Prettier प्लगइन, Chrome एक्सटेंशन
   - **कोडिंग असिस्टेंट**: AI skills, MCP सर्वर, एडिटर LSP
   - **Studio**: Studio लॉगिन, लोकल विज़ुअल एडिटर, एनालिटिक्स, डेटाबेस, git रिपॉज़िटरी, इंफ्रास्ट्रक्चर (डेस्कटॉप ऐप या self-hosting)
2. वेब ऐप्स का **locale routing**, `--routing` की तरह।
3. **आप अपना कंटेंट कैसे डिक्लेयर करते हैं**, `--content` की तरह: लेआउट, उसका फ़ॉर्मैट और, JSON कैटलॉग के लिए, मैसेज सिंटैक्स।

किसी मौजूदा i18n लाइब्रेरी के मिलने पर routing और कंटेंट के सवाल छोड़ दिए जाते हैं, क्योंकि वह अपना routing और अपने कैटलॉग रखती है।

`--interactive` को टर्मिनल चाहिए। इसके बिना (AI एजेंट, CI job) कमांड फ़ेल हो जाता है और उसकी जगह चलाने के लिए [सबकमांड](#एक-एक-स्टेप-में-सेटअप) दिखाता है।

## विकल्प

- `--project-root [projectRoot]`: प्रोजेक्ट रूट। डिफ़ॉल्ट रूप से, वर्किंग डायरेक्टरी से शुरू करके `package.json` वाला सबसे नज़दीकी फ़ोल्डर।
- `-i, --interactive`: चेकलिस्ट से सेटअप स्टेप्स चुनें, [इंटरैक्टिव मोड](#इंटरैक्टिव-मोड) देखें।
- `--routing <routing>`: आपके URL में locale कैसे दिखता है:
  - `prefix-no-default` (डिफ़ॉल्ट): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, locale किसी cookie या header से आता है
  - `search-params`: `/about?locale=fr`
  - `none`: न proxy न locale सेगमेंट, locale आप खुद संभालते हैं
- `--content <layout>`: आप अपना कंटेंट कैसे डिक्लेयर करते हैं:
  - `multilingual`: component के बगल में `{fileName}.content.{ts,json}`, सभी locales एक फ़ाइल में (`ts` के लिए डिफ़ॉल्ट, `json` के लिए एक content rule)
  - `per-locale`: component के बगल में `{fileName}.{locale}.content.{ts,json}` (एक content rule जोड़ता है)
  - `centralized`: हर locale के लिए एक `/locales/{locale}.{json,po}` फ़ाइल (एक content rule जोड़ता है)
  - `namespaces`: `/locales/{locale}/{namespace}.{json,po}` फ़ाइलें (एक content rule जोड़ता है)
- `--content-format <format>`: `--content` के साथ। `multilingual` / `per-locale` के लिए `ts` या `json`, `centralized` / `namespaces` के लिए `json` या `po`। डिफ़ॉल्ट पहला है।
- `--message-format <format>`: JSON में `--content centralized` या `namespaces` के साथ। फ़ाइलों का message syntax, rule के `format` में लिखा जाता है: `icu` (डिफ़ॉल्ट), `i18next`, `vue-i18n` या `intlayer`।
- `--no-gitignore`: `.intlayer` को `.gitignore` में न जोड़ें।
- `--no-framework-setup`: प्रोजेक्ट सेटअप छोड़ें।
- `--no-eslint`: Intlayer lint नियम चालू न करें।
- `--no-prettier`: Intlayer Prettier प्लगइन न जोड़ें।
- `--no-github-actions`: `--interactive` के साथ, CI pipelines कभी न बनाएँ, भले ही वे चुने गए हों।

## एक-एक स्टेप में सेटअप

`--interactive` चेकलिस्ट के हर स्टेप का अपना सबकमांड है। जब उनकी वैल्यू flags के रूप में दी जाती हैं तो वे कोई सवाल नहीं पूछते, इसलिए आप उन्हें किसी AI एजेंट या CI job से चला सकते हैं (`studio` और `repository` फिर भी आपके ब्राउज़र का इंतज़ार करते हैं)।

| कमांड                                                                           | क्या सेट अप करता है                                                                                                                                                                           |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayer init packages`                                                       | छूटे हुए Intlayer पैकेज इंस्टॉल करता है और पुराने अपडेट करता है                                                                                                                                        |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | कॉन्फ़िगरेशन फ़ाइल, TypeScript, `.gitignore` और [फ़्रेमवर्क सेटअप](#फ़्रेमवर्क-सेटअप)                                                                                                                    |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | AI प्रोवाइडर का SDK इंस्टॉल करता है, उसके मॉडल दिखाता है और API key को `.env` में सेव करता है                                                                                                        |
| `intlayer init ci [--provider <provider>]`                                     | `github`, `gitlab`, `bitbucket` या `codeberg` के लिए `fill` और `test` pipelines। डिफ़ॉल्ट आपके `origin` remote का host है                                                                       |
| `intlayer init github-app`                                                     | [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/github_app.md) का इंस्टॉलेशन पेज खोलता है, जो वही pipelines एक pull request में जोड़ता है। केवल GitHub repositories के लिए |
| `intlayer init vscode-extension`                                               | `.vscode/extensions.json` में Intlayer एक्सटेंशन की सिफ़ारिश करता है                                                                                                                              |
| `intlayer init lsp`                                                            | `.vscode/settings.json` में Intlayer language server                                                                                                                                         |
| `intlayer init eslint`                                                         | Intlayer lint नियम (ESLint / oxlint), अगर प्रोजेक्ट पहले से lint करता है                                                                                                                         |
| `intlayer init prettier`                                                       | Intlayer Prettier प्लगइन, अगर प्रोजेक्ट पहले से Prettier से फ़ॉर्मैट करता है                                                                                                                          |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | AI एजेंट skills के रूप में Intlayer डॉक्यूमेंटेशन                                                                                                                                                     |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Intlayer MCP सर्वर                                                                                                                                                                          |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Intlayer ब्राउज़र एक्सटेंशन का स्टोर पेज खोलता है                                                                                                                                                  |
| `intlayer init studio`                                                         | आपके ब्राउज़र से Intlayer Studio में लॉगिन करता है और क्रेडेंशियल `.env` में सेव करता है                                                                                                                  |
| `intlayer init editor`                                                         | `intlayer-editor` को dev dependency के रूप में इंस्टॉल करता है और कॉन्फ़िगरेशन में एडिटर चालू करता है                                                                                                    |
| `intlayer init analytics`                                                      | `@intlayer/analytics` इंस्टॉल करता है, ताकि दिखाए गए कंटेंट को ट्रैक किया जा सके और उस पर A/B टेस्ट चलाए जा सकें                                                                                        |
| `intlayer init database`                                                       | ऐप का डेटा बहुभाषी टेबल में रखने के लिए `@intlayer/db` और `zod` इंस्टॉल करता है                                                                                                                      |
| `intlayer init repository`                                                     | आपके ब्राउज़र से आपकी git रिपॉज़िटरी को Studio प्रोजेक्ट से जोड़ता है और उसकी build सेटिंग्स सेट करता है                                                                                                   |
| `intlayer init infra --mode <desktop/docker/compose>`                          | डेस्कटॉप ऐप या self-hosted stack                                                                                                                                                             |

### AI एजेंट या CI job से

AI एजेंट के shell में टर्मिनल नहीं होता, इसलिए वह सवालों के जवाब नहीं दे सकता। डिफ़ॉल्ट कमांड चलाएँ, फिर ज़रूरी सबकमांड:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

टर्मिनल के बिना:

- `init skills` आपके stack से मेल खाने वाले skills इंस्टॉल करता है, जब तक `--skills` सेट न हो (जैसे `--skills Usage Content React`)।
- `init skills` और `init mcp` पहचाने गए AI प्लेटफ़ॉर्म (Claude Code, Cursor, VS Code, Windsurf, …) का इस्तेमाल करते हैं, जब तक `--platform` सेट न हो, और कोई प्लेटफ़ॉर्म न मिलने पर प्लेटफ़ॉर्म की सूची के साथ फ़ेल होते हैं।
- `init mcp` `stdio` transport इस्तेमाल करता है, जब तक `--transport` सेट न हो।
- `init infra` के लिए `--mode` ज़रूरी है, और `init extension` सिर्फ़ स्टोर लिंक दिखाता है, जब तक `--browser` सेट न हो।

MCP सर्वर हमेशा प्रोजेक्ट के अंदर कॉन्फ़िगर होता है (Claude Code के लिए `.mcp.json` में)।

## उदाहरण

```bash
# हर URL के आगे locale जोड़ें
npx intlayer init --routing prefix-all

# हर कंपोनेंट के लिए एक .content.ts फ़ाइल, सभी locales के साथ
npx intlayer init --content multilingual --content-format ts

# i18next सिंटैक्स में लिखे सेंट्रलाइज़्ड JSON कैटलॉग
npx intlayer init --content centralized --message-format i18next

# monorepo का एक पैकेज
npx intlayer init --project-root ./apps/web

# .gitignore को जैसा है वैसा छोड़ें
npx intlayer init --no-gitignore
```

### इंफ्रास्ट्रक्चर सेट अप करें (डेस्कटॉप ऐप या self-hosting)

```bash
npx intlayer init infra
```

पूछता है कि आप Intlayer कैसे चलाना चाहते हैं, फिर होस्ट किया गया इंस्टॉलर (`https://intlayer.org/install.sh`, या Windows पर `install.ps1`) डाउनलोड करके चलाता है:

- **डेस्कटॉप ऐप**: आपकी मशीन पर नेटिव डैशबोर्ड इंस्टॉल करता है, जो Intlayer Cloud से जुड़ा होता है।
- **ऑल-इन-वन Docker**: डैशबोर्ड + API + MongoDB + Redis + MinIO एक ही कंटेनर में।
- **Docker Compose**: हर सर्विस के लिए एक कंटेनर, स्केल होने वाले self-hosting के लिए।

`--mode` से मेनू छोड़ें:

```bash
npx intlayer init infra --mode compose
```

इंस्टॉलर सेटिंग्स के लिए [`init infra` रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/infra.md) देखें, और हर मोड क्या सेट अप करता है, इसके लिए [self-hosting गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)।

## उदाहरण आउटपुट

Vite + React प्रोजेक्ट में:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="मौजूदा Next.js, Vite या Nuxt project में i18n कैसे जोड़ें?">

project root से `npx intlayer init` चलाएँ। यह framework और package manager detect करता है, packages install करता है, `intlayer.config.ts` बनाता है, `tsconfig.json` और `.gitignore` update करता है, और bundler या module को wire करता है। फिर `internationalization.locales` में अपनी भाषाएँ जोड़ें और अपना content declare करें। जिस code को यह सुरक्षित रूप से नहीं बदल सकता, उसे वैसे ही छोड़ देता है और आपके लिए instructions print करता है।

</Question>

<Question title="क्या intlayer init को दो बार चलाना सुरक्षित है?">

हाँ। यह command idempotent है: दूसरा run पहले से set up की गई चीज़ों को skip करता है, और किसी मौजूदा configuration file को कभी overwrite नहीं करता। यह outdated Intlayer packages को upgrade ज़रूर करता है। अगर आप अपनी config files, `tsconfig.json`, `.gitignore` या framework files में बदलाव किए बिना package installation चाहते हैं, तो `--no-framework-setup` pass करें।

</Question>

<Question title="CI या AI agent में intlayer init --interactive fail क्यों होता है?">

`--interactive` checklist को आपके जवाब पढ़ने के लिए terminal चाहिए, और CI jobs और agent shells में कोई terminal नहीं होता। flag के बिना `npx intlayer init` चलाएँ, फिर अपने मनचाहे steps उनके sub-commands से जोड़ें, जैसे `intlayer init ci` या `intlayer init mcp --platform Claude`। flags के रूप में दी गई values के लिए कभी prompt नहीं किया जाता।

</Question>

</FAQ>

## नोट्स

- कमांड idempotent है: आप इसे सुरक्षित रूप से दोबारा चला सकते हैं, जो पहले से सेट अप है उसे यह छोड़ देता है।
- मौजूदा कॉन्फ़िगरेशन फ़ाइल कभी ओवरराइट नहीं होती।
- बिना `include` array वाली `tsconfig.json` फ़ाइलें (references वाले solution-style कॉन्फ़िगरेशन) छोड़ दी जाती हैं।
- प्रोजेक्ट रूट में `package.json` न मिलने पर कमांड एरर के साथ रुक जाता है।

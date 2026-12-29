---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: ESLint प्लगइन | Intlayer के लिए लिंट नियम
description: "eslint-plugin-intlayer से हार्डकोडेड टेक्स्ट, ऐसे डायनेमिक कॉल जिन्हें Intlayer कंपाइलर ऑप्टिमाइज़ नहीं कर सकता, और अप्रयुक्त कंटेंट पकड़ें, ESLint और oxlint के लिए।"
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - लिंटिंग
  - i18n
  - अंतर्राष्ट्रीयकरण
  - no-raw-text
  - हार्डकोडेड स्ट्रिंग्स
  - अप्रयुक्त अनुवाद
  - अप्रयुक्त सामग्री
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access अब नेस्टेड फ़ील्ड्स को रिपोर्ट करता है और select() सुझाता है। no-direct-database-import नियम जोड़ा गया"
  - version: 9.8.5
    date: 2026-11-22
    changes: "no-node-as-string नियम जोड़ा गया"
  - version: 9.3.1
    date: 2026-08-12
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# ESLint x OXLint प्लगइन

`eslint-plugin-intlayer` उन i18n गलतियों को पकड़ता है जिन्हें TypeScript नहीं पकड़ सकता:

1. **हार्डकोडेड टेक्स्ट** जो कभी डिक्शनरी में नहीं गया।
2. **डायनामिक कॉल्स** जो टाइप-चेक पास करते हैं और रन होते हैं, लेकिन Intlayer कंपाइलर उन्हें ऑप्टिमाइज़ नहीं कर सकता।
3. **स्ट्रिंग के रूप में इस्तेमाल किया गया कंटेंट** बिना `.value` के, जो विज़ुअल एडिटर चालू होते ही टाइप्स तोड़ देता है।
4. **अप्रयुक्त सामग्री (Dead content)**: डिक्शनरी और फ़ील्ड्स जिन्हें प्रोजेक्ट में कहीं भी नहीं पढ़ा जाता (वैकल्पिक/ऑप्ट-इन)।

अज्ञात डिक्शनरी कीज, अज्ञात फ़ील्ड पाथ और अनुपलब्ध लोकेल्स पहले से ही कंपाइल एरर हैं, इसलिए प्लगइन उन्हें दोबारा रिपोर्ट नहीं करता है।

## इंस्टॉलेशन

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

ESLint 9 या बाद के संस्करण (flat config) की आवश्यकता है। ESLint 10 समर्थित है। `bun lint` के लिए Bun 1.5 या बाद का संस्करण आवश्यक है।

## उपयोग

यह प्लगइन ESLint, [oxlint](https://oxc.rs) और [`bun lint`](https://bun.com/docs/lint) में समान नियमों और विकल्पों के साथ चलता है।

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

या किसी कॉन्फ़िग को फैलाएँ और गंभीरता स्वयं तय करें:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

दो सावधानियां: oxlint का JS प्लगइन समर्थन अभी भी अल्फा चरण में है, और oxlint कस्टम पार्सर्स का समर्थन नहीं करता है, इसलिए `.vue`, `.svelte`, `.astro` और Angular टेम्प्लेट्स को वहां लिंट नहीं किया जाता है। अपनी JS/TS/JSX फ़ाइलों पर oxlint चलाएं और बाकी के लिए ESLint बनाए रखें।

`no-unused-content` को ऊपर जानबूझकर छोड़ दिया गया है: इसे नियम संदर्भ से कार्यशील निर्देशिका और जांची गई फ़ाइल पथ की आवश्यकता होती है, जिसकी गारंटी अल्फा JS प्लगइन ब्रिज नहीं देता है। इसे ESLint या `bun lint` के तहत चलाएं।

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` वही `.oxlintrc.json` पढ़ता है जो oxlint पढ़ता है। `no-unused-content` सहित सभी नियम वहाँ चलते हैं:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

यदि आपके प्रोजेक्ट में पहले से `eslint.config.mjs` है, तो `bun lint` उसे जैसा है वैसा ही चलाता है, parsers सहित, इसलिए कस्टम parser से पढ़ी जाने वाली फ़ाइलें (`.vue` के लिए `vue-eslint-parser`, …) भी लिंट होती हैं। [फ्रेमवर्क](#फ्रेमवर्क) देखें। दोनों फ़ाइलें होने पर `--flavor=eslint` या `--flavor=oxlint` से एक चुनें।

यदि `package.json` में `lint` script है, तो `bun lint` उसकी जगह वही script चलाता है। script को `bun lint` पर सेट करें, या `--no-script` दें।

  </Tab>
</Tabs>

### कॉन्फ़िग्स

| कॉन्फ़िग          | `no-raw-text`           | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ----------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                    | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ गैर-JSX लिटरल्स) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                     | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` जानबूझकर `no-raw-text` को `warn` पर रखता है: इसे किसी मौजूदा कोडबेस पर लागू करने से सभी अनुवादित न किए गए स्ट्रिंग्स एक साथ सामने आ जाते हैं, जिससे पहले दिन ही आपका बिल्ड टूटना नहीं चाहिए।

`enforce-adapter-import` डिफ़ॉल्ट रूप से बंद है, यदि आप चाहें तो इसे स्पष्ट रूप से सक्षम करें।

`no-unused-content` हर कॉन्फ़िग में बंद है, जिसमें `strict` भी शामिल है। यह एकमात्र ऐसा नियम है जो आपके Intlayer कॉन्फ़िगरेशन को पढ़ता है और डिस्क से आपकी सोर्स फ़ाइलों को स्कैन करता है, इसलिए इसे चालू करना एक विचारशील निर्णय होना चाहिए।

## नियम

### `no-raw-text`

उपयोगकर्ता-उन्मुख ऐसे टेक्स्ट की रिपोर्ट करता है जो डिक्शनरी में घोषित नहीं है। यह `intlayer extract` के समान डिटेक्शन का उपयोग करता है, इसलिए ब्रांड नाम, CSS क्लास और तकनीकी पहचानकर्ताओं को अनदेखा कर दिया जाता है।

```jsx
// ✗ रिपोर्ट किया गया
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ सही
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

सामग्री घोषणा फ़ाइलें (`*.content.ts`, …) छोड़ दी जाती हैं।

एक बार में पूरी फ़ाइल को ठीक करने के लिए, `npx intlayer extract` चलाएं और कंपाइलर को स्ट्रिंग्स को डिक्शनरी में स्थानांतरित करने दें।

**विकल्प**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // वे विशेषताएं जिनका मान उपयोगकर्ता-उन्मुख टेक्स्ट है।
      // डिफ़ॉल्ट: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // वे तत्व जिनकी सामग्री कभी भी उपयोगकर्ता-उन्मुख टेक्स्ट नहीं होती है।
      // डिफ़ॉल्ट: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // कभी रिपोर्ट न किए जाने वाले टेक्स्ट के लिए रेगुलर एक्सप्रेशन।
      ignorePatterns: ["^Powered by"],

      // मार्कअप के बाहर स्ट्रिंग लिटरल्स की भी रिपोर्ट करें। डिफ़ॉल्ट: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

आवश्यकता है कि डिक्शनरी कुंजी एक स्ट्रिंग लिटरल होनी चाहिए।

कंपाइलर केवल तभी डिक्शनरी को प्री-लोड कर सकता है जब वह कॉल साइट पर सीधे कुंजी पढ़ सके। एक गणना की गई कुंजी के साथ यह चुपचाप अनुकूलन को छोड़ देता है और इसके बजाय हर डिक्शनरी को बंडल कर देता है।

```typescript
// ✗ रिपोर्ट किया गया
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ वेरिएबल अभी भी लिटरल नहीं है
const key = "home";
useIntlayer(key);

// ✓ सही
useIntlayer("home");
getTranslations({ namespace: "home" });
```

यह `useIntlayer`, `getIntlayer` और प्रत्येक संगतता एडॉप्टर (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …) पर लागू होता है।

### `no-dynamic-field-access`

आवश्यकता है कि डिक्शनरी से आप जो फ़ील्ड पढ़ते हैं वह स्थैतिक रूप से ज्ञात हो।

कंपाइलर यह नहीं जान सकता कि कंप्यूटेड एक्सेस कौन-सी key पढ़ता है, इसलिए वह पूरी ब्रांच को बंडल में रखता है और उसकी keys को मिनिफ़ाई नहीं करता। एक्सेस किसी भी गहराई पर हो, रिपोर्ट किया जाता है।

```typescript
// ✗ रिपोर्ट किया गया
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ सही
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` को select() से घोषित किया गया है
t("hero.title");
```

रनटाइम वैल्यू के आधार पर कंटेंट पढ़ने के लिए, फ़ील्ड को [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/select.md) से घोषित करें और उसे कॉल करें:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

कंटेंट को स्ट्रिंग की तरह इस्तेमाल करने पर `.value` ज़रूरी करता है। अपने-आप ठीक किया जा सकता है।

`editor.enabled: true` के साथ, `useIntlayer` / `getIntlayer` से लौटाया गया हर फ़ील्ड स्ट्रिंग नहीं बल्कि रेंडर होने वाला नोड (`ReactNode`, `JSX.Element`, `VNode`…) होता है, इसलिए नीचे के रूप टाइप-चेक पास नहीं करते। `.value` दोनों मोड में स्ट्रिंग रखता है।

```tsx
const content = useIntlayer("home");

// ✗ रिपोर्ट किया गया
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ सही
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // नोड के रूप में रेंडर होता है
<Card title={content.title} />; // कंपोनेंट props नोड ले सकते हैं
html`<h1>${content.title}</h1>`; // tagged templates (Lit) नोड पाते हैं
```

यह JSX child से `.value` भी हटाता है: `<h1>{content.title.value}</h1>` बन जाता है `<h1>{content.title}</h1>`, ताकि विज़ुअल एडिटर टेक्स्ट चुन सके। यह React, Next.js, Preact, Solid और React Native पर लागू होता है।

React, Next.js, Preact, Solid, React Native, Vue (script और `:attr` bindings), Svelte (script और markup में `$content` रीड), Angular (`content().title`), Lit, vanilla और Astro को कवर करता है। `intlayer` का `getIntlayer` और सर्वर एडेप्टर सामान्य स्ट्रिंग लौटाते हैं, इसलिए उनकी जाँच नहीं होती।

### `no-direct-database-import`

किसी query या mutation को उसकी `.db` फ़ाइल से import करने पर रिपोर्ट करता है। Client bundle में यह import `SERVER_ONLY` के साथ fail होता है और server code साथ ला सकता है। Function को `@intlayer/db` से import की गई उसकी `key` से call करें, server पर भी। Type imports की अनुमति है।

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

मूल पैकेज के बजाय `@intlayer/*` संगतता एडॉप्टर को प्राथमिकता देता है। मूल पैकेज केवल तभी Intlayer पर रीज़ॉल्व होता है जब बंडलर उपनाम कॉन्फ़िगर किया गया हो; एडॉप्टर हमेशा करता है। `--fix` के साथ ऑटोफ़िक्सेबल।

```typescript
// ✗ रिपोर्ट किया गया
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ सही
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**डिफ़ॉल्ट रूप से बंद।** ऐसी सामग्री की रिपोर्ट करता है जिसे आपके प्रोजेक्ट में कुछ भी नहीं पढ़ता है, साथ ही एक से अधिक स्थानों पर घोषित डिक्शनरी कीज की रिपोर्ट करता है।

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ तब रिपोर्ट किया जाता है जब प्रोजेक्ट में कोई कॉलर "home" का अनुरोध नहीं करता है
  content: {
    title: t({ hi: "शीर्षक", en: "Title" }),

    // ✗ तब रिपोर्ट किया जाता है जब कुछ भी `hero` को नहीं पढ़ता है
    hero: {
      subtitle: t({ hi: "उपशीर्षक", en: "Subtitle" }),
    },
  },
};
```

बाकी rules के विपरीत, यह rule केवल सामने की फ़ाइल से फ़ैसला नहीं कर सकता: कोई field केवल पूरे प्रोजेक्ट के सापेक्ष ही unused होता है। Lint run के पहले content declaration पर, यह आपकी Intlayer configuration लोड करता है, उस configuration में declare की गई source फ़ाइलों (`build.traversePattern`, content rules के `code` globs) को glob करता है, और वही usage analyzer चलाता है जो `@intlayer/lsp` और VS Code extension के "unused" strikethrough को चलाता है। परिणाम `cacheTtl` milliseconds के लिए cache होता है, इसलिए scan हर फ़ाइल पर नहीं, हर run में एक बार होता है।

**विकल्प**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // उन डिक्शनरी कीज की रिपोर्ट करें जिन्हें कोई संदर्भित नहीं करता है। डिफ़ॉल्ट: true
      reportUnusedDictionaries: true,

      // उन कंटेंट फ़ील्ड्स की रिपोर्ट करें जिन्हें कुछ भी नहीं पढ़ता है। डिफ़ॉल्ट: true
      reportUnusedFields: true,

      // एक से अधिक स्थानों पर घोषित कीज की रिपोर्ट करें। डिफ़ॉल्ट: true
      reportDuplicateKeys: true,

      // कभी रिपोर्ट न किए जाने वाले फ़ील्ड पाथ के लिए रेगुलर एक्सप्रेशन।
      ignoreFields: ["^meta"],

      // प्रोजेक्ट रूट जहां से स्कैन शुरू होता है। डिफ़ॉल्ट: ESLint की कार्यशील निर्देशिका
      baseDir: process.cwd(),

      // एक प्रोजेक्ट स्कैन का पुन: उपयोग कितने समय तक किया जाता है (ms में)। डिफ़ॉल्ट: 30000
      cacheTtl: 30000,
    },
  ],
}
```

जब आप लंबे समय तक चलने वाले एडिटर सर्वर से लिंट करते हैं और चाहते हैं कि आपके संपादन जल्दी दिखाई दें, तो `cacheTtl` कम करें; जब एक ही लिंट रन मोनोरेपो में कई Intlayer प्रोजेक्ट्स में फैला हो तो `baseDir` सेट करें।

> **यह गलत रिपोर्ट से बचने को प्राथमिकता देता है।** यहां एक झूठी सकारात्मक रिपोर्ट एक अनुवाद को हटा सकती है, इसलिए जब डिक्शनरी का उपयोग ऐसे तरीके से किया जाता है जिसे विश्लेषण ट्रैक नहीं कर सकता है, तो कुछ भी रिपोर्ट नहीं किया जाता है: पूरा कंटेंट ऑब्जेक्ट पास करना, इससे बाउंड अनुवाद फ़ंक्शन (`const t = useTranslations("home")`), सीधे आयात के माध्यम से पहुंचा गया डिक्लेरेशन (`useDictionary(myDictionary)`), किसी अन्य डिक्शनरी से `nest()`, या स्प्रेड ऑपरेटर द्वारा गैर-विस्तृत बनाई गई फ़ील्ड सूची। सिंगल-फ़ाइल घटक (`.vue`, `.svelte`, `.astro`) उनके द्वारा उल्लिखित डिक्शनरी के प्रत्येक फ़ील्ड का उपयोग करते हुए गिने जाते हैं, क्योंकि उनके स्क्रिप्ट ब्लॉक यहां पार्स नहीं किए जाते हैं।

`reportDuplicateKeys` उन अनमर्ज्ड डिक्शनरीज़ को पढ़ता है जिन्हें बिल्ड `.intlayer/` के तहत लिखता है, इसलिए यह तब तक शांत रहता है जब तक कि प्रोजेक्ट कम से कम एक बार बिल्ड न हो जाए। एक कुंजी साझा करने वाले दो डिक्लेरेशन मर्ज किए जाते हैं, जो एक वैध पैटर्न है, रिपोर्ट इसलिए मौजूद है क्योंकि दोनों पक्षों पर परिभाषित फ़ील्ड चुपचाप दो मानों में से केवल एक को रखता है।

विश्लेषक `@intlayer/lsp` से लोड होता है, जो ESM के रूप में वितरित होता है। इसलिए नियम को एक ऐसे Node संस्करण की आवश्यकता होती है जो ES मॉड्यूल को `require()` कर सके, Node 20.19+ या 22.12+। इससे पुराने किसी भी संस्करण पर यह लिंट रन को विफल करने के बजाय कुछ भी रिपोर्ट नहीं करता है।

## फ्रेमवर्क

प्रत्येक नियम सभी Intlayer एकीकरणों में काम करता है, जिसमें Vue, Svelte और Angular टेम्प्लेट्स शामिल हैं। आपको केवल ESLint को यह बताना होगा कि प्रत्येक फ़ाइल प्रकार को कौन सा पार्सर पढ़ता है।

| फ्रेमवर्क                    | फ़ाइलें              | पार्सर                             |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Angular टेम्प्लेट्स            | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

केवल वही पार्सर स्थापित करें जिनकी आपके प्रोजेक्ट को आवश्यकता है।

> **ज्ञात सीमा।** Vue और Angular टेम्प्लेट्स में, `{{ content[key] }}` जैसा एक्सप्रेशन `no-dynamic-field-access` द्वारा जाँचा नहीं जाता है। स्क्रिप्ट ब्लॉक में लिखे गए डायनामिक रीड सामान्य रूप से पकड़े जाते हैं।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="ESLint से React या Vue में hardcoded strings कैसे detect करें?">

`eslint-plugin-intlayer` install करें और उसकी recommended flat config spread करें। तब `intlayer/no-raw-text` rule markup में सीधे और `placeholder` या `alt` जैसे attributes में लिखा text report करता है:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

`.vue` files के लिए, [Frameworks](#फ्रेमवर्क) में दिखाए अनुसार `vue-eslint-parser` भी set करें।

</Question>

<Question title="ESLint से unused translation keys कैसे ढूँढें?">

`intlayer/no-unused-content` on करें, जिसे कोई preset enable नहीं करता:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

यह वे dictionaries और fields report करता है जिन्हें आपके project की कोई file नहीं पढ़ती। कुछ भी delete करने से पहले हर report check करें, ख़ासकर अगर आपका code keys build करता है या content को ऐसे तरीकों से पढ़ता है जिन्हें static scan follow नहीं कर सकता।

</Question>

<Question title="`intlayer/no-unused-content` कुछ report क्यों नहीं करता?">

पहले अपना Node.js version check करें: इस rule को 20.19+ या 22.12+ चाहिए और पुराने versions पर यह चुप रहता है। यह उस dictionary को भी skip करता है जिसका usage वह follow नहीं कर सकता, जैसे जब आप पूरा content object किसी दूसरे function को pass करते हैं। duplicate keys आपके project को एक बार build करने के बाद ही दिखती हैं।

</Question>

</FAQ>

---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: Markdown डॉक्स का अनुवाद"
description: AI अनुवाद सेवाओं का उपयोग करके दस्तावेज़ फ़ाइलों को स्वचालित रूप से अनुवाद करना सीखें।
keywords:
  - अनुवाद
  - दस्तावेज़
  - प्रलेखन
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# दस्तावेज़ अनुवाद करें

`doc translate` कमांड AI अनुवाद सेवाओं का उपयोग करके दस्तावेज़ फ़ाइलों को एक मूल locale से लक्षित locale में स्वचालित रूप से अनुवाद करता है।

## मुख्य बिंदु:

- बड़ी markdown फ़ाइलों को ऐसे चंक्स में विभाजित करता है जो AI मॉडल की संदर्भ विंडो में आ जाएँ।
- आउटपुट प्रारूप गलत होने पर उस चंक को पुनः प्रयास करता है।
- सटीकता बढ़ाने के लिए आपका एप्लिकेशन संदर्भ और आसपास के चंक्स भेजता है।
- मौजूदा अनुवादों को अधिलेखित करता है। उन्हें रखने के लिए `--skip-if-exists` पास करें।
- कतार के साथ फ़ाइलों, चंक्स और लोकेल्स को समानांतर में संसाधित करता है।

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` और `--locales` आवश्यक हैं। नीचे के उदाहरण एक बार में एक विकल्प दिखाने के लिए इन्हें छोड़ देते हैं।

## तर्क:

**फ़ाइल सूची विकल्प:**

- **`--doc-pattern [docPattern...]`**: दस्तावेज़ फ़ाइलों से मेल खाने के लिए ग्लोब पैटर्न जिन्हें अनुवादित किया जाना है।

  > उदाहरण: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: अनुवाद से बाहर रखने के लिए ग्लोब पैटर्न।

  > उदाहरण: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: यदि फ़ाइल दिए गए समय से पहले संशोधित की गई है तो उसे छोड़ दें।
  - निश्चित समय, जैसे "2025-12-05" (string या Date)
  - मिलीसेकंड में सापेक्ष समय, जैसे `1 * 60 * 60 * 1000` (1 घंटा)
  - अनूदित फ़ाइल का अपडेट समय `fs.stat` से पढ़ता है, इसलिए Git या फ़ाइलें संशोधित करने वाले अन्य टूल्स इसे प्रभावित कर सकते हैं।

  > उदाहरण: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: यदि फ़ाइल दिए गए समय के भीतर संशोधित की गई है तो उसे छोड़ दें।
  - निश्चित समय, जैसे "2025-12-05" (string या Date)
  - मिलीसेकंड में सापेक्ष समय, जैसे `1 * 60 * 60 * 1000` (1 घंटा)
  - अनूदित फ़ाइल का अपडेट समय `fs.stat` से पढ़ता है, इसलिए Git या फ़ाइलें संशोधित करने वाले अन्य टूल्स इसे प्रभावित कर सकते हैं।

  > उदाहरण: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: यदि फ़ाइल पहले से मौजूद है तो उसे छोड़ दें।

  > उदाहरण: `npx intlayer doc translate --skip-if-exists`

**एंट्री आउटपुट विकल्प:**

- **`--locales [locales...]`**: दस्तावेज़ीकरण का अनुवाद करने के लिए लक्षित स्थानीय भाषाएँ।

  > उदाहरण: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: स्रोत स्थानीय भाषा जिससे अनुवाद किया जाएगा।

  > उदाहरण: `npx intlayer doc translate --base-locale en`

**फ़ाइल प्रोसेसिंग विकल्प:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: सभी फ़ाइलों और लोकेल्स में एक साथ अनुवादित होने वाले चंक्स की संख्या। डिफ़ॉल्ट: 20।

  > उदाहरण: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**AI विकल्प:**

- **`--model [model]`**: अनुवाद के लिए उपयोग किया जाने वाला AI मॉडल (जैसे, `gpt-3.5-turbo`)।
- **`--provider [provider]`**: अनुवाद के लिए उपयोग किया जाने वाला AI प्रदाता।
- **`--temperature [temperature]`**: AI मॉडल के लिए तापमान सेटिंग।
- **`--api-key [apiKey]`**: AI सेवा के लिए अपनी स्वयं की API कुंजी प्रदान करें।
- **`--application-context [applicationContext]`**: AI अनुवाद के लिए अतिरिक्त संदर्भ प्रदान करें।
- **`--data-serialization [dataSerialization]`**: Intlayer की AI सुविधाओं के लिए उपयोग किया जाने वाला डेटा सीरियलाइजेशन प्रारूप। विकल्प: `json` (मानक, विश्वसनीय), `toon` (कम टोकन, कम सुसंगत)।
- **`--custom-prompt [prompt]`**: बेस अनुवाद प्रॉम्प्ट को कस्टमाइज़ करें। अधिकांश मामलों में `--custom-instructions` बेहतर है।

  > उदाहरण: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**पर्यावरण चर विकल्प:**

- **`--env`**: पर्यावरण निर्दिष्ट करें (जैसे, `development`, `production`)।
- **`--env-file [envFile]`**: वेरिएबल्स लोड करने के लिए एक कस्टम पर्यावरण फ़ाइल प्रदान करें।
- **`--base-dir`**: प्रोजेक्ट के लिए बेस डायरेक्टरी निर्दिष्ट करें।
- **`--no-cache`**: कैश को अक्षम करें।

  > उदाहरण: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।

  > उदाहरण: `npx intlayer doc translate --ci`

**लॉग विकल्प:**

- **`--verbose`**: डिबगिंग के लिए विस्तृत लॉगिंग सक्षम करें। (CLI का उपयोग करते समय डिफ़ॉल्ट रूप से true)

  > उदाहरण: `npx intlayer doc translate --verbose`

**कस्टम निर्देश विकल्प:**

- **`--custom-instructions [customInstructions]`**: प्रॉम्प्ट में जोड़े गए निर्देश, जैसे फॉर्मेटिंग या URL अनुवाद के नियम।

  > उदाहरण: `npx intlayer doc translate --custom-instructions "URLs का अनुवाद न करें, और मार्कडाउन फॉर्मेट बनाए रखें"`

  > उदाहरण: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Git विकल्प:**

- **`--git-diff`**: केवल बेस (डिफ़ॉल्ट `origin/main`) और वर्तमान ब्रांच (डिफ़ॉल्ट `HEAD`) के बीच बदली गई फ़ाइलों पर चलाएँ।
- **`--git-diff-base`**: git diff के लिए बेस संदर्भ निर्दिष्ट करें (डिफ़ॉल्ट `origin/main`)।
- **`--git-diff-current`**: git diff के लिए वर्तमान संदर्भ निर्दिष्ट करें (डिफ़ॉल्ट `HEAD`)।
- **`--uncommitted`**: बिना कमिट किए गए परिवर्तनों को शामिल करें।
- **`--unpushed`**: बिना पुश किए गए परिवर्तनों को शामिल करें।
- **`--untracked`**: बिना ट्रैक किए गए फाइलों को शामिल करें।

  > उदाहरण: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > उदाहरण: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> आउटपुट फ़ाइल पथ इन पैटर्न को बदलकर बनाया जाता है:
>
> - `/{{baseLocale}}/` को `/{{locale}}/` से (Unix)
> - `\{{baseLocale}}\` को `\{{locale}}\` से (Windows)
> - `_{{baseLocale}}.` को `_{{locale}}.` से
> - `{{baseLocale}}_` को `{{locale}}_` से
> - `.{{baseLocale}}.` को `.{{locale}}.` से
>
> यदि कोई पैटर्न मेल नहीं खाता, तो `.{{locale}}` फ़ाइल एक्सटेंशन से पहले जोड़ा जाता है: फ्रेंच के लिए `./my/file.md`, `./my/file.fr.md` बन जाती है।

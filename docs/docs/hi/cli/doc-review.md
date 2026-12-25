---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: अनुवादित डॉक्स की समीक्षा"
description: विभिन्न लोकलों में गुणवत्ता, संगति, और पूर्णता के लिए दस्तावेज़ फ़ाइलों की समीक्षा कैसे करें, यह जानें।
keywords:
  - समीक्षा
  - दस्तावेज़
  - दस्तावेज़ीकरण
  - एआई
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "`--ci` फ़्लैग जोड़ा गया"
  - version: 9.0.0
    date: 2026-06-17
    changes: "--log विकल्प जोड़ें"
author: aymericzip
---

# दस्तावेज़ समीक्षा

`doc review` कमांड विभिन्न लोकलों में दस्तावेज़ फ़ाइलों की गुणवत्ता, संगति, और पूर्णता का विश्लेषण करता है।

## मुख्य बिंदु:

- बड़ी markdown फ़ाइलों को ऐसे chunks में बांटता है जो AI मॉडल की context window में समा सकें।
- पहले से अनुवादित और बिना बदलाव वाले chunks को छोड़ देता है।
- queue की मदद से फ़ाइलों और locales को समानांतर प्रोसेस करता है।

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` और `--locales` अनिवार्य हैं। नीचे के उदाहरणों में एक बार में एक विकल्प दिखाने के लिए इन्हें छोड़ा गया है।

पहले से अनुवादित फ़ाइलें सही हैं या नहीं, यह जांचने के लिए इसका उपयोग करें। अधिकांश मामलों में:

- जब अनुवादित फ़ाइल अभी मौजूद न हो, तो `doc translate` का उपयोग करें।
- जब वह पहले से मौजूद हो, तो `doc review` का उपयोग करें।

> पूरी फ़ाइल की समीक्षा में अनुवाद से अधिक input tokens लगते हैं, लेकिन `doc review` बिना बदलाव वाले हिस्सों को छोड़ देता है।

## तर्क:

**फ़ाइल सूची विकल्प:**

- **`--doc-pattern [docPattern...]`**: समीक्षा की जाने वाली फ़ाइलों के glob पैटर्न।

  > उदाहरण: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: बाहर रखी जाने वाली फ़ाइलों के glob पैटर्न।

  > उदाहरण: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: यदि फ़ाइल दिए गए समय से पहले संशोधित की गई है तो उसे छोड़ दें।
  - निश्चित समय, जैसे "2025-12-05" (string या Date)
  - ms में सापेक्ष समय, जैसे `1 * 60 * 60 * 1000` (1 घंटा)
  - `fs.stat` से फ़ाइल के अपडेट का समय पढ़ता है, इसलिए Git या फ़ाइलें बदलने वाले अन्य टूल इसे प्रभावित कर सकते हैं।

  > उदाहरण: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: यदि फ़ाइल दिए गए समय के भीतर संशोधित की गई है तो उसे छोड़ दें।
  - निश्चित समय, जैसे "2025-12-05" (string या Date)
  - ms में सापेक्ष समय, जैसे `1 * 60 * 60 * 1000` (1 घंटा)
  - `fs.stat` से फ़ाइल के अपडेट का समय पढ़ता है, इसलिए Git या फ़ाइलें बदलने वाले अन्य टूल इसे प्रभावित कर सकते हैं।

  > उदाहरण: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: यदि फ़ाइल पहले से मौजूद है तो उसे छोड़ दें।

  > उदाहरण: `npx intlayer doc review --skip-if-exists`

**समीक्षा मोड विकल्प:**

- **`--mode [mode]`**: समीक्षा कैसे चलती है। डिफ़ॉल्ट `apply` है।

  - `apply`: अलग पाए गए ब्लॉकों का AI से अनुवाद करके फ़ाइलें लिखता है।
  - `report`: कोई AI कॉल नहीं। ध्यान देने वाले ब्लॉक (लाइन नंबर और सामग्री, base और target locales) लॉग करता है, ताकि कोई दूसरा agent अनुवाद लिख सके।
  - `synthesis`: कोई AI कॉल नहीं और प्रति-ब्लॉक आउटपुट नहीं। केवल अंतिम सारांश लॉग करता है।

  > उदाहरण: `npx intlayer doc review --mode report`

  > उदाहरण: `npx intlayer doc review --mode synthesis`

हर मोड एक सारांश के साथ समाप्त होता है: base दस्तावेज़ से मेल खाने वाले दस्तावेज़, और वे जिनमें संपादन के लिए ब्लॉक बाकी हैं।

**एंट्री आउटपुट विकल्प:**

- **`--locales [locales...]`**: समीक्षा के लिए target locales।

  > उदाहरण: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: स्रोत स्थानीय भाषा (मूल दस्तावेज़) जिससे तुलना की जाएगी।

  > उदाहरण: `npx intlayer doc review --base-locale en`

**फ़ाइल प्रोसेसिंग विकल्प:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: एक साथ चलने वाली समीक्षाओं की संख्या (एक locale में एक फ़ाइल)। डिफ़ॉल्ट: 3, अधिकतम: 10।

  > उदाहरण: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**AI विकल्प:**

- **`--model [model]`**: AI मॉडल (जैसे `gpt-3.5-turbo`)।
- **`--provider [provider]`**: AI प्रदाता।
- **`--temperature [temperature]`**: AI मॉडल का temperature।
- **`--api-key [apiKey]`**: AI सेवा के लिए आपकी अपनी API key।
- **`--application-context [applicationContext]`**: AI के लिए अतिरिक्त संदर्भ।
- **`--data-serialization [dataSerialization]`**: AI सुविधाओं का डेटा फ़ॉर्मेट: `json` (मानक, विश्वसनीय), `toon` (कम tokens, कम सुसंगत)।
- **`--custom-prompt [prompt]`**: समीक्षा के base prompt को कस्टमाइज़ करता है। अधिकांश मामलों में `--custom-instructions` बेहतर है।

  > उदाहरण: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**पर्यावरण चर विकल्प:**

- **`--env`**: पर्यावरण निर्दिष्ट करें (जैसे, `development`, `production`)।
- **`--env-file [envFile]`**: वेरिएबल्स लोड करने के लिए एक कस्टम पर्यावरण फ़ाइल प्रदान करें।
- **`--base-dir`**: प्रोजेक्ट के लिए बेस डायरेक्टरी निर्दिष्ट करें।
- **`--no-cache`**: कैश को अक्षम करें।

  > उदाहरण: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।

  > उदाहरण: `npx intlayer doc review --ci`

**लॉग विकल्प:**

- **`--verbose`**: डिबगिंग के लिए विस्तृत लॉगिंग सक्षम करें। (CLI का उपयोग करते समय डिफ़ॉल्ट रूप से true)

  > उदाहरण: `npx intlayer doc review --verbose`

**कस्टम निर्देश विकल्प:**

- **`--custom-instructions [customInstructions]`**: prompt में जोड़े जाने वाले निर्देश, जैसे फ़ॉर्मेटिंग या URL अनुवाद के नियम।

  > उदाहरण: `npx intlayer doc review --custom-instructions "URLs का अनुवाद न करें, और मार्कडाउन फॉर्मेट बनाए रखें"`

  > उदाहरण: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Git विकल्प:**

- **`--git-diff`**: केवल उन फ़ाइलों पर चलता है जो base (डिफ़ॉल्ट `origin/main`) और वर्तमान branch (डिफ़ॉल्ट `HEAD`) के बीच बदली हैं।
- **`--git-diff-base`**: git diff के लिए बेस संदर्भ निर्दिष्ट करें (डिफ़ॉल्ट `origin/main`)।
- **`--git-diff-current`**: git diff के लिए वर्तमान संदर्भ निर्दिष्ट करें (डिफ़ॉल्ट `HEAD`)।
- **`--uncommitted`**: बिना कमिट किए गए परिवर्तनों को शामिल करें।
- **`--unpushed`**: बिना पुश किए गए परिवर्तनों को शामिल करें।
- **`--untracked`**: बिना ट्रैक किए गए फाइलों को शामिल करें।

  > उदाहरण: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > उदाहरण: `npx intlayer doc review --uncommitted --unpushed --untracked`

> आउटपुट फ़ाइल का path इन पैटर्न को बदलकर बनता है:
>
> - `/{{baseLocale}}/` को `/{{locale}}/` से (Unix)
> - `\{{baseLocale}}\` को `\{{locale}}\` से (Windows)
> - `_{{baseLocale}}.` को `_{{locale}}.` से
> - `{{baseLocale}}_` को `{{locale}}_` से
> - `.{{baseLocale}}.` को `.{{locale}}.` से
>
> कोई पैटर्न मेल न खाने पर फ़ाइल extension से पहले `.{{locale}}` जोड़ा जाता है: फ़्रेंच के लिए `./my/file.md` से `./my/file.fr.md` बनता है।

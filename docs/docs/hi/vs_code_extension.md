---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: आधिकारिक VS कोड एक्सटेंशन
description: अपने विकास वर्कफ़्लो को बेहतर बनाने के लिए VS कोड में Intlayer एक्सटेंशन का उपयोग कैसे करें, यह जानें। स्थानीयकृत सामग्री के बीच तेजी से नेविगेट करें और अपनी शब्दकोशों का कुशलतापूर्वक प्रबंधन करें।
keywords:
  - VS कोड एक्सटेंशन
  - Intlayer
  - स्थानीयकरण
  - विकास उपकरण
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "संगत i18n लाइब्रेरी और नाम बदलने की कमांड जोड़ी गई"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Intlayer टैब में लापता अनुवाद और टेक्स्ट से खोज"
  - version: 10.0.0
    date: 2026-12-23
    changes: "इंस्टॉल किया गया Intlayer संस्करण एक्सटेंशन के साथ संगत न होने पर चेतावनी"
  - version: 7.3.0
    date: 2025-11-25
    changes: "सामग्री निकालने की कमांड जोड़ी गई"
  - version: 6.1.5
    date: 2025-09-30
    changes: "डेमो GIF जोड़ा"
  - version: 6.1.0
    date: 2025-09-24
    changes: "पर्यावरण चयन अनुभाग जोड़ा"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Intlayer टैब / Fill & Test कमांड्स"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# आधिकारिक VS कोड एक्सटेंशन

## अवलोकन

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) **Intlayer** के लिए आधिकारिक विजुअल स्टूडियो कोड एक्सटेंशन है, जिसे आपके प्रोजेक्ट्स में स्थानीयकृत सामग्री के साथ काम करते समय डेवलपर अनुभव को बेहतर बनाने के लिए डिज़ाइन किया गया है।

- [एक्सटेंशन लिंक](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Intlayer VS कोड एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## विशेषताएँ

### सामग्री निकालें

अपने React / Vue / Svelte / Angular कंपोनेंट्स से कंटेंट निकालें, एक साथ या हर लाइन के अंत में दिखने वाले `Extract · Ignore` संकेतों से एक-एक टेक्स्ट करके।

![सामग्री निकालें](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### शब्दकोश भरें

सामग्री फ़ाइल की लापता भाषाओं का AI से अनुवाद करें।

![शब्दकोश भरें](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### तत्काल नेविगेशन

किसी कुंजी के अनुवाद पढ़ने के लिए उस पर होवर करें, और उसकी सामग्री फ़ाइल पर जाने के लिए क्लिक करें।

![कंपोनेंट और उसकी सामग्री फ़ाइल के बीच नेविगेट करना](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### कुंजियों का नाम बदलें

किसी शब्दकोश कुंजी पर `F2` दबाएं, और उसका नाम उसकी सामग्री फ़ाइलों और उसे उपयोग करने वाले सभी कंपोनेंट्स में बदल जाएगा।

![शब्दकोश कुंजी का नाम बदलना](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### सामग्री घोषणा जनरेटर

विभिन्न स्वरूपों (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML) में शब्दकोश सामग्री फ़ाइलें बनाएं।

![सामग्री फ़ाइल बनाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### शब्दकोश परीक्षण

लापता अनुवादों के लिए शब्दकोशों का परीक्षण करें।

![शब्दकोशों का परीक्षण करें](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### अपने शब्दकोशों को अद्यतित रखें

अपने प्रोजेक्ट की नवीनतम सामग्री के साथ अपने शब्दकोशों को अद्यतित रखें।

![शब्दकोश पुनर्निर्माण करें](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### प्रोजेक्ट स्कैन

उन कंपोनेंट्स की सूची देखें जिनके टेक्स्ट अभी भी हार्ड-कोडेड हैं, और उन शब्दकोशों की जिन्हें आपका कोड कभी उपयोग नहीं करता।

![न निकाले गए कंपोनेंट्स और अनुपयोगी सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## संगत i18n लाइब्रेरी

एक्सटेंशन का उपयोग करने के लिए आपको अपना कोड दोबारा लिखने की ज़रूरत नहीं है। Intlayer नीचे दी गई हर लाइब्रेरी के लिए एक एडाप्टर देता है: आपके imports और अनुवाद कॉल वैसे ही रहते हैं, और सामग्री Intlayer देता है।

![react-i18next कुंजी पर होवर और परिभाषा पर जाना](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

इन कॉल पर आपको लाइन के अंत में टेक्स्ट, होवर प्रीव्यू, परिभाषा पर जाना, **Active File** सूची और अनुपयोगी सामग्री की पहचान मिलती है।

| लाइब्रेरी                                                                                                     | एडाप्टर                    | एक्सटेंशन द्वारा समझी जाने वाली कॉल                                                                        |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, टेम्पलेट्स में भी                                                     |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

जब आप ऐसा प्रोजेक्ट खोलते हैं जो Intlayer के बिना इनमें से किसी लाइब्रेरी का उपयोग करता है, तो एक्सटेंशन एडाप्टर सेट अप करने का सुझाव देता है। `intlayer init` चलाने के लिए **Set up Intlayer** चुनें।

## उपयोग

### त्वरित नेविगेशन

1. Intlayer या किसी [संगत i18n लाइब्रेरी](#संगत-i18n-लाइब्रेरी) का उपयोग करने वाला प्रोजेक्ट खोलें।
2. `useIntlayer()` कॉल खोजें, जैसे:

   ```tsx
   const content = useIntlayer("app");
   ```

3. कुंजी (जैसे, `"app"`) पर **कमांड-क्लिक** (`⌘+Click` macOS पर) या **Ctrl+Click** (Windows/Linux पर) करें।
4. VS Code स्वचालित रूप से संबंधित शब्दकोश फ़ाइल खोलेगा, जैसे `src/app.content.ts`।

### Intlayer टैब (गतिविधि बार)

समर्पित साइड टैब में देखें कि किन शब्दकोशों में अनुवाद लापता हैं, उन्हें भरें, और कुंजी या टेक्स्ट से अपनी सामग्री खोजें।

![Intlayer टैब (गतिविधि बार)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

शब्दकोशों को ब्राउज़ और प्रबंधित करने के लिए साइड टैब का उपयोग करें:

- गतिविधि बार में Intlayer आइकन खोलें। इसका बैज लापता अनुवाद वाले शब्दकोशों की संख्या दिखाता है।
- **Actions** की शुरुआत आपके Studio खाते से होती है: लॉग इन करने, Studio खोलने या लॉग आउट करने के लिए उस पर क्लिक करें। उसके नीचे सभी Intlayer कमांड हैं: सामग्री (Fill, Review, Test, Build, Extract), Studio (Pull, Push), टूल्स और सेटअप (AI प्रोवाइडर, MCP सर्वर, agent skills, लैंग्वेज सर्वर, lint नियम, CI…)।
- **Active File** खुली हुई फ़ाइल में उपयोग या घोषित किए गए शब्दकोश, हर फ़ील्ड के टेक्स्ट के साथ दिखाता है। किसी फ़ील्ड की घोषणा खोलने के लिए उस पर क्लिक करें। अगर फ़ाइल में हार्ड-कोडेड टेक्स्ट हैं, तो उन्हें वहीं से निकालें।
- **Missing Translations** अधूरे शब्दकोश और उनमें लापता भाषाएँ दिखाता है। लापता भाषा एक चेतावनी है, या त्रुटि अगर वह आपके `requiredLocales` में है।
- **All Dictionaries** सभी शब्दकोश उनकी स्थिति के साथ दिखाता है। अनुवादों का प्रीव्यू देखने के लिए किसी पंक्ति पर होवर करें, और सामग्री फ़ाइल खोलने के लिए क्लिक करें। एडिटर में खुली सामग्री फ़ाइल चुनी हुई दिखती है।
- **Not Extracted** वे कंपोनेंट्स दिखाता है जिनके टेक्स्ट अभी भी हार्ड-कोडेड हैं। प्रोजेक्ट स्कैन करने के लिए सेक्शन खोलें, फिर किसी कंपोनेंट को उसकी पंक्ति से निकालें।
- **Unused Content** वे शब्दकोश दिखाता है जिन्हें आपका कोड कभी उपयोग नहीं करता। प्रोजेक्ट स्कैन करने के लिए सेक्शन खोलें।
- कुंजी से शब्दकोश, या ऐप में दिखने वाले टेक्स्ट से फ़ील्ड खोजने के लिए **All Dictionaries** के मैग्नीफाइंग ग्लास (**Intlayer: Search Dictionaries**) का उपयोग करें।
- लापता अनुवाद भरने के लिए पंक्ति की जादुई छड़ी का उपयोग करें। पुल या पुश करने के लिए पंक्ति पर राइट-क्लिक करें।

### कमांड्स तक पहुँच

सामग्री शब्दकोशों को आसानी से बनाएं, पुश करें, पुल करें, भरें, और परीक्षण करें।

![कमांड सूची](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

आप **Command Palette** से कमांड्स तक पहुँच सकते हैं।

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **शब्दकोश बनाएं (Build Dictionaries)**
- **शब्दकोश पुश करें (Push Dictionaries)**
- **शब्दकोश पुल करें (Pull Dictionaries)**
- **शब्दकोश भरें (Fill Dictionaries)**
- **शब्दकोश परीक्षण करें (Test Dictionaries)**
- **शब्दकोश फ़ाइल बनाएँ (Create Dictionary File)**

### संस्करण संगतता

एक्सटेंशन Intlayer के मेजर संस्करण के अनुसार चलता है। जब आपका प्रोजेक्ट पुराना मेजर संस्करण उपयोग करता है (जैसे v10 एक्सटेंशन के साथ Intlayer v9), तो सामग्री फ़ाइलों का फ़ॉर्मेट, कॉन्फ़िगरेशन और लैंग्वेज सर्वर अलग होते हैं, इसलिए एक्सटेंशन दो विकल्पों के साथ चेतावनी दिखाता है:

- **Run intlayer upgrade**: टर्मिनल में नए संस्करण की [`upgrade` कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/upgrade.md) चलाता है। यह पहले पैकेज अपग्रेड करती है, फिर कॉन्फ़िगरेशन और सामग्री फ़ाइलों को माइग्रेट करती है।
- **Migration guide**: उन सभी मेजर संस्करणों के रिलीज़ नोट्स खोलता है जिनसे होकर माइग्रेट करना है।

यह कमांड केवल पिछले मेजर संस्करण की फ़ाइलें माइग्रेट करती है। v6 जैसे पुराने संस्करण से, माइग्रेशन गाइड का क्रम से पालन करें। अपग्रेड पूरा न होने पर भी एक्सटेंशन इन गाइड की ओर इशारा करता है।

### पर्यावरण चर लोड करना

अपनी AI API कुंजियाँ और Intlayer का क्लाइंट ID और सीक्रेट पर्यावरण चर में रखें।

जब `intlayer.config`, `process.env` पढ़ता है, तो एक्सटेंशन Intlayer कमांड चलाने के लिए आपके प्रोजेक्ट में मिली पहली env फ़ाइल लोड करता है।

- **लोड क्रम (प्राथमिकता के अनुसार)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **गैर-विनाशकारी**: मौजूदा `process.env` मानों को अधिलेखित नहीं किया जाता है।
- **स्कोप**: फ़ाइलें Intlayer प्रोजेक्ट की डायरेक्टरी से पढ़ी जाती हैं। मोनोरिपो में हर प्रोजेक्ट अपनी फ़ाइलों का उपयोग करता है।

#### सक्रिय पर्यावरण का चयन करना

कमांड पैलेट खोलें और `Intlayer: Select Environment` चलाएं, फिर पर्यावरण चुनें (जैसे `development`, `staging`, `production`)। डिफ़ॉल्ट `development` है।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="VS Code में missing translations कैसे ढूँढें?">

Activity Bar में Intlayer icon खोलें। badge incomplete dictionaries की गिनती दिखाता है, और **Missing Translations** हर एक को उन locales के साथ list करता है जो उसमें नहीं हैं। `requiredLocales` में list किए locales errors के रूप में दिखते हैं, बाकी warnings के रूप में। किसी row पर wand AI से gaps भर देता है।

</Question>

<Question title="VS Code में hardcoded strings को translation files में extract कैसे करें?">

कोई React, Vue, Svelte या Angular component खोलें और एक text को handle करने के लिए line के अंत में `Extract · Ignore` hint इस्तेमाल करें, या सभी को एक साथ content file में ले जाने के लिए extract action चलाएँ। जो components अभी बाकी हैं उन्हें ढूँढने के लिए Intlayer tab में **Not Extracted** खोलें।

</Question>

<Question title="क्या VS Code extension से अलग Intlayer LSP install करना पड़ता है?">

नहीं। [language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md) extension के साथ bundled है और खुद start होता है, इसलिए go to definition, hover previews और key completion बिना अतिरिक्त configuration के काम करते हैं। `@intlayer/lsp` खुद सिर्फ़ दूसरे editors या agents, जैसे Neovim, Helix या Claude Code, के लिए install करें।

</Question>

</FAQ>

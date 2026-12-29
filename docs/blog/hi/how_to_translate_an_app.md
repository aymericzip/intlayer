---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "अपने ऐप का अनुवाद कैसे करें: 5 समाधानों की तुलना (2027)"
description: "ऐप का कई भाषाओं में अनुवाद कैसे करें: i18n लाइब्रेरी, कंपाइलर, कोडिंग एजेंट, वेबसाइट विजेट या अनुवाद प्लेटफ़ॉर्म। हर विकल्प के फ़ायदे, सीमाएँ और चरण।"
keywords:
  - अपने ऐप का अनुवाद कैसे करें
  - मेरे ऐप का अनुवाद
  - ऐप का कई भाषाओं में अनुवाद
  - ऐप को बहुभाषी बनाएं
  - वेबसाइट का अनुवाद
  - ऐप अनुवाद
  - AI अनुवाद
  - React
  - Next.js
  - Vue
  - Intlayer
  - अंतर्राष्ट्रीयकरण
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# अपने ऐप का कई भाषाओं में अनुवाद कैसे करें

किसी ऐप का अनुवाद करने के लिए उसका टेक्स्ट कोड से बाहर निकालें, हर भाषा में उसका अनुवाद करें और हर उपयोगकर्ता को सही संस्करण दिखाएं। जिस वेब ऐप को आप खुद मेंटेन करते हैं, उसके लिए i18n लाइब्रेरी इस्तेमाल करें और पहला अनुवाद AI से लिखवाएं। अगर आप कोड नहीं बदल सकते, तो अनुवाद विजेट इस्तेमाल करें।

Intlayer, यानी मेरी बनाई ओपन सोर्स लाइब्रेरी, के साथ मौजूदा JavaScript ऐप के लिए चार कमांड काफ़ी हैं:

```bash
npx intlayer init     # फ़्रेमवर्क पहचानता है और पैकेज इंस्टॉल करता है
npx intlayer extract  # हार्डकोडेड टेक्स्ट को कंटेंट फ़ाइलों में ले जाता है
npx intlayer fill     # जो छूटा है उसका AI से अनुवाद करता है
npx intlayer test     # अब भी छूटे हुए अनुवाद दिखाता है
```

अगर आपका ऐप पहले से `next-intl`, `i18next` या कोई और i18n लाइब्रेरी इस्तेमाल करता है, तो आप [उसे रखकर ऊपर से Intlayer जोड़ सकते हैं](#अपनी-मौजूदा-i18n-लाइब्रेरी-के-ऊपर-intlayer-जोड़ें)।

<TOC/>

## आपके ऐप के लिए कौन सा समाधान सही है

| समाधान                | उदाहरण                                                             | किसके लिए अच्छा                 | मुख्य सीमा                                              |
| :-------------------- | :----------------------------------------------------------------- | :---------------------------- | :---------------------------------------------------- |
| i18n लाइब्रेरी          | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | ऐप जिन्हें आप मेंटेन करते हैं          | टेक्स्ट को कंपोनेंट से बाहर निकालना पड़ता है                   |
| कंपाइलर या एक्सट्रैक्टर    | Intlayer, Lingo.dev, `i18next-cli`                                 | हार्डकोडेड टेक्स्ट से भरे मौजूदा ऐप   | पहचान अनुमान पर आधारित है, इसलिए नतीजा जांचें              |
| कोडिंग एजेंट             | Claude Code, Cursor, Codex                                         | आपकी जगह सेटअप करना            | चलाने के लिए जांच न हो तो स्ट्रिंग छूट सकती हैं                |
| वेबसाइट विजेट या प्रॉक्सी | Weglot, Localize                                                   | साइटें जिनका कोड आप नहीं बदल सकते | सब्सक्रिप्शन लगता है और अनुवाद आपकी रिपॉज़िटरी से बाहर रहते हैं |
| अनुवाद प्लेटफ़ॉर्म         | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | अनुवादकों वाली टीमें              | ऐप में i18n लाइब्रेरी फिर भी चाहिए                        |

आप इन्हें मिलाकर इस्तेमाल कर सकते हैं। आम सेटअप है: एक i18n लाइब्रेरी, पहले ड्राफ़्ट के लिए AI और ज़रूरी पेज जांचने वाला एक व्यक्ति।

नेटिव मोबाइल ऐप के अपने फ़ॉर्मैट होते हैं: Xcode में String Catalogs, Android पर `strings.xml` और Flutter में ARB फ़ाइलें। React Native के लिए [React Native और Expo गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_react_native+expo.md) देखें।

## क्या आपको अपना i18n समाधान बनाना चाहिए

मेरी सलाह है कि मौजूदा समाधान इस्तेमाल करें। हर भाषा के लिए एक JSON फ़ाइल और एक `t()` फ़ंक्शन आधे दिन में बन जाते हैं, और i18n कैसे काम करता है यह सीखने का यह मज़ेदार तरीका है। लेकिन प्रोडक्शन में आपको उसके बाद आने वाली हर चीज़ मेंटेन करनी पड़ती है:

- भाषा की पहचान, कुकीज़ और रीडायरेक्ट
- स्थानीयकृत URL, `hreflang` और साइटमैप
- बहुवचन, तारीखें, संख्याएं और दाएं से बाएं लिखी जाने वाली भाषाएं
- बिना hydration एरर के सर्वर रेंडरिंग
- सिर्फ़ मौजूदा भाषा लोड करना, ताकि पेज हल्के रहें
- छूटे हुए अनुवाद उपयोगकर्ताओं से पहले ढूंढना

i18n लाइब्रेरी के मेंटेनर इन मामलों पर सालों लगाते हैं। जब कोई दूसरा उपयोगकर्ता बग या धीमे पेज की रिपोर्ट करता है, तो अगले अपडेट में आपको भी फ़िक्स मिल जाता है। अकेले Intlayer में लगभग 9,000 कमिट हैं (दिसंबर 2026 में 8,980), और इसके [टेस्ट और रिलीज़ के आंकड़े](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/is_intlayer_stable.md) सार्वजनिक हैं। `i18next` 2011 से मेंटेन किया जा रहा है। आप कोई भी लाइब्रेरी चुनें, वही काम दोबारा करने के बजाय उसी से शुरुआत करते हैं।

## 1. i18n लाइब्रेरी इस्तेमाल करें

i18n लाइब्रेरी हर टेक्स्ट को हर भाषा के लिए एक बार रखती है और उपयोगकर्ता के हिसाब से सही वाला दिखाती है। यह बहुवचन, तारीखें और, लाइब्रेरी के अनुसार, `/fr/about` जैसे स्थानीयकृत URL भी संभालती है।

ज़्यादातर लाइब्रेरी में आप हर टेक्स्ट की जगह एक key रखते हैं और हर भाषा की एक JSON फ़ाइल बनाते हैं। Intlayer में अनुवाद कंपोनेंट के बगल वाली फ़ाइल में रहते हैं:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      hi: "वापसी पर स्वागत है",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

अपने फ़्रेमवर्क के लिए लाइब्रेरी चुनने के लिए:

- [React के लिए i18n लाइब्रेरी कैसे चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_react_i18n_library.md)
- [Vue के लिए i18n लाइब्रेरी कैसे चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_vue_i18n_library.md)
- [Svelte के लिए i18n लाइब्रेरी कैसे चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_svelte_i18n_library.md)
- [Solid के लिए i18n लाइब्रेरी कैसे चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_solid_i18n_library.md)
- [Angular की i18n लाइब्रेरी की तुलना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. टेक्स्ट अपने आप निकालें

मौजूदा ऐप में सारा हार्डकोडेड टेक्स्ट ढूंढने में उसका अनुवाद करने से ज़्यादा समय लगता है। यह काम दो तरह के टूल करते हैं:

- एक्सट्रैक्टर आपका कोड एक बार दोबारा लिखते हैं। `i18next-cli instrument` टेक्स्ट को `t()` कॉल में लपेटता है, और `intlayer extract` उसे कंटेंट फ़ाइलों में ले जाता है।
- कंपाइलर बिल्ड के समय चलते हैं, इसलिए आप कंपोनेंट में सामान्य टेक्स्ट लिखते रहते हैं। [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) और Lingo.dev इसी तरह काम करते हैं।

दोनों अनुमान लगाते हैं कि कौन सी स्ट्रिंग उपयोगकर्ता को दिखती हैं। diff की समीक्षा करें, और API एरर जैसे सिर्फ़ रनटाइम पर बनने वाले टेक्स्ट को खुद संभालने के लिए तैयार रहें।

- [मौजूदा Next.js ऐप को बहुभाषी बनाएं](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/transform_existing_nextjs_app_using_compiler.md)
- [मौजूदा Vite और React ऐप को बहुभाषी बनाएं](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/transform_existing_vite_react_app_using_compiler.md)
- [कंपाइलर बनाम डिक्लेरेटिव i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)

## 3. कोडिंग एजेंट से करवाएं

"मेरे ऐप का अनुवाद करो" एक अस्पष्ट प्रॉम्प्ट है। भाषाएं, जैसे के तैसे रखने वाले शब्द और वह जांच बताएं जो साबित करे कि काम पूरा हो गया है:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

अगर एजेंट खुद फ़ाइलों का अनुवाद करता है, तो आपको `intlayer fill` के लिए API key नहीं चाहिए। [एजेंट स्किल्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md) और [MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) उसे ताज़ा डॉक्यूमेंटेशन देते हैं।

- [AI एजेंट को कौन सी i18n लाइब्रेरी सुझानी चाहिए?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/best_i18n_library_for_ai_agents.md)

## 4. अनुवाद विजेट जोड़ें

विजेट या प्रॉक्सी रेंडर हो चुके पेज का अनुवाद करता है, इसलिए कोड लगभग नहीं बदलता। यह वेबसाइट बिल्डर पर बनी मार्केटिंग साइट या ऐसी साइट के लिए ठीक है जिसे कोई दोबारा डिप्लॉय नहीं कर सकता।

सब्सक्राइब करने से पहले तीन चीज़ें जांचें: शब्दों और भाषाओं के साथ कीमत कैसे बढ़ती है, क्या हर भाषा का अपना URL है जिसे सर्च इंजन इंडेक्स कर सकें, और रद्द करने पर आपके अनुवादों का क्या होगा। लॉगिन के पीछे वाले पेजों के लिए यह भी देखें कि सेवा कौन सा डेटा पढ़ती है।

## 5. प्लेटफ़ॉर्म पर अनुवादकों के साथ काम करें

अनुवाद प्रबंधन प्रणाली (TMS) अनुवादकों को इंटरफ़ेस, समीक्षा का चरण और इतिहास देती है। यह ऐप की अनुवाद फ़ाइलों के साथ सिंक होती है पर उन्हें दिखाती नहीं, इसलिए समाधान 1 फिर भी चाहिए।

जब कई लोग टेक्स्ट संपादित करने लगें, तब यह फ़ायदेमंद है। अकेले के प्रोजेक्ट के लिए Git में रखी अनुवाद फ़ाइलें काफ़ी हैं।

- [अनुवाद प्रबंधन प्रणाली क्या है?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/translation_management_system.md)
- [JavaScript ऐप के लिए लोकलाइज़ेशन टूल](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/software_localization_tools.md)

## अपनी मौजूदा i18n लाइब्रेरी के ऊपर Intlayer जोड़ें

आपको अपनी मौजूदा i18n लाइब्रेरी और Intlayer में से एक चुनने की ज़रूरत नहीं है। दोनों को साथ इस्तेमाल करने के दो तरीके हैं।

![मौजूदा i18n लाइब्रेरी के साथ काम करता Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**लाइब्रेरी रखें और अनुवाद के लिए Intlayer इस्तेमाल करें।** [कंटेंट नियम](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) से Intlayer को अपनी मैसेज फ़ाइलें बताएं। `intlayer fill` आपकी JSON या PO फ़ाइलें पूरी करता है, `intlayer test` कमियां ढूंढता है, और आपका ऐप मूल लाइब्रेरी पर ही चलता रहता है।

**कोड रखें और इंजन बदलें।** [compat अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) आपकी लाइब्रेरी का API देता है और कंटेंट Intlayer से परोसता है। आपकी `useTranslations()` या `t()` कॉल और मैसेज फ़ाइलें बनी रहती हैं, और आप एक-एक कंपोनेंट करके `useIntlayer` पर जा सकते हैं।

`npx intlayer init` लाइब्रेरी पहचानता है, सही अडैप्टर इंस्टॉल करता है और कॉन्फ़िग लिखता है। पहले विकल्प के लिए इसकी जगह अपनी लाइब्रेरी की "अडैप्टर के बिना" गाइड देखें।

| आपकी लाइब्रेरी    | अडैप्टर के बिना                                                                                         | Compat अडैप्टर                                                                                   |
| :-------------- | :--------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------- |
| `next-intl`     | [गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_next-intl.md)     | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md)     |
| `next-i18next`  | [गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_next-i18next.md)  | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-i18next.md)  |
| `react-i18next` | [गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_react-i18next.md) | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md) |
| `i18next`       | [गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_i18next.md)       | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/i18next.md)       |
| `react-intl`    | [गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_react-intl.md)    | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-intl.md)    |
| `vue-i18n`      | [गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_vue-i18n.md)      | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                      | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                      | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                      | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                      | [अडैप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/ngx-translate.md) |

Paraglide के लिए अडैप्टर नहीं है, लेकिन [माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/migrate_from_paraglide_to_intlayer.md) है। Weglot जैसे विजेट अनुवाद अपनी सेवा पर रखते हैं, इसलिए अडैप्टर उन्हें पढ़ नहीं सकता।

## मौजूदा ऐप का चरण दर चरण अनुवाद

<Steps>
<Step number={1} title="प्रोजेक्ट सेट अप करें">

इसे अपने प्रोजेक्ट के रूट में चलाएं:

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

फिर अपनी भाषाएं और AI प्रोवाइडर लिखें:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` मॉडल को बताता है कि आपका ऐप क्या करता है। इससे "Save" या "Home" जैसे छोटे लेबल में मदद मिलती है।

</Step>
<Step number={2} title="टेक्स्ट निकालें">

```bash
npx intlayer extract
```

बदले जाने वाले कंपोनेंट चुनें। एक पेज से शुरू करें और बाकी करने से पहले जांच लें कि वह अब भी रेंडर होता है।

</Step>
<Step number={3} title="अनुवाद करें">

```bash
npx intlayer fill
```

![npx intlayer fill कमांड एक शीर्षक का अंग्रेज़ी, फ़्रेंच और स्पेनिश में अनुवाद करते हुए](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

यह कमांड छूटे हुए कंटेंट का अनुवाद करता है और मौजूदा अनुवाद बनाए रखता है। टोकन का भुगतान आप अपने AI प्रोवाइडर को करते हैं, या Ollama से लोकल मॉडल चलाते हैं।

</Step>
<Step number={4} title="नतीजा जांचें">

```bash
npx intlayer test
```

सबसे ज़रूरी पेज किसी मूल भाषी से पढ़वाएं: होम, कीमतें, चेकआउट और कानूनी टेक्स्ट। ऐसे बटन भी देखें जिनसे टेक्स्ट बाहर निकल रहा हो, क्योंकि जर्मन या फ़्रेंच टेक्स्ट अक्सर अंग्रेज़ी से लंबा होता है।

</Step>
<Step number={5} title="उपयोगकर्ताओं और सर्च इंजन को हर भाषा तक पहुंचाएं">

भाषा बदलने का विकल्प जोड़ें, हर भाषा को अपना URL दें और `hreflang` लिंक घोषित करें। कोड आपके फ़्रेमवर्क की गाइड में है।

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
- [Vite और React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_tanstack.md)
- [Vite और Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro.md)
- [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="मैं अपने ऐप का मुफ़्त में अनुवाद कैसे करूं?">

ओपन सोर्स i18n लाइब्रेरी इस्तेमाल करें और अनुवाद खुद लिखें, या उस कोडिंग एजेंट से लिखवाएं जिसका भुगतान आप पहले से करते हैं, या किसी लोकल मॉडल से। Intlayer की लाइब्रेरी और CLI Apache 2.0 के तहत मुफ़्त हैं, और `intlayer fill` Ollama के साथ चलता है, इसलिए आप API का भुगतान किए बिना अनुवाद कर सकते हैं।

</Question>
<Question title="क्या मैं कोड दोबारा लिखे बिना ऐप का अनुवाद कर सकता/सकती हूं?">

हां। कंपाइलर बिल्ड के समय टेक्स्ट निकालता है, जबकि कंपोनेंट में सामान्य टेक्स्ट बना रहता है। विजेट कोड को लगभग नहीं छूता, लेकिन तब आपके अनुवाद एक बाहरी सेवा पर निर्भर हो जाते हैं।

</Question>
<Question title="क्या ChatGPT या Claude मेरे ऐप का अनुवाद कर सकते हैं?">

हां, दोनों आपकी अनुवाद फ़ाइलों का अनुवाद कर सकते हैं। मॉडल को ऐप का उद्देश्य और न बदलने वाले शब्दों की सूची दें, फिर `intlayer test` जैसी जांच चलाएं, क्योंकि बड़ी फ़ाइलों में मॉडल स्ट्रिंग छोड़ सकते हैं।

</Question>
<Question title="अपना अनुवाद सिस्टम बनाएं या लाइब्रेरी इस्तेमाल करें?">

जो भी आप रिलीज़ करते हैं, उसके लिए लाइब्रेरी इस्तेमाल करें। लुकअप फ़ंक्शन जल्दी लिख जाता है, लेकिन दिक्कतें भाषा वाले URL, कुकीज़, बहुवचन, सर्वर रेंडरिंग और SEO में आती हैं, और मौजूदा लाइब्रेरी इन्हें पहले से संभालती हैं।

</Question>
<Question title="क्या मैं Intlayer को next-intl या i18next के साथ इस्तेमाल कर सकता/सकती हूं?">

हां। Intlayer आपकी मैसेज फ़ाइलें पूरी कर सकता है जबकि आपकी लाइब्रेरी उन्हें दिखाती रहे, या compat अडैप्टर से उसी API के पीछे का इंजन बदल सकता है। दोनों मामलों में आपकी अनुवाद कॉल वही रहती हैं।

</Question>
<Question title="मुझे अपने ऐप का अनुवाद पहले किन भाषाओं में करना चाहिए?">

अपने एनालिटिक्स में देश और ब्राउज़र की भाषाएं देखें, और उन एक या दो भाषाओं से शुरू करें जिनसे पहले से उपयोगकर्ता आ रहे हैं। बाद में भाषा जोड़ने के लिए कॉन्फ़िग में एक लाइन और `intlayer fill` को दोबारा चलाना काफ़ी है।

</Question>

</FAQ>

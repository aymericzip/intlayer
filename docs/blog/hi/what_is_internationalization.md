---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "i18n का अर्थ: अंतर्राष्ट्रीयकरण क्या है? (बनाम l10n)"
description: "i18n का मतलब है internationalization: i, 18 अक्षर, n। यह किन चीज़ों को कवर करता है, l10n, g11n और t9n से कैसे अलग है, कोड उदाहरणों और आम गलतियों के साथ।"
keywords:
  - i18n का अर्थ
  - i18n का फुल फॉर्म
  - i18n क्या है
  - i18n
  - i18n बनाम l10n
  - l10n
  - अंतर्राष्ट्रीयकरण
  - स्थानीयकरण
  - ब्लॉग
  - वेब डेवलपमेंट
  - बहुभाषी
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# i18n का अर्थ: अंतर्राष्ट्रीयकरण क्या है और यह l10n से कैसे अलग है

**i18n** शब्द internationalization (अंतर्राष्ट्रीयकरण) का छोटा रूप है: पहला अक्षर i, आखिरी अक्षर n, और बीच के 18 अक्षर। इसका मतलब है सॉफ़्टवेयर को इस तरह बनाना कि उसे किसी भी भाषा और क्षेत्र (टेक्स्ट, तारीखें, संख्याएँ, मुद्राएँ, टेक्स्ट की दिशा) के अनुसार ढाला जा सके, वह भी उसका कोड बदले बिना।

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## विषय सूची

<TOC/>

## i18n का क्या अर्थ है?

"i18n" एक numeronym है: ऐसा शब्द जिसे उसके पहले अक्षर, हटाए गए अक्षरों की संख्या और आखिरी अक्षर तक छोटा कर दिया जाता है। डेवलपर्स इसका उपयोग इसलिए करते हैं क्योंकि पूरा शब्द टाइप करने में लंबा है। ऐसे दूसरे आम उदाहरण हैं l10n (localization) और a11y (accessibility)।

व्यवहार में, एक अंतर्राष्ट्रीयकृत ऐप अपने टेक्स्ट और फ़ॉर्मैट को कोड से बाहर रखता है। हार्डकोडेड लेबल के बजाय:

```jsx
<button>Submit</button>
```

कंपोनेंट एक key पढ़ता है, और ऐप यूज़र की भाषा के लिए सही डिक्शनरी लोड करता है:

```jsx
<button>{t("submit_button")}</button>
```

जापानी जोड़ने के लिए आप एक जापानी डिक्शनरी जोड़ते हैं और कंपोनेंट को जैसा है वैसा ही छोड़ देते हैं।

## i18n बनाम l10n, g11n और t9n

| शब्द  | पूरा रूप               | यह किसे कवर करता है                                                                               | उदाहरण                                                           |
| :--- | :------------------- | :---------------------------------------------------------------------------------------------- | :--------------------------------------------------------------- |
| i18n | internationalization | कोड को किसी भी locale के लिए तैयार करना: निकाले गए strings, locale के अनुसार फ़ॉर्मैटिंग, दाएँ-से-बाएँ लेआउट | `<button>Submit</button>` को `t("submit_button")` से बदलना        |
| l10n | localization         | प्रोडक्ट को एक locale के अनुसार ढालना: अनुवादित टेक्स्ट, स्थानीय फ़ॉर्मैट, इमेज, कानूनी सामग्री                | "Envoyer" और दिन/महीना/साल वाली तारीखों के साथ फ़्रेंच वर्शन रिलीज़ करना |
| g11n | globalization        | कई बाज़ारों में बेचने की समग्र रणनीति, जो i18n और l10n को जोड़ती है                                      | जर्मनी और जापान में लॉन्च करने का फ़ैसला लेना, फिर दोनों के लिए काम करना   |
| t9n  | translation          | टेक्स्ट को एक भाषा से दूसरी भाषा में बदलना। यह l10n का एक हिस्सा है                                      | "Submit" का अनुवाद "Envoyer" करना                                 |

i18n एक बार किया जाता है, ज़्यादातर डेवलपर्स द्वारा। l10n हर नए locale के लिए दोहराया जाता है, अक्सर अनुवादकों द्वारा। i18n को ऐसी कार बनाने की तरह समझें जिसका स्टीयरिंग व्हील किसी भी तरफ़ लग सके, और l10n को UK में कार बेचने के लिए व्हील को दाईं ओर ले जाने की तरह।

## कोड में i18n कैसा दिखता है

बिना किसी लाइब्रेरी के एक न्यूनतम वर्शन:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

असली ऐप्स को इससे ज़्यादा चाहिए: plurals, हर पेज और हर locale के लिए lazy loading, typed keys, locale routing। यही काम i18n लाइब्रेरीज़ संभालती हैं। अपने stack के लिए एक चुनने के लिए:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_react_i18n_library.md)
- [Vue और Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_vue_i18n_library.md)
- [Svelte और SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next बनाम next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate बनाम Angular i18n बनाम Transloco बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [अपने ऐप का कई भाषाओं में अनुवाद कैसे करें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_translate_an_app.md)

## किन चीज़ों का अंतर्राष्ट्रीयकरण होना चाहिए?

1. टेक्स्ट: हेडिंग, मुख्य सामग्री, बटन, placeholders।
2. एरर मैसेज: "Invalid email address" फ़्रेंच में "Adresse e-mail non valide" बन जाता है।
3. ईमेल और नोटिफ़िकेशन: पासवर्ड रीसेट, ऑर्डर कन्फ़र्मेशन, push मैसेज।
4. Accessibility लेबल: `alt` टेक्स्ट और `aria-label` वैल्यू, ताकि स्क्रीन रीडर यूज़र की भाषा में बोलें।
5. संख्याएँ: अमेरिका में "1,000.50", जर्मनी में "1.000,50"।
6. मुद्राएँ: चिह्न, उसकी जगह और separators बदल जाते हैं ("$1,000.50" बनाम "1.000,50 €")। राशि को खुद convert करना pricing का फ़ैसला है, जो i18n के दायरे से बाहर है।
7. इकाइयाँ: अमेरिकी यूज़र्स के लिए 68°F, ज़्यादातर बाकी लोगों के लिए 20°C।
8. टेक्स्ट की दिशा: अरबी और हिब्रू दाएँ से बाएँ पढ़ी जाती हैं, इसलिए लेआउट को mirror होना पड़ता है।
9. तारीख और समय: अमेरिका में "12/25/2026, 3:00 PM", फ़्रांस में "25/12/2026 15:00"।
10. टाइम ज़ोन: 3:00 PM EST का वेबिनार लंदन के दर्शक के लिए 8:00 PM GMT होता है।

## i18n क्यों ज़रूरी है

जो लोग अंग्रेज़ी नहीं पढ़ते, वे आपका प्रोडक्ट तभी इस्तेमाल कर सकते हैं जब वह उनकी भाषा बोले, और अपने फ़ॉर्मैट में दिखाई गई तारीखें, कीमतें और इकाइयाँ सही ढंग से पढ़ना आसान होता है। सर्च इंजन भी हर भाषा के वर्शन को उसके अपने बाज़ार में रैंक कर सकते हैं, बशर्ते URLs, `hreflang` टैग और `<html lang>` सही ढंग से सेट हों। देखें [SEO और i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/internationalization_and_SEO.md) और [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md)।

- [SEO और i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/internationalization_and_SEO.md)
- [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md)

## i18n की आम चुनौतियाँ

![i18n की परेशानियों का चित्रण](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- मेंटेनेंस: सामग्री का हर बदलाव हर भाषा तक पहुँचना चाहिए, वरना वर्शन एक-दूसरे से अलग होते जाते हैं।
- String concatenation: `"Hello, " + username + "!"` उन भाषाओं में टूट जाता है जिनमें शब्दों का क्रम अलग होता है। `Hello, {username}!` जैसे placeholders का उपयोग करें।
- Plurals: अंग्रेज़ी में दो रूप होते हैं, अरबी में छह, जापानी में एक। ICU MessageFormat या अपनी लाइब्रेरी की plural API का उपयोग करें। देखें [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/icu_message_format.md)।
- टेक्स्ट की लंबाई: जर्मन strings अक्सर अंग्रेज़ी से लंबे होते हैं, इसलिए fixed-width बटन overflow हो जाते हैं।
- Encoding: हर जगह UTF-8 का उपयोग करें, वरना गैर-लैटिन लिपियाँ बिगड़े हुए टेक्स्ट में बदल जाती हैं।
- भाषा बदलना: यूज़र्स उम्मीद करते हैं कि वे ऐप रीलोड किए बिना या दोबारा साइन इन किए बिना भाषा बदल सकें।
- दाएँ-से-बाएँ (RTL) सपोर्ट: RTL देर से जोड़ने का मतलब है लेआउट पर दोबारा काम करना।
- सांस्कृतिक अर्थ: आइकन, रंग और इशारों का हर जगह एक ही मतलब नहीं होता।

- [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/icu_message_format.md)

## बेस्ट प्रैक्टिसेज़

- पहले commit से ही i18n की योजना बनाएँ। बाद में जोड़ने का मतलब है पूरे codebase में हार्डकोडेड strings खोजना।
- एक लाइब्रेरी का उपयोग करें। Plurals, interpolation और फ़ॉर्मैटिंग पहले से हल की गई समस्याएँ हैं।
- कंपोनेंट्स में एक भी हार्डकोडेड टेक्स्ट न रखें। एक lint rule इसे लागू कर सकता है।
- तारीखों, संख्याओं, मुद्राओं और सूचियों के लिए हाथ से फ़ॉर्मैट करने के बजाय `Intl` APIs का उपयोग करें। देखें [तारीख, समय और संख्या फ़ॉर्मैटिंग](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/date_time_number_formatting_locales.md)।
- छूटे हुए अनुवादों को यूज़र्स तक पहुँचने से पहले CI में पकड़ें। देखें [छूटे हुए अनुवादों का पता लगाना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md)।
- अनुवादकों को संदर्भ दें: स्क्रीनशॉट, एक विज़ुअल एडिटर या preview environment ऐसे अनुवादों को रोकते हैं जो UI में फ़िट नहीं होते।

- [तारीख, समय और संख्या फ़ॉर्मैटिंग](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/date_time_number_formatting_locales.md)
- [छूटे हुए अनुवादों का पता लगाना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md)

## अनुवाद फ़ाइलें बनाम CMS

किसी ब्लॉग या मार्केटिंग साइट के लिए, WordPress, Wix या Drupal जैसा CMS आमतौर पर कई भाषाओं को सीधे संभाल लेता है। बिज़नेस लॉजिक वाले एप्लिकेशन में सामग्री आमतौर पर codebase के अंदर अनुवाद फ़ाइलों में रहती है, जिन्हें एक i18n लाइब्रेरी मैनेज करती है।

अनुवाद फ़ाइलों की एक कमी है: सामग्री के बदलाव के लिए कोड बदलाव और deploy की ज़रूरत होती है। सामग्री को headless CMS में ले जाने से यह हल हो जाता है, लेकिन इसकी अपनी कीमतें हैं:

- हर CMS कई भाषाओं को अच्छी तरह सपोर्ट नहीं करता, इसलिए plugins और workarounds जमा होते जाते हैं।
- Locales दो बार कॉन्फ़िगर होते हैं, एक बार CMS में और एक बार ऐप में।
- CMS और कोड के बीच बँटी सामग्री को एक जैसा रखना मुश्किल होता है।
- प्रीमियम CMS प्लान और i18n add-ons पैसे लेते हैं।

चुनाव इस आधार पर करें कि सामग्री कौन एडिट करता है। अगर डेवलपर्स करते हैं, तो repo में फ़ाइलें काफ़ी हैं। अगर कोई कंटेंट टीम करती है, तो CMS या आपकी अनुवाद फ़ाइलों से जुड़े एडिटर की योजना बनाएँ।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="i18n का फुल फॉर्म क्या है?">

Internationalization (अंतर्राष्ट्रीयकरण)। "18" पहले "i" और आखिरी "n" के बीच के 18 अक्षरों की जगह लेता है।

</Question>

<Question title="i18n का उच्चारण कैसे करते हैं?">

इसे आमतौर पर "i-eighteen-n" पढ़ा जाता है। कुछ लोग सीधे "internationalization" कहते हैं।

</Question>

<Question title="i18n और l10n में क्या अंतर है?">

i18n कोड को किसी भी locale को सपोर्ट करने के लिए तैयार करता है। l10n (localization) प्रोडक्ट को एक खास locale के अनुसार ढालता है, टेक्स्ट का अनुवाद करके और स्थानीय फ़ॉर्मैट लागू करके।

</Question>

<Question title="क्या i18n और अनुवाद एक ही चीज़ हैं?">

नहीं। अनुवाद (t9n) केवल टेक्स्ट है। i18n में plurals, तारीखें, संख्याएँ, मुद्राएँ, टेक्स्ट की दिशा और वह कोड संरचना भी शामिल है जो इन सबको बदलने योग्य बनाती है।

</Question>

<Question title="क्या किसी मौजूदा ऐप में i18n बाद में जोड़ा जा सकता है?">

हाँ, लेकिन शुरुआत से करने की तुलना में यह ज़्यादा महँगा पड़ता है: हर हार्डकोडेड string को खोजकर निकालना पड़ता है, और एक भाषा के लिए बने लेआउट को लंबे टेक्स्ट या दाएँ-से-बाएँ लिपियों के लिए अक्सर दोबारा बनाना पड़ता है।

</Question>

</FAQ>

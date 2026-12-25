---
createdAt: 2026-07-08
updatedAt: 2026-12-24
priority: 8
title: Live Content | Rebuild के बिना production में ऐप का content अपडेट करें
description: चल रहे ऐप का content, production में भी, Intlayer Studio या visual editor से बिना दोबारा बिल्ड या redeploy किए अपडेट करें।
keywords:
  - लाइव सिंक
  - Live Content
  - Studio
  - विज़ुअल एडिटर
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`liveSync` कॉन्फ़िगरेशन का नाम बदलकर `liveContent` किया गया। Proxy मोड (`intlayer live 3000:4143`), `/_intlayer` के अंतर्गत live routes, वैकल्पिक `liveSyncURL` (केवल origin), हर import मोड में पेज बिना reload के अपडेट होते हैं, `.intlayer` में कुछ नहीं लिखा जाता"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Intlayer CMS दस्तावेज़ से अलग करके अपने स्वयं के पेज पर ले जाया गया"
  - version: 6.0.1
    date: 2025-09-22
    changes: "लाइव सिंक दस्तावेज़ीकरण जोड़ें"
  - version: 6.0.0
    date: 2025-09-04
    changes: "`hotReload` फ़ील्ड को `liveSync` से बदलें"
author: aymericzip
---

# Intlayer Live Content

Live Content चल रहे ऐप का content, production में भी, बिना rebuild या redeploy के अपडेट करता है: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) या visual editor में किए गए बदलाव उस तक पहुँचते हैं। खुले पेज बिना reload के अपडेट होते हैं, और आपका सर्वर नया content रेंडर करता है।

आपका ऐप अपने build का कंटेंट रखता है। `intlayer live` उसके बगल में चलता है, Studio के बदलाव मेमोरी में रखता है और केवल वही dictionaries परोसता है जो build के बाद बदली हैं। यह `.intlayer` में कभी नहीं लिखता, इसलिए read-only containers में चलता है।

## विषय-सूची

<TOC/>

## Live Content चालू करना

<Steps>
<Step number={1} title="इसे अपने कॉन्फ़िगरेशन में चालू करें">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Studio के बदलाव पाने के लिए आपके प्रोजेक्ट की access key
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

इस बदलाव के बाद अपने ऐप को दोबारा build करें: हर dictionary एक revision रखती है जिससे Live Content तुलना करता है। Live Content हर `importMode` के साथ काम करता है।

live routes हमेशा `/_intlayer` के अंतर्गत होते हैं। `liveContent.url` के बिना पेज उन्हें आपके ऐप के origin पर खोजते हैं: नीचे दिया proxy मोड उन्हें वहीं परोसता है, इसलिए यह CORS या CSP बदले बिना किसी भी domain पर काम करता है।

</Step>
<Step number={2} title="अपने ऐप को intlayer live के पीछे शुरू करें">

`intlayer live 3000:4143` port `3000` पर सुनता है, आपका ऐप port `4143` पर शुरू करता है, उसे हर request आगे भेजता है और live routes को `/_intlayer` के अंतर्गत परोसता है। आपके ऐप को उसका port `PORT` environment variable में मिलता है।

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite `PORT` नहीं पढ़ता: उसे `--port` से दूसरा port दें। `--strictPort` के साथ, port व्यस्त होने पर Vite दूसरे port पर जाने के बजाय रुक जाता है।

  </Tab>
  <Tab label="Node सर्वर" value="node">

TanStack Start, React Router, Nuxt, SvelteKit, SolidStart या Astro से बने ऐसे सर्वर के लिए जो `PORT` पढ़ता है:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

ऐप किसी proxy के पीछे नहीं, बल्कि डिवाइस पर चलता है: `intlayer live` को अकेले शुरू करें और `liveContent.url` को अपने कंप्यूटर के IP पर पॉइंट करें।

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // Android emulator पर 10.0.2.2
},
```

  </Tab>
</Tabs>

ports के बिना `intlayer live` अकेले चलता है और आपका ऐप नहीं परोसता। `liveContent.url` को उसके origin पर सेट करें, path के बिना: `intlayer live` इस URL के port पर सुनता है (port न होने पर `4000`)।

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

जब कोई स्थानीय `liveContent.url` उस port की ओर इशारा नहीं करता जिस पर `intlayer live` सुनता है, जैसे `intlayer live 3000:4143` के साथ `http://localhost:4000`, तो `intlayer live` शुरू होते ही रुक जाता है। reverse proxy के पीछे, जहाँ public URL का port अलग होता है, `liveContent.port` को उस port पर सेट करें जिस पर `intlayer live` सुनता है।

</Step>
<Step number={3} title="Studio में dictionary एडिट करें">

अपना ऐप खोलें और Studio में बदलाव सहेजें: इस dictionary को दिखाने वाले कॉम्पोनेंट कुछ सेकंड में अपडेट हो जाते हैं।

</Step>
</Steps>

## कंटेंट कैसे अपडेट होता है

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **ब्राउज़र** तब तक एक event stream खुला रखते हैं जब तक कोई कॉम्पोनेंट कंटेंट दिखा रहा हो। जब उनकी दिखाई जा रही dictionary बदलती है, तो वे उस dictionary को केवल दिखाए जा रहे locale में लोड करते हैं, फिर उसे पढ़ने वाले कॉम्पोनेंट दोबारा render करते हैं।
- **आपका सर्वर** render करते समय state को प्रति सेकंड अधिकतम एक बार जाँचता है, और तब तक पिछला कंटेंट परोसता है। `intlayer live` से शुरू होने पर उसे बदलाव तुरंत मिलते हैं।
- **React Native** ऐप के foreground में रहने पर हर 10 सेकंड में state जाँचता है।

हर framework बदलाव को इस तरह render करता है:

| Framework                                                 | सर्वर रेंडरिंग                                                                    | ब्राउज़र                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Next.js                                                   | नया कंटेंट render करके HTML के साथ भेजता है। खुले पेज Server Components को रीफ़्रेश करते हैं। | सर्वर द्वारा भेजे कंटेंट से hydrate होता है, फिर बदलावों का पालन करता है। |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | कॉम्पोनेंट build का कंटेंट render करते हैं।                                            | build के कंटेंट से hydrate होते हैं, फिर नया कंटेंट दिखाते हैं।              |
| Vite single-page ऐप                                       | कोई नहीं।                                                                      | नया कंटेंट दिखाता है।                                              |
| Astro पेज, loaders, API routes (`getIntlayer`)             | नया कंटेंट पढ़ता है।                                                               | Islands ऊपर दिए अपने framework का पालन करते हैं।                   |
| React Native                                              | कोई नहीं।                                                                      | नया कंटेंट दिखाता है।                                              |

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md) भी इसी कनेक्शन का उपयोग करते हैं। Live Content के बिना, access key कॉन्फ़िगर होने पर `intlayer build` Studio की flag values और experiments शामिल करता है।

## Live Content को deploy करना

<Steps>
<Step number={1} title="एक ही port खोलें">

proxy मोड में आपका ऐप और live routes एक ही public port साझा करते हैं (ऊपर `3000`)। Docker के साथ केवल यही port publish करें। किसी domain के पीछे पूरी साइट को उसी पर फ़ॉरवर्ड करें: न subdomain चाहिए, न अतिरिक्त route।

</Step>
<Step number={2} title="event stream को बिना buffer के रखें">

`intlayer live` `/_intlayer/events` का जवाब `X-Accel-Buffering: no` के साथ देता है, जिसे nginx मानता है। किसी अन्य reverse proxy या load balancer के लिए इस path पर response buffering बंद करें और खुले रहने वाले कनेक्शन की अनुमति दें।

</Step>
<Step number={3} title="इसे Intlayer backend तक पहुँचने दें">

`intlayer live` Studio के बदलाव पाने के लिए `studio.backendURL` (डिफ़ॉल्ट `https://back.intlayer.org`) से एक HTTPS कनेक्शन खुला रखता है। इस outbound कनेक्शन की अनुमति दें।

</Step>
</Steps>

## नोट्स और सीमाएँ

- build के समय render किया गया (static) Next.js पेज Server Components में अपने build का कंटेंट रखता है: बदलाव दिखाने के लिए उसे dynamic बनाएँ। Client कॉम्पोनेंट हर पेज पर अपडेट होते हैं।
- अगर `liveContent.url` आपकी साइट से अलग origin पर है, तो केवल `auth.applicationURL` के डोमेन के पेज और local पेज live routes पढ़ सकते हैं। बाकी origins को `403` मिलता है।
- आपकी साइट से अलग origin पर मौजूद `liveContent.url` को आपकी सुरक्षा नीति (CSP) के `connect-src` में अनुमति देनी होगी।
- अगर `intlayer live` तक पहुँचा न जा सके, तो खुले पेज अंतिम प्राप्त कंटेंट रखते हैं और अपने आप दोबारा जुड़ जाते हैं।
- `/_intlayer` routes सार्वजनिक और read-only हैं। कंटेंट और flags सिर्फ़ Studio में बदलते हैं, ऐसे account या access key से जिसे लिखने की अनुमति हो। `clientSecret` कभी ब्राउज़र तक नहीं पहुँचता।
- विज़िटर परोसे गए सभी flags और dictionaries पढ़ सकते हैं। उनमें कभी कोई secret न रखें, और permissions की जाँच flag से नहीं, अपने सर्वर पर करें।

## FAQ

<FAQ>

<Question title="क्या intlayer live .intlayer फ़ोल्डर में लिखता है?">

नहीं। यह शुरू होते समय `.intlayer` पढ़ता है और Studio के बदलाव मेमोरी में रखता है। आपका container उसे read-only माउंट कर सकता है।

</Question>
<Question title="क्या Live Content मेरे पेज धीमे करता है?">

नहीं। कॉम्पोनेंट Live Content का इंतज़ार कभी नहीं करते: बदली हुई dictionary लोड होने तक वे पिछला कंटेंट दिखाते हैं। केवल build के बाद बदली dictionaries लोड होती हैं। `liveContent` के बिना बना build Live Content का कोड bundle से हटा देता है।

</Question>
<Question title="क्या मुझे importMode: 'fetch' चाहिए?">

नहीं। हर import मोड Studio के बदलावों का पालन करता है।

</Question>

</FAQ>

## उपयोगी लिंक्स

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)
- [स्व-होस्टिंग गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

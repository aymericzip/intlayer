---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "Intlayer GitHub App: Pull Request में अनुवाद स्वचालित करें"
description: "अपने pull request में छूटे हुए कंटेंट का अनुवाद करने, आवश्यक locale जाँचने और Intlayer Studio के संपादन अपनी रिपॉज़िटरी में commit करने के लिए Intlayer GitHub App इंस्टॉल करें।"
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - स्वचालित अनुवाद
  - CI/CD
  - Intlayer
  - स्थानीयकरण
  - डेवलपमेंट टूल्स
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# GitHub App: अपने Pull Request में अनुवाद स्वचालित करें

[Intlayer GitHub App](https://github.com/apps/intlayer-i18n) आपकी रिपॉज़िटरी को Intlayer से जोड़ता है। इंस्टॉल होने के बाद यह:

- एक pull request खोलता है, जिसमें आपके कंटेंट का अनुवाद और जाँच करने वाले workflow होते हैं,
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) को आपकी चुनी हुई रिपॉज़िटरी में commit करने देता है, और इसके लिए टीम के किसी सदस्य के GitHub खाते पर निर्भर नहीं रहता।

आपके कोड का build आपके अपने GitHub Actions में चलता है, Intlayer के सर्वर पर नहीं।

## App सेट अप करें

<Steps>

<Step number={1} title="अपनी रिपॉज़िटरी तैयार करें">

आपकी default branch में `intlayer.config` फ़ाइल होनी चाहिए। अगर अभी नहीं है, तो यह चलाएँ:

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

आप app पहले भी इंस्टॉल कर सकते हैं: फ़ाइल default branch में पहुँचते ही यह अपना pull request खोलता है।

</Step>

<Step number={2} title="App इंस्टॉल करें">

App को GitHub पर उसके पेज से इंस्टॉल किया जाता है। यह पेज Intlayer के source code की रिपॉज़िटरी नहीं है, और आपके कंप्यूटर या dependencies में कुछ नहीं जोड़ा जाता।

1. [Intlayer app का पेज](https://github.com/apps/intlayer-i18n) खोलें और **Install** पर क्लिक करें।
2. अपना खाता या organization चुनें।
3. **Only select repositories** चुनें, फिर वे रिपॉज़िटरी चुनें जो Intlayer का उपयोग करती हैं।
4. **Install** पर क्लिक करें।

GitHub app को केवल इन्हीं रिपॉज़िटरी तक पहुँच देता है। फिर app उन सभी रिपॉज़िटरी में pull request खोलता है जिनमें `intlayer.config` फ़ाइल है।

Organization में किसी owner को इंस्टॉलेशन की मंज़ूरी देनी पड़ सकती है।

</Step>

<Step number={3} title="AI key जोड़ें">

अनुवाद workflow को AI तक पहुँच चाहिए। अपनी रिपॉज़िटरी में **Settings → Secrets and variables → Actions** खोलें और इनमें से एक जोड़ें:

- `AI_API_KEY`: आपके AI provider की key। Default OpenAI है। कोई दूसरा provider इस्तेमाल करने के लिए `intlayer-fill.yml` में `AI_PROVIDER` और `AI_MODEL` बदलें।
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: आपकी [Studio access key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/access_keys.md)। `intlayer-fill.yml` में संबंधित पंक्तियों को uncomment भी करें।

Key के बिना अनुवाद का चरण छोड़ दिया जाता है और workflow हरा रहता है।

</Step>

<Step number={4} title="Pull request को merge करें">

App **ci: add Intlayer workflows** नाम का pull request खोलता है। इसे देखें, फिर merge करें। यह इन्हें जोड़ता है:

| फ़ाइल                                  | हर pull request पर                                                                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | छूटे हुए कंटेंट का अनुवाद करके उसे branch में commit करता है                                                                             |
| `.github/workflows/intlayer-test.yml` | [आवश्यक locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) में अनुवाद छूटे होने पर विफल होता है |

Commands आपके package manager और, यदि हो, तो आपके monorepo के अनुसार होते हैं। पहले से मौजूद फ़ाइलें नहीं बदली जातीं।

</Step>

<Step number={5} title="रिपॉज़िटरी को Studio से जोड़ें" isOptional={true}>

यह चरण तब करें जब आप चाहते हों कि Studio अपने संपादन आपकी रिपॉज़िटरी में commit करे, या कंटेंट बदलने पर आपकी pipeline चलाए।

1. [/projects#repository](https://studio.intlayer.org/projects#repository) खोलें और **GitHub** पर क्लिक करें।
2. रिपॉज़िटरी चुनें। आपके GitHub खाते के पास उसमें write access होना चाहिए।
3. अपने मनचाहे विकल्प चालू करें, जैसे **Studio संपादनों को रिपॉज़िटरी में कमिट करें**।

<StudioView page="projects#repository" highlight="provider" />

अगर रिपॉज़िटरी app इंस्टॉल करने से पहले जुड़ी थी, तो उसे डिस्कनेक्ट करके फिर से जोड़ें। इसके बाद Studio आपके GitHub खाते की जगह app का उपयोग करता है।

</Step>

</Steps>

## जाँचें कि यह काम कर रहा है

ऐसा pull request खोलें जो केवल आपकी default भाषा में टेक्स्ट जोड़ता हो। **Intlayer Fill** छूटे हुए अनुवाद branch में commit करता है।

## अनुमतियाँ

| अनुमति             | पहुँच           | उपयोग                                                                               |
| ----------------- | ------------- | ----------------------------------------------------------------------------------- |
| **Contents**      | पढ़ना और लिखना | आपका कॉन्फ़िगरेशन ढूँढना और कंटेंट commit करना                                              |
| **Pull requests** | पढ़ना और लिखना | सेटअप का pull request खोलना, और branch protected होने पर Studio के संपादन प्रस्तावित करना |
| **Workflows**     | पढ़ना और लिखना | Workflow फ़ाइलें जोड़ना                                                                 |
| **Metadata**      | केवल पढ़ना      | GitHub हर app के लिए इसे आवश्यक मानता है                                                |

चुनी हुई रिपॉज़िटरी बदलने या app हटाने के लिए GitHub पर **Settings → Applications → Installed GitHub Apps** खोलें। Organization के लिए, उस organization में **Settings → GitHub Apps** खोलें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="App ने pull request क्यों नहीं खोला?">

App इन स्थितियों में कुछ नहीं करता:

- default branch में `intlayer.config` फ़ाइल नहीं है,
- दोनों workflow फ़ाइलें पहले से मौजूद हैं,
- यह pull request पहले खोला जा चुका है, भले ही आपने उसे बंद कर दिया हो।

आख़िरी स्थिति में `npx intlayer init ci` से workflow ख़ुद जोड़ें।

</Question>

<Question title="क्या GitHub Actions में Intlayer इस्तेमाल करने के लिए app ज़रूरी है?">

नहीं। `npx intlayer init ci` वही workflow लिखता है। [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) देखें।

</Question>

<Question title="क्या यह GitLab, Bitbucket या Codeberg के साथ काम करता है?">

App केवल GitHub के लिए है। दूसरे provider के लिए `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>` का उपयोग करें।

</Question>

<Question title="अनुवाद के बाद मेरा pull request अपने checks का इंतज़ार क्यों करता है?">

**Intlayer Fill** का commit आपके workflow दोबारा शुरू नहीं करता। अगर आपकी branch में checks आवश्यक हैं, तो उन्हें चलाने के लिए pull request में एक और commit push करें।

</Question>

</FAQ>

## संबंधित दस्तावेज़

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)
- [Studio प्रोजेक्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/projects.md)
- [CLI से अनुवाद पूरे करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)

---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "अनुवाद के लिए Intlayer CI/CD इंटीग्रेशन"
description: स्वचालित सामग्री प्रबंधन और परिनियोजन के लिए Intlayer को अपने CI/CD पाइपलाइन में एकीकृत करना सीखें।
keywords:
  - CI/CD
  - सतत एकीकरण
  - सतत परिनियोजन
  - स्वचालन
  - अंतरराष्ट्रीयकरण
  - प्रलेखन
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "इतिहास प्रारंभ करें"
author: aymericzip
---

# CI/CD पाइपलाइन में स्वचालित अनुवाद उत्पन्न करें

Intlayer आपके सामग्री घोषणा फ़ाइलों के लिए अनुवादों का स्वचालित उत्पादन करने की अनुमति देता है। आपके कार्यप्रवाह के आधार पर इसे प्राप्त करने के कई तरीके हैं।

## विषय सूची

<TOC/>

## Studio का उपयोग करना

Intlayer के साथ, आप एक ऐसा कार्यप्रवाह अपना सकते हैं जहाँ केवल एक ही स्थानीय भाषा स्थानीय रूप से घोषित की जाती है, जबकि सभी अनुवाद Studio के माध्यम से दूरस्थ रूप से प्रबंधित किए जाते हैं। यह सामग्री और अनुवादों को कोडबेस से पूरी तरह से अलग करने की अनुमति देता है, जिससे सामग्री संपादकों के लिए अधिक लचीलापन मिलता है और हॉट कंटेंट रीलोडिंग सक्षम होती है (परिवर्तन लागू करने के लिए एप्लिकेशन को पुनः निर्माण करने की आवश्यकता नहीं होती)।

<StudioView page="translate" />

### उदाहरण विन्यास

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // वैकल्पिक locales remotely manage होंगे
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // यदि आप Studio इस्तेमाल करते हैं तो Studio credentials
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // एकसमान अनुवाद generation में मदद करता है
  },
};

export default config;
```

Studio के बारे में अधिक जानने के लिए, [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) देखें।

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

## Husky का उपयोग करना

आप अपने स्थानीय Git वर्कफ़्लो में अनुवाद निर्माण को [Husky](https://typicode.github.io/husky/) का उपयोग करके एकीकृत कर सकते हैं।

### उदाहरण विन्यास

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // वैकल्पिक locales remotely manage होंगे
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // एकसमान अनुवाद generation में मदद करता है
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # यह सुनिश्चित करने के लिए कि dictionaries up to date हैं
npx intlayer fill --unpushed --mode complete    # केवल छूटी content भरता है, मौजूदा को update नहीं करता
```

> Intlayer CLI कमांड और उनके उपयोग के बारे में अधिक जानकारी के लिए, [CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

- [CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)

> यदि आपके रिपॉजिटरी में कई ऐप्स अलग-अलग intlayer इंस्टेंस का उपयोग कर रहे हैं, तो आप `--base-dir` तर्क इस प्रकार उपयोग कर सकते हैं:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## आपकी CI pipeline में

`intlayer init ci` दो jobs लिखता है, जो हर pull request या merge request पर चलती हैं:

- **fill** pull request की छूटी हुई content का AI से अनुवाद करती है, फिर उसे branch में commit करती है।
- **test** तब fail होती है जब आवश्यक locales में अनुवाद छूटे हों।

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

GitHub पर [Intlayer GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/github_app.md) भी इन फ़ाइलों को pull request में प्रस्तावित कर सकता है।

Provider आपके `origin` remote से तय होता है। इसे `--provider <github|gitlab|bitbucket|codeberg>` से सेट करें।

| Provider                    | Files                                                                          |
| --------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions              | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, self-hosted सहित | `.gitlab/intlayer.gitlab-ci.yml`, यहाँ से include: `.gitlab-ci.yml`              |
| Bitbucket Pipelines         | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)  | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

मौजूदा `.gitlab-ci.yml` या `bitbucket-pipelines.yml` कभी नहीं बदली जाती: command जोड़ी जाने वाली पंक्तियाँ print करता है।

### Pipeline को AI का access दें

अपनी repository के secrets या variables में इनमें से एक जोड़ें:

- `AI_API_KEY`: आपकी अपनी AI provider key। `AI_PROVIDER` और `AI_MODEL` model चुनते हैं।
- `INTLAYER_CLIENT_ID` और `INTLAYER_CLIENT_SECRET`: आपकी [Studio access key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/access_keys.md)। GitHub और Codeberg पर workflow की इन पंक्तियों को भी uncomment करें।

इन्हें कहाँ जोड़ें:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. "Protect variable" को unchecked रहने दें।
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### GitLab को अनुवाद push करने दें

GitLab job को push का अधिकार चाहिए। Settings → CI/CD → Job token permissions में Git push requests की अनुमति दें, या `write_repository` scope वाले project access token के साथ `INTLAYER_GIT_TOKEN` variable जोड़ें।

### Context के रूप में component code

Job आपके code के checkout में चलती है, इसलिए `intlayer fill` local की तरह ही [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) द्वारा extract किए गए components का source AI को भेजता है। किसी component को edit करना उसकी dictionary चुनने के लिए काफ़ी है। इसे बंद करने के लिए command में `--no-component-context` जोड़ें।

> Monorepo में, `--ci` हर command को repository के हर Intlayer project में चलाता है।

> `--git-diff` केवल target branch के बाद बदली content चुनता है, जिसे `--git-diff-base` से सेट किया जाता है (default `origin/main`)।

- [CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="fill job के translations commit करने के बाद भी Intlayer test check red क्यों रहता है?">

GitHub Actions पर fill और test workflows pull request पर एक साथ शुरू होते हैं, इसलिए test job उस commit को check करता है जो translations से पहले मौजूद था। bot के commit message में `[skip ci]` होता है, यानी कोई नया run शुरू नहीं होता। fill के push करने के बाद test job को दोबारा चलाएँ, या branch पर एक और commit push करें।

</Question>

<Question title="forks से आए pull requests पर Intlayer fill workflow क्यों नहीं चलता?">

Generate किया गया GitHub workflow forks को जानबूझकर skip करता है: fork से आए pull request के पास आपके repository secrets का access नहीं होता और वह job से push प्राप्त नहीं कर सकता। test workflow को किसी AI key की ज़रूरत नहीं होती। Contributor के content को translate करने के लिए, main repository की किसी branch पर खुद `intlayer fill` चलाएँ।

</Question>

<Question title="क्या CI job हर pull request पर पूरा project translate करता है?">

नहीं। Generate की गई command `intlayer fill --git-diff --mode complete` है, जिसकी तुलना target branch से की जाती है। यह pull request में बदला गया content चुनती है और मौजूदा translations को दोबारा लिखे बिना missing translations भरती है। बाकी filters के लिए [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) देखें।

</Question>

</FAQ>

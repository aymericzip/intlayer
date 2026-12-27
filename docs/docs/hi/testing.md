---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "Intlayer से अपने अनुवाद टेस्ट करें"
description: "अपना Intlayer कंटेंट टेस्ट करें: छूटे अनुवाद पकड़ें, CI में डिक्शनरी जाँचें और यूनिट टेस्ट में प्रति लोकेल कंपोनेंट रेंडर करें।"
keywords:
  - परीक्षण
  - Intlayer
  - अंतर्राष्ट्रीयकरण
  - Studio
  - सामग्री प्रबंधन प्रणाली
  - विज़ुअल एडिटर
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "स्पष्ट करना कि आवश्यक स्थानीय भाषाएँ गायब होने पर content test गैर-शून्य कोड के साथ बाहर निकलता है"
  - version: 6.0.1
    date: 2025-10-05
    changes: "टेस्ट को async बनाया और build विकल्प जोड़ा"
  - version: 6.0.0
    date: 2025-09-20
    changes: "परीक्षण का परिचय"
author: aymericzip
---

# आपकी सामग्री का परीक्षण

यह मार्गदर्शिका दिखाती है कि कैसे अपने शब्दकोशों की पूर्णता को स्वचालित रूप से सत्यापित करें, शिपिंग से पहले गायब अनुवाद पकड़ें, और अपने ऐप में स्थानीयकृत UI का परीक्षण करें।

## आप क्या परीक्षण कर सकते हैं

- **गायब अनुवाद**: यदि किसी भी शब्दकोश के लिए आवश्यक स्थानीय भाषाएँ गायब हैं तो CI असफल हो जाएगा।
- **स्थानीयकृत UI रेंडरिंग**: किसी विशिष्ट स्थानीय प्रदाता के साथ घटकों को रेंडर करें और दिखाई देने वाले टेक्स्ट/विशेषताओं पर सत्यापन करें।
- **बिल्ड-टाइम ऑडिट**: `npx intlayer content test` को स्थानीय रूप से या CI में चलाएं; आवश्यक अनुवाद गायब होने पर यह गैर-शून्य कोड के साथ बाहर निकलता है।

## त्वरित प्रारंभ: CLI के माध्यम से ऑडिट

अपने प्रोजेक्ट रूट से ऑडिट चलाएं:

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

उपयोगी फ्लैग्स:

- `--env-file [path]`: किसी फ़ाइल से पर्यावरण चर लोड करें।
- `-e, --env [name]`: एक पर्यावरण प्रोफ़ाइल चुनें।
- `--base-dir [path]`: समाधान के लिए ऐप बेस डायरेक्टरी सेट करें।
- `--verbose`: विस्तृत लॉग दिखाएं।
- `--prefix [label]`: लॉग लाइनों के लिए उपसर्ग जोड़ें।
- `--build [build]`: जाँच से पहले डिक्शनरी बिल्ड करें ताकि कंटेंट अप टू डेट रहे। `true` बिल्ड को अनिवार्य करता है, `false` उसे छोड़ देता है, और कोई मान न देने पर बिल्ड कैश दोबारा इस्तेमाल होता है।

जब कोई आवश्यक स्थानीय भाषा गायब हो तो कमांड कोड `1` के साथ बाहर निकलता है (अपने कॉन्फ़िगरेशन में `requiredLocales` देखें), और अन्यथा `0` के साथ। आप इसे सीधे CI जॉब्स या कमिट हुक्स को विफल करने के लिए उपयोग कर सकते हैं। नीचे दिया गया प्रोग्रामेटिक टेस्ट एक वैकल्पिक विकल्प है।

## प्रोग्रामेटिक परीक्षण (Vitest/Jest)

अपने आवश्यक स्थानीय भाषाओं के लिए कोई गायब अनुवाद न होने का सत्यापन करने के लिए Intlayer CLI API का उपयोग करें।

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("अनुवाद", () => {
  it("कोई आवश्यक स्थानीय भाषा गायब नहीं है", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // जब परीक्षण स्थानीय रूप से या CI में विफल होता है तो सहायक
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Jest समतुल्य:

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("कोई आवश्यक स्थानीय भाषा गायब नहीं है", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

यह कैसे काम करता है:

- Intlayer आपकी कॉन्फ़िगरेशन (locales, requiredLocales) और घोषित शब्दकोशों को पढ़ता है, फिर रिपोर्ट करता है:
  - `missingTranslations`: प्रति-कुंजी, कौन-कौन सी स्थानीय भाषाएँ गायब हैं और किस फ़ाइल से।
  - `missingLocales`: सभी गायब स्थानीय भाषाओं का संघ।
  - `missingRequiredLocales`: `requiredLocales` तक सीमित उपसमूह (या यदि `requiredLocales` सेट नहीं है तो सभी स्थानीय भाषाएँ)।

## स्थानीयकृत UI का परीक्षण (React / Next.js)

Intlayer प्रदाता के अंतर्गत घटकों को रेंडर करें और दृश्य सामग्री पर सत्यापन करें।

React उदाहरण (Testing Library):

```tsx
import { IntlayerProvider } from "react-intlayer";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

test("अंग्रेज़ी में स्थानीयकृत शीर्षक रेंडर करता है", () => {
  render(
    <IntlayerProvider locale="en-US">
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText("अपेक्षित अंग्रेज़ी शीर्षक")).toBeInTheDocument();
});
```

Next.js (App Router) उदाहरण: फ्रेमवर्क रैपर का उपयोग करें:

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("फ्रेंच में स्थानीयकृत शीर्षक प्रदर्शित करता है", () => {
  render(
    <IntlayerClientProvider locale="fr-FR">
      <MyPage />
    </IntlayerClientProvider>
  );
  expect(
    screen.getByRole("heading", { name: "Titre attendu" })
  ).toBeInTheDocument();
});
```

टिप्स:

- जब आपको गुणों के लिए कच्चे स्ट्रिंग मानों की आवश्यकता हो (जैसे, `aria-label`), तो React में `useIntlayer` द्वारा लौटाए गए `.value` फ़ील्ड तक पहुँचें।
- आसान यूनिट परीक्षण और सफाई के लिए शब्दकोशों को घटकों के साथ ही रखें।

## सतत एकीकरण

CI में CLI ऑडिट चलाएं। आवश्यक अनुवाद गायब होने पर यह जॉब को विफल कर देता है।

`package.json`:

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

वैकल्पिक: Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

GitHub Actions उदाहरण:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx intlayer content test
```

वैकल्पिक: परीक्षणों के साथ-साथ एक मानव-पठनीय सारांश के लिए CLI ऑडिट चलाएं:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

## समस्या निवारण

- सुनिश्चित करें कि आपका Intlayer कॉन्फ़िगरेशन `locales` और (वैकल्पिक रूप से) `requiredLocales` को परिभाषित करता है।
- यदि आपका ऐप डायनामिक या रिमोट शब्दकोशों का उपयोग करता है, तो ऐसे वातावरण में परीक्षण चलाएं जहां शब्दकोश उपलब्ध हों।
- मिश्रित मोनोरिपोज़ के लिए, CLI को सही एप्लिकेशन रूट पर इंगित करने के लिए `--base-dir` का उपयोग करें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="कुछ translations missing होने पर भी `intlayer content test` pass क्यों हो जाता है?">

command सिर्फ़ `requiredLocales` में list किए गए locales पर fail होती है। optional locale में missing translation exit code नहीं बदलता। अगर आप `requiredLocales` unset छोड़ते हैं, तो Intlayer को `locales` का हर locale चाहिए। जब किसी भाषा का पूरा होना ज़रूरी हो जाए, तो उसे अपनी [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) के `requiredLocales` में जोड़ें।

</Question>

<Question title="Vitest या Jest से React component को कई भाषाओं में test कैसे करें?">

`test.each` से test को parametrize करें और हर locale को, अपेक्षित text के साथ, `IntlayerProvider` को pass करें:

```tsx
test.each([
  ["en", "Welcome"],
  ["fr", "Bienvenue"],
])("renders the title in %s", (locale, title) => {
  render(
    <IntlayerProvider locale={locale}>
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText(title)).toBeInTheDocument();
});
```

</Question>

<Question title="क्या CI में tests चलाने से पहले Intlayer dictionaries build करनी पड़ती हैं?">

component tests के लिए हाँ: आपके components built dictionaries पढ़ते हैं, और fresh CI checkout में वे न हों, ऐसा हो सकता है। test runner से पहले `npx intlayer build` चलाएँ। सिर्फ़ audit के लिए, `npx intlayer content test --build` पहले dictionaries rebuild करता है, इसलिए यह आपका मौजूदा content check करता है। [build command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/build.md) देखें।

</Question>

</FAQ>

---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "बहुवचन कंटेंट: CLDR बहुवचन नियम"
description: "Intlayer में CLDR श्रेणियों (zero, one, two, few, many, other) से लोकेल के अनुसार बहुवचन घोषित करें, जो किसी संख्या से तय होते हैं।"
keywords:
  - बहुवचन
  - बहुवचन रूप
  - CLDR
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$plural` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# बहुवचन सामग्री / Intlayer में बहुवचन

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## बहुवचन कैसे काम करता है

`plural` फ़ंक्शन CLDR श्रेणियों (`zero`, `one`, `two`, `few`, `many`, `other`) को content से जोड़ता है। Intlayer सक्रिय locale और संख्या के आधार पर [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) से श्रेणी चुनता है।

[`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/enumeration.md) के विपरीत, जो आपके द्वारा स्वयं परिभाषित संख्यात्मक श्रेणियों के आधार पर सामग्री चुनता है, `plural` चयन को CLDR नियमों को सौंपता है। यही कारण है कि यह जटिल बहुवचन नियमों वाली भाषाओं, जैसे रूसी, पोलिश, अरबी, या वेल्श, के लिए स्केलेबल बनाता है, बिना हस्तलिखित मोडुलो (modulo) तर्क के।

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/enumeration.md)

## `plural` बनाम `enu` का उपयोग कब करें

| उपयोग मामला                                                  | हेल्पर     |
| ------------------------------------------------------------ | -------- |
| लोकेल-जागरूक व्याकरणिक बहुवचन रूप (one apple / two apples / 5 सेब) | `plural` |
| कस्टम संख्यात्मक श्रेणियां (`<5`, `>=10`) या गैर-CLDR श्रेणियां         | `enu`    |

यदि आप केवल अंग्रेजी को लक्षित करते हैं (जिसमें केवल `one` / `other` है), तो दोनों काम करते हैं। `few` / `many` / `two` भेद वाली किसी भी भाषा के लिए, `plural` को प्राथमिकता दें।

## बहुवचन सामग्री सेट करना

`plural` से श्रेणियां घोषित करें। `other` आवश्यक है: छोड़ी गई हर श्रेणी के लिए यही fallback है।

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      hi: plural({
        one: "{{count}} अवसर",
        other: "{{count}} अवसर",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "hi": {
          "$plural": {
            "one": "{{count}} अवसर",
            "other": "{{count}} अवसर"
          }
        }
      }
    }
  }
}
```

> `.content.json` और `.content.yaml` फ़ाइलों में, `$plural` key एक plural node declare करती है, जैसे TypeScript में `plural()` करता है। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

> समर्थित श्रेणियां `zero`, `one`, `two`, `few`, `many`, `other` हैं। आपको केवल उन श्रेणियों को घोषित करने की आवश्यकता है जो आपकी लक्षित भाषा उपयोग करती है, Intlayer `other` पर वापस आ जाता है जब कोई विशिष्ट श्रेणी मेल नहीं खाती है।
>
> `{{count}}` प्लेसहोल्डर स्वचालित रूप से उस गिनती से बदल दिया जाता है जिसे आप रनटाइम पर पास करते हैं। आप अन्य प्लेसहोल्डर भी शामिल कर सकते हैं (नीचे [कस्टम प्लेसहोल्डर्स](#custom-placeholders) देखें)।

## React Intlayer के साथ बहुवचन सामग्री का उपयोग करना

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* अंग्रेजी में:                                   */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

store को `$` से एक्सेस किया जाता है। `useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

आप लौटाए गए फ़ंक्शन को दो समान तरीकों से कॉल कर सकते हैं:

```tsx
totalOpenings(21); // संक्षिप्त: केवल गिनती
totalOpenings({ count: 21 }); // स्पष्ट रूप
```

  </Tab>
</Tabs>

## कस्टम प्लेसहोल्डर्स

बहुवचन स्ट्रिंग्स में `{{count}}` के अलावा अन्य प्लेसहोल्डर्स शामिल हो सकते हैं। उन्हें `count` के साथ ऑब्जेक्ट रूप में पास करें:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, आपके पास {{count}} नया संदेश है",
      other: "{{name}}, आपके पास {{count}} नए संदेश हैं",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, आपके पास 1 नया संदेश है"

summary({ count: 7, name: "Alice" });
// → "Alice, आपके पास 7 नए संदेश हैं"
```

## CLDR श्रेणियों पर एक नज़र

विभिन्न भाषाएं CLDR श्रेणियों के विभिन्न उपसमुच्चयों का उपयोग करती हैं। कुछ सामान्य मामले:

| भाषा          | प्रयुक्त श्रेणियां                                 |
| ------------- | -------------------------------------------- |
| अंग्रेजी (`en`)  | `one`, `other`                               |
| फ्रेंच (`fr`)    | `one`, `many`, `other`                       |
| रूसी (`ru`)    | `one`, `few`, `many`, `other`                |
| पोलिश (`pl`)  | `one`, `few`, `many`, `other`                |
| अरबी (`ar`)   | `zero`, `one`, `two`, `few`, `many`, `other` |
| जापानी / चीनी | केवल `other`                                  |

आपको इसे याद रखने की आवश्यकता नहीं है, उन श्रेणियों को घोषित करें जिनके लिए आपके पास अनुवाद हैं, और आवश्यकता पड़ने पर Intlayer `other` पर वापस आ जाएगा।

## सीमा

`plural` अभी दूसरे nodes को wrap नहीं कर सकता: `t()` को `plural()` के बाहर रखें, अंदर नहीं।

वैध:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

अवैध:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="`plural()` से count zero होने पर 'No items' message कैसे दिखाएँ?">

एक exact count key, `'=0'`, जोड़ें। Intlayer CLDR category से पहले exact counts check करता है, इसलिए यह हर भाषा में काम करता है:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

`zero` category अलग है: यह सिर्फ़ उन भाषाओं में लागू होती है जिनके CLDR rules इसे define करते हैं, जैसे Arabic। English में 0 `other` में आता है।

</Question>

<Question title="क्या Intlayer का `plural()` 1st, 2nd और 3rd जैसे ordinals handle करता है?">

नहीं। `plural()` cardinal rules इस्तेमाल करता है, जो "कितने" का जवाब देते हैं। ordinals के लिए, JavaScript के `new Intl.PluralRules(locale, { type: "ordinal" })` से category लें और उसे `one`, `two`, `few` और `other` cases वाले [`select()` node](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/select.md) को pass करें। English में इससे 11th, 12th और 13th भी सही आते हैं।

</Question>

<Question title="क्या हर भाषा के लिए हर CLDR plural category declare करनी पड़ती है?">

नहीं। `plural()` type को सिर्फ़ `other` चाहिए। वे categories जोड़ें जिन्हें हर locale का grammar इस्तेमाल करता है, जैसे English में `one` और `other`, या Polish में `one`, `few`, `many` और `other`। missing category `other` पर fallback करती है, इसलिए कई forms वाली भाषाएँ check करें: वहाँ fallback text grammatically गलत हो सकता है।

</Question>

</FAQ>

## अतिरिक्त संसाधन

- [Enumeration दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/enumeration.md)
- [Insertion दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md)
- [Intlayer CLI दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [React Intlayer दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [Next Intlayer दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)

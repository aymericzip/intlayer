---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "एन्यूमरेशन: संख्या के आधार पर संदेश"
description: "Intlayer एन्यूमरेशन से किसी संख्या या रेंज के आधार पर अलग कंटेंट दिखाएँ, enu() नोड और '<-1' या '>5' जैसी शर्तों के साथ।"
keywords:
  - एनेमरेशन
  - अंतरराष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$enu` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# एनेमरेशन / बहुवचन रूप

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## एनेमरेशन कैसे काम करता है

`enu` फ़ंक्शन keys (संख्याएं, ranges या custom identifiers) को content से जोड़ता है। Intlayer आपके दिए मान के आधार पर प्रविष्टि चुनता है।

## एनेमरेशन सेटअप करना

cases को content फ़ाइल में घोषित करें, यहां कारों की संख्या के लिए:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "माइनस एक कार से कम",
      "-1": "माइनस एक कार",
      "0": "कोई कार नहीं",
      "1": "एक कार",
      ">19": "कई कारें",
      ">5": "कुछ कारें",
      "fallback": "फॉलबैक मान", // वैकल्पिक
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "माइनस एक कार से कम",
        "-1": "माइनस एक कार",
        "0": "कोई कार नहीं",
        "1": "एक कार",
        ">19": "कई कारें",
        ">5": "कुछ कारें",
        "fallback": "फॉलबैक मान" // वैकल्पिक
      }
    }
  }
}
```

> `.content.json` और `.content.yaml` फ़ाइलों में, `$enu` key एक enumeration declare करती है, जैसे TypeScript में `enu()` करता है। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

> Intlayer एनेमरेशन में घोषणा का क्रम महत्वपूर्ण होता है। पहली मान्य घोषणा को चुना जाएगा। यदि कई स्थितियां लागू होती हैं, तो सुनिश्चित करें कि वे सही क्रम में हैं ताकि अप्रत्याशित व्यवहार से बचा जा सके।

> यदि कोई फॉलबैक घोषित नहीं किया गया है, तो यदि कोई कुंजी मेल नहीं खाती है, तो फ़ंक्शन `undefined` लौटाएगा।

## React Intlayer के साथ एनेमरेशन का उपयोग करना

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // Output: No cars
        }
      </p>
      <p>
        {
          numberOfCar(6) // Output: Some cars
        }
      </p>
      <p>
        {
          numberOfCar(20) // Output: Many cars
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // Output: Fallback value
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

store को `$` से एक्सेस किया जाता है। `useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`useIntlayer` से मिले node को संख्या के साथ कॉल करें:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// Initial render
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## क्रमसूचक संख्याओं के लिए Enumeration और Insert को जोड़ना

एक सामान्य उपयोग क्रमसूचक संख्याएं (1st, 2nd, 3rd, आदि) दिखाना है। डायनामिक क्रमसूचक content बनाने के लिए `enu` को `insert` के साथ जोड़ें:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": { "$insert": "{{count}}st place" },
        "2": { "$insert": "{{count}}nd place" },
        "3": { "$insert": "{{count}}rd place" },
        "fallback": { "$insert": "{{count}}th place" }
      }
    }
  }
}
```

### Ordinal Enumeration का उपयोग

<Tabs group="framework">
  <Tab label="React" value="react">

suffix पाने के लिए enumeration को आखिरी अंक के साथ कॉल करें, फिर पूरी संख्या को insertion मान के रूप में पास करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // Get the last digit to determine the correct suffix
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // e.g., "5th place" for count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

suffix पाने के लिए enumeration को आखिरी अंक के साथ कॉल करें, फिर पूरी संख्या को insertion मान के रूप में पास करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

suffix पाने के लिए enumeration को आखिरी अंक के साथ कॉल करें, फिर पूरी संख्या को insertion मान के रूप में पास करें:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

suffix पाने के लिए enumeration को आखिरी अंक के साथ कॉल करें, फिर पूरी संख्या को insertion मान के रूप में पास करें:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

suffix पाने के लिए enumeration को आखिरी अंक के साथ कॉल करें, फिर पूरी संख्या को insertion मान के रूप में पास करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

suffix पाने के लिए enumeration को आखिरी अंक के साथ कॉल करें, फिर पूरी संख्या को insertion मान के रूप में पास करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

suffix पाने के लिए enumeration को आखिरी अंक के साथ कॉल करें, फिर पूरी संख्या को insertion मान के रूप में पास करें:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

suffix पाने के लिए enumeration को आखिरी अंक के साथ कॉल करें, फिर पूरी संख्या को insertion मान के रूप में पास करें:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Intlayer में `enu()` और `plural()` में क्या अंतर है?">

`enu()` उन numbers और ranges से content चुनता है जिन्हें आप खुद लिखते हैं, जैसे `0` या `>5`, और हर locale में एक ही rules लागू करता है। `plural()` active locale से एक CLDR category (`one`, `few`, `many`, ...) चुनता है। grammatical forms के लिए `plural()` और business thresholds के लिए `enu()` इस्तेमाल करें। [plural content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md) देखें।

</Question>

<Question title="मेरा Intlayer enumeration गलत entry क्यों return करता है?">

Entries object key के क्रम में test होती हैं, और पहला match जीतता है। संकीर्ण ranges को चौड़ी ranges से पहले रखें, जैसे `>19` को `>5` से पहले। JavaScript `"0"` या `"2"` जैसी non-negative integer keys को बाकी सभी keys से पहले भी ले जाता है, चाहे आपने उन्हें किसी भी क्रम में लिखा हो। इसलिए `{ "<4": ..., "2": ... }` में value 2 `"2"` से match होती है।

</Question>

<Question title="Enumeration message के अंदर number कैसे दिखाएँ?">

cases में `insert()` से wrapped `{{count}}` placeholder लिखें, और node को object के साथ call करें:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

`count` value case भी चुनती है और placeholder भी भरती है।

</Question>

<Question title="Enumeration को कई भाषाओं में कैसे translate करें?">

`t()` में हर भाषा के लिए एक `enu()` wrap करें, ताकि हर locale अपनी ranges और wording तय कर सके:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

आपका component `numberOfCar(count)` call करता रहता है, और Intlayer current locale का text return करता है।

</Question>

</FAQ>

## अतिरिक्त संसाधन

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)

---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Intlayer में लिंग आधारित कंटेंट"
description: "Intlayer के gender() नोड से पाठक के लिंग के अनुसार संदेश बदलें: पुरुष, महिला और डिफ़ॉल्ट वेरिएंट एक ही जगह।"
keywords:
  - लिंग-आधारित सामग्री
  - गतिशील रेंडरिंग
  - दस्तावेज़ीकरण
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$gender` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 5.7.2
    date: 2025-07-27
    changes: "लिंग आधारित सामग्री पेश की गई"
author: aymericzip
---

# लिंग-आधारित सामग्री / Intlayer में लिंग

## लिंग कैसे काम करता है

`gender()` फ़ंक्शन जेंडर मानों (`male`, `female`) को कंटेंट से जोड़ता है। React Intlayer या Next Intlayer के साथ, runtime पर पास किया गया जेंडर मेल खाता कंटेंट चुनता है।

## लिंग-आधारित सामग्री सेटअप करना

किसी कंटेंट फ़ाइल में जेंडर वेरिएंट घोषित करें:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "पुरुष उपयोगकर्ताओं के लिए मेरी सामग्री",
      female: "महिला उपयोगकर्ताओं के लिए मेरी सामग्री",
      fallback: "जब लिंग निर्दिष्ट नहीं होता है तो मेरी सामग्री", // वैकल्पिक
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "पुरुष उपयोगकर्ताओं के लिए मेरी सामग्री",
        "female": "महिला उपयोगकर्ताओं के लिए मेरी सामग्री",
        "fallback": "जब लिंग निर्दिष्ट नहीं होता है तो मेरी सामग्री", // वैकल्पिक
      },
    },
  },
}
```

> `.content.json` और `.content.yaml` फ़ाइलों में, `$gender` key एक gender node declare करती है, जैसे TypeScript में `gender()` करता है। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

> `fallback` न होने पर, जेंडर अनुपस्थित या अज्ञात हो तो आखिरी घोषित key इस्तेमाल होती है।

## React Intlayer के साथ लिंग-आधारित सामग्री का उपयोग करना

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer` (`react-intlayer` से) से मिले नोड को जेंडर के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component में इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

इसे `useIntlayer` से पढ़ें:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

इसे `useIntlayer` से पढ़ें, और `$` से store एक्सेस करें:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

इसे `useIntlayer` से पढ़ें:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer` में इसे `useIntlayer` से पढ़ें:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Intlayer में non-binary या unknown gender कैसे handle करें?">

`gender()` node `male`, `female` और `fallback` को जानता है। `fallback` में gender-neutral वाक्य लिखें, और gender missing या unknown होने पर वही इस्तेमाल होता है। अगर आपका product और values store करता है और हर एक को अपना text चाहिए, तो [`select()` node](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/select.md) इस्तेमाल करें, जो कोई भी string case स्वीकार करता है।

</Question>

<Question title="Gendered messages को French, Spanish और दूसरी भाषाओं में कैसे translate करें?">

हर gender case के अंदर `t()` रखें। जिन भाषाओं में वाक्य का रूप नहीं बदलता, वे वही text दोहराती हैं:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="क्या gender को user के नाम जैसे variable के साथ combine कर सकते हैं?">

हाँ। हर case को [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md) के साथ declare करें, जैसे `female: insert("{{name}} updated her profile")`। अपने component में पहले gender select करें, फिर values pass करें: `profileUpdate("female")({ name: "Alice" })`। हर case को translate करने के लिए आप `insert()` के अंदर `t()` भी wrap कर सकते हैं।

</Question>

</FAQ>

## अतिरिक्त संसाधन

- [Intlayer CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [React Intlayer दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [Next Intlayer दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)

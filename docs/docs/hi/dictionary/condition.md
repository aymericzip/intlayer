---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer में कंडीशनल कंटेंट"
description: "Intlayer के cond() नोड से बूलियन शर्त के आधार पर अलग कंटेंट दिखाएँ, एक बार घोषित और रेंडर पर तय।"
keywords:
  - शर्तों के साथ सामग्री
  - गतिशील रेंडरिंग
  - प्रलेखन
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$cond` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# Conditional Content / Condition in Intlayer

## शर्त कैसे काम करती है

`cond()` फ़ंक्शन किसी कंडीशन (आमतौर पर boolean) को कंटेंट से जोड़ता है। React Intlayer या Next Intlayer के साथ, runtime पर पास की गई वैल्यू मेल खाता कंटेंट चुनती है।

## सशर्त सामग्री सेट करना

किसी कंटेंट फ़ाइल में कंडीशन घोषित करें:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "मेरी सामग्री जब यह सत्य है",
      false: "मेरी सामग्री जब यह असत्य है",
      fallback: "मेरी सामग्री जब शर्त विफल होती है", // वैकल्पिक
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "मेरी सामग्री जब यह सत्य है",
        "false": "मेरी सामग्री जब यह असत्य है",
        "fallback": "मेरी सामग्री जब शर्त विफल होती है", // वैकल्पिक
      },
    },
  },
}
```

> `.content.json` और `.content.yaml` फ़ाइलों में, `$cond` key एक condition declare करती है, जैसे TypeScript में `cond()` करता है। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

> `fallback` न होने पर, कंडीशन मेल न खाए तो आखिरी घोषित key इस्तेमाल होती है।

## React Intlayer के साथ सशर्त सामग्री का उपयोग करना

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer` (`react-intlayer` से) से मिले नोड को कंडीशन के साथ कॉल करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component में इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

इसे `useIntlayer` से पढ़ें:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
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
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

इसे `useIntlayer` से पढ़ें:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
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
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="React में logged in या logged out जैसा conditional message कैसे translate करें?">

`cond()` की हर branch के अंदर `t()` इस्तेमाल करें, फिर अपने component से boolean pass करें:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` current locale में matching text return करता है।

</Question>

<Question title="Intlayer में `cond()`, `enu()` और `select()` में क्या अंतर है?">

अंतर उस value में है जो आप pass करते हैं। `cond()` boolean लेता है, `enu()` number लेकर exact values या ranges से match करता है, और `select()` status या role जैसी string लेता है। male और female variants के लिए `gender()` भी है। [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/enumeration.md) और [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/select.md) देखें।

</Question>

<Question title="क्या `cond()` को object या user variable pass कर सकते हैं?">

`cond()` को boolean चाहिए, इसलिए पहले value convert करें: `myCondition(Boolean(user))` या `myCondition(items.length > 0)`। इससे test आपके application code में और दोनों texts content file में रहते हैं। जब दो से ज़्यादा states हों, जैसे loading, empty और ready, तो nested conditions की तुलना में `select()` बेहतर है।

</Question>

</FAQ>

## अतिरिक्त संसाधन

- [Intlayer CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [React Intlayer दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [Next Intlayer दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)

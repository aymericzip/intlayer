---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "नेस्टिंग: डिक्शनरी के बीच कंटेंट दोबारा उपयोग करें"
description: "Intlayer के nest() नोड से एक डिक्शनरी से दूसरी को संदर्भित करें, ताकि अनुवाद दोहराए बिना साझा कंटेंट दोबारा इस्तेमाल हो।"
keywords:
  - Nesting
  - सामग्री पुन: उपयोग
  - प्रलेखन
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - nesting
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$nest` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# नेस्टिंग / उप सामग्री संदर्भ

## नेस्टिंग कैसे काम करता है

`nest()` फ़ंक्शन किसी दूसरी dictionary के कंटेंट को उसकी key से रेफ़र करता है, ताकि उसे दोहराना न पड़े।

## नेस्टिंग सेटअप करना

दोबारा इस्तेमाल होने वाला कंटेंट परिभाषित करें, फिर उसे `nest()` से दूसरी कंटेंट फ़ाइल में इम्पोर्ट करें।

### Base Dictionary

दोबारा इस्तेमाल होने वाली dictionary:

```typescript fileName="firstDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary } from "intlayer";

const firstDictionary = {
  key: "key-of-my-first-dictionary",
  content: {
    content: "content",
    subContent: {
      contentNumber: 0,
      contentString: "string",
    },
  },
} satisfies Dictionary;

export default firstDictionary;
```

```json fileName="firstDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-first-dictionary",
  "content": {
    "content": "content",
    "subContent": {
      "contentNumber": 0,
      "contentString": "string"
    }
  }
}
```

### Nest के साथ संदर्भित करना

इसे दूसरी कंटेंट फ़ाइल से रेफ़र करें, पूरा या कोई एक वैल्यू:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // संपूर्ण dictionary को संदर्भित करता है:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // किसी विशिष्ट nested value को संदर्भित करता है:
    partialNestedContent: nest(
      "key-of-my-first-dictionary",
      "subContent.contentNumber"
    ),
  },
} satisfies Dictionary;

export default myNestingContent;
```

```json fileName="secondDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-second-dictionary",
  "content": {
    "fullNestedContent": {
      "$nest": "key-of-my-first-dictionary"
    },
    "partialNestedContent": {
      "$nest": "key-of-my-first-dictionary",
      "$path": "subContent.contentNumber"
    }
  }
}
```

> `.content.json` और `.content.yaml` फ़ाइलों में, `$nest` संदर्भित dictionary की key रखता है, और वैकल्पिक `$path` attribute value का path रखता है। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

दूसरा argument रेफ़र किए गए कंटेंट के अंदर किसी वैल्यू का वैकल्पिक path है। इसके बिना आपको dictionary का पूरा कंटेंट मिलता है।

## नेस्टिंग सेट करना

<Tabs group="framework">
  <Tab label="React" value="react">

इसे `react-intlayer` के `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component में इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

इसे `useIntlayer` से पढ़ें:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { fullNestedContent, partialNestedContent } = useIntlayer(
  "key-of-my-second-dictionary"
);
</script>

<template>
  <div>
    <p>Full Nested Content: {{ JSON.stringify(fullNestedContent) }}</p>
    <p>Partial Nested Value: {{ partialNestedContent }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

इसे `useIntlayer` से पढ़ें, और `$` से store एक्सेस करें:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("key-of-my-second-dictionary");
</script>

<div>
  <p>Full Nested Content: {JSON.stringify($content.fullNestedContent)}</p>
  <p>Partial Nested Value: {$content.partialNestedContent}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const NestComponent: Component = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

इसे `useIntlayer` से पढ़ें:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-nest",
  template: `
    <div>
      <p>
        Full Nested Content: {{ JSON.stringify(content().fullNestedContent) }}
      </p>
      <p>Partial Nested Value: {{ content().partialNestedContent }}</p>
    </div>
  `,
})
export class NestComponent {
  content = useIntlayer("key-of-my-second-dictionary");
  JSON = JSON;
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer` में इसे `useIntlayer` से पढ़ें:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// Initial render
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="एक ही translation को कई dictionaries में कैसे reuse करें?">

उसे एक बार `common` जैसी shared dictionary में declare करें, फिर जहाँ ज़रूरत हो वहाँ `nest("common", "buttons.save")` से reference करें। आप एक string edit करते हैं और उसे nest करने वाली हर dictionary follow करती है। यह reference `$nest` के ज़रिए JSON और YAML files में भी काम करता है, इसलिए यह TypeScript import पर निर्भर नहीं है।

</Question>

<Question title="क्या nested translation current locale follow करता है?">

हाँ। `nest()` reference तब resolve होता है जब parent dictionary पढ़ी जाती है, उसी locale के साथ। अगर `common.buttons.save` `t()` से declare किया गया है, तो parent को French में पढ़ने पर French string मिलती है, इसलिए `nest()` call को एक और `t()` में wrap करने की ज़रूरत नहीं।

</Question>

<Question title="अगर `nest()` को दिया गया path मौजूद न हो तो क्या होता है?">

Intlayer missing value की जगह referenced dictionary का पूरा content return करता है, इसलिए पुराना path error throw नहीं करता। अगर आपको string की जगह object या `[object Object]` दिखे, तो दूसरे argument को target dictionary की keys से मिलाकर check करें, levels के बीच dots के साथ, जैसे `subContent.contentNumber`।

</Question>

</FAQ>

## अतिरिक्त संसाधन

- [Intlayer CLI प्रलेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [React Intlayer प्रलेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [Next Intlayer प्रलेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)

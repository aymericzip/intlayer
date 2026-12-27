---
createdAt: 2026-07-30
updatedAt: 2026-12-26
priority: 8
title: "Intlayer में सेलेक्ट आधारित कंटेंट"
description: "Intlayer के select नोड से किसी भी स्ट्रिंग मान के आधार पर कंटेंट चुनें, स्टेटस, रोल या वेरिएंट के लिए switch जैसा विकल्प।"
keywords:
  - चयन-आधारित सामग्री
  - Select Content
  - स्विच सामग्री
  - ICU select
  - गतिशील प्रतिपादन (Dynamic rendering)
  - दस्तावेज़ीकरण
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - select
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$select` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 9.1.0
    date: 2026-07-30
    changes: "चयन-आधारित सामग्री प्रस्तुत की गई"
author: aymericzip
---

# चयन-आधारित सामग्री (Select) / Intlayer

## Select कैसे काम करता है

`select` फ़ंक्शन किसी भी string मान को content से जोड़ता है, ICU `{value, select, …}` संदेश या `switch` statement की तरह।

`select` का उपयोग तब करें जब विवेचक (discriminant) एक मुक्त-स्वरूप स्ट्रिंग हो: एक स्थिति (status), एक योजना (plan), एक प्लेटफ़ॉर्म (platform), एक भूमिका (role)। अन्य विवेचकों के लिए, Intlayer समर्पित नोड्स प्रदान करता है:

| विवेचक (Discriminant) | नोड        |
| -------------------- | ---------- |
| मात्रा (Quantity)     | `enu()`    |
| बूलियन (Boolean)      | `cond()`   |
| लिंग (Gender)         | `gender()` |
| कोई अन्य स्ट्रिंग        | `select()` |

## चयन-आधारित सामग्री सेट अप करना

cases को content फ़ाइल में घोषित करें:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { select, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: "This post is a draft",
      published: "This post is live",
      scheduled: "This post is scheduled",
      fallback: "Unknown status", // वैकल्पिक (Optional)
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "publishStatus": {
      "$select": {
        "draft": "This post is a draft",
        "published": "This post is live",
        "scheduled": "This post is scheduled",
        "fallback": "Unknown status", // वैकल्पिक (Optional)
      },
    },
  },
}
```

> `.content.json` और `.content.yaml` फ़ाइलों में, `$select` key एक select node declare करती है, जैसे TypeScript में `select()` करता है। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

> `fallback` न होने पर, मेल न खाने वाला मान घोषित `other` case लौटाता है, अन्यथा आखिरी घोषित case। `cond()` और `gender()` की तरह।

### टाइप सुरक्षा (Type Safety)

स्वीकृत तर्क (argument) घोषित स्थितियों (cases) से अनुमानित होते हैं:

- `fallback` के बिना, केवल घोषित स्थितियों को ही स्वीकार किया जाता है: टाइपो टाइप त्रुटि (type error) उत्पन्न करेगा।
- `fallback` के साथ, किसी भी स्ट्रिंग को स्वीकार किया जाता है (क्योंकि फ़ॉलबैक बेमेल मानों को कवर करता है) जबकि घोषित स्थितियां अभी भी स्वतः पूर्णता (autocompletion) प्रदान करती हैं।

## साधारण ऑब्जेक्ट (Plain Object) का उपयोग क्यों न करें?

साधारण ऑब्जेक्ट को घोषित करना और रनटाइम मान का उपयोग करके उसमें अनुक्रमण (indexing) करना आकर्षक हो सकता है:

```tsx
// ❌ ऐसा न करें
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus[publishType]}</p>;
```

Intlayer कंपाइलर (compiler) आपके स्रोत कोड (source code) का विश्लेषण करता है ताकि अप्रयुक्त सामग्री को छोड़ दिया जा सके और शेष कुंजियों (keys) को छोटा (minify) किया जा सके। गतिशील गणना की गई पहुंच (dynamic computed access) (`obj[expr]`) को स्थिर (statically) रूप से हल नहीं किया जा सकता है, इसलिए पूरे शाखा को अपारदर्शी (opaque) के रूप में चिह्नित किया जाएगा: यह बंडल में संरक्षित रहेगा और इसकी कुंजियों को छोटा नहीं किया जाएगा।

`select()` का उपयोग करके, स्थिति समाधान (case resolution) प्रॉपर्टी एक्सेस के बजाय एक फ़ंक्शन कॉल के अंदर होता है। कंपाइलर इसे एकल स्थिर फ़ील्ड पहुंच के रूप में देखता है, और नोड को बिल्कुल वैसे ही अनुकूलित (optimize) करता है जैसे वह `enu()`, `cond()`, या `gender()` के साथ करता है:

```tsx
// ✅ ऐसा करें
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus(publishType)}</p>;
```

## चयन-आधारित सामग्री का उपयोग करना

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer` से मिले node को मान पास करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* आउटपुट: This post is a draft */
          publishStatus("draft")
        }
      </p>
      <p>
        {
          /* आउटपुट: This post is live */
          publishStatus("published")
        }
      </p>
      <p>
        {
          /* आउटपुट: Unknown status */
          publishStatus("Archived")
        }
      </p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

`useIntlayer` से मिले node को मान पास करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer` से मिले node को मान पास करें:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { publishStatus } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ publishStatus("draft") }}</p>
    <p>{{ publishStatus("published") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

store को `$` से एक्सेस किया जाता है। `useIntlayer` से मिले node को मान पास करें:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.publishStatus("draft")}</p>
  <p>{$content.publishStatus("published")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer` से मिले node को मान पास करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer` से मिले node को मान पास करें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const PostStatus: Component = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer` से मिले node को मान पास करें:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-post-status",
  template: `
    <div>
      <p>{{ content().publishStatus("draft") }}</p>
      <p>{{ content().publishStatus("published") }}</p>
    </div>
  `,
})
export class PostStatusComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`useIntlayer` से मिले node को मान पास करें:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("status")!.textContent =
    newContent.publishStatus("draft");
});

// प्रारंभिक प्रतिपादन
document.getElementById("status")!.textContent = content.publishStatus("draft");
```

  </Tab>
</Tabs>

## अन्य नोड्स के साथ Select का संयोजन

चूंकि प्रत्येक स्थिति (case) में एक पूर्ण सामग्री नोड (content node) होता है, इसलिए `select` को `t()`, `insert()`, `md()` आदि के साथ संयोजित किया जा सकता है:

```typescript fileName="**/*.content.ts" codeFormat="typescript"
import { insert, select, t, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: insert(
        t({
          en: "{{name}} saved a draft",
          fr: "{{name}} a enregistré un brouillon",
          hi: "{{name}} ने एक मसौदा सहेजा",
        })
      ),
      published: insert(
        t({
          en: "{{name}} published the post",
          fr: "{{name}} a publié l’article",
          hi: "{{name}} ने पोस्ट प्रकाशित की",
        })
      ),
      fallback: insert(
        t({
          en: "{{name}} updated the post",
          fr: "{{name}} a mis à jour l’article",
          hi: "{{name}} ने पोस्ट अपडेट की",
        })
      ),
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```tsx
publishStatus("draft")({ name: "Alice" }); // आउटपुट: Alice ने एक मसौदा सहेजा
```

## ICU `select` से प्रवासन (Migration)

वे संदेश जो ICU `select` तर्क का उपयोग करते हैं, उन्हें `select` नोड के रूप में आयात किया जाता है:

```text
{publishType, select, draft {draft} published {published} other {Unknown}}
```

यह बन जाएगा:

```typescript
select(
  {
    draft: "draft",
    published: "published",
    fallback: "Unknown",
  },
  "publishType"
);
```

ICU की `other` स्थिति को `fallback` के रूप में नाम दिया गया है, जो कि Intlayer में सभी कैच-ऑल (catch-all) स्थितियों के लिए विहित (canonical) नाम है। `select()` का दूसरा तर्क, या `.content.json` फ़ाइल में `$variable` attribute, ICU चर नाम को रिकॉर्ड करता है, ताकि निर्यात (export) के समय संदेश बिल्कुल उसी ICU स्ट्रिंग में वापस आ सके:

```json
{
  "$select": {
    "draft": "draft",
    "published": "published",
    "fallback": "Unknown"
  },
  "$variable": "publishType"
}
```

> ध्यान दें, ICU `select` जिसमें स्थितियां लिंग मान (`male` / `female` / `other`) हैं, उन्हें इसके बजाय [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md) नोड के रूप में आयात किया जाता है।

- [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="React में अपने API से आए status या enum value को कैसे translate करें?">

हर value के लिए एक `select()` case declare करें, हर एक के अंदर `t()` के साथ, फिर मिली हुई value के साथ node call करें, जैसे `publishStatus(post.status)` में। अगर TypeScript उस value को plain `string` type देता है, तो `fallback` case जोड़ें: तब node कोई भी string स्वीकार करता है और जिन values को आपने declare नहीं किया उनके लिए fallback text दिखाता है।

</Question>

<Question title="क्या content को दो values, जैसे role और status, के आधार पर select कर सकते हैं?">

हाँ। एक `select()` को दूसरे के cases के अंदर nest करें, फिर हर value के लिए result को एक बार call करें, पहले बाहरी value:

```ts
// content: select({ admin: select({ draft: "Publish" }), fallback: select({ draft: "Wait for review" }) })
action(role)(status);
```

हर level के अपने cases और अपना `fallback` होता है।

</Question>

</FAQ>

## अतिरिक्त संसाधन

- [Intlayer CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [Intlayer React दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [Intlayer Next.js दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)

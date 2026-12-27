---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "फ़ाइल कंटेंट: बाहरी फ़ाइलें जोड़ें"
description: "file() फ़ंक्शन से markdown या टेक्स्ट जैसी बाहरी फ़ाइलें Intlayer डिक्शनरी में जोड़ें, जो स्रोत फ़ाइल के साथ सिंक रहें।"
keywords:
  - फ़ाइल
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
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$file` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# फाइल कंटेंट / Intlayer में फाइलों को एम्बेड करना

`file()` फ़ंक्शन किसी बाहरी फ़ाइल को dictionary में एम्बेड करता है। Intlayer को सोर्स फ़ाइल पता होती है, इसलिए यह Intlayer Visual Editor और Studio के साथ काम करता है।

## फ़ाइल एम्बेडिंग कैसे काम करता है

`import`, `require` या `fs` के विपरीत, `file` फ़ाइल को dictionary से जोड़ता है। Intlayer उसे ट्रैक करता है और फ़ाइल एडिट करने पर कंटेंट अपडेट करता है, जिससे Visual Editor और Studio के साथ बेहतर इंटीग्रेशन मिलता है।

## फ़ाइल सामग्री सेटअप करना

किसी कंटेंट फ़ाइल में `file()` कॉल करें:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> `.content.json` और `.content.yaml` फ़ाइलों में, `$file` key फ़ाइल का path रखती है, जैसे TypeScript में `file()` करता है। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

## React Intlayer में फ़ाइल सामग्री का उपयोग करना

<Tabs group="framework">
  <Tab label="React" value="react">

इसे `react-intlayer` के `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component में इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

इसे `useIntlayer` से पढ़ें:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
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
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

इसे `useIntlayer` से पढ़ें:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

इसे `useIntlayer` से पढ़ें:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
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
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## बहुभाषी मार्कडाउन उदाहरण

हर भाषा के लिए एक एडिट की जा सकने वाली Markdown फ़ाइल घोषित करने के लिए `file` को `t()` और `md()` के साथ इस्तेमाल करें:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

कंटेंट यूज़र की भाषा के अनुसार चलता है। Visual Editor और Studio पहचानते हैं कि यह इन्हीं Markdown फ़ाइलों से आता है और उन्हें एडिट करने योग्य रखते हैं।

## विभिन्न प्रकार के पाथ

`file` तीन तरह के path स्वीकार करता है:

- `file("./path/to/file.txt")` - वर्तमान फ़ाइल के सापेक्ष पाथ
- `file("path/to/file.txt")` - प्रोजेक्ट रूट डायरेक्टरी के सापेक्ष पाथ
- `file("/users/username/path/to/file.txt")` - पूर्ण पाथ

## Intlayer फ़ाइल सामग्री को कैसे संभालता है

`file` Node.js के `fs` मॉड्यूल से फ़ाइल पढ़कर उसे dictionary में डालता है। Visual Editor या Studio के साथ, Intlayer दोनों के बीच का संबंध ट्रैक करता है, जिससे वह:

- पहचानना कि सामग्री किसी विशिष्ट फ़ाइल से उत्पन्न होती है।
- जब लिंक की गई फ़ाइल संपादित की जाती है तो स्वचालित रूप से शब्दकोश की सामग्री को अपडेट करना।
- फ़ाइल और शब्दकोश के बीच समन्वय सुनिश्चित करें, जिससे सामग्री की अखंडता बनी रहे।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Intlayer का `file()` function browser में काम करता है?">

हाँ, क्योंकि browser कभी file पढ़ता ही नहीं। `file()` तब Node.js में चलता है जब Intlayer आपकी dictionaries build करता है: यह file को UTF-8 text के रूप में पढ़ता है और उस text को dictionary में store करता है। आपके React, Vue या Svelte component को एक string मिलती है, client पर किसी `fs` module या bundler loader के बिना।

</Question>

<Question title="अगर `file()` को दी गई file मौजूद न हो तो क्या होता है?">

content declaration build output में `File not found` error के साथ load होने में fail हो जाती है, और उसकी dictionary उस file से build नहीं होती। check करें कि path कैसे लिखा है: `./` और `../` content file से resolve होते हैं, इनके बिना वाला path project root से resolve होता है, और absolute path सिर्फ़ उन्हीं machines पर काम करता है जिनका folder layout एक जैसा हो।

</Question>

<Question title="क्या `file()` से load की गई बड़ी files bundle size बढ़ाती हैं?">

हाँ, file का text dictionary का हिस्सा बन जाता है, इसलिए लंबा article उतना ही भारी होता है जितना उसे inline लिखने पर होता, हर भाषा के लिए एक बार। लंबे documents के लिए dictionary पर `importMode: 'dynamic'` set करें ताकि वह माँगने पर और सिर्फ़ current locale के लिए load हो। [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) देखें।

</Question>

</FAQ>

## अतिरिक्त संसाधन

- [Intlayer CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [React Intlayer दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [Next Intlayer दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)
- [Markdown सामग्री दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- [अनुवाद सामग्री दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/translation.md)

---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "अनुवाद कंटेंट: t() फ़ंक्शन"
description: "Intlayer के t() फ़ंक्शन से प्रति लोकेल अनुवाद घोषित करें, टाइप जाँच बिल्ड के समय छूटे लोकेल बताती है।"
keywords:
  - अनुवाद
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$t` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# अनुवाद

## अनुवाद परिभाषित करना

`t` कई भाषाओं में सामग्री घोषित करता है। कोई अनुवाद गायब होने पर TypeScript त्रुटि देता है।

उदाहरण:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> `.content.json` और `.content.yaml` फ़ाइलों में, `$t` key एक अनुवाद declare करती है, जैसे TypeScript में `t()` करता है। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

## स्थानीय सेटिंग्स के लिए कॉन्फ़िगरेशन

`intlayer.config.ts` में समर्थित भाषाएँ सेट करें:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## React कंपोनेंट्स में अनुवाद का उपयोग करना

<Tabs group="framework">
  <Tab label="React" value="react">

React कंपोनेंट्स में, `react-intlayer` के साथ:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

कंपोनेंट वर्तमान locale का अनुवाद रेंडर करता है।

  </Tab>
  <Tab label="Next.js" value="nextjs">

`next-intlayer` के साथ, React Server Components या Client Components में। Client Component का उदाहरण:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Vue कंपोनेंट्स में, `vue-intlayer` के साथ:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

hook एक Svelte store लौटाता है। Svelte कंपोनेंट्स में, `svelte-intlayer` के साथ:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Preact कंपोनेंट्स में, `preact-intlayer` के साथ:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

SolidJS कंपोनेंट्स में, `solid-intlayer` के साथ:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Angular कंपोनेंट्स में, `angular-intlayer` के साथ:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer` के साथ, सामग्री के बदलावों को subscribe करें:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Intlayer में किसी locale का translation missing हो तो क्या होता है?">

TypeScript किसी भी missing required locale के लिए error report करता है। Default रूप से `locales` का हर locale required है, और आप `requiredLocales` से list सीमित कर सकते हैं या `strictMode` से check ढीला कर सकते हैं। runtime पर Intlayer default locale पर fallback करता है, इसलिए user को फिर भी content दिखता है। [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

</Question>

<Question title="क्या Intlayer का `t()` function सिर्फ़ strings ही नहीं, objects और arrays भी translate कर सकता है?">

हाँ। `t()` node का हर locale string, object, array या `plural()` या `gender()` जैसा कोई और content node रख सकता है। हर locale में एक जैसा shape रखें ताकि component में पढ़ी जाने वाली value typed बनी रहे। आंशिक रूप से translate हुए objects के लिए Intlayer missing keys fallback locale से भरता है।

</Question>

<Question title="Intlayer में `en-GB` या `fr-CA` जैसे regional variants कैसे handle करें?">

`locales` में regional locale declare करें, फिर उसकी key `t()` में जोड़ें। Intlayer पहले exact locale (`en-GB`) खोजता है, फिर base language (`en`), फिर default locale। object content में regional entry सिर्फ़ अलग होने वाली keys list कर सकती है, बाकी `en` से आती हैं। अगर variant required locale है, तो TypeScript फिर भी उसकी key की उम्मीद करता है।

</Question>

</FAQ>

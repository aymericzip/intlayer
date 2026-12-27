---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "محتوى الترجمة: الدالة t()"
description: "عرّف الترجمات لكل لغة باستخدام الدالة t() في Intlayer، مع فحص أنواع ينبّه إلى اللغات الناقصة أثناء البناء."
keywords:
  - الترجمة
  - التدويل
  - التوثيق
  - Intlayer
  - Next.js
  - جافا سكريبت
  - React
slugs:
  - doc
  - concept
  - content
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تستخدم أمثلة JSON المفتاح `$t` الذي يحل محل `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية السجل"
author: aymericzip
---

# الترجمة

## تعريف الترجمات

تُعلن `t` المحتوى بعدة لغات. ويرفع TypeScript خطأً إذا كانت إحدى الترجمات مفقودة.

مثال:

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
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> في ملفات `.content.json` و`.content.yaml`، يعرّف المفتاح `$t` ترجمة، كما تفعل `t()` في TypeScript. راجع [عقد المحتوى في JSON وYAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#عقد-المحتوى-في-json-وyaml).

## التهيئة للغات

حدد اللغات المدعومة في `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## استخدام الترجمات في مكونات React

<Tabs group="framework">
  <Tab label="React" value="react">

في مكونات React، باستخدام `react-intlayer`:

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

يعرض المكون ترجمة اللغة الحالية.

  </Tab>
  <Tab label="Next.js" value="nextjs">

باستخدام `next-intlayer`، في مكونات خادم React أو مكونات العميل. مثال لمكون عميل:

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

في مكونات Vue، باستخدام `vue-intlayer`:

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

يُرجع الـ hook مخزن Svelte. في مكونات Svelte، باستخدام `svelte-intlayer`:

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

في مكونات Preact، باستخدام `preact-intlayer`:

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

في مكونات SolidJS، باستخدام `solid-intlayer`:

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

في مكونات Angular، باستخدام `angular-intlayer`:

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

باستخدام `vanilla-intlayer`، اشترك في تغييرات المحتوى:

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

## الأسئلة الشائعة

<FAQ>

<Question title="ماذا يحدث إذا كانت ترجمة لغة ما مفقودة في Intlayer؟">

يُبلّغ TypeScript عن خطأ لأي لغة مطلوبة مفقودة. افتراضيًا، كل لغة في `locales` مطلوبة، ويمكنك تضييق القائمة عبر `requiredLocales` أو تخفيف التحقق عبر `strictMode`. أثناء التشغيل، يعود Intlayer إلى اللغة الافتراضية، فيظل المستخدم يرى المحتوى. راجع [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

</Question>

<Question title="هل تستطيع دالة `t()` في Intlayer ترجمة الكائنات والمصفوفات وليس السلاسل فقط؟">

نعم. يمكن لكل لغة في عقدة `t()` أن تحمل سلسلة أو كائنًا أو مصفوفة أو عقدة محتوى أخرى مثل `plural()` أو `gender()`. حافظ على الشكل نفسه في كل اللغات لتبقى القيمة التي تقرؤها في مكوّنك محددة الأنواع. للكائنات المترجمة جزئيًا، يملأ Intlayer المفاتيح المفقودة من اللغة الاحتياطية.

</Question>

<Question title="كيف أتعامل مع المتغيرات الإقليمية مثل `en-GB` أو `fr-CA` في Intlayer؟">

صرّح باللغة الإقليمية في `locales`، ثم أضف مفتاحها إلى `t()`. يبحث Intlayer عن اللغة المطابقة تمامًا أولًا (`en-GB`)، ثم اللغة الأساسية (`en`)، ثم اللغة الافتراضية. مع المحتوى على شكل كائن، يمكن للإدخال الإقليمي أن يذكر المفاتيح المختلفة فقط، وتأتي البقية من `en`. وإذا كان المتغير لغة مطلوبة، يظل TypeScript يتوقع مفتاحه.

</Question>

</FAQ>

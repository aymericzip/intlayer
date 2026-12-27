---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "תוכן תרגום: הפונקציה t()"
description: "הצהר על תרגומים לכל שפה באמצעות הפונקציה t() של Intlayer, עם בדיקת טיפוסים המתריעה על שפות חסרות בזמן בנייה."
keywords:
  - תרגום
  - בינאום
  - תיעוד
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
    changes: "דוגמאות ה-JSON משתמשות במפתח `$t`, שמחליף את `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תרגום (Translation)

## הגדרת תרגומים

`t` מצהירה על תוכן במספר שפות. TypeScript מציג שגיאה אם חסר תרגום.

דוגמה:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      he: "ברוכים הבאים לאפליקציה שלנו",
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
        "he": "ברוכים הבאים לאפליקציה שלנו",
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> בקבצי `.content.json` ו-`.content.yaml`, המפתח `$t` מצהיר על תרגום, כפי ש-`t()` עושה ב-TypeScript. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

## קונפיגורציה עבור שפות (Locales)

הגדר את השפות הנתמכות ב-`intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.HEBREW],
  },
};

export default config;
```

## שימוש בתרגומים

<Tabs group="framework">
  <Tab label="React" value="react">

ברכיבי React, באמצעות `react-intlayer`:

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

הרכיב מציג את התרגום של השפה הנוכחית.

  </Tab>
  <Tab label="Next.js" value="nextjs">

באמצעות `next-intlayer`, ב-React Server Components או ב-Client Components. דוגמה ל-Client Component:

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

ברכיבי Vue, באמצעות `vue-intlayer`:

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

ה-hook מחזיר Svelte store. ברכיבי Svelte, באמצעות `svelte-intlayer`:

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

ברכיבי Preact, באמצעות `preact-intlayer`:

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

ברכיבי SolidJS, באמצעות `solid-intlayer`:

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

ברכיבי Angular, באמצעות `angular-intlayer`:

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

באמצעות `vanilla-intlayer`, הירשם לשינויי תוכן:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// רינדור ראשוני
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## שאלות נפוצות

<FAQ>

<Question title="מה קורה אם חסר תרגום עבור locale ב-Intlayer?">

TypeScript מדווח על שגיאה עבור כל locale נדרש שחסר. כברירת מחדל, כל locale ב-`locales` נדרש, ואפשר לצמצם את הרשימה עם `requiredLocales` או להקל על הבדיקה עם `strictMode`. בזמן ריצה, Intlayer נופל חזרה ל-locale ברירת המחדל, כך שהמשתמש עדיין רואה תוכן. ראו את [מדריך התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

</Question>

<Question title="האם הפונקציה `t()` של Intlayer יכולה לתרגם אובייקטים ומערכים, ולא רק מחרוזות?">

כן. כל locale של node `t()` יכול להכיל מחרוזת, אובייקט, מערך או node תוכן אחר כמו `plural()` או `gender()`. שמרו על אותו מבנה בכל locale כדי שהערך שאתם קוראים בקומפוננטה יישאר typed. עבור אובייקטים שתורגמו חלקית, Intlayer ממלא את המפתחות החסרים מה-locale של ה-fallback.

</Question>

<Question title="איך מטפלים בגרסאות אזוריות כמו `en-GB` או `fr-CA` ב-Intlayer?">

הצהירו על ה-locale האזורי ב-`locales`, ואז הוסיפו את המפתח שלו ל-`t()`. Intlayer מחפש קודם את ה-locale המדויק (`en-GB`), אחר כך את שפת הבסיס (`en`), ואחר כך את ה-locale ברירת המחדל. בתוכן אובייקט, רשומה אזורית יכולה לפרט רק את המפתחות השונים, והאחרים מגיעים מ-`en`. אם הגרסה היא locale נדרש, TypeScript עדיין מצפה למפתח שלה.

</Question>

</FAQ>

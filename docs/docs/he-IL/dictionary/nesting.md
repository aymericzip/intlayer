---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "קינון (Nesting): שימוש חוזר בתוכן בין מילונים"
description: "הפנה ממילון אחד לאחר באמצעות צומת nest() של Intlayer כדי לעשות שימוש חוזר בתוכן משותף ללא שכפול תרגומים."
keywords:
  - קינון
  - שימוש חוזר בתוכן
  - תיעוד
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
    changes: "דוגמאות ה-JSON משתמשות במפתח `$nest`, שמחליף את `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# קינון / הפניה לתת-תוכן ב-Intlayer

## כיצד קינון עובד

הפונקציה `nest()` מפנה לתוכן של מילון אחר לפי המפתח שלו, בלי לשכפל אותו.

## הגדרת קינון

הגדירו את התוכן לשימוש חוזר, ואז ייבאו אותו לקובץ תוכן אחר עם `nest()`.

### מילון בסיס

המילון לשימוש חוזר:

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

### הפניה באמצעות Nest

הפנו אליו מקובץ תוכן אחר, כולו או ערך בודד:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // הפניה למילון המלא:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // הפניה לערך מקונן ספציפי:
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

> בקבצי `.content.json` ו-`.content.yaml`, `$nest` מכיל את המפתח של המילון המופנה, והמאפיין האופציונלי `$path` מכיל את הנתיב של הערך. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

הארגומנט השני הוא נתיב אופציונלי לערך בתוך התוכן שאליו מפנים. בלעדיו תקבלו את כל תוכן המילון.

## שימוש בקינון

<Tabs group="framework">
  <Tab label="React" value="react">

קראו אותו עם `useIntlayer` מ-`react-intlayer`:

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

ב-Client Component, קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer` וגשו ל-store עם `$`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

עם `vanilla-intlayer`, קראו אותו באמצעות `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// רינדור ראשוני
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## שאלות נפוצות

<FAQ>

<Question title="איך משתמשים שוב באותו תרגום בכמה מילונים?">

הצהירו עליו פעם אחת במילון משותף, כמו `common`, ואז הפנו אליו עם `nest("common", "buttons.save")` בכל מקום שצריך. אתם עורכים מחרוזת אחת וכל מילון שמקנן אותה מתעדכן. ההפניה עובדת גם בקובצי JSON ו-YAML דרך `$nest`, ולכן היא לא תלויה ב-import של TypeScript.

</Question>

<Question title="האם תרגום מקונן עוקב אחרי ה-locale הנוכחי?">

כן. הפניית `nest()` נפתרת כשמילון האב נקרא, עם אותו locale. אם `common.buttons.save` מוצהר עם `t()`, קריאת האב בצרפתית מחזירה את המחרוזת בצרפתית, כך שאין צורך לעטוף את הקריאה ל-`nest()` ב-`t()` נוסף.

</Question>

<Question title="מה קורה אם הנתיב שמועבר ל-`nest()` לא קיים?">

Intlayer מחזיר את כל התוכן של המילון המופנה במקום הערך החסר, כך שנתיב מיושן לא זורק שגיאה. אם אתם רואים אובייקט, או `[object Object]`, במקום שבו ציפיתם למחרוזת, בדקו את הארגומנט השני מול המפתחות של מילון היעד, עם נקודות בין הרמות כמו `subContent.contentNumber`.

</Question>

</FAQ>

## משאבים נוספים

- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [תיעוד Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)

---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "תוכן מותנה ב-Intlayer"
description: "הצג תוכן שונה על בסיס תנאי בוליאני באמצעות צומת cond() של Intlayer, המוגדר פעם אחת ומפוענח בזמן רינדור."
keywords:
  - תוכן מותנה
  - רינדור דינמי
  - תיעוד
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
    changes: "דוגמאות ה-JSON משתמשות במפתח `$cond`, שמחליף את `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תוכן מותנה / Condition ב-Intlayer

## כיצד Condition עובד

הפונקציה `cond()` ממפה תנאי (בדרך כלל בוליאני) לתוכן. עם React Intlayer או Next Intlayer, הערך שמועבר בזמן ריצה בוחר את התוכן המתאים.

## הגדרת תוכן מותנה

הצהירו על התנאים בקובץ תוכן:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "my content when it's true",
      false: "my content when it's false",
      fallback: "my content when the condition fails", // אופציונלי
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
        "true": "my content when it's true",
        "false": "my content when it's false",
        "fallback": "my content when the condition fails", // אופציונלי
      },
    },
  },
}
```

> בקבצי `.content.json` ו-`.content.yaml`, המפתח `$cond` מצהיר על תנאי, כפי ש-`cond()` עושה ב-TypeScript. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

> ללא `fallback`, המפתח האחרון שהוצהר משמש כשהתנאי לא מתקיים.

## שימוש בתוכן מותנה

<Tabs group="framework">
  <Tab label="React" value="react">

קראו לצומת ש-`useIntlayer` (מ-`react-intlayer`) מחזיר, עם תנאי:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* פלט: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* פלט: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* פלט: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* פלט: my content when the condition fails */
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

ב-Client Component, קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer` וגשו ל-store עם `$`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

עם `vanilla-intlayer`, קראו אותו באמצעות `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// רינדור ראשוני
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## שאלות נפוצות

<FAQ>

<Question title="איך מתרגמים הודעה מותנית, כמו מחובר או מנותק, ב-React?">

השתמשו ב-`t()` בתוך כל ענף של `cond()`, ואז העבירו את ה-boolean מהקומפוננטה:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` מחזיר את הטקסט המתאים ב-locale הנוכחי.

</Question>

<Question title="מה ההבדל בין `cond()`, `enu()` ו-`select()` ב-Intlayer?">

ההבדל הוא הערך שאתם מעבירים. `cond()` מקבל boolean, `enu()` מקבל מספר ומתאים ערכים מדויקים או טווחים, ו-`select()` מקבל מחרוזת כמו סטטוס או תפקיד. עבור גרסאות זכר ונקבה יש גם `gender()`. ראו [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/enumeration.md) ו-[select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/select.md).

</Question>

<Question title="האם אפשר להעביר אובייקט או משתנה משתמש ל-`cond()`?">

`cond()` מצפה ל-boolean, לכן המירו את הערך קודם: `myCondition(Boolean(user))` או `myCondition(items.length > 0)`. כך הבדיקה נשארת בקוד האפליקציה ושני הטקסטים בקובץ התוכן. כשיש יותר משני מצבים, כמו טעינה, ריק ומוכן, `select()` מתאים יותר מתנאים מקוננים.

</Question>

</FAQ>

## משאבים נוספים

- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [תיעוד Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)

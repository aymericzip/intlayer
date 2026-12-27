---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "תוכן מבוסס מגדר ב-Intlayer"
description: "התאם הודעות למגדר הקורא באמצעות צומת gender() של Intlayer: וריאציות עבור זכר, נקבה וברירת מחדל המוגדרות במקום אחד."
keywords:
  - תוכן מבוסס מגדר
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "דוגמאות ה-JSON משתמשות במפתח `$gender`, שמחליף את `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "הצגת תוכן מבוסס מגדר"
author: aymericzip
---

# תוכן מבוסס מגדר / Gender ב-Intlayer

## כיצד Gender עובד

הפונקציה `gender()` ממפה ערכי מגדר (`male`, `female`) לתוכן. עם React Intlayer או Next Intlayer, המגדר שמועבר בזמן ריצה בוחר את התוכן המתאים.

## הגדרת תוכן מבוסס מגדר

הצהירו על וריאנטי המגדר בקובץ תוכן:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "my content for male users",
      female: "my content for female users",
      fallback: "my content when gender is not specified", // אופציונלי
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
        "male": "my content for male users",
        "female": "my content for female users",
        "fallback": "my content when gender is not specified", // אופציונלי
      },
    },
  },
}
```

> בקבצי `.content.json` ו-`.content.yaml`, המפתח `$gender` מצהיר על צומת מגדר, כפי ש-`gender()` עושה ב-TypeScript. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

> ללא `fallback`, המפתח האחרון שהוצהר משמש כשהמגדר חסר או לא מוכר.

## שימוש בתוכן מבוסס מגדר

<Tabs group="framework">
  <Tab label="React" value="react">

קראו לצומת ש-`useIntlayer` (מ-`react-intlayer`) מחזיר, עם מגדר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* פלט: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* פלט: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* פלט: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* פלט: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* פלט: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* פלט: my content when gender is not specified */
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

ב-Client Component, קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer` וגשו ל-store עם `$`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

קראו אותו עם `useIntlayer`:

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

עם `vanilla-intlayer`, קראו אותו באמצעות `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// רינדור ראשוני
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## שאלות נפוצות

<FAQ>

<Question title="איך מטפלים במגדר לא בינארי או לא ידוע ב-Intlayer?">

ה-node של `gender()` מכיר את `male`, `female` ו-`fallback`. כתבו משפט ניטרלי מגדרית ב-`fallback`, והוא ישמש כשהמגדר חסר או לא ידוע. אם המוצר שלכם שומר ערכים נוספים וכל אחד צריך טקסט משלו, השתמשו ב-[node של `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/select.md), שמקבל כל מקרה מחרוזתי.

</Question>

<Question title="איך מתרגמים הודעות מגדריות לצרפתית, לספרדית ולשפות אחרות?">

שימו `t()` בתוך כל מקרה מגדרי. שפות שאינן מטות את המשפט חוזרות על אותו טקסט:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="האם אפשר לשלב מגדר עם משתנה כמו שם המשתמש?">

כן. הצהירו על כל מקרה עם [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md), למשל `female: insert("{{name}} updated her profile")`. בקומפוננטה, בחרו קודם את המגדר ואז העבירו את הערכים: `profileUpdate("female")({ name: "Alice" })`. אפשר גם לעטוף `t()` בתוך `insert()` כדי לתרגם כל מקרה.

</Question>

</FAQ>

## משאבים נוספים

- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [תיעוד Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)

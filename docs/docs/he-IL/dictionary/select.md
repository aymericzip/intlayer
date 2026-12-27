---
createdAt: 2026-07-30
updatedAt: 2026-12-26
priority: 8
title: "תוכן מבוסס Select ב-Intlayer"
description: "בחר תוכן מתוך ערך מחרוזת שרירותי באמצעות צומת select של Intlayer, חלופה דמוית switch עבור סטטוסים, תפקידים או וריאציות."
keywords:
  - תוכן מבוסס Select
  - תוכן Switch
  - ICU select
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
  - select
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "דוגמאות ה-JSON משתמשות במפתח `$select`, שמחליף את `nodeType`"
  - version: 9.1.0
    date: 2026-07-30
    changes: "הצגת תוכן מבוסס select"
author: aymericzip
---

# תוכן מבוסס Select / Select ב-Intlayer

## כיצד Select עובד

הפונקציה `select` ממפה ערכי מחרוזת חופשיים לתוכן, כמו הודעת ICU `{value, select, …}` או משפט `switch`.

השתמש ב-`select` כאשר המבחין (discriminant) הוא מחרוזת חופשית, סטטוס, תוכנית (plan), פלטפורמה, או תפקיד (role). עבור מבחינים אחרים, Intlayer מספק צמתים ייעודיים:

| מבחין (Discriminant) | צומת       |
| :------------------- | :--------- |
| כמות                 | `enu()`    |
| בוליאני              | `cond()`   |
| מגדר                 | `gender()` |
| כל ערך מחרוזת אחר    | `select()` |

## הגדרת תוכן מבוסס Select

הצהירו על המקרים בקובץ תוכן:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { select, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: "This post is a draft",
      published: "This post is live",
      scheduled: "This post is scheduled",
      fallback: "Unknown status", // אופציונלי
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
        "fallback": "Unknown status", // אופציונלי
      },
    },
  },
}
```

> בקבצי `.content.json` ו-`.content.yaml`, המפתח `$select` מצהיר על צומת select, כפי ש-`select()` עושה ב-TypeScript. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

> ללא `fallback`, ערך שלא נמצא לו התאמה מחזיר את המקרה `other` אם הוצהר, ואחרת את המקרה האחרון שהוצהר. כמו ב-`cond()` וב-`gender()`.

### בטיחות טיפוסים (Type safety)

הארגומנט המתקבל מוסק מתוך המקרים שהוצהרו:

- ללא `fallback`, רק המקרים שהוצהרו מתקבלים, ושגיאת כתיב מהווה שגיאת טיפוס (type error).
- עם `fallback`, כל מחרוזת מתקבלת (ה-fallback מכסה את הערכים שאינם תואמים) בעוד שהמקרים שהוצהרו עדיין נהנים מהשלמה אוטומטית (autocomplete).

## מדוע לא להשתמש באובייקט רגיל?

זה מפתה להצהיר על אובייקט רגיל ולאנדקס אותו באמצעות הערך בזמן ריצה:

```tsx
// ❌ אל תעשה זאת
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus[publishType]}</p>;
```

הקומפיילר של Intlayer מנתח את קוד המקור שלך כדי לקצץ (prune) תוכן שאינו בשימוש ולמזער (minify) את המפתחות שנותרו. גישה מחושבת דינמית (`obj[expr]`) אינה ניתנת לפענוח סטטי, ולכן כל הענף מסומן כ-opaque: הוא נשמר ב-bundle והמפתחות שלו נשארים ללא מזעור.

באמצעות `select()`, פענוח המקרה מתרחש בתוך קריאת פונקציה במקום כגישה למאפיין. הקומפיילר מזהה גישה סטטית לשדה בודד ומבצע אופטימיזציה לצומת בדיוק כמו `enu()`, `cond()` או `gender()`:

```tsx
// ✅ עשה זאת
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus(publishType)}</p>;
```

## שימוש בתוכן מבוסס Select

<Tabs group="framework">
  <Tab label="React" value="react">

העבירו את הערך לצומת ש-`useIntlayer` מחזיר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* פלט: This post is a draft */
          publishStatus("draft")
        }
      </p>
      <p>
        {
          /* פלט: This post is live */
          publishStatus("published")
        }
      </p>
      <p>
        {
          /* פלט: Unknown status */
          publishStatus("archived")
        }
      </p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

העבירו את הערך לצומת ש-`useIntlayer` מחזיר:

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

העבירו את הערך לצומת ש-`useIntlayer` מחזיר:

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

הגישה ל-store נעשית באמצעות `$`. העבירו את הערך לצומת ש-`useIntlayer` מחזיר:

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

העבירו את הערך לצומת ש-`useIntlayer` מחזיר:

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

העבירו את הערך לצומת ש-`useIntlayer` מחזיר:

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

העבירו את הערך לצומת ש-`useIntlayer` מחזיר:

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

העבירו את הערך לצומת ש-`useIntlayer` מחזיר:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("status")!.textContent =
    newContent.publishStatus("draft");
});

// רינדור ראשוני
document.getElementById("status")!.textContent = content.publishStatus("draft");
```

  </Tab>
</Tabs>

## שילוב Select עם צמתים אחרים

כל מקרה מחזיק צומת תוכן מלא, כך ש-`select` משתלב בצורה חלקה עם `t()`, `insert()`, `md()` ואחרים:

```typescript fileName="**/*.content.ts" codeFormat="typescript"
import { insert, select, t, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: insert(
        t({
          he: "{{name}} שמר/ה טיוטה",
          en: "{{name}} saved a draft",
          fr: "{{name}} a enregistré un brouillon",
        })
      ),
      published: insert(
        t({
          he: "{{name}} פרסם/ה את הפוסט",
          en: "{{name}} published the post",
          fr: "{{name}} a publié l’article",
        })
      ),
      fallback: insert(
        t({
          he: "{{name}} עדכן/ה את הפוסט",
          en: "{{name}} updated the post",
          fr: "{{name}} a mis à jour l’article",
        })
      ),
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```tsx
publishStatus("draft")({ name: "Alice" }); // פלט: Alice שמר/ה טיוטה
```

## הגירה מ-ICU `select`

הודעות המשתמשות בארגומנט `select` של ICU מיובאות כצומתי `select`:

```text
{publishType, select, draft {draft} published {published} other {Unknown}}
```

הופך ל:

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

מקרה ה-`other` של ICU מקבל את השם `fallback`, שהוא השם המקובל ב-Intlayer עבור תפיסת ברירת מחדל (catch-all). הארגומנט השני של `select()`, או המאפיין `$variable` בקובץ `.content.json`, שומר את שם משתנה ה-ICU כך שההודעה ניתנת לייצוא חוזר בדיוק לאותה מחרוזת ICU:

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

> הודעת `select` של ICU שמקריה הם ערכי מגדר (`male` / `female` / `other`) מיובאת במקום זאת כצומת [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md).

- [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)

## שאלות נפוצות

<FAQ>

<Question title="איך מתרגמים ערך סטטוס או enum מה-API שלי ב-React?">

הצהירו על מקרה `select()` אחד לכל ערך, עם `t()` בתוך כל אחד, ואז קראו ל-node עם הערך שקיבלתם, כמו `publishStatus(post.status)`. אם TypeScript מגדיר את הערך כ-`string` פשוט, הוסיפו מקרה `fallback`: ה-node יקבל אז כל מחרוזת ויציג את טקסט ה-fallback עבור ערכים שלא הצהרתם עליהם.

</Question>

<Question title="האם אפשר לבחור תוכן לפי שני ערכים, כמו תפקיד וסטטוס?">

כן. קננו `select()` אחד בתוך המקרים של אחר, ואז קראו לתוצאה פעם אחת לכל ערך, הערך החיצוני קודם:

```ts
// content: select({ admin: select({ draft: "Publish" }), fallback: select({ draft: "Wait for review" }) })
action(role)(status);
```

לכל רמה יש מקרים משלה ו-`fallback` משלה.

</Question>

</FAQ>

## משאבים נוספים

- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [תיעוד Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)

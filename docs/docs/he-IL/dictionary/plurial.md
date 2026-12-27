---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "תוכן רבים: כללי ריבוי של CLDR"
description: "הצהר על צורות רבים מותאמות שפה ב-Intlayer עם קטגוריות CLDR (zero, one, two, few, many, other) המפוענחות מספירה בזמן ריצה."
keywords:
  - רבים
  - ריבוי
  - CLDR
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
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "דוגמאות ה-JSON משתמשות במפתח `$plural`, שמחליף את `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "היסטוריה ראשונית"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# תוכן רבים / Plural ב-Intlayer

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## כיצד Plural עובד

הפונקציה `plural` ממפה קטגוריות CLDR (`zero`, `one`, `two`, `few`, `many`, `other`) לתוכן. Intlayer בוחר את הקטגוריה לפי ה-locale הפעיל והמספר, באמצעות [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

בניגוד ל-[`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/enumeration.md), אשר בוחר תוכן על בסיס טווחים מספריים שאתה מגדיר בעצמך, `plural` מאציל את הבחירה לכללי ה-CLDR. זה מה שמאפשר לו להתרחב לשפות בעלות כללי ריבוי מורכבים (כגון רוסית, פולנית, ערבית או עברית), מבלי שתצטרך לכתוב ידנית לוגיקת מודולו.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/enumeration.md)

## מתי להשתמש ב-`plural` לעומת `enu`

| תרחיש שימוש                                                       | פונקציית עזר |
| :---------------------------------------------------------------- | :----------- |
| צורות רבים דקדוקיות מותאמות שפה (תפוח אחד / שני תפוחים / 5 яблок) | `plural`     |
| טווחים מספריים מותאמים אישית (`<5`, `>=10`) או קבוצות שאינן CLDR  | `enu`        |

אם קהל היעד שלך הוא אנגלית בלבד (שבה יש רק `one` / `other`), שתיהן יעבדו. עבור כל שפה הכוללת הבחנות בין `few` / `many` / `two`, העדף את `plural`.

## הגדרת תוכן רבים

הצהירו על הקטגוריות עם `plural`. `other` היא חובה: היא משמשת כגיבוי לכל קטגוריה שהשמטתם.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      he: plural({
        one: "משרה {{count}}",
        two: "שתי משרות",
        other: "{{count}} משרות",
      }),
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      ru: plural({
        one: "{{count}} вакансия",
        few: "{{count}} вакансии",
        many: "{{count}} вакансий",
        other: "{{count}} вакансий",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "he": {
          "$plural": {
            "one": "משרה {{count}}",
            "two": "שתי משרות",
            "other": "{{count}} משרות"
          }
        },
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "ru": {
          "$plural": {
            "one": "{{count}} вакансия",
            "few": "{{count}} вакансии",
            "many": "{{count}} вакансий",
            "other": "{{count}} вакансий"
          }
        }
      }
    }
  }
}
```

> בקבצי `.content.json` ו-`.content.yaml`, המפתח `$plural` מצהיר על צומת plural, כפי ש-`plural()` עושה ב-TypeScript. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

> הקטגוריות הנתמכות הן `zero`, `one`, `two`, `few`, `many`, `other`. עליך להצהיר רק על הקטגוריות ששפת היעד שלך משתמשת בהן; Intlayer יחזור ל-`other` כאשר אף קטגוריה ספציפית אינה תואמת.
>
> מציין המקום `{{count}}` מוחלף אוטומטית בספירה שהעברת בזמן ריצה. ניתן לכלול גם מצייני מקום אחרים (ראה [מצייני מקום מותאמים אישית](#מצייני-מקום-מותאמים-אישית) להלן).

## שימוש בתוכן רבים

<Tabs group="framework">
  <Tab label="React" value="react">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

הגישה ל-store נעשית באמצעות `$`. קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// רינדור ראשוני
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

אפשר לקרוא לפונקציה המוחזרת בשתי דרכים שקולות:

```tsx
totalOpenings(21); // shorthand: count only
totalOpenings({ count: 21 }); // explicit form
```

  </Tab>
</Tabs>

## מצייני מקום מותאמים אישית

מחרוזות ריבוי יכולות לכלול מצייני מקום נוספים מלבד `{{count}}`. העבר אותם בצורת אובייקט לצד `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, you have {{count}} new message",
      other: "{{name}}, you have {{count}} new messages",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, you have 1 new message"

summary({ count: 7, name: "Alice" });
// → "Alice, you have 7 new messages"
```

## קטגוריות CLDR במבט חטוף

שפות שונות משתמשות בתת-קבוצות שונות של קטגוריות ה-CLDR. מספר דוגמאות נפוצות:

| שפה           | קטגוריות בשימוש                              |
| :------------ | :------------------------------------------- |
| אנגלית (`en`) | `one`, `other`                               |
| צרפתית (`fr`) | `one`, `many`, `other`                       |
| רוסית (`ru`)  | `one`, `few`, `many`, `other`                |
| פולנית (`pl`) | `one`, `few`, `many`, `other`                |
| ערבית (`ar`)  | `zero`, `one`, `two`, `few`, `many`, `other` |
| עברית (`he`)  | `one`, `two`, `many`, `other`                |
| יפנית / סינית | `other` בלבד                                 |

אינך צריך לשנן זאת, הצהר על הקטגוריות שיש לך תרגומים עבורן, ו-Intlayer ייסוג ל-`other` בעת הצורך.

## מגבלה

`plural` עדיין לא יכול לעטוף צמתים אחרים: שימו את `t()` סביב `plural()`, לא בתוכו.

תקין (Valid):

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

לא תקין (Invalid):

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## שאלות נפוצות

<FAQ>

<Question title="איך מציגים הודעה 'אין פריטים' כשהמספר הוא אפס עם `plural()`?">

הוסיפו מפתח של ספירה מדויקת, `'=0'`. Intlayer בודק ספירות מדויקות לפני קטגוריית ה-CLDR, כך שזה עובד בכל שפה:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

הקטגוריה `zero` שונה: היא חלה רק בשפות שכללי ה-CLDR שלהן מגדירים אותה, כמו ערבית. באנגלית, 0 נכנס ל-`other`.

</Question>

<Question title="האם `plural()` של Intlayer מטפל במספרים סודרים כמו 1st, 2nd ו-3rd?">

לא. `plural()` משתמש בכללי מספרים מונים, שעונים על השאלה "כמה". עבור מספרים סודרים, קבלו את הקטגוריה מ-`new Intl.PluralRules(locale, { type: "ordinal" })` של JavaScript והעבירו אותה ל-[node של `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/select.md) עם המקרים `one`, `two`, `few` ו-`other`. באנגלית, כך גם 11th, 12th ו-13th יוצאים נכון.

</Question>

<Question title="האם צריך להצהיר על כל קטגוריות הריבוי של CLDR לכל שפה?">

לא. ה-type של `plural()` דורש רק את `other`. הוסיפו את הקטגוריות שהדקדוק של כל locale משתמש בהן, למשל `one` ו-`other` באנגלית, או `one`, `few`, `many` ו-`other` בפולנית. קטגוריה חסרה נופלת חזרה ל-`other`, לכן בדקו שפות עם כמה צורות: טקסט ה-fallback עלול להיות שגוי דקדוקית שם.

</Question>

</FAQ>

## משאבים נוספים

- [תיעוד Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/enumeration.md)
- [תיעוד Insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [תיעוד Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)

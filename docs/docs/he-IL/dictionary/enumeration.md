---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "תוכן Enumeration: הודעות מבוססות כמות"
description: "השתמש ב-enumerations של Intlayer כדי להציג תוכן שונה בהתאם למספר או טווח, באמצעות הצומת enu() ותנאים כגון '<-1' או '>5'."
keywords:
  - Enumeration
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "דוגמאות ה-JSON משתמשות במפתח `$enu`, שמחליף את `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Enumeration / ריבוי

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## כיצד Enumeration עובד

הפונקציה `enu` ממפה מפתחות (מספרים, טווחים או מזהים מותאמים אישית) לתוכן. Intlayer בוחר את הרשומה לפי הערך שתעבירו.

## הגדרת Enumeration

הצהירו על המקרים בקובץ תוכן, כאן עבור מספר מכוניות:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Less than minus one car",
      "-1": "Minus one car",
      "0": "No cars",
      "1": "One car",
      ">19": "Many cars",
      ">5": "Some cars",
      fallback: "Fallback value", // אופציונלי
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "Less than minus one car",
        "-1": "Minus one car",
        "0": "No cars",
        "1": "One car",
        ">19": "Many cars",
        ">5": "Some cars",
        "fallback": "Fallback value" // אופציונלי
      }
    }
  }
}
```

> בקבצי `.content.json` ו-`.content.yaml`, המפתח `$enu` מצהיר על enumeration, כפי ש-`enu()` עושה ב-TypeScript. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

> סדר ההצהרה חשוב ב-enumerations של Intlayer. ההצהרה התקפה הראשונה היא זו שתיבחר. אם חלים מספר תנאים, ודא שהם מסודרים כראוי כדי למנוע התנהגות בלתי צפויה.

> אם לא הוגדר fallback, הפונקציה תחזיר `undefined` אם אף מפתח אינו תואם.

## שימוש ב-Enumeration

<Tabs group="framework">
  <Tab label="React" value="react">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // פלט: No cars
        }
      </p>
      <p>
        {
          numberOfCar(6) // פלט: Some cars
        }
      </p>
      <p>
        {
          numberOfCar(20) // פלט: Many cars
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // פלט: Fallback value
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

הגישה ל-store נעשית באמצעות `$`. קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

קראו לצומת ש-`useIntlayer` מחזיר עם מספר:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// רינדור ראשוני
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## שילוב Enumeration עם Insert עבור מספרים סידוריים

תרחיש שימוש נפוץ הוא הצגת מספרים סידוריים (1st, 2nd, 3rd וכו'). ניתן לשלב את `enu` עם `insert` כדי ליצור תוכן סידורי דינמי:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": {
          "$insert": "{{count}}st place"
        },
        "2": {
          "$insert": "{{count}}nd place"
        },
        "3": {
          "$insert": "{{count}}rd place"
        },
        "fallback": {
          "$insert": "{{count}}th place"
        }
      }
    }
  }
}
```

### שימוש ב-Ordinal Enumeration

<Tabs group="framework">
  <Tab label="React" value="react">

קראו ל-enumeration עם הספרה האחרונה כדי לקבל את הסיומת, ואז העבירו את המספר המלא כערך ההזרקה:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // קבלת הספרה האחרונה כדי לקבוע את הסיומת הנכונה
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // למשל, "5th place" עבור count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

קראו ל-enumeration עם הספרה האחרונה כדי לקבל את הסיומת, ואז העבירו את המספר המלא כערך ההזרקה:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

קראו ל-enumeration עם הספרה האחרונה כדי לקבל את הסיומת, ואז העבירו את המספר המלא כערך ההזרקה:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

קראו ל-enumeration עם הספרה האחרונה כדי לקבל את הסיומת, ואז העבירו את המספר המלא כערך ההזרקה:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

קראו ל-enumeration עם הספרה האחרונה כדי לקבל את הסיומת, ואז העבירו את המספר המלא כערך ההזרקה:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

קראו ל-enumeration עם הספרה האחרונה כדי לקבל את הסיומת, ואז העבירו את המספר המלא כערך ההזרקה:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

קראו ל-enumeration עם הספרה האחרונה כדי לקבל את הסיומת, ואז העבירו את המספר המלא כערך ההזרקה:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

קראו ל-enumeration עם הספרה האחרונה כדי לקבל את הסיומת, ואז העבירו את המספר המלא כערך ההזרקה:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## שאלות נפוצות

<FAQ>

<Question title="מה ההבדל בין `enu()` ל-`plural()` ב-Intlayer?">

`enu()` בוחר תוכן ממספרים ומטווחים שאתם כותבים בעצמכם, כמו `0` או `>5`, ומחיל את אותם כללים בכל locale. `plural()` בוחר קטגוריית CLDR (`one`, `few`, `many`, ...) מה-locale הפעיל. השתמשו ב-`plural()` עבור צורות דקדוקיות וב-`enu()` עבור ספים עסקיים. ראו [תוכן ריבוי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md).

</Question>

<Question title="למה ה-enumeration של Intlayer מחזיר את הרשומה הלא נכונה?">

הרשומות נבדקות לפי סדר המפתחות באובייקט, וההתאמה הראשונה מנצחת. שימו טווחים צרים לפני רחבים, כמו `>19` לפני `>5`. JavaScript גם מקדימה מפתחות שהם מספרים שלמים אי-שליליים, כמו `"0"` או `"2"`, לפני כל שאר המפתחות, בלי קשר לסדר שבו כתבתם אותם. כך ב-`{ "<4": ..., "2": ... }`, הערך 2 מתאים ל-`"2"`.

</Question>

<Question title="איך מציגים את המספר בתוך הודעת enumeration?">

כתבו placeholder מסוג `{{count}}` במקרים, עטוף ב-`insert()`, וקראו ל-node עם אובייקט:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

הערך `count` גם בוחר את המקרה וגם ממלא את ה-placeholder.

</Question>

<Question title="איך מתרגמים enumeration לכמה שפות?">

עטפו `enu()` אחד לכל שפה ב-`t()`, כדי שכל locale יוכל להגדיר טווחים וניסוח משלו:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

הקומפוננטה שלכם ממשיכה לקרוא ל-`numberOfCar(count)`, ו-Intlayer מחזיר את הטקסט עבור ה-locale הנוכחי.

</Question>

</FAQ>

## משאבים נוספים

- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [תיעוד Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)

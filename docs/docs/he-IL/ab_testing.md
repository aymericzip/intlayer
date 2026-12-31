---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "בדיקות A/B: ניסויי תוכן עם feature flags"
description: "הריצו בדיקות A/B על התוכן שלכם עם Intlayer: הגדירו ניסוי ב-intlayer.config.ts והגישו וריאנט מילון לכל זרוע ב-React, ‏Next.js, ‏Vue, ‏Svelte, ‏Solid, ‏Preact, ‏Angular, ‏Lit או vanilla JS, בלי הבהובים ובלי אי-התאמת hydration."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` של כלל מקבל כברירת מחדל את המפתח של הניסוי שלו; התוצאות סופרות כל מבקר פעם אחת"
author: aymericzip
---

# בדיקות A/B עם Intlayer

ב-Intlayer, ניסוי הוא כלל של [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md): ה-flag מחלק את המבקרים לזרועות, וכל זרוע יכולה להגיש וריאנט משלה של מילון. הקומפוננטות ממשיכות לקרוא את התוכן כרגיל.

> בדיקות A/B נמצאות ב-preview: ה-API שלהן עוד יכול להשתנות.

## תוכן עניינים

<TOC />

## איך זה עובד

<AccordionGroup>
<Accordion header="נקבע בדפדפן, בלי בקשה">

כל מבקר מקבל מזהה אנונימי שנשמר ב-cookie בשם `INTLAYER_VISITOR`. הזרוע מחושבת מהמזהה הזה ומשם הניסוי: בלי קריאה לשרת, בלי אחסון לכל ניסוי, ועם אותה זרוע בכל ביקור. Analytics שולח את המזהה הזה עם החשיפות והיעדים, כך שכל מבקר נספר פעם אחת. ה-backend שומר רק את ה-hash מסוג SHA-256 שלו.

</Accordion>
<Accordion header="עם טיפוסים ומתורגם">

הזרועות הן ערכים של flag עם טיפוסים, ולכן זרוע עם שגיאת כתיב נכשלת ב-type check בקוד, ובדיקת הקונפיגורציה מדווחת על ערך של כלל שחסר ב-`values`. כל זרוע יכולה להיות וריאנט של מילון, מתורגם לכל locale כמו שאר התוכן.

</Accordion>
<Accordion header="בלי עלות כשלא משתמשים">

פרויקט בלי ניסויים לא מכניס ל-bundle שום חלק מהקוד הזה. ניסוי אחד מוסיף בערך 2 KB gzip.

</Accordion>
</AccordionGroup>

## הגדרה

<Steps>
<Step number={1} title="הגדירו את הניסוי">

הגדירו flag מסוג string שהערכים שלו הם הזרועות, ואז ניסוי עליו. `dictionaries` ו-`database` מפרטים את המילונים והטבלאות שהווריאנט שלהם עוקב אחרי ה-flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... הגדרות תצורה נוספות
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // מילונים שעוקבים אחרי ה-flag
      database: ["blog"], // טבלאות במסד הנתונים שעוקבות אחרי ה-flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

הזרוע הראשונה היא קבוצת הביקורת. בלי `weight`, הזרועות מתחלקות במבקרים שווה בשווה.

התוצאות נרשמות תחת המפתח של הניסוי (`cta-copy`). הגדירו `experiment` בכלל כדי להשתמש בשם אחר, למשל כדי לשתף אותה חלוקה בין כמה flags.

</Step>
<Step number={2} title="כתבו וריאנט אחד לכל זרוע">

ערך ברירת המחדל מגיש את הזרוע `"default"`. כל זרוע אחרת קוראת את הווריאנט ששמו כשם הערך שלה.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      "he-IL": "התחילו תקופת ניסיון חינם",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      "he-IL": "נשארו רק 3 מקומות, התחילו עכשיו",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

ב[וריאנטים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md) מוסבר איך מגדירים וריאנטים.

הטבלאות שמופיעות ב-`database` עובדות באותה צורה: `db.<table>.get()` ו-`list()` מחזירים את וריאנט הרשומה ששמו כשם הזרוע, או את רשומת הבסיס עבור `"default"`. ‏`variant` שמועבר בקריאה תמיד גובר.

</Step>
<Step number={3} title="קראו את התוכן">

שום דבר לא משתנה בקומפוננטות: כל מבקר מקבל את הווריאנט של הזרוע שלו.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

הדבר נכון לכל חבילות ה-framework, כולל Next.js, ‏Solid, ‏Preact, ‏Angular, ‏Lit ו-vanilla JS.

</Step>
</Steps>

## בדיקת קוד במקום תוכן

כשהזרועות משנות התנהגות ולא טקסט, השמיטו את `dictionaries` וקראו את ה-flag:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

דוגמאות לכל framework נמצאות ב[קריאת flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md#קריאת-flags).

## בחירת המשתתפים

| שדה          | השפעה                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------- |
| `allocation` | אחוז המבקרים שמשתתפים (100 כברירת מחדל). האחרים מקבלים את הערך של הסביבה.                      |
| `arms`       | הערכים להשוואה, לכל אחד `weight` אופציונלי. `[{ weight: 1 }, { weight: 3 }]` מחלק 25 % / 75 %. |
| `when`       | מגביל את הניסוי ל-`locales`, ‏`countries`, ‏`urlPatterns` או `devices` מסוימים.                  |

השדות האלה שייכים לכלל מסוג `experiment`, בתוך `rules` של הניסוי:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % מהמבקרים במובייל בצרפת
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

הכללים חלים לפי הסדר: כלל `target` או `rollout` שמופיע קודם מוציא את המבקרים שלו מהבדיקה. כל הכללים מפורטים ב[טרגוט וניסויים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md#טרגוט-וניסויים).

## בדיקה של כל זרוע

כפו זרוע דרך ה-URL. היא נשארת כפויה עד סוף הביקור:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

מפרידים בין כמה flags בפסיק: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

[תוסף הדפדפן של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/chrome_extension.md#מבחני-a/b) מציג את הזרועות של הניסויים שלכם וכופה אחת מהן בלחיצה.

## מדידת התוצאות

עם [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md) כל צפייה בעמוד מתעדת את הזרוע שהוגשה למבקר. קראו ל-`track()` במקום שבו המבקר מגיע ליעד:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

התוצאות סופרות מבקרים, לא צפיות בעמודים: מבקר שרואה חמישה עמודים או לוחץ פעמיים נספר פעם אחת. יעד נספר לכל ניסוי שהמבקר נכנס אליו לפני שהגיע ליעד, בכל עמוד. זרועות כפויות ומבקרים מחוץ לניסוי לא נכללים. התוצאות מופיעות בעמוד הניסוי בדשבורד.

<StudioView page="experiments" />

כדי להשתמש בכלי analytics אחר, קראו את הזרוע עם `getFlagDecision` ושלחו אותה עם האירועים שלכם:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

למבקר מחוץ לניסוי אין שדה `experiment`, ולזרוע כפויה יש `isForced: true`: השמיטו את שניהם מהתוצאות.

## שינוי ניסוי פעיל

מבקר נשאר בזרוע שלו כל עוד הניסוי שומר על השם, הזרועות והמשקלים שלהן.

- **הגדלת `allocation`** שומרת על המבקרים שכבר בניסוי ומוסיפה חדשים.
- **שינוי המשקלים** מעביר חלק מהמבקרים לזרוע אחרת.
- **שינוי השם של `experiment`** מגריל מחדש את כל הזרועות: עשו זאת רק כדי להתחיל מאפס.
- **שני flags עם אותו שם `experiment`** ואותן זרועות מציבים את המבקר באותה זרוע בשניהם. השתמשו בזה כדי לבדוק שינוי שמשתרע על כמה flags.

ניסויים שמוגדרים ב-`intlayer.config.ts` משתנים עם rebuild. ניסויים שמריצים מהדשבורד מגיעים לאפליקציה דרך [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md) בלי rebuild, וה-`intlayer build` הבא עם מפתח גישה כולל אותם.

כדי להתחיל לספור מאפס, מנהל הפרויקט יכול ללחוץ על **מחיקת הנתונים** בתחתית הלשונית **הגדרות**. הפעולה מוחקת את המשתתפים וההמרות בכל סביבה שבה נעשה שימוש במפתח הניסוי, ואי אפשר לבטל אותה.

## סיום ניסוי

1. הגדירו את `default` של ה-flag לערך המנצח (ערך שהוגדר ב-Studio או ב-`flags.json` גובר עליו: עדכנו אותו גם שם). כל מבקר מחוץ לבדיקה מקבל אותו.
2. הסירו את הניסוי מ-`experiments`. עכשיו כל המבקרים מקבלים את המנצח.
3. אחרי ה-deploy, העבירו את התוכן המנצח לערך ברירת המחדל של המילון, מחקו את שאר הווריאנטים ואז הסירו את ה-flag.

## רינדור בצד השרת

השרת עדיין לא מכיר את המבקר. הוא מרנדר את הערך של הסביבה, הדפדפן מבצע hydration עם אותו פלט, והזרוע של המבקר חלה מיד אחר כך. אפליקציית single-page מציגה את הזרוע הנכונה מהרינדור הראשון.

כדי לקרוא את הזרוע של המבקר בשרת (`getFlag`, server components), ספרו ל-Intlayer מי שלח את הבקשה. ה-client components עדיין מרנדרים את הערך של הסביבה עד ל-hydration. ראו [רינדור בצד השרת](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md#רינדור-בצד-השרת).

## FAQ

<FAQ>

<Question title="האם מבקר רואה את גרסת הביקורת לפני הזרוע שלו?">

באפליקציית single-page לא: הזרוע ידועה לפני הרינדור הראשון. ברינדור בצד השרת, client components מרנדרים את הערך של הסביבה עד ל-hydration. קריאות בצד השרת מקבלות את הזרוע של המבקר כשמעבירים את המבקר עם `setFlagContextResolver`.

</Question>
<Question title="מה קורה כשמוחקים cookies?">

המבקר מקבל מזהה חדש, ולכן יכול להגיע לזרוע אחרת. כך גם בין דפדפנים ומכשירים שונים.

</Question>
<Question title="אפשר להריץ כמה ניסויים במקביל?">

כן. כל ניסוי מחלק את המבקרים באופן עצמאי, ולכן הזרוע בניסוי אחד לא אומרת כלום על הזרוע בניסוי אחר.

</Question>
<Question title="אפשר להתחיל או לעצור ניסוי מה-Studio?">

כן, מהעמוד **מבחני A/B** בדשבורד. האפליקציה מקבלת את השינוי דרך [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md) (`intlayer live`), בלי rebuild. ניסוי מהדשבורד חל לפני הכללים של `intlayer.config.ts`. בלי `intlayer live`, ה-`intlayer build` הבא עם מפתח גישה מחיל את השינוי.

</Question>
<Question title="האם יעד יכול להיות עמוד במקום קליק?">

כן. בדשבורד, בחרו יעד מסוג **page** וציינו את הנתיב שלו, למשל `/thank-you` או `/checkout/*`. כל צפייה בעמוד תואם נספרת לזרוע של המבקר, בלי קריאה ל-`track()`.

</Question>
<Question title="איך מודדים יעד?">

קראו ל-`track("goal")` מתוך `useTracker()`. ‏Intlayer סופר אותו לזרוע של כל ניסוי פעיל שהמבקר משתתף בו. ראו [מעקב אחר יעדים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md#מעקב-אחר-יעדים).

</Question>

</FAQ>

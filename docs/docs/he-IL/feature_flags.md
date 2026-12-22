---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags: flags עם טיפוסים שמחליפים מה-Studio, בלי rebuild"
description: "הגדירו feature flags בוליאניים ומסוג string עם טיפוסים ב-intlayer.config.ts, קראו אותם עם useFlag ב-React, ‏Next.js, ‏Vue, ‏Svelte, ‏Solid, ‏Preact, ‏Angular, ‏Lit או vanilla JS, והחליפו אותם מתוך Intlayer Studio בלי rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` של כלל מקבל כברירת מחדל את המפתח של הניסוי שלו; `intlayer build` כולל את הערכים והכללים של ה-CMS כשיש לו מפתח גישה"
  - version: 10.0.0
    date: 2026-12-17
    changes: "נוספו `experiments`: כללי טרגוט, rollouts הדרגתיים ובדיקות A/B על flag, וגם המילונים והטבלאות שהווריאנט שלהם עוקב אחריו"
  - version: 10.0.0
    date: 2026-12-17
    changes: "הוספת useFlag עבור Next.js, ‏Vue, ‏Svelte, ‏Solid, ‏Preact, ‏Angular, ‏Lit ו-vanilla JS; הערכים נכתבים למודול JS; ‏flags.json מכיל רק את הערכים שהגדרתם"
  - version: 10.0.0
    date: 2026-12-16
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# Intlayer Feature Flags

Feature flags מאפשרים להפעיל או לכבות פיצ'ר, או לבחור וריאנט, בלי לשנות את הקוד. מגדירים כל flag ב-`intlayer.config.ts`, קוראים אותו עם `useFlag` ומחליפים אותו מתוך [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md). אפליקציות שרצות מקבלות את הערך החדש תוך שניות דרך [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md).

> Feature flags נמצאים בתצוגה מקדימה: ה-API שלהם עדיין עשוי להשתנות.

## תוכן עניינים

<TOC />

## למה להשתמש ב-feature flags של Intlayer?

<AccordionGroup>
<Accordion header="טיפוסים מתוך הקונפיגורציה שלכם">

flag בוליאני מחזיר `boolean`. ‏flag מסוג string מחזיר את ה-union של הערכים שהוגדרו בו, ולכן `useFlag("pricing-layout")` מוגדר כ-`"grid" | "list"`. שגיאת כתיב במפתח או בערך נכשלת בזמן ההידור.

</Accordion>
<Accordion header="מוחלפים בלי rebuild">

שנו ערך ב-Studio וכל אפליקציה שרצה עם `intlayer live` מחילה אותו תוך שניות. השתמשו בזה כדי להשיק פיצ'ר בהדרגה, או כדי לכבות פיצ'ר תקול ב-production.

</Accordion>
<Accordion header="עובדים גם בלי ה-Studio">

הערכים נמצאים בקובץ JSON בפרויקט שלכם. בלי מפתח גישה, ערכו את הקובץ והאפליקציה שלכם תקרא אותו. ה-Studio רק מוסיף עריכה מרחוק ועדכונים חיים.

</Accordion>
</AccordionGroup>

## התקנה

<Steps>
<Step number={1} title="הגדירו את ה-flags">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

הפעילו מחדש את שרת הפיתוח, או הריצו `npx intlayer build`. ‏Intlayer מייצר את טיפוסי ה-flags ויוצר `.intlayer/flag/flags.json` ריק, שבו אפשר לדרוס ערך באופן מקומי.

</Step>
<Step number={2} title="קראו flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

קראו ל-`useFlag` בהקשר של injection: ‏field initializer או constructor.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

בתוך island, השתמשו ב-`useFlag` של ה-framework שלו.

  </Tab>
</Tabs>

קומפוננטות שמשתמשות ב-`useFlag` מתרנדרות מחדש כשהערך משתנה.

</Step>
<Step number={3} title="דחפו את ה-flags ל-Studio">

צרו מפתח גישה ב-[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (מפתחות חדשים יכולים לקרוא ולכתוב flags כברירת מחדל), הוסיפו אותו ל-`.env` ואז דחפו את הקונפיגורציה:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

ה-flags מופיעים בעמוד **Feature flags** ב-Studio, עם ערך ברירת המחדל שלהם. לכל סביבת Studio יש ערכים משלה.

</Step>
<Step number={4} title="החילו שינויים בזמן אמת">

הפעילו את Live Content ואז הפעילו את האפליקציה לצד `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

החליפו flag ב-Studio: העמוד מתעדכן בלי רענון.

`intlayer live 3000:4143` מגיש את האפליקציה שלכם על port ‏`3000` ואת נתיבי ה-live תחת `/_intlayer`. ראו [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md) עבור Next.js ושרתים אחרים.

</Step>
</Steps>

## הגדרת flags

כל מפתח ב-`flags` הוא flag. מפתחות משתמשים באותיות, ספרות, `.`, ‏`_` ו-`-`, עד 100 תווים.

| שדה           | טיפוס                   | תיאור                                                                            |
| ------------- | ----------------------- | -------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | חובה.                                                                            |
| `values`      | `string[]`              | חובה עבור flag מסוג `string`: הערכים שהוא יכול לקבל, לפחות אחד, ללא כפילויות.    |
| `default`     | `boolean \| string`     | הערך שבשימוש עד שמישהו משנה אותו. ברירת המחדל היא `false`, או הראשון ב-`values`. |
| `description` | `string`                | מוצג ב-Studio.                                                                   |

flag מסוג string מקבל רק את הערכים שהוגדרו בו: טקסט חופשי אינו נתמך, ולכן כל ערך שהקוד שלכם מטפל בו ידוע מראש.

## קריאת flags

מחוץ לקומפוננטה (server components, ‏loaders, ‏middleware, נתיבי API, דפי Astro, סקריפטי Node), קראו את הערך הנוכחי עם `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

כל חבילת framework מייצאת מחדש את `getFlag`, ‏`getFlags` ו-`subscribeFlags`. ‏`subscribeFlags` קורא לכם בחזרה בכל שינוי.

## טרגוט וניסויים

כברירת מחדל, כל מבקר מקבל את הערך של הסביבה. `experiments` מגישים ערך אחר לחלק מהמבקרים, ויכולים לבחור את התוכן שעוקב אחרי ה-flag. ‏flag מגדיר רק את הערכים שלו: כל השאר נמצא בניסויים שלו.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // כל המבקרים דוברי הצרפתית
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // אחר כך 10 % מהמבקרים במובייל
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % מהמבקרים משתתפים
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| שדה            | תיאור                                                                                   |
| -------------- | --------------------------------------------------------------------------------------- |
| `flag`         | חובה. המפתח של ה-flag שהניסוי מגיש.                                                     |
| `rules`        | כללים שקובעים איזה מבקר מקבל איזה ערך.                                                  |
| `dictionaries` | מילונים שהווריאנט שלהם עוקב אחרי ה-flag. ראו [flags שבוחרים תוכן](#flags-שבוחרים-תוכן). |
| `database`     | טבלאות במסד הנתונים שהווריאנט שלהן עוקב אחרי ה-flag.                                    |
| `description`  | מטרת הניסוי.                                                                            |

‏Intlayer קורא את הכללים לפי הסדר, את אלה של הניסוי הראשון של flag לפני אלה של הניסוי הבא. הכלל הראשון שחל קובע, ומבקר שאף כלל לא חל עליו מקבל את הערך של הסביבה.

| כלל          | חל על                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `target`     | כל המבקרים שתואמים ל-`when`.                                                                                                   |
| `rollout`    | ‏`percentage` % מהמבקרים שתואמים ל-`when`. הגדלת האחוז שומרת על המבקרים שכבר נכללו.                                             |
| `experiment` | ‏`allocation` % מהמבקרים שתואמים ל-`when` (כולם כברירת מחדל), מחולקים בין `arms` לפי `weight`. הזרוע הראשונה היא קבוצת הביקורת. |

‏`when` מצמצם כלל לקהל מסוים. כל שדה שמגדירים חייב להתאים:

| שדה           | תואם ל                                             |
| ------------- | -------------------------------------------------- |
| `locales`     | ה-locale של המבקר. `"fr"` תואם גם ל-`"fr-CA"`.     |
| `countries`   | המדינה של המבקר (קוד ISO), כשהשרת שלכם מספק אותה.  |
| `urlPatterns` | ה-pathname של העמוד. `*` תואם לכל תו: `"/blog/*"`. |
| `devices`     | `"mobile"`, ‏`"tablet"` או `"desktop"`.             |

מבקר מקבל את אותו ערך בכל ביקור. Intlayer שומר מזהה אנונימי ב-cookie בשם `INTLAYER_VISITOR` וגוזר ממנו את הערך: בלי בקשה ובלי אחסון לכל flag. ‏rollouts וניסויים צריכים את המזהה הזה, ולכן קריאה בלי מבקר (build, סקריפט) מחילה רק כללי `target`.

כדי לבדוק ערך, כפו אותו דרך ה-URL. הוא נשאר כפוי עד סוף הביקור:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

‏`useFlag` ו-`getFlag` מחזירים את הערך שהוגש למבקר. `getFlagDecision` גם מציין איזה כלל או ניסוי בחר אותו:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

לבדיקת A/B שלב אחר שלב, מההגדרה ועד התוצאות, ראו [בדיקות A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md).

> כללים שמוגדרים ב-Studio חלים לפני הכללים של `intlayer.config.ts`. הם מגיעים לאפליקציה דרך `intlayer live`, או עם ה-`intlayer build` הבא שיש לו מפתח גישה.

## flags שבוחרים תוכן

ניסוי יכול לגרום למילון לעקוב אחרי ה-flag שלו. הקומפוננטות קוראות את המילון כרגיל: הן אף פעם לא קוראות את ה-flag.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      "he-IL": "נשארו רק 3 מקומות",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // הווריאנט של הזרוע של המבקר
```

- ‏flag מסוג string מגיש את הווריאנט ששמו כשם הערך שלו. `"default"` מגיש את ערך ברירת המחדל, ולכן flag שבוחר תוכן חייב להגדיר `"default"` בין ה-`values` שלו.
- ‏flag מסוג boolean מגיש את הווריאנט ששמו כשם ה-flag כשהוא `true`, ואת ערך ברירת המחדל כשהוא `false`.
- אם המילון לא מגדיר וריאנט מסוים, נעשה שימוש בווריאנט של ה-provider ואז בערך ברירת המחדל.
- וריאנט שמועבר בקריאה (`useIntlayer("cta", { variant: "urgent" })`) תמיד גובר.
- מילון יכול לעקוב אחרי flag אחד בלבד.
- `intlayer build` מזהיר כשלמילון חסר ה-variant של ערך של ה-flag שלו: מבקרים שמקבלים את הערך הזה יראו את רשומת ברירת המחדל.

### רינדור בצד השרת

השרת עדיין לא מכיר את המבקר: הוא מרנדר את הערך שמבקר בלי מזהה מקבל, והדפדפן מבצע hydration עם אותו פלט. הערך של המבקר חל מיד אחרי ה-hydration. אפליקציית single-page מציגה אותו מהרינדור הראשון.

כדי לרנדר את הערך של המבקר בשרת, ספרו ל-Intlayer מי המבקר של הבקשה:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

האפליקציה משלמת על היכולות האלה רק כשהיא משתמשת בהן: פרויקט בלי `experiments` לא מכניס ל-bundle שום חלק מהקוד הזה.

## מאיפה מגיעים הערכים

Intlayer בוחר את הערך התקין הראשון, בסדר הזה:

1. ערך ה-Studio של הסביבה, כל עוד `intlayer live` רץ עם מפתח גישה, או כפי ש-`intlayer build` מושך אותו עם מפתח גישה.
2. ‏`.intlayer/flag/flags.json`, שאפשר לערוך ביד.
3. ה-`default` של ההגדרה.

`flags.json` מכיל רק את הערכים שהגדרתם. ‏Intlayer אף פעם לא כותב אליו ערך, ולכן `default` ששונה ב-`intlayer.config.ts` חל על כל flag שהקובץ לא מגדיר. הסירו מפתח מהקובץ כדי לחזור לברירת המחדל:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

בלי מפתח גישה, `intlayer build` קורא רק את הקובץ ואת ערכי ברירת המחדל. עם מפתח, הוא מושך גם את הערכים והכללים שהוגדרו ב-Studio וכותב אותם ל-build, אף פעם לא ל-`flags.json`. ערך שלא תואם להגדרה שלו (שגיאת הקלדה ב-JSON, ערך string שהוסר) נדחה עם אזהרה בטרמינל, וברירת המחדל חלה. הקובץ עצמו נשאר כפי שכתבתם אותו.

בצעו commit ל-`flags.json` אם הצוות שלכם צריך לחלוק את אותם ערכים מקומיים, או התעלמו ממנו כדי שכל מפתח ישמור את שלו. ‏`npx intlayer build --clean` שומר עליו.

## ב-production

בזמן ה-build, ‏Intlayer כותב את הערכים ל-`.intlayer/main/flags.mjs`, מודול JavaScript פשוט שנארז עם האפליקציה שלכם. ‏`flags.json` אף פעם לא מיובא, והאפליקציה שנפרסה לא צריכה את התיקייה `.intlayer`.

> השאירו את `.intlayer` שלמה עד שהאפליקציה שלכם נבנית: ה-bundler מפענח דרכה את ה-flags. אל תמחקו אותה ואל תוציאו אותה מהקשר ה-build (`.dockerignore`, ‏CI cache) בין `intlayer build` לבין ה-build של האפליקציה.

אפליקציה ארוזה שומרת את הערכים של ה-build שלה. כדי להחליף flags בלי rebuild, הריצו אותה עם `intlayer live` ו-Live Content מופעל ([שלב 4](#התקנה)):

- **דפדפנים** מאזינים ל-`intlayer live` ומעדכנים דפים פתוחים.
- **השרת שלכם** (רינדור בשרת, נתיבי API) מרענן את הערכים ברקע, לכל היותר פעם בשנייה.
- **שרת Node פשוט** (בלי bundler) קורא את הערכים שנוצרו ב-`.intlayer/main`: פרסו את התיקייה הזו יחד איתו.

במצב proxy (`intlayer live 3000:4143`) האפליקציה שלכם ו-Live Content חולקים port אחד: אין צורך בתת-דומיין או בנתיב נוסף. ראו [פריסת Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md#פריסת-live-content).

## החלפת flags מה-Studio

עמוד **Feature flags** ב-Studio מציג את ה-flags של הסביבה שנבחרה. החליפו סביבה מהסרגל העליון.

- מתג משנה flag בוליאני, ורשימה משנה flag מסוג string.
- שינוי ב-production מבקש קודם אישור.
- **איפוס לברירת מחדל** מופיע כשערך שונה מברירת המחדל שלו.
- flag שהוסר מ-`intlayer.config.ts` עובר ל-**כבר לא מוגדרים**. האפליקציה שלכם מתעלמת ממנו. מחקו אותו כשאף branch כבר לא משתמש בו.

אדמינים וחברים בפרויקט יכולים להחליף flags. ‏Reviewers יכולים רק לראות אותם.

## FAQ

<FAQ>

<Question title="האם אני צריך את Intlayer Studio?">

לא. בלי מפתח גישה, ערכו את `.intlayer/flag/flags.json` והאפליקציה שלכם תקרא אותו. כש-Live Content מופעל ו-`npx intlayer live` רץ, עריכת הקובץ מעדכנת גם דפים פתוחים.

</Question>
<Question title="האם אפשר למקד משתמש, locale או אחוז מהמבקרים?">

כן, עם `experiments`: ‏locale, מדינה, URL, מכשיר, אחוז מהמבקרים או בדיקת A/B. ראו [טרגוט וניסויים](#טרגוט-וניסויים). אפשר גם להפעיל בדיקת A/B מה-Studio: ראו [בדיקות A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md).

</Question>
<Question title="האם שינוי flag חל על אפליקציה שכבר נפרסה?">

כן, אם האפליקציה רצה עם `intlayer live` ו-Live Content מופעל: דפים פתוחים ורינדור בשרת שניהם עוקבים אחר השינוי. אפליקציה שהופעלה בלעדיו שומרת את הערכים של ה-build שלה עד ה-build הבא. ראו [ב-production](#ב-production).

</Question>
<Question title="האם flags מכבידים על הבאנדל שלי?">

בקושי. הערכים הם אובייקט קטן שנכתב במודול שנוצר. החיבור החי נפתח רק כשקומפוננטה קוראת flag ו-Live Content מופעל.

</Question>
<Question title="מה קורה עם רינדור בצד השרת?">

קומפוננטות מתרנדרות בלי אי-התאמת hydration. ב-Next.js, השרת מרנדר את הערכים החיים ושולח אותם עם ה-HTML. ב-frameworks אחרים, קומפוננטות מרנדרות את ערכי ה-build בשרת ובזמן ה-hydration, ואז מציגות את הערכים החיים. ‏`getFlag` מחוץ לקומפוננטות תמיד מחזיר את הערך החי.

</Question>

</FAQ>

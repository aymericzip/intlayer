---
createdAt: 2026-07-08
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Analytics: חשיפת תוכן ובדיקות A/B"
description: גלו כיצד @intlayer/analytics עוקב אחר צפיות בדפים/שפות וחשיפת תוכן, וכיצד להשתמש בו לביצוע בדיקות A/B על תוכן ה-Intlayer שלכם.
keywords:
  - אנליטיקה
  - בדיקות A/B
  - קהל יעד
  - בינאום
  - תיעוד
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` מחליף את `useConversion()` ואת `useExperiment()`: הניסויים מגיעים מה-flags, והיעדים משויכים אוטומטית. ייצואי Analytics הועברו לנקודת הכניסה `/analytics` (למשל `react-intlayer/analytics`) והוסרו משורש החבילה"
  - version: 9.3.3
    date: 2026-08-22
    changes: "הפעלת אנליטיקה כברירת מחדל, פעילה ברגע ש-@intlayer/analytics מותקנת"
  - version: 9.0.0
    date: 2026-07-08
    changes: "תיעוד ראשוני, חבילת @intlayer/analytics, מעקב ברמת provider ו-node, בדיקות A/B, לוח בקרה"
author: aymericzip
---

# תיעוד Intlayer Analytics

`@intlayer/analytics` היא חבילה נלווית אופציונלית המדווחת לכם **איזה תוכן מוצג בפועל** למבקרים שלכם (איזה דף, באיזו שפה ואיזה קטע ספציפי של תוכן מתורגם), כך שתוכלו להבין את קהל היעד שלכם ולהריץ **בדיקות A/B על תוכן**.

## תוכן עניינים

<TOC/>

## מה נמדד ונרשם

`@intlayer/analytics` מקבצת שלושה סוגים של אירועים אנונימיים:

| אירוע              | היכן הוא נלכד                                   | מה הוא מספר לכם                                                                               |
| ------------------ | ----------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `page_view`        | ברמת ה-Provider (ספק ה-Intlayer)                | באיזה דף ובאיזו שפה צפה הסשן, בטעינה הראשונה, בשינוי נתיב (route change) או במעבר שפה.        |
| `content_exposure` | ברמת ה-Node (`useIntlayer` / תוספי interpreter) | איזה מפתח מילון / נתיב מפתח פוענח והוצג בפועל, וכאשר הוא חלק מניסוי, איזו **גרסה (variant)**. |
| `conversion`       | בכל מקום שבו אתם קוראים ל-`track()`             | יעד שהושג (הרשמה, קליק, רכישה…), שנספר גם לזרוע של כל ניסוי פעיל.                             |

אירועים נאספים בזיכרון ונשלחים כ**בקשה מקובצת יחידה (batch) בערך כל 20 שניות**, לעולם לא בכל הקשה או רינדור, כך שאנליטיקה לעולם אינה משפיעה על זמן הרינדור הראשוני. החריג הוא יעד של `track()`: הוא נשלח מיד.

## כיצד היא מאפשרת בדיקות A/B על תוכן

[ניסויים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md) מחליטים איזה ערך של flag, ולכן איזה [וריאנט](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md) של התוכן, מקבל כל מבקר. Analytics סוגר את המעגל בלי קוד נוסף:

1. כל צפייה בעמוד מתעדת את הזרוע של כל ניסוי שהמבקר משתתף בו.
2. כל מבקר שמגיע ליעד של `track()` נספר פעם אחת לזרועות האלה, בכל עמוד.
3. עמוד הניסוי בדשבורד משווה בין הזרועות ומודיע לכם כשאחת מנצחת.

- [בדיקות A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md)

## למה להשתמש ב-Intlayer Analytics במקום Google Analytics?

Google Analytics סופר תנועה. Intlayer Analytics גם מראה לכם איזה תוכן ואיזה תרגום כל מבקר ראה, בתוך הפלטפורמה שבה אתם עורכים את התוכן הזה.

<AccordionGroup>
<Accordion header="קל משקל">

הלקוח שוקל **כ-3.5 KB אחרי gzip**, נטען ב-lazy מתוך ה-bundle שלכם ושולח **בקשה מקובצת אחת בערך כל 20 שניות**. Google Analytics טוען את `gtag.js` מדומיין של צד שלישי: כ-150 KB דחוסים, ו-450 KB של JavaScript שצריך לפרסר (נמדד בדצמבר 2026).

</Accordion>
<Accordion header="פלטפורמת all-in-one">

תוכן, תרגומים, וריאנטים, בדיקות A/B, המרות ו-analytics נמצאים **בדשבורד אחד וב-API אחד**. ב-Google Analytics אין בדיקות A/B מאז ש-Google Optimize נסגר בספטמבר 2023, ולכן צריך כלי נוסף וקוד שמחבר ביניהם.

</Accordion>
<Accordion header="בנוי לאפליקציות רב-לשוניות">

Intlayer מתעד **את ה-locale שהאפליקציה שלכם הגישה בפועל**, בעוד שממד "שפה" ב-Google Analytics משקף את הגדרת הדפדפן. ה-locale והמדינה מוצגים בדוחות נפרדים, כי לא כל דוברי הצרפתית גרים בצרפת. כל חשיפה מציינת את מפתח המילון, ה-locale והווריאנט שהוצג, כך שאתם רואים איזה תרגום מצליח.

</Accordion>
<Accordion header="פרטיות">

**בלי cookies**, בעוד ש-Google Analytics מציב cookies מסוג `_ga` שתקפים לשנתיים. מזהה הסשן נפרד לכל טאב ומתחלף; ה-backend שומר רק את ה-hash מסוג SHA-256 שלו, ואף פעם לא כתובת IP. הסטטיסטיקה היומית שומרת את המדינה בלבד, ואילו התצוגה החיה שומרת לשעה גם את העיר ואת הקואורדינטות בעיגול של כ-1 ק"מ. שום דבר לא משותף עם Google, ואפשר [לארח את ה-backend בעצמכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md) כדי לשמור את הנתונים על התשתית שלכם. Rollouts של flags וניסויים מוסיפים cookie אנונימי יחיד, `INTLAYER_VISITOR`, שמשאיר כל מבקר באותה זרוע. האפשרות [`crossDomain`](#ביקורים-בין-תת-דומיינים), שכבויה כברירת מחדל, מוסיפה את ה-cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

בלי תגית script, בלי tag manager, בלי קוד אירועים. התקינו את `@intlayer/analytics`: ה-provider של Intlayer שאתם כבר טוענים מתעד צפיות בדפים, החלפות locale וחשיפות תוכן, עם הגדרות ה-`auth` וה-`studio` הקיימות שלכם.

</Accordion>
<Accordion header="היסטוריה ארוכת טווח">

הסיכומים היומיים של צפיות בדפים, חשיפות תוכן והמרות **לעולם לא נמחקים**, כך שאפשר להשוות משנה לשנה. משתמשים פעילים מכסים את 400 הימים האחרונים. בנכסי Google Analytics 4 רגילים, נתונים ברמת האירוע שמשמשים לניתוחים (explorations) נשמרים 14 חודשים לכל היותר.

</Accordion>
<Accordion header="סוכני AI">

עם מפתח גישה, [שרת ה-MCP של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md) נותן לסוכן ה-AI שלכם גם את ה-analytics וגם את המילונים. הסוכן יכול לזהות את ה-locale שמפגר, לשכתב את התרגום או את ה-call to action שלו, ואז לקרוא את תוצאות בדיקת ה-A/B.

</Accordion>
</AccordionGroup>

## התקנה

`@intlayer/analytics` היא **תלות אופציונלית (optional dependency)** של כל חבילת framework (`react-intlayer`, `next-intlayer`, `vue-intlayer` וכו'), כך שרוב הפרויקטים כבר כוללים אותה. התקינו אותה במפורש אם סביבת ההתקנה שלכם מדלגת על תלויות אופציונליות (`npm install --no-optional`, התקנות עם `NODE_ENV=production` בחלק ממנהלי החבילות וכו'):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

התקנת החבילה מפעילה את האנליטיקה ברגע ש-`auth.clientId` מוגדר: `analytics.enabled` מוגדר כברירת מחדל ל-`true`, ו-Intlayer מגדירה אותו ל-`false` בכל פעם שהחבילה אינה נמצאת בפרויקט שלכם. אם אינכם מתקינים אותה, כל נקודת שילוב הופכת ל-no-op. ראו [אפס עלות כאשר אינה מותקנת](<#אפס-עלות-כאשר-אינה-מותקנת-(zero-cost-when-not-installed)>) להלן.

## הגדרות (Configuration)

אנליטיקה אינה דורשת הגדרות מיוחדות כדי להתחיל: היא **מופעלת כברירת מחדל** ו**עושה שימוש חוזר בבלוקי ההגדרות הקיימים `auth` ו-`studio`** עבור נקודת הקצה ומפתח הפרויקט שלה.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // רק הדומיין הזה יכול לשלוח אירועים
    clientId: "your-client-id", // משמש גם כמפתח פרויקט האנליטיקה
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // משמש גם כנקודת קליטת האנליטיקה (ingestion endpoint)
  },
};

export default config;
```

- `auth.backendURL`: כתובת הבסיס שאליה נשלחים אירועי האנליטיקה (`POST {backendURL}/api/public/events`).
- `auth.clientId`: מפתח הפרויקט ה**ציבורי**. הוא מזהה את הפרויקט כאשר ה-SDK מבקש token לקליטת נתונים, ומשמש כ**מתג הפעלה**: האנליטיקה נשארת מושבתת לחלוטין (ועוברת tree-shaking, ראו להלן) עד ש-`clientId` מוגדר.
- `auth.clientSecret`: **לעולם אינו בשימוש על ידי האנליטיקה, ולעולם אינו נשלח לדפדפן.** זהו מזהה סודי המיועד לשרת בלבד.

ל-access key לא נדרשת הרשאה מיוחדת כדי לשלוח אירועים. ההרשאה `analytics:read` חלה רק על קריאת הדוחות, למשל משרת ה-MCP.

`auth.applicationURL` הוא שדה חובה, ונשלח לפרויקט עם `npx intlayer config push`. נרשמים רק אירועים שנשלחו מהדומיין שלו ומתת-הדומיינים. עם `https://example.com`, גם `www.example.com` ו-`fr.example.com` מתקבלים. אירועים מ-`localhost`, מפריסות preview בדומיין אחר, ובקשות ללא כותרת `Origin`, כמו אלה של אפליקציות native, אינם נרשמים. אם האפליקציה פועלת בדומיין אחר ב-staging, צרו [סביבה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md#use-environments) ושלחו את הכתובת שלה עם `npx intlayer config push --env staging`. האירועים שלה יתקבלו ויירשמו באותם דוחות.

השתמשו בפרויקט אחד לכל אפליקציה: כך הדוחות של פרויקט מתארים קהל אחד, והדגלים ומפתחות הגישה שלו משפיעים רק על האפליקציה הזו. פרויקטים יכולים [לשתף מילונים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#projectids-string), כך שכמה אפליקציות יכולות להשתמש באותו תוכן.

אם ה-access key נדחה, ה-SDK רושם שגיאה בקונסול של הדפדפן. או שהמפתח אינו קיים (בדקו את `auth.clientId`), או שהדף אינו נמצא בדומיין של `auth.applicationURL`.

אם אתם מארחים את Intlayer בעצמכם (self-hosting), האנליטיקה מצביעה אוטומטית על המופע שלכם מאחר שהיא חולקת את `auth.backendURL`.

### ביטול הצטרפות (Opting out)

בלוק `analytics` האופציונלי מאפשר לכוונן או לכבות את איסוף הנתונים:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // ברירת מחדל: true, מוציא את כל האינטגרציה מה-bundle
    flushInterval: 20_000, // מילישניות בין שתי שליחות מקובצות (flushes)
    sampleRate: 1, // חלק הסשנים לתיעוד, מ-0 (ללא) עד 1 (כולם)
  },
};

export default config;
```

הסרת ההתקנה של `@intlayer/analytics` משיגה את אותה תוצאה כמו `enabled: false`. ראו את [מדריך התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md#analytics-configuration) עבור רשימת השדות המלאה.

- [מדריך תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md#analytics-configuration)

## שימוש

### מעקב אוטומטי ברמת ה-Provider

אין צורך בשינויי קוד. ברגע ש-`@intlayer/analytics` מותקנת ו-`auth.clientId` מוגדר, ה-provider של Intlayer שאתם כבר משלבים באפליקציה מבצע אוטומטית:

- אתחול לקוח האנליטיקה בעת הטעינה (mount),
- רישום `page_view` בטעינה הראשונית,
- רישום `page_view` בכל החלפת route או locale,
- הפעלת לולאת ה-flush של כ-20 שניות וריקון כל האירועים הנותרים בעת הסרה / סגירת טאב (באמצעות `fetch(..., { keepalive: true })`, עם fallback ל-`navigator.sendBeacon`).

נקודת הכניסה שונה בין frameworks, אך בכל מקרה זוהי אותה נקודה שבה אתם כבר משתמשים להגדרת Intlayer, כך שאין צורך להוסיף דבר:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` מרכיב את ספק האנליטיקה באופן פנימי.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` מייצאת מחדש את `IntlayerProvider` של React, כך שהאנליטיקה מחוברת באותו אופן בדיוק.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    תוסף `intlayer` רושם את ה-hooks של האנליטיקה על מחזור החיים של רכיב השורש.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > ב-Nuxt, `nuxt-intlayer` מתקין את התוסף עבורכם, אין צורך לבצע פעולה נוספת.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` מפעיל את האנליטיקה מתוך הרכיב שמגדיר את Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // שמירה על סנכרון ה-locale בניווט בין שפות
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` מרכיב את ספק האנליטיקה באופן פנימי.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` מרכיב את ספק האנליטיקה בטעינה עצלה (lazy load), כך שה-chunk נשאר מחוץ לנתיב הקריטי.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` כבר כולל את `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > השתמשו ב-`provideIntlayerAnalytics()` (`angular-intlayer/analytics`) בנפרד רק אם אתם מנהלים providers באופן פרטני.

  </Tab>
</Tabs>

### מעקב אוטומטי ברמת ה-Node

בכל פעם ש-`useIntlayer` מפענח קטע תוכן לתצוגה, המפענח (interpreter) מדווח על אירוע `content_exposure` עבור אותו `dictionaryKey` מדויק בתוספת נתיב מפתח ושפה, גם כאן, ללא צורך בשינויי קוד. כל צומת נספר פעם אחת לכל צפייה בדף, כך שרשימה שמתרנדרת 50 פעמים שולחת אירוע אחד, לא 50.

### מעקב אחר יעדים

קראו ל-`track()` במקום שבו מבקר משיג יעד: הרשמה, קליק על call to action, רכישה. ל-`useTracker()` אותה חתימה בכל אחת מחבילות ה-framework הבאות:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

העבירו ערך כדי לסכם אותו לפי יעד, למשל הכנסות: `track("purchase", { value: 49 })`.

כל יעד מופיע באזור **אותות** בעמוד Analytics. כשהמבקר משתתף ב[ניסוי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md), היעד נספר גם לזרוע שקיבל: אין מה להעביר.

- [בדיקות A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md)

## ביקורים בין תת-דומיינים

כברירת מחדל, מבקר שעובר מ-`example.com` ל-`app.example.com` מתחיל ביקור חדש. הפעילו את `crossDomain` בהגדרות של כל אפליקציה כדי לשמור על אותו מזהה ביקור:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // ברירת מחדל: false
  },
};

export default config;
```

ה-SDK שומר את מזהה הביקור ב-cookie בשם `INTLAYER_SESSION`, בדומיין הרחב ביותר שהדפדפן מקבל, ולכן אין צורך למלא דומיין. ה-cookie נמחק אחרי 30 דקות ללא צפייה בדף וללא יעד. הכרטיסיות שנפתחו באתר נספרות אז כביקור אחד.

- אפליקציות בדומיינים שונים (`example.com` ו-`example.app`) שומרות על ביקורים נפרדים.
- הדוחות והמשפכים עדיין קוראים פרויקט אחד בכל פעם.

> ייתכן ש-cookie זה מחייב את הסכמת המבקר, במיוחד באיחוד האירופי. ה-SDK אינו כותב אותו, ומוחק אותו, כל עוד האפשרות `isCookieEnabled` של ה-provider של Intlayer היא `false`.

## פרטיות וביצועים

- **אנונימי כברירת מחדל**: סשנים מזוהים באמצעות מזהה מתחלף. ה-backend שומר אך ורק **hash מסוג SHA-256** של אותו מזהה, לעולם לא את המזהה הגולמי, ולעולם לא כתובת IP.
- **ניסויים**: המזהה `INTLAYER_VISITOR` נשלח רק עם חשיפות ויעדים של ניסויים, כך שכל מבקר נספר פעם אחת.
- **ביקורים**: כדי לחשב [משפכים](#משפכים), הדפים והיעדים של כל סשן נשמרים לפי הסדר למשך 91 ימים, יחד עם מזהה הסשן לאחר hash, השפה (locale) וקוד המדינה.
- **מיקום**: הסטטיסטיקה היומית והביקורים שומרים קוד מדינה בלבד. התצוגה החיה שומרת לשעה גם את העיר ואת הקואורדינטות בעיגול של כ-1 ק"מ. שניהם מגיעים מכותרות המיקום הגיאוגרפי של ה-CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). אם אין בכותרות קואורדינטות, ה-backend מחפש את ה-IP במסד נתונים מקומי ואז משליך אותו (`GEOIP_DISABLED=true` מכבה זאת באירוח עצמי).
- **כתובות URL אינן כוללות פרמטרים (search params)** כברירת מחדל, כך ששאילתות (query strings) לעולם אינן נלכדות.
- **דגימה (Sampling)**: `sampleRate` מתעד רק חלק מהסשנים באפליקציות עמוסות תנועה. יעדים וחשיפות של ניסויים מתועדים תמיד. עם ערך נמוך מ-`1`, משפך שמשלב דפים ויעדים לא כולל את הביקורים שהושמטו.
- **שליחה מקובצת (Batched)**: בקשה אחת בערך כל 20 שניות (`flushInterval`), או מוקדם יותר כשבמאגר יש 500 אירועים. רק יעד של `track()` נשלח מיד.

### אפס עלות כאשר אינה מותקנת (Zero-cost when not installed)

בלי `@intlayer/analytics` מותקן, עם `analytics.enabled: false` או בלי `auth.clientId`, האינטגרציה מוסרת מה-bundle בזמן ה-build: בלי קוד נוסף, בלי בקשות ובלי שגיאות.

סשנים בתוך העורך החזותי של Intlayer לעולם אינם נספרים.

## בדיקה שהכול עובד

לאירועים חדשים לוקח רגע להופיע ב-Studio. כדי לבדוק את ההגדרה בלי להמתין, השתמשו באחת מהאפשרויות הבאות:

- **מתוך Studio**: כל עוד אין עדיין נתונים בדף **Analytics**, מוצג בו כפתור שבודק את ההגדרה.
- **מתוך האתר שלכם**: פתחו את [תוסף Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/chrome_extension.md#בדיקת-תכונות-intlayer-באתר-שלכם), לחצו על **בדיקת תכונות Intlayer**, התחברו, ואז לחצו על **בדיקת האנליטיקה**.

אף אחת מהן לא דורשת route באפליקציה שלכם. שרת Intlayer מבקר ב-`auth.applicationURL` שלכם כמו מבקר רגיל ובודק מה ה-SDK שולח. הוא מוודא ש:

1. ה-SDK נמצא בדף: `@intlayer/analytics` מותקן ו-`auth.clientId` היה מוגדר בזמן ה-build.
2. מפתח הגישה קיים ושייך לפרויקט שלכם.
3. הדף נמצא בדומיין של `auth.applicationURL`.

הביקור אינו נספר בסטטיסטיקה שלכם. האתר חייב להיות ציבורי: לא ניתן לבדוק את `localhost`.

## לוח בקרה: דף Analytics

לאחר שהפרויקט שלכם אסף אירועים, דף ה-**Analytics** ב-[Intlayer Studio](https://studio.intlayer.org/analytics) (המופיע בסרגל הצד לאחר בחירת פרויקט) מציג:

- **משתמשים פעילים**: מבקרים ייחודיים בחלון הזמן הנבחר, מתצוגה חיה והשעה האחרונה ועד 3 שנים. חלונות ארוכים מ-30 יום מופיעים כשיש מספיק היסטוריה.
- **משתמשים היום** ו**משתמשים ב-7 הימים האחרונים**.
- **צפיות בדפים (Page views)** לאורך חלון הזמן הנבחר.
- **גרף מגמה** של מבקרים ייחודיים יומיים.
- לשוניות פירוט לפי **שפות (Locales)**, **מיקום (Location)** ו**דפים**, המדרגות את קהל היעד לפי שפה, מדינה ודף.
- **אותות**: גרף לכל יעד שנשלח עם `track()`, לפי יום, עם הניסויים שספרו אותו.
- **משפכים**: שיעור הביקורים שעוברים משלב אחד לבא אחריו, לפי שפה ומדינה.

<StudioView page="analytics" />

### משפכים

משפך הוא רשימה מסודרת של שלבים, כמו דף הבית, תמחור, הרשמה, רכישה. פתחו את [הלשונית משפכים](https://studio.intlayer.org/analytics#funnels), שמציגה את כל המשפכים שלכם ברשת. לחצו על **יצירה** כדי להוסיף משפך.

- חפשו משפך לפי שמו, או לפי דף או יעד מהשלבים שלו. המסננים משאירים את המשפכים שמשתמשים באותות או בדפים שנבחרו.
- גררו כרטיס בידית שלו כדי לסדר את הרשת, או העבירו את המיקוד לידית והקישו על מקשי החצים. הסדר נשמר בדפדפן שלכם.
- לחצו על **הרחבה** בכרטיס כדי לראות את הפרטים, או עברו לרשימה כדי להציג כל משפך ברוחב מלא.

משפך פתוח עובר בין **תוצאות** לבין **עריכה**. את שמו משנים תחת **עריכה**. משפך ללא שם מקבל את שמות השלב הראשון והאחרון שלו, כמו `/pricing → signup`.

במצב **עריכה**, בנו את השלבים:

- גררו דף או יעד בין שני שלבים כדי להוסיף אותו שם, או לחצו עליו כדי להוסיף אותו בסוף.
- שחררו אותו על שלב כדי לקבל כל אחד מהשניים. זה שימושי לנתיבים מתורגמים, כמו `/pricing` או `/tarifs`.
- גררו שלב כדי לשנות את הסדר, או העבירו את הפוקוס לידית שלו ולחצו על מקשי החיצים למעלה ולמטה.
- הקלידו נתיב עם `*` בשדה החיפוש כדי להתאים לכמה דפים, כמו `/blog/*`.

**תוצאות** מציג את המשפך כציור: הוא נעשה צר יותר ככל שאובדים ביקורים. מתחת לכל שלב אפשר לראות כמה ביקורים אבדו, לאן הם המשיכו ואת הזמן החציוני עד לשלב הבא. הרחיבו את **השוואה** כדי לדרג כל שפה או מדינה, ולראות את השלבים שבהם אחת מהן נמוכה בבירור מהאחרות.

איך נספרים הביקורים:

- ביקור אחד הוא לשונית דפדפן אחת. מבקרים יכולים לפתוח דפים אחרים בין שני שלבים.
- קידומות שפה אינן נספרות: `/fr/pricing` נחשב כ-`/pricing`.
- הטווחים הם 7, 30 או 90 ימים. ביקורים שקדמו להשקת המשפכים אינם כלולים.

חברי הפרויקט יכולים לשמור משפכים. סוקרים יכולים לבנות משפך ולבחון אותו, אך לא לשמור אותו.

## שאלות נפוצות

<FAQ>

<Question title="למה Intlayer Analytics לא מציג נתונים ב-localhost?">

אירועים נרשמים רק כשהם מגיעים מהדומיין של `auth.applicationURL` או מאחד מתתי-הדומיינים שלו. Intlayer מתעלם מאירועים מ-`localhost`, מפריסות preview בדומיין אחר, ומבקשות ללא header של `Origin`. עבור דומיין staging, צרו environment ובצעו push לכתובת שלו עם `npx intlayer config push --env staging`. כדי לבדוק אתר ציבורי, השתמשו בבדיקת ההגדרה ב-Studio או בתוסף הדפדפן של Intlayer.

</Question>

<Question title="איך רואים באילו שפות משתמשים המבקרים באפליקציית React או Next.js שלי?">

התקינו `@intlayer/analytics`, הגדירו `auth.clientId`, והשאירו את ה-`IntlayerProvider` שלכם mounted. כל צפייה בדף רושמת את ה-locale שהאפליקציה הגישה, בטעינה הראשונה, בשינוי route ובהחלפת שפה. פתחו את דף Analytics ב-Intlayer Studio, ואז את הלשונית **Locales** כדי לדרג את הקהל שלכם לפי שפה. **Location** היא לשונית נפרדת, כך שאפשר להשוות בין השפה שהוגשה לבין המדינה של המבקר.

</Question>

<Question title="האם אפשר לעקוב אחר התרגומים שמוצגים למשתמשים בלי להוסיף קוד אירועים?">

כן. כש-`useIntlayer` מפענח תוכן לתצוגה, ה-interpreter שולח אירוע `content_exposure` עם מפתח המילון, נתיב המפתח וה-locale. הוא מוסיף את ה-variant כשהתוכן שייך לניסוי. כל node נספר פעם אחת בכל צפייה בדף, כך ש-re-renders לא מנפחים את המספרים. קריאות `track()` נדרשות רק עבור יעדים כמו הרשמה או רכישה.

</Question>

</FAQ>

## קישורים שימושיים

- [מילונים דינמיים - אוספים וגרסאות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [מדריך תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)
- [מדריך אירוח עצמי (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

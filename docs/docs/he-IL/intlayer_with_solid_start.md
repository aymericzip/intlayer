---
createdAt: 2025-08-06
updatedAt: 2026-12-23
priority: 9
title: "Solid Start i18n - מדריך מלא לתרגום האפליקציה שלך"
description: "הגדרת Intlayer ב-SolidStart: ניתוב שפות ברינדור שרת, תוכן מתורגם ריאקטיבי, hreflang ומפת אתר רב-לשונית."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - SolidStart
  - Solid
  - i18n
  - TypeScript
  - ניתוב שפות
  - מפת אתר
slugs:
  - doc
  - environment
  - solid-start
applicationTemplate: https://github.com/aymericzip/intlayer-solid-start-template
applicationShowcase: https://solid-start.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "שימוש בכללי תוכן במקום `contentDir` ו-`compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "שימוש ב-`localize` עבור קישורים וניווט מותאמים לשפה"
  - version: 9.11.0
    date: 2026-12-08
    changes: "הבהרה ש-SolidStart דורש Solid 1.9"
  - version: 9.8.2
    date: 2026-11-18
    changes: "תיעוד התמיכה ב-Solid 1 וב-Solid 2"
  - version: 9.1.3
    date: 2025-08-06
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תרגום אתר ה-SolidStart שלך באמצעות Intlayer

<Tabs defaultTab="video">
  <Tab label="וידאו" value="video">

<iframe title="פתרון ה-i18n הטוב ביותר עבור Vite ו-Solid? גלו את Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?si=VaKmrYMmXjo3xpk2"/>

  </Tab>
  <Tab label="קוד" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-solid-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="הדגמת CodeSandbox - כיצד לבצע בינאום באפליקציה שלך באמצעות Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>

  <Tab label="הדגמה" value="demo">

<iframe
  src="https://solid-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="הדגמת תבנית Intlayer Solid Start"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## תוכן עניינים

<TOC/>

המדריך הזה מגדיר אפליקציית SolidStart **המרונדרת בצד השרת**: השפה מזוהה מתוך הבקשה, השרת מרנדר את הדף בשפה זו ומפיק את אותות `<html lang>`, `hreflang` ומפת האתר שמנועי החיפוש צריכים.

## למה לבחור ב-Intlayer על פני חלופות?

מה Intlayer עושה אחרת מ-`@solid-primitives/i18n` ומ-`i18next`:

<AccordionGroup>
<Accordion header="כיסוי מלא ל-Solid">

Intlayer מותאם לפעול בצורה מושלמת עם Solid על ידי מתן **תחימת תוכן ברמת הרכיב (component-level content scoping)**, **תרגומים ריאקטיביים**, וכל התכונות הדרושות להרחבת בינאום (i18n).

</Accordion>
<Accordion header="גודל החבילה (Bundle size)">

דף טוען רק את התוכן שהרכיבים שלו משתמשים בו, ולא קובץ JSON שלם. כך קטנים ה-bundle והעמודים שלכם. ב-[benchmark של Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md), `solid-i18next` כבד בערך פי 3.5 מ-`solid-intlayer`, ו-`@tolgee/web` כבד בערך פי 3.0.

</Accordion>
<Accordion header="תחזוקתיות">

תיחום התוכן של האפליקציה שלך **מקל על התחזוקה** של אפליקציות בקנה מידה גדול. באפשרותך לשכפל או למחוק תיקיית פיצ'ר בודדת ללא הנטל המנטלי של סקירת כל קוד התוכן שלך. בנוסף, Intlayer הוא **בעל טיפוסיות מלאה (fully typed)** כדי להבטיח את דיוק התוכן שלך.

</Accordion>
<Accordion header="סוכני AI (AI Agents)">

מיקום משותף של תוכן (Co-locating) **מפחית את ההקשר הדרוש** למודלי שפה גדולים (LLMs). Intlayer מגיע גם עם חבילת כלים, כגון **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)** ו**[כישורי סוכן (agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**, כדי להפוך את חוויית המפתח (DX) לחלקה אף יותר עבור סוכני AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

`intlayer fill` מתרגם את התוכן החסר, גם ב-CI/CD, עם ה-LLM שתבחרו: משלמים רק לספק ה-AI שלכם. המהדר מחלץ את הטקסט מהרכיבים, ו-Intlayer Studio מתרגם ברקע:

- [פלטפורמת אינטרנט](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

חיבור קובצי JSON ענקיים לרכיבים עלול לגרום לבעיות ביצועים וריאקטיביות. Intlayer מבצע אופטימיזציה לטעינת התוכן בזמן הבנייה.

</Accordion>
<Accordion header="הרחבה עם אנשי צוות שאינם מפתחים">

יותר מסתם פתרון i18n, Intlayer מספק **[עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) באחסון עצמי** ו**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** שיעזרו לך לנהל את התוכן הרב-לשוני שלך **בזמן אמת**, מה שהופך את שיתוף הפעולה עם מתרגמים, קופירייטרים וחברי צוות אחרים לחלק. ניתן לאחסן תוכן באופן מקומי ו/או מרחוק.

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## מדריך שלב אחר שלב להגדרת Intlayer באפליקציית SolidStart

<Steps>
<Step number={1} title="התקנה מהירה עם `intlayer init`">

הריצו את הפקודה `init` בתיקיית השורש של הפרויקט:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

היא מזהה את ה-framework ואת מנהל החבילות שלכם, ואז:

- מתקינה את חבילות Intlayer המתאימות ל-stack שלכם
- יוצרת את קובץ התצורה `intlayer.config.ts`
- מוסיפה את הטיפוסים של Intlayer ל-`tsconfig.json` ואת `.intlayer` ל-`.gitignore`
- מוסיפה את הפלאגין `intlayer()` ל-`vite.config.ts`
- רושמת את הפלאגינים של Intlayer ל-lint ול-Prettier אם הפרויקט משתמש ב-ESLint, oxlint או Prettier

עם `--interactive`, היא גם שואלת איך ה-locale מופיע ב-URL שלכם ואיך אתם מצהירים על התוכן, ואז מאפשרת להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה. לכל האפשרויות ופקודות המשנה, ראו את [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md).

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלבים 2 עד 4 כבר בוצעו: בדקו את הקבצים שנוצרו והוסיפו את ה-locales שלכם ל-`intlayer.config.ts`, ואז המשיכו לשלב 5.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את החבילות עם מנהל החבילות שלכם:

```bash packageManager="npm"
npm install intlayer solid-intlayer vite-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer solid-intlayer vite-intlayer
```

```bash packageManager="yarn"
yarn add intlayer solid-intlayer vite-intlayer
```

```bash packageManager="bun"
bun add intlayer solid-intlayer vite-intlayer
```

- **intlayer**

  חבילת הליבה המספקת כלי בינאום לניהול תצורה, תרגום, [הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md), טרנספילציה ו[פקודות CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

- **solid-intlayer**

  החבילה המשלבת את Intlayer באפליקציית Solid. היא מספקת ספקי הקשר (context providers) והוקים עבור בינאום ב-Solid.

> `solid-intlayer` תומך גם ב-Solid 1.9 וגם ב-Solid 2 עם אותו package ואותו API. SolidStart עדיין דורש Solid 1.9, ולכן המדריך הזה משתמש ב-Solid 1. כש-SolidStart יעבור ל-Solid 2, קוד ה-Intlayer שלכם יישאר זהה.

- **vite-intlayer**

  כולל את תוסף ה-Vite לשילוב Intlayer עם [הבאנדלר Vite](https://vite.dev/guide/why.html#why-bundle-for-production), וכן את מטפל ניתוב השפות המזהה את השפה המועדפת על המשתמש, מנהל עוגיות ומטפל בהפניות URL.

> `vite-intlayer` נוגע כאן לצד השרת ולא רק לזמן הבנייה: הוא מספק את מטפל הבקשות ששרת ה-Nitro של SolidStart מריץ. שמירתו ב-`dependencies` היא ברירת המחדל הבטוחה. ניתן להעבירו ל-`devDependencies` רק אם אתה פורס את ספריית `.output` הבנויה, שלתוכה Nitro מוטמע את המטפל.

</Step>
<Step number={3} title="הגדרת הפרויקט שלך">

צור קובץ תצורה כדי להגדיר את השפות של האפליקציה שלך:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // השפות הנוספות שלך
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
  },
};

export default config;
```

עם `prefix-no-default`, שפת ברירת המחדל מוגשת מכתובות URL ללא קידומת:

```plaintext
/            /about          → English  (default locale)
/fr          /fr/about       → French
/es          /es/about       → Spanish
```

> באמצעות קובץ תצורה זה, תוכל להגדיר כתובות URL מותאמות לשפה, הפניות של middleware, שמות של קובצי cookie, מיקום וסיומות של הצהרות התוכן שלך, להשבית יומני Intlayer במסוף, ועוד. לרשימה המלאה של הפרמטרים הזמינים, עיין ב[תיעוד התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [תיעוד התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Step>
<Step number={4} title="שילוב Intlayer בתצורת ה-Vite שלך">

הוסף את תוסף Intlayer לתצורה שלך:

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [solidStart(), nitro(), intlayer()],
});
```

> תוסף ה-Vite `intlayer()` בונה את קובצי הצהרת התוכן שלך, מנטר אותם במצב פיתוח ומגדיר את משתני הסביבה של Intlayer בתוך האפליקציה. הוא גם מספק כינויים (aliases) המבצעים אופטימיזציה לביצועים.

### ניתוב שפות מגיע יחד עם התוסף

SolidStart פועל על גבי [Nitro](https://nitro.build), ו-`intlayer()` רושם את מטפל ניתוב השפות שלו ישירות לתוך צינור השרת של Nitro (דרך האפשרות `routing.enableProxy`, שפעילה כל עוד לא הוגדרה כ-`false`). אין צורך להגדיר שום דבר נוסף: בשרת בנוי, כל בקשה נבדקת לפני שהיא מגיעה לנתב, ו:

- השפה נקראת מקידומת ה-URL, לאחר מכן מעוגיית `INTLAYER_LOCALE`, ולאחר מכן מכותרת ה-`Accept-Language`;
- כתובת URL ללא קידומת מופנית לחלופה המותאמת שלה כאשר השפה שנפתרה אינה שפת ברירת המחדל (`/` ← `/fr`);
- כתובת URL עם קידומת מיותרת מופנית בחזרה לצורתה הקנונית (`/en/about` ← `/about`);
- עוגיית השפה נכתבת בחזרה בתגובה.

</Step>
<Step number={5} title="הצהרה על התוכן שלך">

צור ונהל את הצהרות התוכן שלך כדי לאחסן תרגומים:

```tsx fileName="src/contents/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const homeContent = {
  key: "home-page",
  content: {
    title: t({
      he: "שלום עולם!",
      en: "Hello world!",
      fr: "Bonjour le monde !",
      es: "¡Hola mundo!",
    }),
    metaTitle: "SolidStart + Intlayer",
    metaDescription: t({
      he: "אפליקציית SolidStart מבוססת בינאום עם Intlayer.",
      en: "A SolidStart application internationalized with Intlayer.",
      fr: "Une application SolidStart internationalisée avec Intlayer.",
      es: "Una aplicación SolidStart internacionalizada con Intlayer.",
    }),
    documentation: t({
      he: "בקרו ב-start.solidjs.com כדי ללמוד כיצד לבנות אפליקציות SolidStart.",
      en: "Visit start.solidjs.com to learn how to build SolidStart apps.",
      fr: "Visitez start.solidjs.com pour apprendre à créer des applications SolidStart.",
      es: "Visita start.solidjs.com para aprender a crear aplicaciones SolidStart.",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/contents/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home-page",
  "content": {
    "title": {
      "$t": {
        "he": "שלום עולם!",
        "en": "Hello world!",
        "fr": "Bonjour le monde !",
        "es": "¡Hola mundo!"
      }
    },
    "metaTitle": "SolidStart + Intlayer",
    "metaDescription": {
      "$t": {
        "he": "אפליקציית SolidStart מבוססת בינאום עם Intlayer.",
        "en": "A SolidStart application internationalized with Intlayer.",
        "fr": "Une application SolidStart internationalisée avec Intlayer.",
        "es": "Una aplicación SolidStart internacionalizada con Intlayer."
      }
    },
    "documentation": {
      "$t": {
        "he": "בקרו ב-start.solidjs.com כדי ללמוד כיצד לבנות אפליקציות SolidStart.",
        "en": "Visit start.solidjs.com to learn how to build SolidStart apps.",
        "fr": "Visitez start.solidjs.com pour apprendre à créer des applications SolidStart.",
        "es": "Visita start.solidjs.com para aprender a crear aplicaciones SolidStart."
      }
    }
  }
}
```

> ⚠️ **דגש מיוחד עבור SolidStart**: כל קובץ `.ts` / `.tsx` תחת `src/routes` הופך לנתיב, ולקובץ `.content.ts` יש export ברירת מחדל, כך שהוא יזוהה כדף. שמור את הצהרות התוכן של **הדפים** שלך מחוץ לספריית הנתיבים (`src/contents/` עובד מצוין). תוכן של **רכיבים** יכול להישאר ממוקם יחד איתם, מכיוון ש-`src/components` אינו נסרק על ידי נתב מערכת הקבצים.

> ניתן להגדיר הצהרות תוכן בכל מקום באפליקציה: כל קבצי `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` בפרויקט נקראים. כדי להגביל היכן מחפשים אותם, השתמשו ב[כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md).
>
> לפרטים נוספים, עיין ב[תיעוד הצהרת התוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md).

- [תיעוד הצהרת התוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

</Step>
<Step number={6} title="הוספת ניתוב מותאם לשפות (localized routing)">

מטרת שלב זה היא לתת לכל שפה כתובת URL משלה, שזהו מה שמנועי חיפוש מאנדקסים.

העבר את הדפים שלך תחת **מקטע דינמי אופציונלי**. בנתב מערכת הקבצים של SolidStart, `[[locale]]` מתקמפל לתבנית הנתיב `:locale?`:

```plaintext
src/routes/
  [[locale]].tsx          ← פריסה המאמתת את המקטע
  [[locale]]/
    index.tsx             → /        ו- /fr        ו- /es
    about.tsx             → /about   ו- /fr/about  ו- /es/about
  [...404].tsx            → catch-all עבור כל שאר הנתיבים
```

התפקיד היחיד של קובץ הפריסה הוא להגביל את המקטע לשפה מוגדרת:

```tsx fileName="src/routes/[[locale]].tsx" codeFormat="typescript"
import type { RouteSectionProps } from "@solidjs/router";
import { locales } from "intlayer";

export const route = {
  matchFilters: {
    locale: locales,
  },
};

export default function LocaleLayout(props: RouteSectionProps) {
  return <>{props.children}</>;
}
```

`@solidjs/router` מרחיב את `:locale?` לשתי תבניות, אחת עם המקטע ואחת בלעדיו, ובודק אותן לפי סדר ספציפיות יורד. `matchFilters` הוא מה שעושה את ההבדל בין הגדרה תקינה לכזו שמבלבלת:

| כתובת URL   | ללא `matchFilters`                     | עם `matchFilters`                   |
| ----------- | -------------------------------------- | ----------------------------------- |
| `/fr/about` | דף אודות בצרפתית                       | דף אודות בצרפתית                    |
| `/about`    | דף אודות (מקטע סטטי מנצח)              | דף אודות                            |
| `/unknown`  | **דף הבית**, בשקט, עם `locale=unknown` | אין התאמה ← מגיע אל ה-404 catch-all |

> העדף את `[locale]` (חובה) על פני `[[locale]]` אם אתה משתמש במצב ניתוב `'prefix-all'`, והסר את המקטע לחלוטין עבור `'no-prefix'` או `'search-params'`.

</Step>
<Step number={7} title="אספקת השפה לאפליקציה שלך">

כתובת ה-URL היא מקור האמת היחיד לשפה: ה-middleware כבר הפנה את הבקשה לנתיב המותאם שלה, ולכן קריאת הנתיב בפריסת השורש שומרת על תיאום בין רינדור השרת לבין הידרציית הלקוח, וגורמת לכל ניווט בצד הלקוח לעדכן את השפה ללא עלות נוספת.

```tsx fileName="src/app.tsx" codeFormat="typescript"
import { MetaProvider } from "@solidjs/meta";
import { Router, useLocation } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import { defaultLocale, getHTMLTextDir, getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "solid-intlayer";
import { createEffect, type ParentProps, Suspense } from "solid-js";
import { isServer } from "solid-js/web";
import { Nav } from "~/components/Nav";
import "./app.css";

const RootLayout = (props: ParentProps) => {
  const location = useLocation();
  const locale = () => getLocaleFromPath(location.pathname) ?? defaultLocale;

  // השרת מרנדר את ה-<html> ב-entry-server.tsx; ניווטים בצד הלקוח
  // בין שפות חייבים לעדכן את המאפיינים בעצמם.
  createEffect(() => {
    if (isServer) return;

    document.documentElement.lang = locale();
    document.documentElement.dir = getHTMLTextDir(locale());
  });

  return (
    <MetaProvider>
      <IntlayerProvider locale={locale()}>
        <Nav />
        <Suspense>{props.children}</Suspense>
      </IntlayerProvider>
    </MetaProvider>
  );
};

export default function App() {
  return (
    <Router root={RootLayout}>
      <FileRoutes />
    </Router>
  );
}
```

> `IntlayerProvider` מגיב ל-prop של `locale` שלו, ולכן העברת קריאת ה-accessor `locale()` בתוך ה-JSX מספיקה: Solid מהדר אותה ל-getter, וכל העץ מתרנדר מחדש בשפה החדשה כאשר ה-URL משתנה.

</Step>
<Step number={8} title="הגדרת מאפייני lang ו-dir של HTML בשרת">

אלמנט ה-`<html>` מתרנדר על ידי `entry-server.tsx`, מחוץ ל-`Router`. קרא את השפה מכתובת ה-URL של הבקשה במקום זאת:

```tsx fileName="src/entry-server.tsx" codeFormat="typescript"
// @refresh reload
import { createHandler, StartServer } from "@solidjs/start/server";
import { defaultLocale, getHTMLTextDir, getLocaleFromPath } from "intlayer";
import { getRequestEvent } from "solid-js/web";

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => {
      const url = getRequestEvent()?.request.url ?? "/";
      const locale = getLocaleFromPath(url) ?? defaultLocale;

      return (
        <html dir={getHTMLTextDir(locale)} lang={locale}>
          <head>
            <meta charset="utf-8" />
            <meta
              name="viewport"
              content="width=device-width, initial-scale=1"
            />
            <link rel="icon" href="/favicon.ico" />
            {assets}
          </head>
          <body>
            <div id="app">{children}</div>
            {scripts}
          </body>
        </html>
      );
    }}
  />
));
```

סורקים מקבלים כעת את השפה הנכונה בבית הראשון (first byte):

```html
<html dir="ltr" lang="fr"></html>
```

</Step>
<Step number={9} title="שימוש ב-Intlayer בדפים שלך">

גש למילוני התוכן שלך בכל רחבי האפליקציה:

```tsx fileName="src/routes/[[locale]]/index.tsx" codeFormat="typescript"
import { Meta, Title } from "@solidjs/meta";
import { useIntlayer } from "solid-intlayer";
import Counter from "~/components/Counter";

export default function Home() {
  const content = useIntlayer("home-page");

  return (
    <main>
      <Title>{content.metaTitle.value}</Title>
      <Meta content={content.metaDescription.value} name="description" />
      <h1>{content.title}</h1>
      <Counter />
      <p>{content.documentation}</p>
    </main>
  );
}
```

> ב-Solid, הפונקציה `useIntlayer` מחזירה תוכן ריאקטיבי (למשל, `content`). ניתן לגשת למאפיינים שלו ישירות.

> אם ברצונך להשתמש בתוכן שלך במאפיין מחרוזת (`string`), כגון `alt`, `title`, `href`, `aria-label` וכדומה, תוכל להשתמש בערך של הפונקציה, כגון:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> למידע נוסף על ההוק `useIntlayer`, עיין ב[תיעוד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/solid-intlayer/useIntlayer.md).

- [תיעוד ההוק useIntlayer | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/solid-intlayer/useIntlayer.md)

צומתי תוכן אינם מוגבלים לתרגומים פשוטים. מונה ריבוי (pluralized counter), לדוגמה:

```typescript fileName="src/components/Counter.content.ts" codeFormat="typescript"
import { type Dictionary, plural, t } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    clicks: plural({
      one: t({
        he: "לחיצה {{count}}",
        en: "{{count}} click",
        fr: "{{count}} clic",
        es: "{{count}} clic",
      }),
      other: t({
        he: "{{count}} לחיצות",
        en: "{{count}} clicks",
        fr: "{{count}} clics",
        es: "{{count}} clics",
      }),
    }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/Counter.tsx" codeFormat="typescript"
import { useIntlayer } from "solid-intlayer";
import { createSignal } from "solid-js";

export default function Counter() {
  const [count, setCount] = createSignal(0);
  const content = useIntlayer("counter");

  return (
    <button onClick={() => setCount(count() + 1)} type="button">
      {content.clicks(count())}
    </button>
  );
}
```

`plural()` בוחר את הקטגוריה דרך `Intl.PluralRules` עבור השפה הפעילה, כך ששפות עם יותר משתי צורות רבים פועלות ללא קוד נוסף.

</Step>
<Step number={10} title="יצירת רכיב קישור מותאם לשפה (Localized Link)">

בחר אחת משלוש גישות: רכיב קטן (הקל ביותר), `localize()` (שומר על הטיפוסים של הנתב) או האפשרות `navigation` של הפלאגין (בלי לשנות imports, לאפליקציות קיימות).

<Tabs group="localized-link">
  <Tab label="רכיב" value="component">

רכיב שמתאים את היעד שלו לשפה בעזרת `localizeHref`:

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat="typescript"
import { A } from "@solidjs/router";
import { localizeHref } from "intlayer";
import type { ComponentProps } from "solid-js";
import { useLocale } from "solid-intlayer";

export const LocalizedLink = (props: ComponentProps<typeof A>) => {
  const { locale } = useLocale();

  return <A {...props} href={localizeHref(props.href, locale())} />;
};
```

- קישורים חיצוניים, נתיבים יחסיים (`#faq`, `../`) וקבצים (`/logo.png`) נשארים ללא שינוי.

מהקוד, התאימו את היעד לשפה באותה דרך. עם ה-hook שלהלן, `navigate("/about")` מוביל אל `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { type NavigateOptions, useNavigate } from "@solidjs/router";
import { localizeHref } from "intlayer";
import { useLocale } from "solid-intlayer";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: string, options?: Partial<NavigateOptions>) =>
    navigate(localizeHref(to, locale()), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

עטוף את `A` (`@solidjs/router`) ב-`localize`: ה-props והטיפוסים נשמרים, וכתובות ה-URL הפנימיות מותאמות לשפה הנוכחית. משתמש דובר צרפתית שלוחץ על `/about` מגיע אל `/fr/about`.

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat="typescript"
import { A } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const LocalizedLink = localize(A);
```

- קישורים חיצוניים, נתיבים יחסיים (`#faq`, `../`) וקבצים (`/logo.png`) נשארים ללא שינוי.
- העבר `locale` כדי לקשר לשפה אחרת: `<LocalizedLink href="/about" locale="es">` מקשר אל `/es/about`.

`localize` עוטף גם hooks של ניווט. עם ה-hook שלהלן, `navigate("/about")` מוביל אל `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { useNavigate } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="פלאגין" value="plugin">

האפשרות `navigation` מבצעת לוקליזציה של `A`, `Navigate`, `useNavigate` (`@solidjs/router`) בזמן ה-build, רק בקוד שלך: ה-imports נשארים ללא שינוי, ו-`<A href="/about">` מוביל אל `/fr/about`.

```ts fileName="vite.config.ts"
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { solidRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    solidStart(),
    nitro(),
    intlayer({ navigation: solidRouterNavigation() }),
  ],
});
```

עם הפלאגין, הקישורים עוקבים אחר השפה הנוכחית. לקישור לשפה אחרת, כמו בבורר שפה, השתמש ב-`localize()` וב-prop `locale` שלו (הלשונית הקודמת).

  </Tab>
</Tabs>

```tsx fileName="src/components/Nav.tsx" codeFormat="typescript"
import { useIntlayer } from "solid-intlayer";
import type { Component } from "solid-js";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { LocalizedLink } from "./LocalizedLink";

export const Nav: Component = () => {
  const content = useIntlayer("nav");

  return (
    <nav>
      <LocalizedLink href="/">{content.home}</LocalizedLink>
      <LocalizedLink href="/about">{content.about}</LocalizedLink>
      <LocaleSwitcher />
    </nav>
  );
};
```

`Nav` קורא קובץ תוכן `nav` עם השדות `home` ו-`about`. כתיבת `href="/about"` פעם אחת מפיקה כעת `/about`, `/fr/about` או `/es/about` בהתאם לשפה הפעילה, ללא קידומת ידנית בשום מקום בדפים שלך.

</Step>
<Step number={11} title="יצירת רכיב בורר שפות (Locale Switcher)">

רנדר את הבורר כ**קישורי עוגן אמיתיים (real anchors)** ולא כ-`<select>`: כל שפה בדף הנוכחי הופכת לקישור הניתן לסריקה ופתיחה בלשונית חדשה, דבר שבקרת JavaScript בלבד אינה יכולה להציע.

`getPathWithoutLocale` מסיר את מקטע השפה מהנתיב הנוכחי, ו-`getLocalizedUrl` בונה אותו מחדש עבור שפת היעד, כך שהקישורים תואמים למצב הניתוב שלך מבלי לקודד שום דבר ידנית. הניווט הוא מה שמשנה את השפה המרונדרת, נתיב ה-`[[locale]]` גוזר אותה מכתובת ה-URL, בעוד ש-`setLocale` שומר את הבחירה בעוגיית `INTLAYER_LOCALE` כך שביקור עתידי בכתובת URL ללא קידומת ייפתר לאותה שפה. הרכיב קורא קובץ תוכן `locale-switcher` עם שדה יחיד, `label`.

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat={["typescript", "esm"]}
import { A, useLocation } from "@solidjs/router";
import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "solid-intlayer";
import { type Component, For } from "solid-js";

export const LocaleSwitcher: Component = () => {
  const content = useIntlayer("locale-switcher");
  const location = useLocation();
  const { locale, setLocale, availableLocales } = useLocale();

  // נתיב קנוני (ללא שפה) של הדף המוצג כעת
  const pathWithoutLocale = () => getPathWithoutLocale(location.pathname);

  return (
    <div>
      <button
        aria-label={content.label.value}
        popoverTarget="localePopover"
        type="button"
      >
        {getLocaleName(locale())}
      </button>
      <div id="localePopover" popover="auto">
        <For each={availableLocales}>
          {(localeItem) => (
            <A
              dir={getHTMLTextDir(localeItem)}
              // התאמה מדויקת בלבד, כדי שקישור שפת ברירת המחדל לא יסומן כפעיל בכל דף
              end
              href={getLocalizedUrl(pathWithoutLocale(), localeItem)}
              hreflang={localeItem}
              lang={localeItem}
              onClick={() => setLocale(localeItem)}
              // מבטיח שכפתור "אחורה" בדפדפן יחזור לדף הקודם
              replace
            >
              {/* שם השפה בשפת המקור שלה - למשל עברית / Français */}
              {getLocaleName(localeItem)}
            </A>
          )}
        </For>
      </div>
    </div>
  );
};
```

> ב-Solid, `locale` מ-`useLocale` הוא **signal accessor**. השתמש ב-`locale()` (עם סוגריים) כדי לקרוא את ערכו הנוכחי בצורה ריאקטיבית.
>
> `getLocaleName(localeItem)` מרנדר כל שפה בשפה שלה, `English / Français / Español / עברית`. העבר ארגומנט שני כדי לתרגם את השמות לשפה המוצגת כעת: `getLocaleName(localeItem, locale())` נותן `English / French / Spanish` באנגלית, `אנגלית / צרפתית / ספרדית` בעברית.
>
> `<A>` כבר מגדיר `aria-current="page"` על הקישור התואם לכתובת ה-URL הנוכחית, כך שאין צורך להוסיף דבר עבור זה. `replace` נקרא מהמאפיין המרונדר על ידי הנתב: הוא מחליף את רשומת ההיסטוריה במקום להוסיף רשומה חדשה, כך שכפתור "אחורה" בדפדפן מחזיר לדף שבו ביקרת לפני ההחלפה ולא לאותו דף בשפה הקודמת.
>
> המאפיינים `dir` ו-`hreflang` בכל קישור שומרים על כיוון נכון של שמות שפות הנכתבות מימין לשמאל ומיידעים טכנולוגיות מסייעות וסורקים לאיזו שפה כל קישור מצביע.
>
> למידע נוסף על ההוק `useLocale`, עיין ב[תיעוד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/solid-intlayer/useLocale.md).

- [תיעוד ההוק useLocale | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/solid-intlayer/useLocale.md)

</Step>
<Step number={12} title="פליטת קישורי canonical ו-hreflang" isOptional={true}>

הערות `hreflang` מודיעות למנועי חיפוש ש-`/about`, `/fr/about` ו-`/es/about` הם אותו דף בשפות שונות. `getMultilingualUrls` גוזר אותן מהנתיב הקנוני (ללא שפה), בהתאם למצב הניתוב שלך, כך ששום דבר אינו מקודד ידנית:

```tsx fileName="src/components/AlternateLinks.tsx" codeFormat="typescript"
import {
  defaultLocale,
  getMultilingualUrls,
  getPathWithoutLocale,
} from "intlayer";
import { type Component, For } from "solid-js";

export type AlternateLinksProps = {
  /** כתובת URL מוחלטת של הדף המרונדר. */
  url: string;
};

export const AlternateLinks: Component<AlternateLinksProps> = (props) => {
  const multilingualUrls = () => {
    const { origin, pathname } = new URL(props.url);

    return Object.entries(
      getMultilingualUrls(`${origin}${getPathWithoutLocale(pathname)}`)
    );
  };

  const canonicalUrl = () =>
    new URL(props.url).origin + new URL(props.url).pathname;

  return (
    <>
      <link href={canonicalUrl()} rel="canonical" />
      <For each={multilingualUrls()}>
        {([locale, localizedUrl]) => (
          <link href={localizedUrl} hreflang={locale} rel="alternate" />
        )}
      </For>
      <link
        href={
          multilingualUrls().find(([locale]) => locale === defaultLocale)?.[1]
        }
        hreflang="x-default"
        rel="alternate"
      />
    </>
  );
};
```

רנדר אותו ב-head של המסמך, היכן שכתובת ה-URL של הבקשה זמינה:

```tsx fileName="src/entry-server.tsx" codeFormat="typescript"
import { AlternateLinks } from "~/components/AlternateLinks";

// … בתוך <head>, לצד שאר תגיות המטא:
<AlternateLinks url={url} />;
```

`GET /fr/about` מגיש לאחר מכן:

```html
<link href="https://example.com/fr/about" rel="canonical" />
<link href="https://example.com/about" hreflang="en" rel="alternate" />
<link href="https://example.com/fr/about" hreflang="fr" rel="alternate" />
<link href="https://example.com/es/about" hreflang="es" rel="alternate" />
<link href="https://example.com/about" hreflang="x-default" rel="alternate" />
```

</Step>
<Step number={13} title="ניהול דפי 404 שלא נמצאו" isOptional={true}>

נתיב splat בשורש של `src/routes` תופס כל נתיב שמקטע השפה לא התאים לו, כולל קידומות שפה לא חוקיות שנדחו על ידי `matchFilters`. הדף קורא קובץ תוכן `not-found-page` עם השדות `metaTitle`, `title` ו-`backHome`. מכיוון שהשפה עדיין מגיעה מכתובת ה-URL דרך פריסת השורש, דף ה-404 מוצג בשפת המבקר:

```tsx fileName="src/routes/[...404].tsx" codeFormat="typescript"
import { Title } from "@solidjs/meta";
import { HttpStatusCode } from "@solidjs/start";
import { useIntlayer } from "solid-intlayer";
import { LocalizedLink } from "~/components/LocalizedLink";

export default function NotFound() {
  const content = useIntlayer("not-found-page");

  return (
    <main>
      <Title>{content.metaTitle.value}</Title>
      <HttpStatusCode code={404} />
      <h1>{content.title}</h1>
      <LocalizedLink href="/">{content.backHome}</LocalizedLink>
    </main>
  );
}
```

| בקשה              | תוצאה                              |
| ----------------- | ---------------------------------- |
| `/xx`             | `404`, `xx` אינה שפה מוגדרת        |
| `/nonexistent`    | `404` בשפת ברירת המחדל             |
| `/fr/nonexistent` | `404` בצרפתית (`Page introuvable`) |

</Step>
<Step number={14} title="יצירת מפת אתר רב-לשונית (Sitemap)" isOptional={true}>

`generateSitemap` של Intlayer מוסיף לכל נתיב את חלופות ה-`xhtml:link` של כל השפות, כך שהנתיב מפרט רק את הנתיבים הקנוניים ללא שפה.

> בניגוד למחוללים בסיסיים הפולטים רק כתובות URL שטוחות, Intlayer מחבר קישורים דו-כיווניים בין כל וריאנט מקומי של כל דף, מה שעוזר למנועי חיפוש לקשר בין כתובות URL מתורגמות ולהגיש את הכתובת הנכונה לקהל הנכון.

SolidStart הופך קובץ המייצא מתודת HTTP לנתיב API, ומסיר את הסיומת `.ts` מהנתיב, כך ש-`src/routes/sitemap.xml.ts` מוגש ב-`/sitemap.xml`:

```typescript fileName="src/routes/sitemap.xml.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { APIEvent } from "@solidjs/start/server";
import { generateSitemap } from "intlayer";

export const GET = (_event: APIEvent) => {
  const sitemap = generateSitemap(
    [
      { path: "/", changefreq: "daily", priority: 1.0 },
      { path: "/about", changefreq: "monthly", priority: 0.8 },
    ],
    { siteUrl: "https://example.com" }
  );

  return new Response(sitemap, {
    headers: { "Content-Type": "application/xml" },
  });
};
```

```xml fileName="output of GET /sitemap.xml"
<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
>
  <url>
    <loc>https://example.com/</loc>
    <changefreq>daily</changefreq>
    <priority>1</priority>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://example.com/es"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/"/>
  </url>
  <url>
    <loc>https://example.com/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/about"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr/about"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://example.com/es/about"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/about"/>
  </url>
</urlset>
```

> נתיבי API אינם תומכים בפרמטרים אופציונליים, לכן שמור קובץ זה בשורש של `src/routes`, מחוץ למקטע `[[locale]]`. מפת האתר כבר מכילה את כל השפות.

תוכל לבנות קובץ `robots.txt` באותה דרך עם `getMultilingualUrls`, כך שרשומות `Disallow` יכסו כל איות מקומי של נתיב רגיש:

```typescript fileName="src/routes/robots.txt.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { getMultilingualUrls } from "intlayer";

const disallowedPaths = ["/admin", "/private"].flatMap((path) =>
  Object.values(getMultilingualUrls(path))
);

export const GET = () =>
  new Response(
    [
      "User-agent: *",
      "Allow: /",
      ...disallowedPaths.map((path) => `Disallow: ${path}`),
      "",
      `Sitemap: https://example.com/sitemap.xml`,
    ].join("
"),
    { headers: { "Content-Type": "text/plain" } }
  );
```

</Step>
<Step number={15} title="שליפת השפה בפונקציות השרת שלך" isOptional={true}>

ייתכן שתרצה לגשת לשפה הנוכחית מתוך פונקציית שרת או נתיב API.

בהגדרה מבוססת קידומות כמו זו, **כתובת ה-URL היא הקובעת**: `getLocaleFromPath` קורא את הקידומת מכתובת ה-URL של הבקשה. `getLocale` הוא ברירת המחדל עבור בקשות שאינן נושאות קידומת שפה. הוא בודק את עוגיית `INTLAYER_LOCALE`, לאחר מכן את כותרת ה-`x-intlayer-locale`, ולאחר מכן מנהל משא ומתן של `Accept-Language`.

```tsx fileName="src/routes/[[locale]]/index.tsx" codeFormat="typescript"
import { createAsync } from "@solidjs/router";
import { getCookie, getIntlayer, getLocale, getLocaleFromPath } from "intlayer";
import { getRequestEvent } from "solid-js/web";

const loadLocalizedData = async () => {
  "use server";

  const request = getRequestEvent()?.request;

  const locale =
    getLocaleFromPath(request?.url) ??
    (await getLocale({
      // קבלת העוגייה מהבקשה (ברירת מחדל: 'INTLAYER_LOCALE')
      getCookie: (name) =>
        getCookie(name, request?.headers.get("cookie") ?? ""),
      // קבלת הכותרת מהבקשה (ברירת מחדל: 'x-intlayer-locale'),
      // עם חזרה למשא ומתן של Accept-Language
      getHeader: (name) => request?.headers.get(name) ?? undefined,
    }));

  // שליפת תוכן מחוץ לרכיב באמצעות getIntlayer()
  const content = getIntlayer("home-page", locale);

  return { locale, title: String(content.title) };
};

export default function Page() {
  const data = createAsync(() => loadLocalizedData());

  return <p>{data()?.title}</p>;
}
```

> אל תסתמך כאן על `getLocale` בלבד: עוגיית השפה נכתבת רק לאחר שהמבקר מחליף שפה באופן אקטיבי, ולכן ביקור ראשון ב-`/fr/...` ייפתר לשפת ברירת המחדל.

</Step>
<Step number={16} title="חילוץ התוכן של הרכיבים שלך" isOptional={true}>

באפליקציה קיימת אין צורך להעביר את הטקסט ידנית.

`intlayer extract` מחלץ אותו מהרכיבים וכותב קובץ `.content` ליד כל אחד מהם. המהדר עושה את אותו הדבר בכל build.

- [מהדר (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [מחלץ (extractor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

כדי להגדיר זאת, תוכל להוסיף סעיף `compiler` בקובץ ה-`intlayer.config.ts` שלך:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... שאר התצורה שלך
  compiler: {
    /**
     * מציין אם המהדר מופעל.
     */
    enabled: true,

    /**
     * מציין אם יש לשמור את הרכיבים לאחר שהומרו.
     *
     * - אם `true`, המהדר ישכתב את קובץ הרכיב בדיסק. כך שההמרה תהיה קבועה, והמהדר ידלג על ההמרה בתהליך הבא. בדרך זו, המהדר יכול להמיר את האפליקציה, ולאחר מכן ניתן להסירו.
     *
     * - אם `false`, המהדר יזריק את קריאת הפונקציה `useIntlayer()` לקוד בפלט הבנייה בלבד, וישמור על בסיס הקוד ללא שינוי. ההמרה תבוצע רק בזיכרון.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract command'>

הפעל את פקודת החילוץ כדי להמיר את הרכיבים שלך ולחלץ את התוכן:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

> העבר את קובצי התוכן שנוצרו עבור הדפים שלך אל מחוץ ל-`src/routes` לאחר מכן, מהסיבה שהוסברה בשלב 6.

 </Tab>
 <Tab value='Babel compiler'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> החל מ-v9, ה-`intlayerCompiler` כלול בתוסף `intlayer`. לכן אין צורך להוסיפו באופן ידני.

 </Tab>
 <Tab value='intlayer < 9'>

עדכן את `vite.config.ts` שלך כדי לכלול את תוסף `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    solidStart(),
    nitro(),
    intlayer(),
    intlayerCompiler(), // הוספת תוסף המהדר
  ],
});
```

 </Tab>
 </Tabs>

בנה את האפליקציה שלך כדי להמיר את הרכיבים שלך ולחלץ את התוכן:

```bash packageManager="npm"
npm run build # או npm run dev
```

```bash packageManager="pnpm"
pnpm run build # או pnpm run dev
```

```bash packageManager="yarn"
yarn build # או yarn dev
```

```bash packageManager="bun"
bun run build # או bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="הגדרת TypeScript">

Intlayer משתמש בהרחבת מודולים (module augmentation) כדי להוסיף טיפוסים לתוכן שלך.

ודא שתצורת ה-TypeScript שלך כוללת את הטיפוסים שנוצרו אוטומטית:

```json5 fileName="tsconfig.json"
{
  compilerOptions: {
    // ... התצורות הקיימות שלך
  },
  include: [
    "src",
    "*.ts",
    ".intlayer/**/*.ts", // הכללת הטיפוסים שנוצרו אוטומטית
  ],
}
```

מפתחות מילון ונתיבי תוכן נבדקים כעת בזמן הידור:

```tsx
useIntlayer("home-page"); // ✅
useIntlayer("hom-page"); // ❌ Argument of type '"hom-page"' is not assignable to parameter of type 'keyof __DictionaryRegistry'
```

</Step>

</Steps>

## אימות ההגדרה שלך

בנה והפעל את השרת, ולאחר מכן בדוק שהבקשות הבאות מתנהגות כמצופה:

```bash
npm run build
node .output/server/index.mjs
```

| בקשה                                   | תגובה צפויה                       |
| -------------------------------------- | --------------------------------- |
| `GET /`                                | `200`, אנגלית                     |
| `GET /` עם `Accept-Language: fr`       | `302` ← `/fr`                     |
| `GET /` עם עוגייה `INTLAYER_LOCALE=es` | `302` ← `/es`                     |
| `GET /fr`                              | `200`, צרפתית, `<html lang="fr">` |
| `GET /fr/about`                        | `200`, דף אודות בצרפתית           |
| `GET /en/about`                        | `302` ← `/about` (הפניה קנונית)   |
| `GET /xx`                              | `404`                             |
| `GET /fr/nonexistent`                  | `404` בצרפתית                     |
| `GET /sitemap.xml`                     | `200`, מפת אתר XML רב-לשונית      |

תחת `vite dev` אותן בקשות מתנהגות באותו אופן, פרט להפניה לפי עוגייה: שרת הפיתוח מתעלם מהשפה השמורה אלא אם `routing.enableProxy` הוא `true`.

> הפעל את שרת הפיתוח על גבי Node (`vite dev`) ולא על גבי Bun (`bun --bun vite dev`): ה-SSR של SolidStart נכשל כרגע תחת סביבת ההרצה של Bun עם `Expected a Response object, but received 'NodeResponse'`. הדבר אינו קשור ל-Intlayer, הוא משתחזר גם בתבנית נקייה, ומשפיע רק על שרת הפיתוח, לא על `vite build`.

## הגדרת Git

התיקייה `.intlayer` נוצרת מקובצי התוכן, לכן השאירו אותה מחוץ ל-Git.

`intlayer init` עושה זאת בשבילכם:

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## הרחבת VS Code

כדי לשפר את חוויית הפיתוח שלך עם Intlayer, תוכל להתקין את **הרחבת Intlayer הרשמית ל-VS Code**.

- [התקנה מ-VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![לחיצה על F12 על useIntlayer ב-Home.tsx פותחת את קובץ התוכן home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

הרחבה זו מספקת:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות תרגום.
- **זיהוי שגיאות בזמן אמת** עבור תרגומים חסרים.
- **תצוגה מקדימה מוטבעת (Inline previews)** של תוכן מתורגם.
- **פעולות מהירות (Quick actions)** ליצירה ועדכון קלים של תרגומים.

לפרטים נוספים על אופן השימוש בהרחבה, עיין ב[תיעוד הרחבת VS Code של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md).

- [תיעוד הרחבת VS Code של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

## להתקדם הלאה

מתרגמים יכולים לערוך את הטקסט באפליקציה עצמה, או מחוץ לקוד ב-Intlayer Studio:

![עורך חזותי: טקסט שנבחר באפליקציה, עם הערכים שלו באנגלית, בצרפתית ובספרדית בפאנל צדדי](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

## הפניות לתיעוד

- [תיעוד Intlayer](https://intlayer.org)
- [תיעוד SolidStart](https://start.solidjs.com)
- [הוק useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/solid-intlayer/useIntlayer.md)
- [הוק useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/solid-intlayer/useLocale.md)
- [הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)
- [תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

## שאלות נפוצות

<FAQ>

<Question title="האם Intlayer תומך ב-Solid 2?">

כן. `solid-intlayer` עובד עם Solid 1.9 ועם Solid 2 מאותה חבילה, עם אותו API (`IntlayerProvider`, `useIntlayer`, `useLocale` וכו'). הוא מזהה את גרסת `solid-js` המותקנת בזמן ריצה ומשתמש ב-primitives המתאימים, למשל `<Suspense>` ב-Solid 1 ו-`<Loading>` ב-Solid 2 עבור מילונים דינמיים. ה-framework שלכם קובע באיזו גרסת Solid אתם משתמשים, ו-Intlayer מתאים את עצמו. הגדרה מלאה של Solid 2 זמינה ב[דוגמת Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app).

- [דוגמת Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="מהם הפתרונות השונים הזמינים לבינאום אפליקציית Solid Start?">

- **`@solid-primitives/i18n`**: הפרימיטיב הקהילתי, מילון שטוח שאתה מרכיב, טוען ומגדיר טיפוסים עבורו בעצמך.
- **`i18next`** עם עטיפת Solid: קטלוגים בוגרים, אך ללא מענה לניתוב מודע לשפה או רינדור שרת ב-Solid Start.
- **`Intlayer`**: הפתרון המתקדם ביותר. תוכן מוצהר בכל מקום בבסיס הקוד שלך ([לצד כל רכיב או מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md)) ומעובד בזמן הבנייה, עם נתיבים מותאמים אישית, פתרון שפה בצד השרת, קישורי canonical ו-hreflang, מפת אתר רב-לשונית, תרגום AI, עורך חזותי ו-Intlayer Studio.

ב-Solid Start ההבדל ניכר בחלקי השרת, שמדריך זה מכסה כשלבים ייעודיים במקום להשאיר אותם לטיפולך. עיין ב[למה Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md) וב[השוואת ביצועים עבור Solid i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md).

- [למה Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)
- [השוואת ביצועים עבור Solid i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md)

</Question>
<Question title="כמה תוספת בינאום מוסיפה לגודל ה-bundle שלי ב-Solid Start?">

דף לא מוריד טקסט שהוא לא מציג: הקומפיילר מחליף את קריאות `useIntlayer` ברשומות שהקומפוננטה משתמשת בהן, ו[מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md) מפצלים אותן לפי שפה. זה הרבה פחות מהגדרה מבוססת namespaces: ה-markup שמרונדר בשרת מקבל את התוכן בשרת, ומפתחות ושפות שאינם בשימוש מושמטים. בתצורות הסטטיות של [ה-benchmark של Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md), ה-bundle של דף שוקל בממוצע ~35.4 KB עם Intlayer, לעומת ~91.8 KB עם Tolgee. ראו [אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md) ואת ה-[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md).

- [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md)
- [אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
- [השוואת ביצועים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md)

</Question>
<Question title="האם אוכל לעבור מ-`@solid-primitives/i18n` או `i18next` מבלי לשכתב את הרכיבים שלי?">

במידה רבה כן. עקוב אחר [מדריך המעבר מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md) כדי להעביר את התוכן. ניתן גם להעביר בהדרגה: [תוסף סנכרון ה-JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קטלוגי ה-JSON הקיימים כמקור האמת ומייצר מהם מילוני Intlayer, כך ששתי השכבות נשארות מסונכרנות בזמן שאתה מעביר רכיבים בזה אחר זה.

- [מדריך מעבר מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)
- [תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)

</Question>
<Question title="האם אוכל לשמור על קובצי התרגום הקיימים שלי בפורמט JSON?">

כן. [תוסף סנכרון ה-JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קובצי ה-`/messages/{locale}/{namespace}.json` שלך כמקור האמת ומייצר מהם מילוני Intlayer, בשני הכיוונים. [תוסף סנכרון ה-PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md) עושה את אותו הדבר עבור קטלוגי gettext, ו[קבצים לפי שפה (per-locale files)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) מאפשרים לך לפצל תוכן לפי שפה במקום לקבץ את כל השפות בקובץ אחד.

- [תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף סנכרון PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. הפעל את `npx intlayer extract` ו-Intlayer יקרא את הרכיבים שלך, ישלוף את המחרוזות המוצגות למשתמש ויכתוב קובץ `.content` לצד כל אחד מהם, כך שתוכל לסקור diff במקום להעתיק מחרוזות לקטלוג אחת אחת. שלב 16 במדריך זה מפרט זאת.

עבור צינור אוטומטי לחלוטין, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) מבצע את אותו הדבר בזמן הבנייה: הוא סורק את קוד המקור שלך ב-JSX, TSX, Vue ו-Svelte בכל שינוי, מייצר את המילונים ושומר אותם מסונכרנים באמצעות החלפת מודולים חמה (HMR), כך שאין מפתחות לתחזק ידנית כלל.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

כדאי להכיר שתי מגבלות לפני הפעלת המהדר. הוא פועל באמצעות ניתוח סטטי, כך שמחרוזות שקיימות רק בזמן ריצה, כגון קודי שגיאה מ-API או שדות CMS, נשארות מחוץ להישג ידו. כמו כן עליו להבדיל בין טקסט המוצג למשתמש לבין לוגיקת אפליקציה כמו `className="active"` או קוד סטטוס, מה שדורש כמה הערות בבסיס קוד גדול. [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md) נמנעת משתיהן בכך שהיא משאירה אותך בתהליך קבלת ההחלטות.

- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

</Question>
<Question title="אילו כלי עריכה וכלי סוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: מעבר ממפתח `useIntlayer` לקובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת build, fill, test, push ו-pull מלוח הפקודות או מלשונית Intlayer ייעודית.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה מודעות בכל עורך התומך ב-LSP, עם מעבר להגדרה (go to definition), מציאת כל האזכורים (find all references), תצוגה מקדימה בריחוף מעל ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, ואזהרה כאשר מפתח אינו מוצהר בשום מקום. הוא פותר גם קריאות של `i18next`, `react-i18next`, `next-intl` ו-`use-intl`, מה שמסייע בזמן המעבר.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer ל-Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר בינה מלאכותית משיב מתוך התיעוד העדכני במקום לנחש, ויכול להריץ פקודות כגון `intlayer fill` בעצמו.
- **[כישורי סוכן (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: כישורים ממוקדים כגון `intlayer-config`, `intlayer-cli` ו-`intlayer-content`, בתוספת כישור לכל framework, המלמדים סוכן את הגדרות הניתוב שלך ואת סוגי צומתי התוכן.
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: הכלל `no-raw-text` מסמן מחרוזות מקודדות (hardcoded), עם כללים נוספים עבור מפתחות מילון סטטיים ותוכן שאינו בשימוש.

</Question>
<Question title="האם Intlayer עובד עם רינדור צד שרת (SSR) ב-Solid Start?">

כן. שלב 7 מספק את השפה לאפליקציה בשרת ושלב 8 מגדיר שם את המאפיינים `lang` ו-`dir`, כך שתגובת ה-HTML הראשונה כבר נושאת את השפה הנכונה, שזהו מה שסורקים ובוטים של תצוגה מקדימה קוראים.

</Question>
<Question title="האם שינוי השפה מרנדר מחדש את כל האפליקציה שלי?">

לא. התוכן מגובה על ידי signals של Solid, כך שהחלפת שפה מעדכנת רק את צומתי ה-DOM שקוראים את הערכים שהשתנו, ללא הרצה מחדש של הרכיבים שעוטפים אותם.

</Question>
<Question title="כיצד אני מוסיף קישורי canonical ו-hreflang?">

שלב 12 מכסה זאת. `getMultilingualUrls` בונה את החלופות עבור כל שפה מוצהרת, כולל `x-default`, ושלב 14 מזין את אותם הנתונים לתוך מפת אתר רב-לשונית כך שכל גרסת שפה של דף מקשרת לאחרות.

</Question>
<Question title="כיצד אני מטפל בדפי 404 בנתיבים מותאמים לשפה?">

שלב 13 מכסה זאת. `matchFilters` (שלב 6) מקבל במקטע השפה רק שפות מוצהרות, ולכן `/xx/about` נופל לנתיב ה-catch-all ומחזיר 404 אמיתי במקום להיכנס לאינדקס כדף כפול.

</Question>
<Question title="האם חובה לשים את השפה בכתובת ה-URL?">

לא. `routing.mode` מקבל `"prefix-no-default"` (ברירת המחדל), `"prefix-all"`, `"no-prefix"` ו-`"search-params"`, ו-`routing.domains` ממפה כל שפה לדומיין משלה. עיין ב[מדריך התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [מדריך תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Question>
<Question title="כיצד אני מקבל את השפה בפונקציית שרת?">

שלב 15 מכסה זאת. השפה שנפתרה עבור הבקשה זמינה בתוך פונקציות שרת, כך שנתונים שנשלפים שם יכולים להיות מותאמים לשפה באותו שלב במקום להיות מתורגמים שוב בלקוח.

</Question>
<Question title="כיצד אני מתרגם את האפליקציה באופן אוטומטי בעזרת AI?">

הפעל את `npx intlayer fill`. הפקודה ממלאת תרגומים חסרים באמצעות ה-LLM לבחירתך, תוך שימוש בספק ובמפתח ה-API שלך, ו-`--git-diff` מגביל את ההרצה לתוכן שהשתנה בענף. עיין ב[פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md) וב[שילוב CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md).

- [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [שילוב CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Question>
<Question title="האם Intlayer תומך בריבוי (plurals), מגדר וטקסט עשיר?">

כן: [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md), [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md), תנאים, [הטמעות (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md) ו[מעצבי פורמט (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md) עבור מספרים, תאריכים ומטבעות.

- [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- [הטמעות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [מעצבי פורמט](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md)

</Question>
<Question title="כיצד מתרגמים יכולים לערוך את התוכן מבלי לגעת בקוד?">

באמצעות ה[עורך החזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md), הפועל על התשתית שלך ומאפשר לכל אחד לערוך טקסט במקום באפליקציה הפועלת, או ה-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md), המוציא את התוכן החוצה כך שיוכל להשתנות ללא פריסה מחודשת (deployment).

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Question>
<Question title="האם Intlayer חינמי ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל שימוש מסחרי. ה-Studio המנוהל הוא שירות אופציונלי בתשלום שניתן גם [לארח עצמאית](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [אירוח עצמאי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>

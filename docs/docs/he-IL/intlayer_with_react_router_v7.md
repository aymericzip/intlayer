---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "בינאום (i18n) ב-React Router v7 - מדריך מלא לתרגום האפליקציה שלך"
description: "הגדרת Intlayer ב-React Router v7: מקטעי נתיבים מותאמי שפה, loaders ורכיבים מתורגמים, hreflang ו-sitemap רב-לשוני."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - ניתוב שפות
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "שימוש בכללי תוכן במקום `contentDir` ו-`compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "שימוש ב-`localize` עבור קישורים וניווט מותאמים לשפה"
  - version: 8.9.0
    date: 2026-05-04
    changes: "עדכון השימוש ב-API של useIntlayer ב-Solid לגישה ישירה למאפיינים"
  - version: 7.5.9
    date: 2025-12-30
    changes: "הוספת פקודת init"
  - version: 7.5.6
    date: 2025-12-27
    changes: "עדכון Layout וטיפול בשגיאות 404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "עדכון התיעוד"
  - version: 5.8.2
    date: 2025-09-04
    changes: "נוסף עבור React Router v7"
author: aymericzip
---

# תרגום אתר React Router v7 באמצעות Intlayer

הוסיפו את Intlayer לאפליקציית React Router v7: כתובת URL לכל שפה (`/about`, `/fr/about`), דפים ומטא-דאטה מתורגמים ובורר שפות. התוכן מוקלד באמצעות TypeScript.

כל שלב מכסה ניתוב מבוסס הגדרות (`routes.ts`) וניתוב מבוסס מערכת קבצים (`@react-router/fs-routes`).

## תוכן עניינים

<TOC/>

## מדוע לבחור ב-Intlayer על פני חלופות?

מה Intlayer עושה אחרת מ-`react-i18next` ומ-`i18next`:

<AccordionGroup>
<Accordion header="כיסוי מלא עבור React Router">

Intlayer מותאמת לעבודה מושלמת עם React Router על ידי מתן **ניתוב מודע לשפה**, **middleware לזיהוי שפה** וכל התכונות הנדרשות להרחבת בינאום (i18n) בקנה מידה רחב.

</Accordion>
<Accordion header="גודל ה-Bundle">

דף טוען רק את התוכן שהרכיבים שלו משתמשים בו, ולא קובץ JSON שלם. כך קטנים ה-bundle והעמודים שלכם.

</Accordion>
<Accordion header="תחזוקתיות">

הגדרת תחום התוכן ברמת הרכיב **מפשטת את התחזוקה** באפליקציות גדולות. ניתן לשכפל או למחוק תיקיית פיצ'ר בודדת מבלי לשאת בעומס המנטלי של סקירת כל בסיס קוד התוכן שלכם. בנוסף, Intlayer מספקת **טיפוסיות מלאה (fully typed)** כדי להבטיח את תקינות התוכן.

</Accordion>
<Accordion header="סוכני AI">

מיקום התוכן לצד הרכיבים **מצמצם את ההקשר הנדרש** עבור מודלי שפה גדולים (LLMs). Intlayer מספקת גם חבילת כלים כגון **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)** ו-**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**, כדי להפוך את חוויית הפיתוח לחלקה עוד יותר עבור סוכני AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

`intlayer fill` מתרגם את התוכן החסר, גם ב-CI/CD, עם ה-LLM שתבחרו: משלמים רק לספק ה-AI שלכם. המהדר מחלץ את הטקסט מהרכיבים, ו-Intlayer Studio מתרגם ברקע:

- [פלטפורמת ווב](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

חיבור קובצי JSON גדולים לרכיבים עלול לגרום לבעיות ביצועים ותגובתיות. Intlayer מבצעת אופטימיזציה של טעינת התוכן בזמן הבנייה.

</Accordion>
<Accordion header="התרחבות בשיתוף צוותים ללא רקע בפיתוח">

מעבר להיותה פתרון i18n,‏ Intlayer מספקת **[עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) באחסון עצמי** ו-**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** המסייעים לנהל תוכן רב-לשוני ב**זמן אמת**, ומאפשרים שיתוף פעולה חלק עם מתרגמים, כותבי תוכן וחברי צוות נוספים. ניתן לאחסן תוכן באופן מקומי ו/או מרוחק.

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![גודל הספרייה ב-TanStack Start (React), ב-gzip: ‏4.8 KiB ל-react-intlayer, ‏3.7 ל-lingui, ‏13.0 ל-use-intl ו-20.0 ל-react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

נמדד ב-TanStack Start, עם אותה חבילת `react-intlayer` ‏([בנצ'מרק](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)). להשוואה תכונה אחר תכונה, ראו [למה Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md).

## מדריך שלב אחר שלב להגדרת Intlayer באפליקציית React Router v7

<Tabs defaultTab="video">
  <Tab label="וידאו" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="קוד (מבוסס הגדרות)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="קוד (נתיבים מבוססי מערכת קבצים)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="דמו (מבוסס הגדרות)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

ראו את [תבנית ניתוב מבוסס הגדרות](https://github.com/aymericzip/intlayer-react-router-v7-template) או [תבנית נתיבים מבוססי מערכת קבצים](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) ב-GitHub.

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
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  חבילת הליבה המספקת כלי בינאום לניהול תצורה, תרגום, [הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md), טרנספילציה ו-[פקודות CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

- **react-intlayer**

  החבילה המשלבת את Intlayer באפליקציית React. היא מספקת ספקי הקשר (context providers) ו-hooks עבור בינאום ב-React.

- **vite-intlayer**

  כוללת את תוסף Vite לשילוב Intlayer עם [הבאנדלר Vite](https://vite.dev/guide/why.html#why-bundle-for-production), וכן middleware לזיהוי השפה המועדפת על המשתמש, ניהול עוגיות וטיפול בהפניות URL.

</Step>
<Step number={3} title="הגדרת הפרויקט שלכם">

<Tabs group="routing-type">
<Tab label="ניתוב מבוסס הגדרות" value="config-based">

### ארכיטקטורה

בארכיטקטורה זו, הנתיבים מוגדרים תכנותית ב-`app/routes.ts` עם מקטעים דינמיים אופציונליים של `/:locale?`. דפים מתורגמים, פריסות (layouts) והצהרות תוכן מאורגנים בתוך ספריית `app/`:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### הגדרות

הצהירו על השפות של האפליקציה:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="נתיבים מבוססי מערכת קבצים" value="fs-routes">

### ארכיטקטורה

`flatRoutes` קורא את הנתיבים משמות הקבצים: נקודה מפרידה בין שני מקטעי URL, ו-`($locale)` היא השפה האופציונלית:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### הגדרות

הצהירו על השפות של האפליקציה:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> באמצעות קובץ תצורה זה, תוכלו להגדיר כתובות URL מקומיות, הפניות middleware, שמות עוגיות, מיקום וסיומות של קובצי הצהרת התוכן, ביטול לוגים של Intlayer במסוף ועוד. לרשימה המלאה של הפרמטרים הזמינים, עיינו ב[תיעוד התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [תיעוד התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Step>
<Step number={4} title="שילוב Intlayer בהגדרות ה-Vite שלכם">

הוסיפו את התוסף `intlayer()`:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> תוסף ה-Vite בשם `intlayer()` משמש לשילוב Intlayer עם Vite. הוא דואג לבניית קובצי הצהרת התוכן ועוקב אחריהם במצב פיתוח. הוא מגדיר משתני סביבה של Intlayer בתוך אפליקציית Vite. בנוסף, הוא מספק כינויים (aliases) לשיפור הביצועים.

</Step>
<Step number={5} title="הגדרת נתיבי React Router v7">

<Tabs group="routing-type">
<Tab label="ניתוב מבוסס הגדרות" value="config-based">

התחילו כל נתיב במקטע האופציונלי `/:locale?`:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // דף בית מקומי
  route("/:locale?/about", "routes/about/page.tsx"), // דף אודות מקומי
] satisfies RouteConfig;
```

</Tab>
<Tab label="נתיבים מבוססי מערכת קבצים" value="fs-routes">

תנו ל-`flatRoutes` לקרוא את שמות הקבצים:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // התעלמות מקובצי הצהרת תוכן כדי שלא יטופלו כנתיבים
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> הפונקציה `flatRoutes` מ-`@react-router/fs-routes` מאפשרת ניתוב מבוסס מערכת קבצים, שבו מבנה הקבצים בספריית `routes/` קובע את נתיבי האפליקציה. האפשרות `ignoredRouteFiles` מבטיחה שקובצי הצהרת התוכן של Intlayer (`.content.ts` וכד') לא יטופלו כקובצי נתיב.

</Tab>
</Tabs>

</Step>
<Step number={6} title="יצירת רכיבי פריסה (Layout Components)">

ה-loader של השורש קורא את השפה מה-URL, ו-`Layout` מעביר אותה ל-`IntlayerProvider`.

#### פריסת שורש (Root Layout)

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... קוד App, links ו-ErrorBoundary ללא שינוי

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="הצהרה על התוכן שלכם">

הצהירו על הטקסט של הדף בקובץ שלידו, בכל שפה:

```tsx fileName="app/routes/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      he: "ברוכים הבאים ל-React Router v7 + Intlayer",
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      he: "בנו אפליקציות רב-לשוניות בקלות באמצעות React Router v7 ו-Intlayer.",
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      he: "אודותינו",
      en: "Learn About Us",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      he: "דף הבית",
      en: "Home",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> ניתן להגדיר הצהרות תוכן בכל מקום באפליקציה: כל קבצי `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` בפרויקט נקראים. כדי להגביל היכן מחפשים אותם, השתמשו ב[כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md).

> בניתוב מבוסס מערכת קבצים, קראו לקובץ הזה `app/routes/($locale)._index.content.ts`.

> לפרטים נוספים, עיינו ב[תיעוד הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md).

- [תיעוד הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

</Step>
<Step number={8} title="יצירת רכיבים מודעי שפה">

בחרו אחת משלוש גישות: רכיב קטן (הקל ביותר), `localize()` (שומר על הטיפוסים של הנתב) או האפשרות `navigation` של הפלאגין (בלי לשנות imports, לאפליקציות קיימות).

<Tabs group="localized-link">
  <Tab label="רכיב" value="component">

רכיב שמתאים את היעד שלו לשפה בעזרת `localizeHref`:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- קישורים חיצוניים, נתיבים יחסיים (`#faq`, `../`) וקבצים (`/logo.png`) נשארים ללא שינוי.

מהקוד, התאימו את היעד לשפה באותה דרך. עם ה-hook שלהלן, `navigate("/about")` מוביל אל `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

עטפו את `Link` (`react-router`) ב-`localize`: ה-props והטיפוסים נשמרים, וכתובות ה-URL הפנימיות מותאמות לשפה הנוכחית. משתמש דובר צרפתית שלוחץ על `/about` מגיע אל `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- קישורים חיצוניים, נתיבים יחסיים (`#faq`, `../`) וקבצים (`/logo.png`) נשארים ללא שינוי.
- העבירו `locale` כדי לקשר לשפה אחרת: `<LocalizedLink to="/about" locale="es">` מקשר אל `/es/about`.

`localize` עוטף גם hooks של ניווט. עם ה-hook שלהלן, `navigate("/about")` מוביל אל `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="פלאגין" value="plugin">

האפשרות `navigation` מבצעת לוקליזציה של `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) בזמן ה-build, רק בקוד שלכם: ה-imports נשארים ללא שינוי, ו-`<Link to="/about">` מוביל אל `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

עם הפלאגין, הקישורים עוקבים אחר השפה הנוכחית. לקישור לשפה אחרת, כמו בבורר שפה, השתמשו ב-`localize()` וב-prop `locale` שלו (הלשונית הקודמת).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="שימוש ב-Intlayer בדפים שלכם">

קראו את התוכן עם `useIntlayer` ברכיב, ועם `getIntlayer` ב-`meta`. בזכות `validatePrefix`, ה-loader מחזיר 404 לשפה שאינכם תומכים בה, כמו `/xx`.

#### דף בית מקומי

<Tabs group="routing-type">
<Tab label="ניתוב מבוסס הגדרות" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="נתיבים מבוססי מערכת קבצים" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> למידע נוסף על ה-hook בשם `useIntlayer`, עיינו ב[תיעוד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useIntlayer.md).

- [תיעוד ה-Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useIntlayer.md)

> אם האפליקציה שלכם כבר קיימת, תוכלו להשתמש ב-[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) וכן ב-[פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md) כדי להמיר אלפי רכיבים בשניות.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

</Step>
<Step number={10} title="יצירת רכיב בורר שפות (Locale Switcher)">

כל קישור פותח את הדף הנוכחי בשפה אחרת, ו-`setLocale` שומר את הבחירה לביקור הבא. הרכיב קורא קובץ תוכן `locale-switcher` עם שדה אחד, `localeSwitcherLabel`:

<Tabs group="routing-type">
<Tab label="ניתוב מבוסס הגדרות" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* השפה - למשל FR */}
              {localeItem}
            </span>
            <span>
              {/* שם השפה בשפה הנוכחית - למשל Francés כשהשפה הנוכחית מוגדרת כ-Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* שם השפה בשפה עצמה - למשל Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* שם השפה באנגלית - למשל French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="נתיבים מבוססי מערכת קבצים" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // טעינה מחדש של הדף להחלת השפה החדשה
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* השפה - למשל FR */}
              {localeItem}
            </span>
            <span>
              {/* שם השפה בשפה הנוכחית - למשל Francés כשהשפה הנוכחית מוגדרת כ-Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* שם השפה בשפה עצמה - למשל Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* שם השפה באנגלית - למשל French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> למידע נוסף על ה-hook בשם `useLocale`, עיינו ב[תיעוד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useLocale.md).

- [תיעוד ה-Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="ניהול מאפייני HTML">

ה-hook הזה מעדכן את `lang` ואת `dir` בתגית `<html>` כשהשפה משתנה. `dir` חשוב לשפות שנכתבות מימין לשמאל, כמו עברית:

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

קראו לו ברכיב `App` של `app/root.tsx`:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="הוספת Middleware">

מאז v9, התוסף `intlayer()` כולל proxy. בכתובת URL ללא שפה הוא קורא את cookie השפה, אחר כך את שפות הדפדפן, ומפנה לשפה המתאימה. השתמשו ב-`ignore` כדי לא לגעת בנתיבי ה-API. ה-proxy קורא את השפה מה-URL ומגדיר את cookie השפה. אם לא זוהתה שפה, הוא מפנה לשפת ברירת המחדל.

> `react-router-serve` לא מריץ את ה-proxy: כתובות URL מותאמות שפה ממשיכות לעבוד, אבל המבקרים לא מופנים. כדי להפנות מבקרים גם ב-production, השתמשו ב-build של Nitro, שכולל את ה-proxy. בשרת Node.js משלכם, חברו את [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/vite-intlayer/intlayerProxy.md) מתוך `vite-intlayer` כ-middleware, והעבירו את החבילה ל-`dependencies`.

> כדי לכבות אותו, הגדירו את `routing.enableProxy` ל-`false` ב-`intlayer.config.ts`. רישום `intlayerProxy()` בנפרד הוא אופציונלי: הוא נשמר לצורך תאימות לאחור ולהגדרות שצריכות לשלוט בסדר התוספים.

- [הערות הגרסה של v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/releases/v9.md)

```typescript {10,11,12} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="חילוץ תוכן הרכיבים שלכם" isOptional={true}>

אם יש לכם בסיס קוד קיים, המרת אלפי קבצים עלולה לגזול זמן רב.

`intlayer extract` מחלץ אותו מהרכיבים וכותב קובץ `.content` ליד כל אחד מהם. המהדר עושה את אותו הדבר בכל build.

- [מהדר (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [מחלץ (extractor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

האפשרויות נמצאות בחלק `compiler` של `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... שאר התצורה שלכם
  compiler: {
    /**
     * מציין אם המהדר מופעל.
     */
    enabled: true,

    /**
     * מציין אם לשמור את הרכיבים לאחר המרתם.
     *
     * - אם `true`, המהדר ישכתב את קובץ הרכיב בדיסק. כך ההמרה תהיה קבועה, והמהדר ידלג על ההמרה בתהליך הבא. בדרך זו, המהדר יכול להמיר את האפליקציה ולאחר מכן ניתן להסירו.
     *
     * - אם `false`, המהדר יזריק את קריאת הפונקציה `useIntlayer()` לקוד בפלט הבנייה בלבד, וישמור על בסיס הקוד המקורי ללא שינוי. ההמרה תתבצע בזיכרון בלבד.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab label="פקודת חילוץ" value="Extract command">

הריצו את המחלץ להמרת הרכיבים שלכם וחילוץ התוכן:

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

 </Tab>
 <Tab label="מהדר Babel" value="Babel compiler">

 <Tabs>
 <Tab value="intlayer >= 9">

> החל מגרסה v9, ה-`intlayerCompiler` כלול ישירות בתוסף `intlayer`. לכן אין צורך להוסיפו ידנית.

 </Tab>
 <Tab value="intlayer < 9">

עדכנו את `vite.config.ts` לכלול את תוסף `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // הוספת תוסף המהדר
  ],
});
```

 </Tab>
 </Tabs>

בנו את האפליקציה שלכם כדי להמיר את הרכיבים ולחלץ את התוכן:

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

</Steps>

## הגדרת TypeScript

Intlayer משתמשת בהרחבת מודולים (module augmentation) כדי ליהנות מיתרונות TypeScript ולהפוך את בסיס הקוד שלכם לחזק יותר. כללו את הטיפוסים שנוצרו כדי לקבל השלמה אוטומטית ושגיאות טיפוס על התוכן.

`intlayer init` עושה זאת בשבילכם:

```json5 fileName="tsconfig.json"
{
  // ... ההגדרות הקיימות שלכם
  include: [
    // ... ה-includes הקיימים שלכם
    ".intlayer/**/*.ts", // הכללת הטיפוסים שנוצרו אוטומטית
  ],
}
```

## הגדרת Git

התיקייה `.intlayer` נוצרת מקובצי התוכן, לכן השאירו אותה מחוץ ל-Git.

`intlayer init` עושה זאת בשבילכם:

```plaintext fileName=".gitignore"
# התעלמות מקבצים שנוצרו על ידי Intlayer
.intlayer
```

## הרחבת VS Code

כדי לשפר את חוויית הפיתוח שלכם עם Intlayer, תוכלו להתקין את **הרחבת Intlayer הרשמית ל-VS Code**.

- [התקנה מ-VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![לחיצה על F12 על useIntlayer ב-Home.tsx פותחת את קובץ התוכן home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

הרחבה זו מספקת:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות תרגום.
- **זיהוי שגיאות בזמן אמת** עבור תרגומים חסרים.
- **תצוגה מקדימה מוטמעת (Inline previews)** של תוכן מתורגם.
- **פעולות מהירות (Quick actions)** ליצירה ועדכון קלים של תרגומים.

התוסף גם מחלץ את הטקסט של רכיב, ומריץ `build`, `fill` ו-`test` מלשונית משלו. בעורכים אחרים, [שרת ה-LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md) מספק ניווט והשלמה אוטומטית.

- [תיעוד הרחבת ה-VS Code של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

## להעמיק עוד

מתרגמים יכולים לערוך את הטקסט באפליקציה עצמה, או מחוץ לקוד ב-Intlayer Studio:

![עורך חזותי: טקסט שנבחר באפליקציה, עם הערכים שלו באנגלית, בצרפתית ובספרדית בפאנל צדדי](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

## הפניות לתיעוד

- [תיעוד Intlayer](https://intlayer.org)
- [תיעוד React Router v7](https://reactrouter.com/)
- [ה-hook בשם useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useIntlayer.md)
- [ה-hook בשם useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useLocale.md)
- [הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)
- [הגדרות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

לאפליקציית React Router v7 שלכם יש עכשיו כתובת URL לכל שפה, תוכן עם טיפוסים ובורר שפות.

## שאלות נפוצות

<FAQ>

<Question title="מהם הפתרונות השונים הזמינים לבינאום אפליקציית React Router v7?">

React Router v7 אינה כוללת שכבת הודעות מובנית, ולכן משלבים אותה עם ספריית i18n:

- **`react-i18next` / `i18next`**: בשלות, אבל ללא טיפוסים כברירת מחדל ונטענות ב-namespace שלם. מרחבי שמות בפורמט JSON נטענים בזמן ריצה, עם מזהה שפה נפרד שצריך לחבר ל-router.
- **`react-intl`** ו-**`Lingui`**: bundles קלים יותר ומעט טיפוסים, אבל הקטלוגים נשארים מרכזיים. הן משתמשות בהודעות ICU עם שלב חילוץ.
- **`Intlayer`**: תוכן ליד כל קומפוננטה או [מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md), מקומפל בזמן build, עם מפתחות מוקלדים, ניתוב מותאם לשפות, sitemap, תרגום AI, עורך ויזואלי ו-Intlayer Studio.

ראו [מדוע Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md) ואת [מבחן הביצועים (benchmark)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md).

- [מדוע Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)
- [מבחן ביצועים (benchmark)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

</Question>
<Question title="בכמה מוסיף ה-i18n לגודל ה-Bundle שלי ב-React Router?">

ב-TanStack Start הספרייה שוקלת 4.8 KB ב-gzip, לעומת 13.0 KB של `use-intl` ו-20.0 KB של `react-i18next` ‏([בנצ'מרק TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)). זה הרבה פחות מהגדרה מבוססת namespaces: ה-markup שמרונדר בשרת מקבל את התוכן בשרת, ומפתחות ושפות שאינם בשימוש מושמטים. השאר הוא הטקסט שלכם: טענו שפה אחת בכל פעם עם [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md), והסירו שדות שלא בשימוש עם האפשרות `purge` ‏([אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)).

- [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md)
- [אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
- [מבחן ביצועים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

</Question>
<Question title="האם ניתן להגר מ-react-i18next או מ-react-intl מבלי לכתוב מחדש את הרכיבים שלי?">

כן. [מתאמי ה-compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) חושפים את אותו API כמו `i18next`,‏ `react-i18next`,‏ `next-i18next`,‏ `next-intl`,‏ `use-intl`,‏ `react-intl`,‏ `vue-i18n` ו-`Lingui`, אבל קוראים מילונים של Intlayer. הרכיבים שלכם נשארים כמו שהם. כדי לעבור ל-`useIntlayer` בהדרגה, עקבו אחרי [מדריכי ההגירה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration.md). רק ה-imports משתנים.

- [מדריך הגירה מ-react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-i18next_to_intlayer.md)
- [מדריך הגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)
- [מתאמי תאימות (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>
<Question title="האם ניתן לשמור על קובצי תרגום ה-JSON הקיימים שלי?">

כן. הפנו [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) אל קובצי ה-JSON או ה-gettext PO שלכם, ו-Intlayer תקרא ותכתוב אותם במקומם. ב-v9 השתמשו בתוספים [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) ו-[sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md). אפשר לפצל גם קובצי `.content` [לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md). עם תוסף sync JSON, קובצי `/messages/{locale}/{namespace}.json` שלכם נשארים מקור האמת, בשני הכיוונים.

- [תוסף סנכרון ה-JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף סנכרון ה-PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md) מחלצת את הטקסט מהרכיבים שלכם וכותבת קובץ `.content` לצד כל אחד מהם. אתם בודקים diff במקום להעתיק מחרוזות לקטלוג אחת אחת. שלב 13 במדריך זה מסביר זאת.

ה[קומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) עושה אותו דבר בכל build. הוא סורק את קוד ה-JSX, TSX, Vue ו-Svelte בכל שינוי, יוצר את המילונים ושומר עליהם מסונכרנים באמצעות hot module replacement, כך שאין מפתחות לתחזק ידנית.

- [המהדר של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

על טקסט שקיים רק בזמן ריצה, כמו הודעות מ-API, עדיין צריך להצהיר. ה-compiler צריך גם להבדיל בין טקסט שהמשתמש רואה לבין לוגיקה כמו `className="active"` או קוד סטטוס, ולכן בבסיס קוד גדול נדרשות כמה הערות. [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md) נמנעת מכך כי אתם בודקים את התוצאה.

- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

</Question>
<Question title="אילו כלי עריכה וכלי סוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: קפיצה ממפתח `useIntlayer` אל קובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת build, fill, test, push ו-pull מלוח הפקודות או מלשונית Intlayer ייעודית.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה מודעות בכל עורך התומך ב-LSP, עם מעבר להגדרה (go to definition), חיפוש כל ההפניות, תצוגה מקדימה בריחוף (hover) של ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, והתראה כאשר מפתח אינו מוצהר בשום מקום. הוא גם מפענח קריאות `i18next`, `react-i18next`, `next-intl` ו-`use-intl`, מה שמסייע בזמן ההגירה.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer ל-Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר יענה מתוך תיעוד עדכני במקום לנחש, ויוכל להריץ פקודות כמו `intlayer fill` בעצמו.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: מיומנויות ממוקדות כגון `intlayer-config`, `intlayer-cli` ו-`intlayer-content`, בתוספת מיומנות ייעודית לכל framework, המלמדות סוכן על מערך הניתוב וטיפוסי צמתי התוכן שלכם.
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: הכלל `no-raw-text` מתריע על מחרוזות מובנות בקוד (hardcoded), עם כללים נוספים עבור מפתחות מילון סטטיים ותוכן שאינו בשימוש.

</Question>
<Question title="כיצד מוסיפים מקטע שפה לנתיבים שלי?">

התחילו את הנתיב ב-`/:locale?`, או קראו לקובץ `($locale).about.tsx` בניתוב מבוסס מערכת קבצים (שלב 5). ב-loader, ‏`validatePrefix` מאפשר להחזיר 404 לשפה שאינכם תומכים בה (שלב 9). `getLocalizedUrl` משכתב כל נתיב לשפת היעד, וה-404 מונע רינדור של עמוד כפול.

</Question>
<Question title="האם עליי להכניס את השפה לתוך ה-URL?">

לא. `routing.mode` מקבל `"prefix-no-default"` (ברירת המחדל: `/about` ו-`/fr/about`), `"prefix-all"`,‏ `"no-prefix"` ו-`"search-params"`. לכל שפה יכול להיות גם [דומיין משלה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/custom_domains.md). בכל המקרים, `getMultilingualUrls` בונה את קישורי ה-`hreflang`. ראו את ה[תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md). `prefix-all` מפיק `/en/about`, `search-params` מפיק `/about?locale=fr`, ו-`no-prefix` קובע את השפה לפי cookie, header או דומיין. `routing.domains` משייך שפה לדומיין שלה. בכל המצבים השפה נשמרת ב-cookie.

- [הפניית התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Question>
<Question title="האם זה עובד עם React Router במצב framework, עם SSR ו-loaders?">

כן. התוכן נמצא ב-HTML שהשרת שולח. ב-loader או ב-action, העבירו את `params.locale` ל-`getIntlayer`, כמו ש-`meta` עושה בשלב 9. בניווט בצד הלקוח, `LocalizedLink` שומר על השפה. השפה הפעילה זמינה ב-loaders וב-actions, כך שנתוני השרת מתורגמים באותו מעבר כמו העמוד, והניווט בצד הלקוח שומר על השפה ללא טעינה מחדש מלאה.

</Question>
<Question title="כיצד מוסיפים תגיות hreflang עבור SEO?">

בנו את כתובות ה-URL עם `getMultilingualUrls`, והחזירו אותן מפונקציית ה-`meta` של הנתיב עם רשומת `x-default`. עבור ה-sitemap, ‏`generateSitemap` כותב את אותם קישורים. הצהירו על הנתיב שלו עם `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="כיצד בונים בורר שפות שנשאר בעמוד הנוכחי?">

הסירו את השפה מהנתיב הנוכחי עם `getPathWithoutLocale`, ואז העבירו את הנתיב ל-`getLocalizedUrl` (שלב 10). כדי לשמור על פרמטרי ה-query, הוסיפו לנתיב את `search` מתוך `useLocation`. כדי לשמור על מיקום הגלילה, הוסיפו `preventScrollReset` ל-`Link`. המשתמש נשאר באותו עמוד במקום להגיע לדף הבית. `useLocale` מספק את השפה הנוכחית ואת השפות הזמינות.

</Question>
<Question title="כיצד מתרגמים את האפליקציה באופן אוטומטי באמצעות AI?">

הריצו [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md). הפקודה מתרגמת את התוכן החסר עם ספק ה-AI ומפתח ה-API שלכם. ב-[CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md) הוסיפו `--git-diff` כדי לתרגם רק את מה שהשתנה ב-branch.

- [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [אינטגרציה ל-CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Question>
<Question title="האם Intlayer תומכת בריבוי (plurals), מגדר וטקסט עשיר?">

כן: [צורות רבים (plural forms)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md), [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md), תנאים, [שיבוצים (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md) ו-[מעצבים (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md) עבור מספרים, תאריכים ומטבעות.

- [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- [שיבוצים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [מעצבים (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md)

</Question>
<Question title="כיצד מתרגמים יכולים לערוך תוכן מבלי לגעת בקוד?">

ב[עורך החזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) הם לוחצים על טקסט באפליקציה הפועלת, והשינוי נכתב לקובצי התוכן שלכם. ב-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) התוכן מנוהל מחוץ לקוד, ו-[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md) מעדכן את האפליקציה בלי פריסה. אפשר לארח את העורך החזותי בתשתית שלכם.

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Question>
<Question title="מהי העלות של העורך החזותי? האם זה מיותר אם אינני זקוק לו?">

ל[עורך החזותי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) יש **אפס השפעה (zero cost)** על האפליקציה שלכם אם הוא אינו מוגדר. הלוגיקה הנוספת נטענת רק אם היא מופעלת ונדרשת במפורש.

- [העורך החזותי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)

אם הוא מופעל, התקורה קלה ביותר (+5 KB הנטענים דינמית רק בעת הפעלה) מכיוון שהלוגיקה הראשית מנוהלת על ידי עורך השרת ב-[studio.intlayer.org](https://studio.intlayer.org) או דרך חבילת `intlayer-editor`. אם אתם זקוקים רק למערך תרגום פשוט ללא עריכה חזותית, Intlayer אינה מוסיפה כל תקורה לאפליקציה שלכם.

</Question>
<Question title="האם Intlayer היא חינמית ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל פרויקטים מסחריים. זה כולל את הספרייה, ה-CLI, הקומפיילר והעורך החזותי. Intlayer Studio המתארח הוא שירות אופציונלי בתשלום, ואפשר גם [לארח אותו בעצמכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>

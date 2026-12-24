---
createdAt: 2024-03-07
updatedAt: 2026-12-22
priority: 10
title: "Astro i18n - מדריך מלא לתרגום האפליקציה שלכם"
description: "הגדירו את Intlayer ב-Astro: נתיבים מתורגמים, דפי .astro ו-islands מתורגמים, תגיות hreflang ומפת אתר (sitemap) רב-לשונית."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - Vite
  - React
  - i18n
  - JavaScript
  - Astro
slugs:
  - doc
  - environment
  - astro
applicationTemplate: https://github.com/aymericzip/intlayer-astro-template
applicationShowcase: https://astro.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "שימוש בכללי תוכן במקום `contentDir` ו-`compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "הוספת קישורים מותאמים לשפה: `localizeHref`, `localize` והאפשרות `navigation`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "הוספת הוקים useIntlayer / useLocale וה-middleware של Astro.locals ל-astro-intlayer"
  - version: 8.9.0
    date: 2026-05-04
    changes: "עדכון שימוש ב-API של Solid useIntlayer לגישה ישירה למאפיינים"
  - version: 7.5.9
    date: 2025-12-30
    changes: "הוספת פקודת init"
  - version: 6.2.0
    date: 2025-10-03
    changes: "רענון עבור אינטגרציית Astro, הגדרות ושימוש"
author: aymericzip
---

# תרגום אתר Astro שלכם באמצעות Intlayer

<Tabs defaultTab="code">
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-astro-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - כיצד לבצע בינאום באפליקציה שלכם באמצעות Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://astro.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-astro-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## תוכן עניינים

<TOC/>

## למה לבחור ב-Intlayer על פני חלופות?

בהשוואה לפתרונות עיקריים כמו `astro-i18n` או `i18next`, Intlayer הוא פתרון המגיע עם אופטימיזציות מובנות כגון:

<AccordionGroup>
<Accordion header="כיסוי מלא ל-Astro">

Intlayer מותאם לעבוד בצורה מושלמת עם Astro ומציע **ניתוב רב-לשוני (multilingual routing)**, **מפת אתר (sitemap)**, וכל התכונות הנדרשות להרחבת הבינאום (i18n).

</Accordion>
<Accordion header="גודל החבילה (Bundle size)">

במקום לטעון קובצי JSON מסיביים לתוך הדפים שלכם, טענו רק את התוכן הנדרש. Intlayer מסייע **להקטין את גודל החבילה ודפי האתר בעד 50%**.

</Accordion>
<Accordion header="תחזוקתיות">

תיחום (scoping) התוכן באפליקציה **מקל על התחזוקה** באפליקציות בקנה מידה גדול. ניתן לשכפל או למחוק תיקיית תכונה (feature) בודדת ללא הנטל של בדיקת כל בסיס הקוד של התוכן. בנוסף, Intlayer מספק **טיפוסיות מלאה (fully typed)** כדי להבטיח את דיוק התוכן שלכם.

</Accordion>
<Accordion header="סוכני AI">

מיקום משותף (co-location) של תוכן **מפחית את ההקשר הנדרש** עבור מודלי שפה גדולים (LLMs). כמו כן, Intlayer מגיע עם חבילת כלים, כגון **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**, ו-**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**, כדי להפוך את חוויית הפיתוח (DX) לחלקה עוד יותר עבור סוכני AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

השתמשו באוטומציה כדי לתרגם בתהליך ה-CI/CD שלכם באמצעות ה-LLM לבחירתכם בעלות ספק ה-AI שלכם. Intlayer מציע גם **מהדר (compiler)** לאוטומציה של חילוץ תוכן, וכן [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) שתסייע **לתרגם ברקע**.

- [פלטפורמת רשת](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

חיבור קובצי JSON מסיביים לרכיבים עלול להוביל לבעיות ביצועים ותגובתיות. Intlayer מייעל את טעינת התוכן בזמן הבנייה (build time).

</Accordion>
<Accordion header="הרחבה לעבודה עם צוותים שאינם מפתחים">

מעבר להיותו פתרון i18n בלבד, Intlayer מספק **[עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) באחסון עצמי (self-hosted)** ו-**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** שיעזרו לכם לנהל את התוכן הרב-לשוני שלכם ב**זמן אמת**, מה שהופך את שיתוף הפעולה עם מתרגמים, כותבי תוכן וחברי צוות אחרים לפשוט וחלק. ניתן לאחסן תוכן באופן מקומי ו/או מרחוק.

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## מדריך שלב אחר שלב להגדרת Intlayer ב-Astro

ראו את [תבנית האפליקציה (Application Template)](https://github.com/aymericzip/intlayer-astro-template) ב-GitHub.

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
- מוסיפה את האינטגרציה `intlayer()` ל-`astro.config.mjs`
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
npm install intlayer astro-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer astro-intlayer
```

```bash packageManager="yarn"
yarn add intlayer astro-intlayer
```

```bash packageManager="bun"
bun add intlayer astro-intlayer
```

- **intlayer**
  חבילת הליבה המספקת כלי בינאום לניהול הגדרות, תרגום, [הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md), טרנספילציה ו-[פקודות CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

- **astro-intlayer**
  כוללת את תוסף האינטגרציה ל-Astro לשילוב Intlayer עם [ה-bundler של Vite](https://vite.dev/guide/why.html#why-bundle-for-production), middleware שמפענח את ה-locale של כל בקשה לתוך `Astro.locals.intlayer`, ואת ההוקים `useIntlayer` / `useDictionary` / `useLocale`. אותו נתיב ייבוא מפוענח למימוש השרת ב-frontmatter של `.astro` ולמימוש הלקוח (המבוסס על `vanilla-intlayer`) בבלוקי `<script>`.

</Step>
<Step number={3} title="הגדרת הפרויקט שלכם">

### ארכיטקטורה

בארכיטקטורה זו, אינטגרציית `intlayer()` הרשומה ב-`astro.config.ts` בונה את המילונים שלכם ומוסיפה middleware שמפענח את ה-locale של כל בקשה וחושף אותו ב-`Astro.locals.intlayer`. הדפים ממוקמים תחת מקטע rest של `src/pages/[...locale]/`, כך ששפת ברירת המחדל מוגשת ללא קידומת וכל שפה אחרת מקבלת כתובת URL ייעודית משלה. קובצי `.astro` קוראים את התוכן באמצעות ההוקים `useIntlayer` / `useLocale` של `astro-intlayer`, והצהרות התוכן ממוקמות לצד הרכיבים שלכם ב-`src/`.

```bash
.
├── src
│   ├── app.content.tsx               # הצהרת תוכן האפליקציה
│   ├── components
│   │   └── LocaleSwitcher.astro      # רכיב בורר שפות
│   └── pages
│       ├── [...locale]
│       │   └── index.astro           # דף מותאם שפה (פרמטר rest מגיש גם את שפת ברירת המחדל)
│       ├── robots.txt.ts             # נקודת קצה עבור robots.txt
│       └── sitemap.xml.ts            # נקודת קצה עבור sitemap מותאם שפות
├── astro.config.ts                   # הגדרות Astro עם אינטגרציית intlayer()
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### הגדרות

צרו קובץ הגדרות כדי להגדיר את השפות של האפליקציה שלכם:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // השפות הנוספות שלכם
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> באמצעות קובץ הגדרות זה, תוכלו להגדיר כתובות URL מותאמות לשפה, הפניות מחדש של middleware, שמות של עוגיות (cookies), את המיקום והסיומת של הצהרות התוכן שלכם, לבטל לוגים של Intlayer במסוף, ועוד. לרשימה מלאה של הפרמטרים הזמינים, עיינו ב-[תיעוד ההגדרות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [תיעוד ההגדרות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Step>
<Step number={4} title="שילוב Intlayer בהגדרות ה-Astro שלכם">

הוסיפו את תוסף intlayer להגדרות שלכם.

```typescript fileName="astro.config.ts"
// @ts-check

import { intlayer } from "astro-intlayer";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  integrations: [intlayer()],
});
```

> תוסף האינטגרציה `intlayer()` ל-Astro משמש לשילוב Intlayer עם Astro. הוא מבטיח את בניית קובצי הצהרת התוכן ומנטר אותם במצב פיתוח (development). הוא מגדיר משתני סביבה של Intlayer בתוך אפליקציית Astro. בנוסף, הוא מספק כינויים (aliases) לשיפור הביצועים.

</Step>
<Step number={5} title="הצהרה על התוכן שלכם">

צרו ונהלו את הצהרות התוכן שלכם כדי לאחסן תרגומים:

```tsx fileName="src/app.content.tsx"
import { t, type Dictionary } from "intlayer";
import type { ReactNode } from "react";

const appContent = {
  key: "app",
  content: {
    title: t({
      he: "שלום עולם",
      en: "Hello World",
      fr: "Bonjour le monde",
      es: "Hola mundo",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> ניתן להגדיר הצהרות תוכן בכל מקום באפליקציה: כל קבצי `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` בפרויקט נקראים. כדי להגביל היכן מחפשים אותם, השתמשו ב[כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md).

> לפרטים נוספים, עיינו ב-[תיעוד הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md).

- [תיעוד הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

</Step>
<Step number={6} title="שימוש בתוכן שלכם ב-Astro">

צרכו את המילונים שלכם בקובצי `.astro` באמצעות ההוקים המיוצאים מ-`astro-intlayer`. הם חולקים את אותן חתימות של `react-intlayer`: `useIntlayer("key")` מחזיר את תוכן המילון ו-`useLocale()` את ה-locale הנוכחי, ללא צורך בהעברת ארגומנטים נוספים.

ה-locale מגיע מה-middleware של `astro-intlayer`, שהאינטגרציה רושמת עבורכם לפני `src/middleware.ts` שלכם. הוא מפענח אותו עבור כל בקשה (מקידומת ה-URL, לאחר מכן מה-locale שנשמר בלקוח בעוגייה או כותרת, ולאחר מכן מ-`Accept-Language`) ושומר אותו ב-`Astro.locals.intlayer`. דפים שעברו prerender משתמשים רק ב-URL, מכיוון שהם מרונדרים פעם אחת עבור כל המבקרים.

עליכם להוסיף גם מטא-דאטה ל-SEO כמו קישורי hreflang וקישורים קנוניים (canonical) לכל דף, ולכלול בורר שפות כדי לאפשר למשתמשים להחליף שפה.

```astro fileName="src/pages/index.astro"
---
import { useIntlayer, useLocale } from "astro-intlayer";
import {
  getLocalizedUrl,
  defaultLocale,
  localeMap,
  getHTMLTextDir,
} from "intlayer";
import LocaleSwitcher from "../components/LocaleSwitcher.astro";

// ה-locale שפוענח על ידי ה-middleware (למשל: /es/about -> 'es')
const { locale } = useLocale();

// התוכן של מילון 'app' עבור אותו locale
const { title } = useIntlayer("app");
---

<!doctype html>
<html lang={locale} dir={getHTMLTextDir(locale)}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>

    <!-- Canonical link: מורה למנועי חיפוש מהי הגרסה הראשית של דף זה -->
    <link
      rel="canonical"
      href={new URL(getLocalizedUrl(Astro.url.pathname, locale), Astro.site)}
    />

    <!-- Hreflang: מיידע את מנועי החיפוש על כל הגרסאות המתורגמות -->
    {
      localeMap(({ locale: mapLocale }) => (
        <link
          rel="alternate"
          hreflang={mapLocale}
          href={new URL(
            getLocalizedUrl(Astro.url.pathname, mapLocale),
            Astro.site
          )}
        />
      ))
    }

    <!-- x-default: ברירת מחדל חלופית למשתמשים בשפות שאינן תואמות -->
    <link
      rel="alternate"
      hreflang="x-default"
      href={new URL(
        getLocalizedUrl(Astro.url.pathname, defaultLocale),
        Astro.site
      )}
    />
  </head>
  <body>
    <header>
      <LocaleSwitcher />
    </header>
    <main>
      <h1>{title}</h1>
    </main>
  </body>
</html>
```

> `Astro.locals.intlayer` חושף גם את `locale`, `defaultLocale` ו-`availableLocales` ל-middleware ולנקודות הקצה שלכם. העבירו locale או בורר כארגומנט שני (`useIntlayer("app", "fr")`, `useIntlayer("faq", { item: 2 })`) כדי לדרוס את ה-locale של הבקשה עבור קריאה ספציפית.
>
> צמתי תוכן מרונדרים כטקסט בתבניות `.astro`, גם כשהעורך הוויזואלי מופעל, ולכן `{title}` עובד ב-`<title>` ובדף. קראו `.value` במקומות שבהם prop מוגדר כ-`string`, למשל `<Layout title={title.value} />`.

</Step>
<Step number={7} title="ניתוב מותאם שפה (Localized routing)">

צרו מקטע ניתוב דינמי כדי להגיש דפים מותאמים לשפה. כדי לטפל הן בשפת ברירת המחדל (ללא קידומת) והן בכל שאר השפות, השתמשו בפרמטר rest מסוג `[...locale]` במבנה הדפים שלכם, לדוגמה `src/pages/[...locale]/index.astro`:

```astro fileName="src/pages/[...locale]/index.astro"
---
import { useIntlayer, useLocale } from "astro-intlayer";
import {
  getLocalizedUrl,
  getPrefix,
  localeMap,
  defaultLocale,
  getHTMLTextDir,
} from "intlayer";
import LocaleSwitcher from "../../components/LocaleSwitcher.astro";

export const getStaticPaths = () => {
  return localeMap(({ locale }) => ({
    params: { locale: getPrefix(locale).localePrefix },
  }));
};

const { locale } = useLocale();
const { title } = useIntlayer("app");
---

<!doctype html>
<html lang={locale} dir={getHTMLTextDir(locale)}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>

    <link
      rel="canonical"
      href={new URL(getLocalizedUrl(Astro.url.pathname, locale), Astro.site)}
    />

    {
      localeMap(({ locale: mapLocale }) => (
        <link
          rel="alternate"
          hreflang={mapLocale}
          href={new URL(
            getLocalizedUrl(Astro.url.pathname, mapLocale),
            Astro.site
          )}
        />
      ))
    }

    <link
      rel="alternate"
      hreflang="x-default"
      href={new URL(
        getLocalizedUrl(Astro.url.pathname, defaultLocale),
        Astro.site
      )}
    />
  </head>
  <body>
    <LocaleSwitcher />
    <h1>{title}</h1>
  </body>
</html>
```

> **הערה על הגדרת ניתוב:**
> מבנה הספריות שבו תשתמשו תלוי בהגדרת `middleware.routing` בקובץ `intlayer.config.ts` שלכם:
>
> - **`prefix-no-default` (ברירת מחדל):** שומר את שפת ברירת המחדל בנתיב השורש (ללא קידומת) ומוסיף קידומת לאחרות. השתמשו ב-`[...locale]` כדי לתפוס את כל המקרים.
> - **`prefix-all`:** לכל כתובות ה-URL מתווספת קידומת שפה. ניתן להשתמש ב-`[locale]` רגיל אם אינכם צריכים לטפל בשורש בנפרד.
> - **`search-param` או `no-prefix`:** אין צורך בתיקיית locale. ה-locale מנוהל באמצעות פרמטרי חיפוש (search parameters) או עוגיות.

### קישורים בינלאומיים (Internationalized Links)

`<a href="/about">` מוביל קוראים צרפתים לדף באנגלית. בצע לוקליזציה לקישורים שלך לשפה הנוכחית עם `localizeHref`:

```astro fileName="src/components/LocalizedLink.astro"
---
import { localizeHref } from "intlayer";
import { useLocale } from "astro-intlayer";
import type { HTMLAttributes } from "astro/types";

type Props = HTMLAttributes<"a"> & { href: string };

const { href, ...attributes } = Astro.props;
const { locale } = useLocale();
---

<a href={localizeHref(href, locale)} {...attributes}><slot /></a>
```

קישורים חיצוניים, נתיבים יחסיים (`#faq`, `../`) וקבצים (`/logo.png`) נשארים ללא שינוי.

<Tabs group="localized-link">
  <Tab label="רכיב" value="component">

בתוך `<script>`, בצע לוקליזציה ליעד באותה דרך. עם הפונקציה הבאה, `localizedNavigate("/about")` מוביל אל `/fr/about`:

```ts fileName="src/scripts/localizedNavigate.ts"
import { navigate } from "astro:transitions/client";
import { getLocaleFromPath, localizeHref } from "intlayer";

export const localizedNavigate = (
  href: string,
  options?: Parameters<typeof navigate>[1]
) =>
  navigate(
    localizeHref(href, getLocaleFromPath(window.location.href)),
    options
  );
```

  </Tab>
  <Tab label="localize()" value="localize">

בתוך `<script>`, עטוף את `navigate` (`astro:transitions/client`) ב-`localize`: `localizedNavigate("/about")` מוביל אל `/fr/about`.

```ts fileName="src/scripts/localizedNavigate.ts"
import { navigate } from "astro:transitions/client";
import { localize } from "astro-intlayer/navigation";

export const localizedNavigate = localize(navigate);
```

- העבר `locale` כדי לנווט לשפה אחרת: `localize(navigate, { locale: "es" })("/about")` מוביל אל `/es/about`.

  </Tab>
  <Tab label="פלאגין" value="plugin">

האפשרות `navigation` מבצעת לוקליזציה לאלמנטי `<a>` של קבצי ה-`.astro` שלך ול-`navigate` (`astro:transitions/client`) בזמן ה-build, רק בקוד שלך: `<a href="/about">` מוביל אל `/fr/about`, בלי `LocalizedLink`.

```ts fileName="astro.config.ts"
import { intlayer } from "astro-intlayer";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [intlayer({ navigation: true })],
});
```

עם הפלאגין, הקישורים עוקבים אחר השפה הנוכחית. קישור לשפה אחרת, כמו בבורר שפה, מציין אותה עם `hreflang`: `<a href="/about" hreflang="es">` מוביל אל `/es/about`.

  </Tab>
</Tabs>

</Step>
<Step number={8} title="הוספת בורר שפות (Locale Switcher)">

כדי לאפשר למשתמשים לעבור בין שפות, תוכלו ליצור רכיב `LocaleSwitcher`. רכיב זה יציג רשימה של כל השפות הנתמכות ויקשר לאותו הדף בכל שפה.

```astro fileName="src/components/LocaleSwitcher.astro"
---
import { useLocale } from "astro-intlayer";
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";

const { locale, availableLocales } = useLocale();
const pathWithoutLocale = getPathWithoutLocale(Astro.url.pathname);
---

<nav aria-label="Languages">
  <ul>
    {
      availableLocales.map((localeItem) => (
        <li key={localeItem} class="p-1">
          <a
            href={getLocalizedUrl(pathWithoutLocale, localeItem)}
            hreflang={localeItem}
            data-locale={localeItem}
            aria-current={localeItem === locale ? "page" : undefined}
          >
            {getLocaleName(localeItem)}
          </a>
        </li>
      ))
    }
  </ul>
</nav>

<script>
  // בדפדפן, אותו ייבוא מתורגם למימוש צד הלקוח
  import { useLocale } from "astro-intlayer";
  import { getLocalizedUrl, type LocalesValues } from "intlayer";

  // שומר את הבחירה בעוגיית ה-locale, ולאחר מכן מנווט ל-URL המותאם לשפה
  const { setLocale } = useLocale({
    onLocaleChange: (newLocale) => {
      window.location.href = getLocalizedUrl(window.location.pathname, newLocale);
    },
  });

  const localeLinks = document.querySelectorAll("[data-locale]");

  localeLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const locale = link.getAttribute("data-locale") as LocalesValues;

      event.preventDefault();
      setLocale(locale);
    });
  });
</script>

<style>
  nav {
    display: flex;
    gap: 1rem;
  }
  ul {
    display: flex;
    list-style: none;
    padding: 0;
    margin: 0;
    gap: 0.5rem;
  }
  a[aria-current="page"] {
    font-weight: bold;
    text-decoration: underline;
  }
</style>
```

> **הערה על שמירת העדפה (Persistence):**
> הפונקציה `setLocale` מתוך `useLocale` בצד הלקוח שומרת את העדפת השפה של המשתמש בעוגייה (cookie). זה מאפשר ל-Intlayer לזכור את הבחירה ולהפנות את המשתמש אוטומטית לשפה המועדפת עליו בביקורים עתידיים: דפים המרונדרים לפי דרישה (adapter עם `output: 'server'` או `prerender = false`) מופנים על ידי ה-middleware של Intlayer לפני שליחת HTML כלשהו, בעוד שדפים שעברו prerender, המוגשים כקבצים סטטיים, מופנים באמצעות סקריפט קטן שהאינטגרציה מזריקה לכל דף. הגדירו את `routing.enableProxy` ל-`false` כדי לכבות את שניהם. במצב `astro dev`, העוגייה אינה משמשת כמקור להפניה מחדש אלא אם `routing.enableProxy` מוגדר ל-`true`, כך שעוגייה ישנה לא תשבש את הדפים שאתם עובדים עליהם.
>
> **תאימות בין שרת ללקוח:**
> `astro-intlayer` מתחבר להוקים של השרת ב-frontmatter (תוך קריאת `Astro.locals`) ולהוקים של הלקוח של `vanilla-intlayer` בבלוקי `<script>` ו-islands, עם אותם שמות ומבנה תוכן. `setLocale` ו-`onChange` פועלים רק בצד הלקוח. קראו ל-`installIntlayer()` שם פעם אחת כדי לאתחל את ה-store של הלקוח. `astro-intlayer/client` חושף את נקודת הכניסה של הלקוח באופן מפורש.

</Step>
<Step number={9} title="מפת אתר (Sitemap) ו-Robots.txt">

Intlayer מספק כלי עזר ליצירת מפות אתר וקובצי robots.txt מותאמים לשפות באופן דינמי.

#### מפת אתר (Sitemap)

Intlayer מגיע עם מחולל מפת אתר מובנה שיעזור לכם ליצור בקלות מפת אתר עבור האפליקציה שלכם. הוא מטפל בנתיבים מותאמים לשפות ומוסיף את המטא-דאטה הנדרש למנועי חיפוש.

> מפת האתר שנוצרת על ידי Intlayer תומכת במרחב השמות `xhtml:link` (הרחבות XML עבור Hreflang). בניגוד למחוללי מפות אתר רגילים שרק מפרטים כתובות URL גולמיות, Intlayer יוצר אוטומטית את הקישורים הדו-כיווניים הנדרשים בין כל גרסאות השפה של דף (לדוגמה, `/about`, `/about?lang=fr`, ו-`/about?lang=es`). הדבר מבטיח שמנועי חיפוש יאנדקסו ויגישו בצורה נכונה את גרסת השפה המתאימה לקהל היעד הנכון.

צרו את `src/pages/sitemap.xml.ts` כדי ליצור מפת אתר הכוללת את כל הנתיבים מותאמי השפה שלכם.

```typescript fileName="src/pages/sitemap.xml.ts"
import type { APIRoute } from "astro";
import { generateSitemap, type SitemapUrlEntry } from "intlayer";

const pathList: SitemapUrlEntry[] = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

export const GET: APIRoute = async ({ site }) => {
  const xmlOutput = generateSitemap(pathList, {
    siteUrl: "https://example.com",
  });

  return new Response(xmlOutput, {
    headers: { "Content-Type": "application/xml" },
  });
};
```

#### Robots.txt

צרו את `src/pages/robots.txt.ts` כדי לשלוט בסריקה של מנועי חיפוש.

```typescript fileName="src/pages/robots.txt.ts"
import type { APIRoute } from "astro";
import { getMultilingualUrls } from "intlayer";

const getAllMultilingualUrls = (urls: string[]) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)) as string[]);

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

export const GET: APIRoute = ({ site }) => {
  const robotsTxt = [
    "User-agent: *",
    "Allow: /",
    ...disallowedPaths.map((path) => `Disallow: ${path}`),
    "",
    `Sitemap: ${new URL("/sitemap.xml", site).href}`,
  ].join("\n");

  return new Response(robotsTxt, {
    headers: { "Content-Type": "text/plain" },
  });
};
```

</Step>
<Step number={10} title="המשיכו להשתמש ב-Framework המועדף עליכם">

המשיכו להשתמש ב-framework המועדף עליכם כדי לבנות את האפליקציה שלכם.

- [Intlayer עם React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_react.md)
- [Intlayer עם Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_vue.md)
- [Intlayer עם Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_svelte.md)
- [Intlayer עם Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_solid.md)
- [Intlayer עם Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_preact.md)
- [Intlayer עם Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_lit.md)
</Step>

<Step number={11} title="חילוץ תוכן הרכיבים שלכם" isOptional={true}>

אם יש לכם בסיס קוד קיים, המרה של אלפי קבצים עלולה לגזול זמן רב.

כדי להקל על תהליך זה, Intlayer מציע [מהדר (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) / [מחלץ (extractor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md) כדי להמיר את הרכיבים שלכם ולחלץ את התוכן.

- [מהדר (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [מחלץ (extractor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

כדי להגדיר זאת, תוכלו להוסיף מקטע `compiler` בקובץ `intlayer.config.ts` שלכם:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... שאר ההגדרות שלכם
  compiler: {
    /**
     * מציין אם יש להפעיל את המהדר.
     */
    enabled: true,

    /**
     * מציין אם יש לשמור את הרכיבים לאחר ההמרה.
     *
     * - אם `true`, המהדר ישכתב את קובץ הרכיב בדיסק. כך ההמרה תהיה קבועה, והמהדר ידלג על ההמרה בעיבוד הבא. בדרך זו, המהדר יכול להמיר את האפליקציה ולאחר מכן ניתן להסירו.
     *
     * - אם `false`, המהדר יזריק את קריאת הפונקציה `useIntlayer()` לתוך הקוד בפלט הבנייה בלבד, וישמור על בסיס הקוד המקורי ללא שינוי. ההמרה תבוצע בזיכרון בלבד.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract command'>

הריצו את המחלץ כדי להמיר את הרכיבים שלכם ולחלץ את התוכן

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
 <Tab value='Babel compiler'>

בנו את האפליקציה שלכם כדי להמיר את הרכיבים שלכם ולחלץ את התוכן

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

### הגדרת TypeScript

Intlayer משתמש בהרחבת מודולים (module augmentation) כדי ליהנות מיתרונות TypeScript ולהפוך את בסיס הקוד שלכם לחזק יותר.

<Columns>
  <Column>

![השלמה אוטומטית](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![שגיאת תרגום](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

וודאו שתצורת ה-TypeScript שלכם כוללת את הטיפוסים שנוצרו אוטומטית.

```json5 fileName="tsconfig.json"
{
  // ... הגדרות ה-TypeScript הקיימות שלכם
  include: [
    // ... הגדרות ה-TypeScript הקיימות שלכם
    ".intlayer/**/*.ts", // הכללת הטיפוסים שנוצרו אוטומטית
  ],
}
```

### הגדרת Git

מומלץ להתעלם מהקבצים שנוצרו על ידי Intlayer. זה מאפשר לכם להימנע מביצוע commit שלהם למאגר ה-Git שלכם.

לשם כך, תוכלו להוסיף את ההוראה הבאה לקובץ ה-`.gitignore` שלכם:

```bash
# התעלמות מהקבצים שנוצרו על ידי Intlayer
.intlayer
```

### הרחבת VS Code

כדי לשפר את חוויית הפיתוח שלכם עם Intlayer, תוכלו להתקין את **ההרחבה הרשמית של Intlayer ל-VS Code**.

- [התקנה מ-VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

הרחבה זו מספקת:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות תרגום.
- **זיהוי שגיאות בזמן אמת** עבור תרגומים חסרים.
- **תצוגה מקדימה מוטמעת (Inline previews)** של תוכן מתורגם.
- **פעולות מהירות (Quick actions)** ליצירה ועדכון פשוטים של תרגומים.

לפרטים נוספים על אופן השימוש בהרחבה, עיינו ב-[תיעוד הרחבת ה-VS Code של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md).

- [תיעוד הרחבת ה-VS Code של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

### הרחבה נוספת

להמשך, תוכלו להטמיע את [העורך החזותי (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) או להעביר את התוכן שלכם לניהול חיצוני באמצעות [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md).

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

## שאלות נפוצות

<FAQ>

<Question title="מהם הפתרונות השונים הזמינים לבינאום של אתר Astro?">

Astro מספקת אפשרות `i18n` ברמת הניתוב המטפלת בקידומות שפה והפניות מחדש, אך אינה מנהלת את התוכן עצמו, ולכן עדיין נדרשת שכבת הודעות:

- **ה-`i18n` המובנה של Astro** בתוספת מילוני JSON או TypeScript שנכתבו ידנית: אין תלויות חיצוניות, אך אין טיפוסיות (typing), אין כללי ריבוי (plural rules) ואין כלי עזר.
- **`i18next`** או **`vue-i18n` / `svelte-i18n`** בתוך islands: ספרייה מלאה לכל framework של island, כל אחת עם קטלוג נפרד משלה.
- **`Intlayer`**: שכבת תוכן אחת המשותפת לדפי Astro ולכל framework של island, מקומפלת בזמן הבנייה, בעלת טיפוסיות מלאה, עם תרגום באמצעות AI, עורך חזותי ו-Intlayer Studio.

היתרון הייחודי ל-Astro הוא שאותו מילון משרת הן דף `.astro` והן island של React, Vue, Svelte, Solid, Preact או Lit, במקום ספריית i18n נפרדת לכל סביבת ריצה של island. ראו [מדוע כדאי לבחור ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md).

- [מדוע כדאי לבחור ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)

</Question>
<Question title="בכמה מגדיל ה-i18n את גודל החבילה (bundle size) של Astro שלי?">

הרבה פחות מהגדרה מבוססת מרחבי שמות (namespaces), מכיוון שדף לעולם אינו מוריד קטלוג שאינו מרנדר. דפי Astro מרונדרים בזמן הבנייה, ולכן הם שולחים HTML מתורגם וללא מילון כלל; רק ה-islands מקבלים מילון. המהדר בזמן הבנייה מפענח את קריאות התוכן לערכים המדויקים שבהם הרכיב משתמש, ו-[מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md) מפצלים את השאר לפי שפה. בהשוואה לחלופות הנפוצות, Intlayer מקטין את גודל החבילה והדפים בעד 50%. ראו [אופטימיזציית חבילה (bundle optimization)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md) ואת [מבחן הביצועים (benchmark)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md).

- [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md)
- [אופטימיזציית חבילה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
- [מבחן ביצועים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

</Question>
<Question title="האם ניתן להגר מ-`i18next` או ממילון ידני מבלי לשכתב את הרכיבים שלי?">

במידה רבה, כן. פעלו לפי [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md) כדי להעביר את התוכן. ניתן גם להגר באופן הדרגתי: [תוסף סנכרון JSON (sync JSON plugin)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קטלוגי ה-JSON הקיימים שלכם כמקור האמת ומייצר מהם מילוני Intlayer, כך ששתי השכבות נשארות מסונכרנות בזמן שאתם מעבירים רכיבים בזה אחר זה.

- [מדריך הגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)
- [תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)

</Question>
<Question title="האם אוכל לשמור על קובצי תרגום ה-JSON הקיימים שלי?">

כן. [תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קובצי `/messages/{locale}/{namespace}.json` שלכם כמקור האמת ומפיק מהם מילוני Intlayer, בשני הכיוונים. [תוסף סנכרון PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md) מבצע את אותה פעולה עבור קטלוגי gettext, ו-[קבצים לפי שפה (per-locale files)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) מאפשרים לכם לפצל תוכן לפי שפה במקום לקבץ את כל השפות בקובץ אחד.

- [תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף סנכרון PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. הריצו את `npx intlayer extract` ו-Intlayer יקרא את הרכיבים שלכם, ישלוף את המחרוזות המוצגות למשתמש ויכתוב קובץ `.content` לצד כל רכיב, כך שתבדקו diff במקום להעתיק מחרוזות לקטלוג באופן ידני. שלב 11 במדריך זה מפרט את התהליך.

עבור צינור עבודה (pipeline) אוטומטי לחלוטין, [המהדר של Intlayer (Intlayer Compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) מבצע את אותה פעולה בזמן הבנייה: הוא סורק את קוד המקור של ה-JSX, TSX, Vue ו-Svelte שלכם בכל שינוי, מייצר את המילונים ושומר אותם מסונכרנים באמצעות החלפת מודולים חמה (HMR), כך שאין שום מפתחות לתחזק ידנית.

- [המהדר של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

ישנן שתי מגבלות שכדאי להכיר לפני הפעלת המהדר. הוא פועל באמצעות ניתוח סטטי (static analysis), ולכן מחרוזות שקיימות רק בזמן ריצה, כמו קודי שגיאה מ-API או שדות CMS, אינן נגישות עבורו. בנוסף, עליו להבדיל בין טקסט המוצג למשתמש לבין לוגיקת אפליקציה כגון `className="active"` או קוד סטטוס, מה שדורש מספר ביאורים (annotations) בבסיס קוד גדול. [פקודת החילוץ (extract command)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md) נמנעת משתיהן בכך שהיא משאירה אתכם בתהליך הבקרה.

- [פקודת חילוץ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

</Question>
<Question title="אילו כלי עורך וסוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: קפיצה ממפתח `useIntlayer` אל קובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת build, fill, test, push ו-pull מתוך לוח הפקודות (command palette) או מלשונית Intlayer ייעודית.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה רמת מודעות בכל עורך התומך ב-LSP, עם מעבר להגדרה (go to definition), מציאת כל המופעים (find all references), תצוגה מקדימה בריחוף (hover preview) של ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, ואזהרה כאשר מפתח אינו מוצהר בשום מקום. הוא גם מפענח קריאות של `i18next`, `react-i18next`, `next-intl` ו-`use-intl`, מה שעוזר בזמן ההגירה.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer ל-Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר AI עונה מתוך תיעוד עדכני במקום לנחש, ויכול להריץ פקודות כמו `intlayer fill` בעצמו.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: מיומנויות ממוקדות כמו `intlayer-config`, `intlayer-cli` ו-`intlayer-content`, בנוסף למיומנות ייעודית לכל framework, המלמדות סוכן AI את הגדרות הניתוב שלכם ואת טיפוסי צומתי התוכן (content node types).
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: הכלל `no-raw-text` מתריע על מחרוזות מקודדות (hardcoded), עם כללים נוספים עבור מפתחות מילון סטטיים ותוכן שאינו בשימוש.

</Question>
<Question title="האם Intlayer פועל בתוך Astro islands?">

כן. `astro-intlayer` מכסה את צד ה-`.astro`, ולכל framework של island יש קישור (binding) משלו, כך ש-island מקבל את ה-locale הפעיל מהדף במקום לפענח אותו מחדש. קיימים מדריכים ייעודיים עבור [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_react.md), [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_vue.md) ו-[Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_svelte.md), בין היתר.

- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_svelte.md)

</Question>
<Question title="האם התוכן המתורגם נשלח כ-HTML סטטי?">

כן. Astro מרנדר דפים בזמן הבנייה כברירת מחדל, ו-Intlayer מפענח את התוכן במהלך הרינדור הזה, כך שדפים מותאמים לשפה הם HTML סטטי לחלוטין. רק islands שצריכים להחליף שפה בזמן ריצה מקבלים מילון, ורק עבור השפה שהם מרנדרים.

</Question>
<Question title="כיצד להגדיר ניתוב מותאם שפה ובורר שפות?">

שלב 7 ושלב 8 במדריך זה מפרטים זאת. ההגדרה `routing.mode` קובעת האם שפת ברירת המחדל מקבלת קידומת (`"prefix-no-default"`), האם כל שפה מקבלת קידומת (`"prefix-all"`), או האם השפה מנוהלת מחוץ לנתיב (`"no-prefix"` או `"search-params"`). הפונקציה `getLocalizedUrl` משכתבת את הנתיב הנוכחי לשפת היעד כך שבורר השפות משאיר את הקורא באותו הדף.

</Question>
<Question title="כיצד ליצור מפת אתר מותאמת שפה ותגיות hreflang?">

שלב 9 מכסה את `sitemap.xml` ואת `robots.txt`. הפונקציה `getMultilingualUrls` בונה את החלופות (alternates) עבור כל שפה מוצהרת, כולל `x-default`, שבו משתמשים מנועי חיפוש כדי להגיש את גרסת השפה המתאימה של הדף.

</Question>
<Question title="כיצד לתרגם אתר Astro באופן אוטומטי באמצעות AI?">

הריצו את `npx intlayer fill`. פקודה זו משלימה תרגומים חסרים באמצעות ה-LLM לבחירתכם, תוך שימוש בספק ובמפתח ה-API שלכם, והדגל `--git-diff` מגביל את ההרצה רק לתוכן שהשתנה ב-branch. ראו [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md) ו-[אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md).

- [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Question>
<Question title="האם Intlayer תומך בריבוי (plurals), מגדר ותוכן Markdown?">

כן: [צורות ריבוי (plural forms)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md), [תוכן מבוסס מגדר (gender-based content)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md), תנאים, [שילוב ערכים (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md) ו-[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md), דבר הנוח במיוחד ב-Astro עבור דפי תוכן ארוכים. [מעצבים (Formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md) מטפלים במספרים, תאריכים ומטבעות.

- [צורות ריבוי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- [שילוב ערכים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [מעצבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md)

</Question>
<Question title="כיצד מתרגמים יכולים לערוך את התוכן מבלי לגעת בקוד?">

באמצעות [העורך החזותי (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md), הפועל על התשתית שלכם ומאפשר לכל אדם לערוך טקסט ישירות באפליקציה הפועלת, או [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md), שמנהל תוכן חיצונית כך שניתן לשנותו ללא צורך ב-deployment.

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Question>
<Question title="האם Intlayer חינמי ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל שימוש מסחרי. ה-Studio המנוהל (hosted) הוא שירות אופציונלי בתשלום שניתן גם [לאחסנו באופן עצמאי (self-hosted)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [אחסון עצמאי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>

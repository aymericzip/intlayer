---
createdAt: 2025-04-18
updatedAt: 2026-12-23
priority: 9
title: "בינאום Analog (i18n), מדריך מלא לתרגום האפליקציה שלך"
description: "הגדרת Intlayer ב-Analog: תוכן בעל טיפוסיות (typed) לכל רכיב, זיהוי והחלפת שפה, וניתוב מתורגם עבור Angular עם Vite."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - Analog
  - Angular
  - JavaScript
slugs:
  - doc
  - environment
  - analog
applicationTemplate: https://github.com/aymericzip/intlayer-analog-template
applicationShowcase: https://analog.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "שימוש בכללי תוכן במקום `contentDir` ו-`compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "עדכון השימוש ב-API של useIntlayer ב-Solid לגישה ישירה למאפיינים"
  - version: 8.0.4
    date: 2026-01-26
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תרגום אפליקציית Analog (Angular) באמצעות Intlayer

<Tabs defaultTab="code">
  <Tab label="קוד" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-analog-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - כיצד לבצע בינאום לאפליקציה שלכם באמצעות Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="דמו" value="demo">

<iframe
  src="https://analog.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-analog-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## תוכן עניינים

<TOC/>

## למה לבחור ב-Intlayer על פני חלופות?

מה Intlayer עושה אחרת מ-`ngx-translate` ומ-`angular-l10n`:

<AccordionGroup>
<Accordion header="כיסוי מלא ל-Analog">

Intlayer מותאם לעבודה מושלמת עם Analog ומציע **ניתוב רב-לשוני (multilingual routing)**, **תמיכה ב-SSR**, וכל התכונות הנדרשות להרחבת הבינאום (i18n) באפליקציות גדולות.

</Accordion>
<Accordion header="גודל החבילה (Bundle size)">

התוכן מוצהר לכל רכיב בנפרד ולא בקובץ JSON גדול אחד לכל שפה, ו-`build.purge` מסיר מה-builds של production את השדות שהקוד שלכם לעולם לא קורא.

</Accordion>
<Accordion header="תחזוקתיות">

הגדרת התוכן בצמוד לרכיבים **מפשטת את התחזוקה** באפליקציות בקנה מידה גדול. ניתן לשכפל או למחוק תיקיית תכונה (feature folder) אחת מבלי הנטל המנטלי של בדיקת כל בסיס הקוד של התוכן. בנוסף, Intlayer הוא **בעל טיפוסיות מלאה (fully typed)** כדי להבטיח את דיוק התוכן שלכם.

</Accordion>
<Accordion header="סוכני AI">

הצמדת תוכן לרכיבים **מצמצמת את ההקשר (context) הנדרש** על ידי מודלי שפה גדולים (LLMs). כמו כן, Intlayer מגיע עם חבילת כלים כגון **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)** ו-**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**, כדי להפוך את חוויית המפתח (DX) לחלקה אף יותר עבור סוכני AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

`intlayer fill` מתרגם את התוכן החסר, גם ב-CI/CD, עם ה-LLM שתבחרו: משלמים רק לספק ה-AI שלכם. המהדר מחלץ את הטקסט מהרכיבים, ו-Intlayer Studio מתרגם ברקע:

- [פלטפורמת אינטרנט](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

חיבור קובצי JSON עצומים לרכיבים עלול לגרום לבעיות ביצועים ותגובתיות (reactivity). Intlayer מבצע אופטימיזציה לטעינת התוכן שלכם בזמן הבנייה (build time).

</Accordion>
<Accordion header="הרחבה וניהול ללא מתכנתים">

יותר מסתם פתרון i18n,‏ Intlayer מספק **[עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) באחסון עצמי** ו-**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** שיעזרו לכם לנהל את התוכן הרב-לשוני שלכם ב**זמן אמת**, מה שהופך את שיתוף הפעולה עם מתרגמים, כותבי תוכן וחברי צוות אחרים לחלק ופשוט. ניתן לאחסן תוכן באופן מקומי ו/או מרחוק.

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## מדריך שלב אחר שלב להגדרת Intlayer באפליקציית Analog

ראו את [תבנית האפליקציה](https://github.com/aymericzip/intlayer-analog-template) ב-GitHub.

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
npm install intlayer angular-intlayer vite-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer vite-intlayer
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer vite-intlayer
```

```bash packageManager="bun"
bun add intlayer angular-intlayer vite-intlayer
```

- **intlayer**

  חבילת הליבה המספקת כלי בינאום לניהול תצורה, תרגום, [הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md), טרנספילציה ו-[פקודות CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

- **angular-intlayer**
  החבילה המשלבת את Intlayer באפליקציית Angular. היא מספקת ספקי הקשר (context providers) והוקים עבור בינאום ב-Angular.

- **vite-intlayer**
  החבילה המשלבת את Intlayer ב-Vite. היא מספקת פלאגין לטיפול בקובצי הצהרת תוכן ומגדירה aliases לביצועים מיטביים.

</Step>
<Step number={3} title="הגדרת הפרויקט שלכם">

### ארכיטקטורה

בארכיטקטורה זו, `angular-intlayer` מספקת את `provideIntlayer()`, שנרשמת ב-`src/app/app.config.ts` כך שכל רכיב וכל דף מבוסס קובץ יכול לקרוא את התוכן שלו באמצעות הסיגנל `useIntlayer`. אפליקציית Analog מבוססת על Vite, ולכן הפלאגין `intlayer()` מתוך `vite-intlayer` מתווסף לצד `analog()` ב-`vite.config.ts` כדי לעקוב ולבנות מחדש את הצהרות התוכן שלכם ולהפעיל את פרוקסי השפות. הצהרות התוכן ממוקמות לצד רכיבים ודפים ב-`src/app/`.

```bash
.
├── src
│   ├── app
│   │   ├── pages
│   │   │   └── index.page.ts         # מסלול מבוסס קבצים המשתמש ב-useIntlayer
│   │   ├── app.config.ts             # הגדרות אפליקציה עם provideIntlayer()
│   │   ├── app.content.ts            # הצהרת תוכן של האפליקציה
│   │   └── locale-switcher.component.ts
│   └── main.ts
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts                    # פלאגינים ל-Vite: analog() ו-intlayer()
```

### קובץ תצורה

צרו קובץ תצורה כדי להגדיר את השפות של האפליקציה שלכם:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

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
};

export default config;
```

> באמצעות קובץ תצורה זה, תוכלו להגדיר כתובות URL מקומיות, ניתוב מחדש באמצעות middleware, שמות עוגיות (cookies), מיקום וסיומות של הצהרות התוכן שלכם, ביטול יומני רישום (logs) של Intlayer במסוף, ועוד. לרשימה מלאה של הפרמטרים הזמינים, עיינו ב-[תיעוד התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [תיעוד התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Step>
<Step number={4} title="שילוב Intlayer בתצורת Vite שלכם">

כדי לשלב את Intlayer עם Analog, עליכם להשתמש בפלאגין `vite-intlayer`.

עדכנו את קובץ ה-`vite.config.ts` שלכם:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import analog from "@analogjs/platform";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  plugins: [
    analog(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
}));
```

> הפלאגין `intlayer()` מגדיר את Vite עם Intlayer. הוא מטפל בקובצי הצהרת תוכן ומגדיר aliases לביצועים מיטביים.

</Step>
<Step number={5} title="הצהרת התוכן שלכם">

צרו ונהלו את הצהרות התוכן שלכם כדי לאחסן תרגומים:

```tsx fileName="src/app/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    congratulations: t({
      en: "Congratulations! Your app is running. 🎉",
      fr: "Félicitations! Votre application est en cours d'exécution. 🎉",
      es: "¡Felicidades! Tu aplicación está en ejecución. 🎉",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> ניתן להגדיר הצהרות תוכן בכל מקום באפליקציה: כל קבצי `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` בפרויקט נקראים. כדי להגביל היכן מחפשים אותם, השתמשו ב[כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md).

> לפרטים נוספים, עיינו ב-[תיעוד הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md).

- [תיעוד הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

</Step>
<Step number={6} title="שימוש ב-Intlayer בקוד שלכם">

כדי להשתמש בתכונות הבינאום של Intlayer בכל רחבי אפליקציית ה-Analog שלכם, עליכם לרשום את ה-provider של Intlayer בתצורת האפליקציה.

```typescript fileName="src/app/app.config.ts"
import { ApplicationConfig } from "@angular/core";
import { provideIntlayer } from "angular-intlayer";

export const appConfig: ApplicationConfig = {
  providers: [
    provideIntlayer(), // הוסף כאן את ה-provider של Intlayer
  ],
};
```

לאחר מכן, תוכלו להשתמש בפונקציה `useIntlayer` בכל רכיב.

```typescript fileName="src/app/pages/index.page.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  standalone: true,
  template: `
    <div class="content">
      <h1>{{ content().title }}</h1>
      <p>{{ content().congratulations }}</p>
    </div>
  `,
})
export default class HomeComponent {
  content = useIntlayer("app");
}
```

התוכן של Intlayer מוחזר כ-`Signal`, כך שניגשים לערכים על ידי קריאה לסיגנל: `content().title`.

</Step>
<Step number={7} title="החלפת שפת התוכן שלכם" isOptional={true}>

כדי להחליף שפה, קראו ל-`setLocale` מתוך `useLocale`: התוכן מתעדכן בהתאם ל-locale.

צרו רכיב להחלפה בין שפות:

```typescript fileName="src/app/locale-switcher.component.ts"
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { useLocale } from "angular-intlayer";

@Component({
  selector: "app-locale-switcher",
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="locale-switcher">
      <select
        [value]="locale()"
        (change)="setLocale($any($event.target).value)"
      >
        @for (loc of availableLocales; track loc) {
          <option [value]="loc">{{ loc }}</option>
        }
      </select>
    </div>
  `,
})
export class LocaleSwitcherComponent {
  localeCtx = useLocale();

  locale = this.localeCtx.locale;
  availableLocales = this.localeCtx.availableLocales;
  setLocale = this.localeCtx.setLocale;
}
```

לאחר מכן, השתמשו ברכיב זה בדפים שלכם:

```typescript fileName="src/app/pages/index.page.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";
import { LocaleSwitcherComponent } from "../locale-switcher.component";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [LocaleSwitcherComponent],
  template: `
    <app-locale-switcher></app-locale-switcher>
    <div class="content">
      <h1>{{ content().title }}</h1>
      <p>{{ content().congratulations }}</p>
    </div>
  `,
})
export default class HomeComponent {
  content = useIntlayer("app");
}
```

</Step>

</Steps>

### הגדרת TypeScript

Intlayer עושה שימוש ב-module augmentation כדי להפיק תועלת מ-TypeScript ולהפוך את בסיס הקוד שלכם לחזק יותר.

<Columns>
  <Column>

![Autocompletion](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Translation error](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

וודאו שתצורת ה-TypeScript שלכם כוללת את הטיפוסים שנוצרו אוטומטית.

```json5 fileName="tsconfig.json"
{
  // ... הגדרות ה-TypeScript הקיימות שלכם
  "include": [
    // ... הגדרות ה-TypeScript הקיימות שלכם
    ".intlayer/**/*.ts", // כלול את הטיפוסים שנוצרו אוטומטית
  ],
}
```

### הגדרת Git

מומלץ להתעלם מהקבצים שנוצרו על ידי Intlayer.

לשם כך, תוכלו להוסיף את ההוראה הבאה לקובץ ה-`.gitignore` שלכם:

```bash
# התעלמות מקבצים שנוצרו על ידי Intlayer
.intlayer
```

### תוסף ל-VS Code

התקינו את **תוסף Intlayer הרשמי ל-VS Code**:

- [התקנה מ-VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

תוסף זה מספק:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות תרגום.
- **זיהוי שגיאות בזמן אמת** עבור תרגומים חסרים.
- **תצוגה מקדימה מוטמעת (Inline previews)** של תוכן מתורגם.
- **פעולות מהירות (Quick actions)** ליצירה ועדכון קלים של תרגומים.

![לחיצה על F12 על useIntlayer ב-Home.tsx פותחת את קובץ התוכן home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

לפרטים נוספים על אופן השימוש בתוסף, עיינו ב-[תיעוד תוסף Intlayer ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md).

- [תיעוד תוסף Intlayer ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

### להעמיק עוד

כדי להתקדם הלאה, תוכלו להטמיע את [העורך החזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) או להעביר את התוכן שלכם לניהול חיצוני באמצעות [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md).

![עורך חזותי: טקסט שנבחר באפליקציה, עם הערכים שלו באנגלית, בצרפתית ובספרדית בפאנל צדדי](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

## שאלות נפוצות

<FAQ>

<Question title="מהם הפתרונות השונים הזמינים לבינאום אפליקציית Analog?">

אפליקציית Analog היא מטה-פריימוורק (meta framework) של Angular הבנוי על גבי Vite, כך שהיא יורשת את האפשרויות של Angular ומוסיפה עליהן את אלו של Vite:

- **`@angular/localize`**: חילוץ XLIFF עם גרסת בנייה נפרדת לכל שפה, דבר שאינו משתלב היטב עם נתב מבוסס קבצים ורינדור שרת.
- **`ngx-translate`** ו-**`Transloco`**: קטלוגי JSON בזמן ריצה דרך שירות, ללא אינטגרציה עם הניתוב של Analog או רינדור צד השרת.
- **`Intlayer`**: הפתרון המתקדם ביותר. תוכן מוגדר בכל מקום בבסיס הקוד שלכם ([לצד כל רכיב או בצורה מרוכזת](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)) ומקומפל על ידי פלאגין Vite בזמן בנייה, בעל טיפוסיות מלאה, עם החלפת שפה בזמן ריצה, תרגום AI, עורך חזותי ו-Intlayer Studio.

ראו [למה כדאי להשתמש ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md) ואת [מדריך Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_angular_21.md) עבור ה-APIs הספציפיים ל-Angular.

- [למה כדאי להשתמש ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)
- [מדריך Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_angular_21.md)

</Question>
<Question title="בכמה i18n מגדיל את גודל ה-bundle שלי ב-Analog?">

הרבה פחות מאשר בהגדרה מבוססת namespaces: דף לעולם לא מוריד קטלוג שהוא לא מרנדר, ו-markup שמרונדר בשרת פותר את התוכן שלו בשרת. בזמן ה-build, תוסף ה-Vite משכתב את הקריאות ל-`useIntlayer` כך שייובאו רק המילונים שהקומפוננטה משתמשת בהם, ו-`build.purge: true` מסיר את השדות שהקוד שלך לעולם לא קורא. עם `importMode: 'dynamic'` כל שפה נטענת בנפרד, גם ב[מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md). ראו [אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md) ואת ה-[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md).

- [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md)
- [אופטימיזציית חבילה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

</Question>
<Question title="האם ניתן להגר מ-`ngx-translate`, מ-`Transloco` או מ-`@angular/localize` מבלי לשכתב את התבניות שלי?">

במידה רבה, כן. עקבו אחר [מדריך ההגירה מ-ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/ngx-translate.md) או [מדריך ההגירה מ-Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/transloco.md) כדי להעביר את התוכן. ניתן גם להגר בהדרגה: [תוסף sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קטלוגי ה-JSON הקיימים שלכם כמקור האמת ומייצר מהם מילוני Intlayer, כך ששתי השכבות נשארות מסונכרנות בזמן שאתם מעבירים תבניות אחת בכל פעם.

- [מדריך ההגירה מ-ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/ngx-translate.md)
- [מדריך ההגירה מ-Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/transloco.md)
- [תוסף sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)

</Question>
<Question title="האם אוכל לשמור על קובצי תרגום ה-JSON הקיימים שלי?">

כן. [תוסף sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קובצי ה-`/messages/{locale}/{namespace}.json` שלכם כמקור האמת ומייצר מהם מילוני Intlayer, בשני הכיוונים. [תוסף sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md) עושה את אותו הדבר עבור קטלוגי gettext, ו-[קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) מאפשרים לכם לפצל תוכן לפי שפה במקום לקבץ את כל השפות בקובץ אחד.

- [תוסף sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. הריצו `npx intlayer extract` ו-Intlayer יקרא את קובצי המקור שלכם, יחלץ את המחרוזות המוצגות למשתמש ויכתוב קובץ `.content` לצד כל אחד מהם, כך שתוכלו לבדוק diff במקום להעתיק מחרוזות לקטלוג אחת בכל פעם. ראו את [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md).

- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

עבור pipeline אוטומטי לחלוטין, [הקומפיילר של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) עושה את אותו הדבר בזמן הבנייה על קוד מקור של JSX, TSX, Vue ו-Svelte, ומייצר את המילונים בכל שינוי כך שאין צורך לתחזק מפתחות ידנית. הוא פועל באמצעות ניתוח סטטי (static analysis), כך שמחרוזות שקיימות רק בזמן ריצה אינן נכללות, והוא זקוק למספר הערות (annotations) קצרות כדי להבחין בין טקסט המוצג למשתמש לבין לוגיקת האפליקציה.

- [קומפיילר של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

</Question>
<Question title="אילו כלי עריכה וסוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: קפיצה ישירה ממפתח `useIntlayer` לקובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת פקודות build, fill, test, push ו-pull מלוח הפקודות או מלשונית Intlayer ייעודית.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה מודעות בכל עורך שתומך ב-LSP, עם מעבר להגדרה (go to definition), מציאת כל ההפניות (find all references), תצוגה מקדימה בריחוף (hover preview) של ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, ואזהרה כאשר מפתח אינו מוצהר בשום מקום. הוא גם מפענח קריאות של `i18next`, `react-i18next`, `next-intl` ו-`use-intl`, מה שעוזר במהלך ההגירה.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer ל-Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר AI עונה מתוך התיעוד העדכני במקום לנחש, ויכול להריץ פקודות כמו `intlayer fill` בעצמו.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: מיומנויות ממוקדות כגון `intlayer-config`, `intlayer-cli` ו-`intlayer-content`, בתוספת מיומנות ייעודית לכל framework, המלמדות את הסוכן על הגדרת הניתוב וסוגי צמתי התוכן שלכם.
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: כלל `no-raw-text` מסמן מחרוזות מקודדות (hardcoded), עם כללים נוספים למפתחות מילון סטטיים ותוכן שאינו בשימוש.

</Question>
<Question title="האם אני צריך build אחד לכל שפה?">

לא. זה המודל של `@angular/localize`, שבו מהודר ונפרס bundle לכל שפה. עם Intlayer, build יחיד משרת את כל השפות המוצהרות. השפה נקבעת בזמן ריצה מה-cookie השמור או מה-locale שאתם מעבירים ל-`setLocale`. בשרת הפיתוח של Vite, ה-proxy של Intlayer קורא גם את ה-URL ואת ה-header `Accept-Language`.

</Question>
<Question title="האם Intlayer תומך ב-Angular signals וברכיבי standalone?">

כן. תוכן נחשף באמצעות סיגנלים, כך שתבנית מתרנדרת מחדש בעת שינוי שפה ללא טעינה מחדש של הדף, וה-provider נרשם כמו כל provider עצמאי אחר.

</Question>
<Question title="כיצד אני מחליף שפה בזמן ריצה?">

שלב 7 מכסה זאת. הפונקציה `useLocale` חושפת את השפה הפעילה, השפות המוצהרות ופונקציית עדכון (setter) ששומרת את הבחירה, ו-`getLocalizedUrl` משכתבת את הנתיב הנוכחי כך שהמשתמש נשאר באותו מסלול לאחר ההחלפה.

</Question>
<Question title="האם זה עובד עם רינדור צד שרת של Analog ועם Vite?">

כן. תוסף ה-Vite `intlayer()` מהדר את התוכן שלכם ועוקב אחריו בזמן הפיתוח. כדי שתגובת ה-HTML הראשונה תהיה בשפה הנכונה, העבירו את ה-locale של הנתיב ל-`setLocale` בזמן הרינדור בשרת: לכל רינדור יש מצב locale משלו. נתיבים שעברו prerender פותרים את התוכן שלהם בזמן ה-build.

</Question>
<Question title="כיצד אוכל לתרגם את האפליקציה באופן אוטומטי באמצעות AI?">

הריצו `npx intlayer fill`. הפקודה משלימה תרגומים חסרים באמצעות ה-LLM לבחירתכם, תוך שימוש בספק ובמפתח ה-API שלכם, והדגל `--git-diff` מגביל את ההרצה לתוכן שהשתנה בענף בלבד. עיינו ב-[פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md) וב-[אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md).

- [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Question>
<Question title="האם Intlayer תומך בריבוי (plurals), מגדר וטקסט עשיר?">

כן: [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md), [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md), תנאים, [הזרקות (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md) ו-[מעצבים (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md) למספרים, תאריכים ומטבעות.

- [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- [הזרקות (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [מעצבים (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md)

</Question>
<Question title="כיצד אוכל לתפוס תרגומים חסרים לפני פריסה לייצור?">

הריצו `npx intlayer test` ב-CI. הבנייה תיכשל כאשר חסר תוכן עבור שפה מוצהרת כלשהי. [תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md) מדווח על אותן שגיאות תוך כדי הקלדה. עיינו ב-[בדיקת התוכן שלכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/testing.md).

- [תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [בדיקת התוכן שלכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/testing.md)

</Question>
<Question title="כיצד מתרגמים יכולים לערוך את התוכן מבלי לגעת בקוד?">

באמצעות [העורך החזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md), הפועל על התשתית שלכם ומאפשר לכל אחד לערוך טקסט ישירות באפליקציה הפועלת, או [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md), המוציא את התוכן לניהול חיצוני כך שניתן לשנותו ללא צורך בפריסה (deployment) מחדש.

- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Question>
<Question title="האם Intlayer חינמי ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל שימוש מסחרי. ה-Studio המאוחסן הוא שירות אופציונלי בתשלום שניתן גם [לאחסנו באופן עצמאי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [אחסון עצמאי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>

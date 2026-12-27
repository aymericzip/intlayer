---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "מעבר מ-ngx-translate ל-Intlayer"
description: "העבירו אפליקציית Angular מ-ngx-translate ל-Intlayer שלב אחר שלב. ה-pipe ‏translate, הדירקטיבה translate ו-TranslateService ממשיכים לעבוד עם ה-compat adapter ‏@intlayer/ngx-translate."
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "החלפת ה-custom esbuild builder ב-builders של angular-intlayer"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# מעבר מ-ngx-translate ל-Intlayer

## למה לעבור מ-ngx-translate ל-Intlayer?

<AccordionGroup>
<Accordion header="ללא HTTP loader">

ngx-translate מורידה קובצי locale בזמן ריצה דרך `TranslateHttpLoader`, מה שמעכב את הרינדור הראשון. Intlayer מקמפלת את המילונים בזמן ה-build, כך שהתרגומים זמינים מיד.

</Accordion>
<Accordion header="תחזוקתיות">

עם `useIntlayer`, המפתחות **מוגדרים בטיפוסים** לפי המילונים שלכם: מפתח לא תקין נכשל בזמן ה-build. ה-pipe וה-service של ה-compat מקבלים מפתחות כמחרוזות רגילות. התוכן יכול לשבת ליד הקומפוננטות שמשתמשות בו.

</Accordion>
<Accordion header="סוכן AI">

תוכן שיושב ליד הקומפוננטות **מקטין את ההקשר הנדרש** ל-LLM. Intlayer מספקת **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)** ו-**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**.

</Accordion>
<Accordion header="אוטומציה">

תרגמו הודעות חסרות ב-pipeline של CI/CD עם ה-LLM שתבחרו, או ברקע דרך [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md).

</Accordion>
<Accordion header="התרחבות עם אנשים שאינם מפתחים">

Intlayer מספקת **[עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)** באירוח עצמי ו-**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** כדי שמתרגמים וכותבי תוכן יערכו תוכן בזמן אמת.

</Accordion>
</AccordionGroup>

> כדי להבין מאיפה הגיעו הספריות האלה, קראו את [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md).

## אסטרטגיות מעבר

1. **Compat adapter (מומלץ לאפליקציות קיימות)**: התקינו את `@intlayer/ngx-translate`. הוא חושף את אותו API של `@ngx-translate/core` (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) ומגיש את ההודעות מתוך המילונים של Intlayer. התבניות שלכם נשארות ללא שינוי.
2. **מעבר מלא**: החליפו בהדרגה את קריאות ngx-translate ב-`useIntlayer` מתוך `angular-intlayer` ובקובצי `.content.ts` לצד הקומפוננטות.

## תוכן העניינים

<TOC/>

## מעבר מהיר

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

היא מזהה את `@ngx-translate/core` ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאם `@intlayer/ngx-translate`
- מעבירה את `@ngx-translate/core` ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות הקיימים שלכם
- מפנה את ה-targets `build`, `serve` ו-`test` ב-`angular.json` ל-builders של Intlayer, עם התוסף של ngx-translate
- לא נוגעת ב-routes, ב-providers וב-layouts שלכם

עם `--interactive`, אפשר גם להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה.

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלבים 2 עד 4 כבר בוצעו: בדקו את הקבצים שנוצרו, ואז המשיכו לשלב 5.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את חבילות Intlayer ואת מתאם התאימות:

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> השאירו את `@ngx-translate/core` מותקן: הוא מספק את טיפוסי TypeScript. אפשר להסיר את `@ngx-translate/http-loader`.

</Step>
<Step number={3} title="הגדרת Intlayer">

הפנו כלל תוכן לקבצי התרגום הקיימים שלכם. עם קובץ אחד לכל namespace (`src/i18n/en/home.json`), כל קובץ הופך למילון:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `'home.title' | translate` מפוענח לשדה `title` של המילון `home`. אם אתם משתמשים בקובץ יחיד לכל locale ‏(`src/assets/i18n/en.json`) עם מפתחות מקוננים, השתמשו במקום זאת ב-``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` ו-`splitKeys: true`: כל מפתח ברמה העליונה הופך למילון.

</Step>
<Step number={4} title="הגדרת התוסף של ngx-translate">

התוסף מריץ את ה-build של Intlayer ומפנה את `@ngx-translate/core` אל `@intlayer/ngx-translate`, בלי שינוי בקובצי המקור.

<Tabs>

<Tab label="ה-builders של Intlayer" value="intlayer-builders">

ב-`angular.json`, הפנו את ה-targets `build`, `serve` ו-`test` ל-builders של Intlayer, וטענו את התוסף של ngx-translate דרך האפשרות `plugins`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

</Tab>

<Tab label="custom esbuild builder" value="custom-esbuild">

כבר משתמשים ב-custom esbuild builder (`@angular-builders/custom-esbuild`, Nx)? השאירו אותו והוסיפו את התוסף לתוספי ה-esbuild שלו:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

לאחר מכן ציינו את הקובץ הזה ב-target `build` של `angular.json`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

ה-builder `angular-intlayer:unit-test` קורא את התוספים של ה-target `build`, ו-`ng test --watch=false` מסתיים כשהבדיקות מסתיימות.

</Tab>

<Tab label="Vite (Analog)" value="vite">

הוסיפו את תוסף ה-Vite לצד `analog()` ב-`vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

הוא מקבל את אותן אפשרויות כמו התוסף `intlayer()` של `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="הסרת ה-HTTP loader">

השאירו את `provideTranslateService()`, אבל הסירו את האפשרות `loader`: ההודעות מגיעות מהמילונים של Intlayer.

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> אפשר להסיר את `TranslateHttpLoader` ואת `@ngx-translate/http-loader`.

</Step>
</Steps>

התבניות והשירותים שלכם ממשיכים לעבוד ללא שינוי:

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## מעבר מלא

<Steps>
<Step number={6} title="שינוי שם מפורש של imports (אופציונלי)" isOptional={true}>

תוסף ה-esbuild כבר מטפל ב-aliases. כדי להפוך את התלות למפורשת:

| לפני                                                            | אחרי                                                                |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="העברת התוכן לקובצי .content.ts" isOptional={true}>

קומפוננטות חדשות יכולות להשתמש בתוכן נייטיב של Intlayer לצד קריאות ngx-translate קיימות. רשמו את `provideIntlayer()` מתוך `angular-intlayer` לצד `provideTranslateService()` ב-`app.config.ts`, ואז:

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
```

</Step>
<Step number={8} title="הפעלת תרגום מבוסס AI" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

התרגומים שהושלמו נכתבים בחזרה לקובצי ה-JSON שלכם. להגדרת ה-AI עיינו ב[תיעוד ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

</Step>
</Steps>

## מה אפשר למחוק אחרי המעבר

| קובץ / תבנית                                | למה כבר לא נחוץ                         |
| ------------------------------------------- | --------------------------------------- |
| `TranslateHttpLoader` / loaders מותאמים     | Intlayer מקמפלת וטוענת את המילונים.     |
| `@ngx-translate/http-loader`                | אין עוד הורדה של קובצי תרגום בזמן ריצה. |
| `provideHttpClient()` (אם משמש רק לתרגומים) | מאותה סיבה.                             |

## הגדרת TypeScript

כללו את הטיפוסים שנוצרו ב-`tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## הגדרת Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## שאלות נפוצות

<FAQ>

<Question title="למה אפליקציית Angular שלי עדיין מציגה תרגומים ישנים אחרי המעבר מ-ngx-translate?">

חפשו `loader` שנשאר ב-`provideTranslateService()`. loader שאתם משאירים עדיין רץ, והתרגומים שלו קודמים למילוני Intlayer. הסירו את האפשרות `loader` ואת `TranslateHttpLoader`, כדי שהקבצים שה-content rule שלכם קורא יהיו המקור היחיד.

</Question>

<Question title="האם צריך להחליף את ה-builder של Angular כדי לעבור מ-ngx-translate?">

עם ה-builders הסטנדרטיים של `@angular/build`, כן: עברו ל-builders של `angular-intlayer` והעבירו את `@intlayer/ngx-translate/esbuild` ב-`plugins`. builder מותאם אישית של esbuild יכול להישאר, רק מוסיפים אליו את התוסף. Analog והגדרות Vite אחרות משתמשים ב-`ngxTranslate()` במקום זאת.

</Question>

</FAQ>

## Go Further

- [ngx-translate compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/ngx-translate.md)
- [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md)
- [Intlayer עם Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_angular_21.md)
- [העורך הוויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)

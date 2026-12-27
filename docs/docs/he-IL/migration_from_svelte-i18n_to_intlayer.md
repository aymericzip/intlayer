---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "מעבר מ-svelte-i18n ל-Intlayer"
description: "העבירו אפליקציית Svelte או SvelteKit מ-svelte-i18n ל-Intlayer שלב אחר שלב. ה-stores ‏$_, ‏$date ו-$number ממשיכים לעבוד עם ה-compat adapter ‏@intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# מעבר מ-svelte-i18n ל-Intlayer

## למה לעבור מ-svelte-i18n ל-Intlayer?

<AccordionGroup>
<Accordion header="גודל ה-bundle">

Intlayer שולח רק את המילונים שכל עמוד משתמש בהם, לא קובצי locale שלמים. הספרייה הנייטיבית `svelte-intlayer` שוקלת **3.8 KiB** ב-gzip, לעומת 16.6 KiB של `svelte-i18n`. באותה אפליקציה של 10 עמודים ב-10 שפות, עמוד מוריד **42.7 KB** של JavaScript במקום 55.9 KB בטעינה דינמית מפוצלת, ו-62.2 KB במקום 106.3 KB בטעינה סטטית ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md)). הנתונים מודדים את `svelte-intlayer` הנייטיבי, לא את ה-compat adapter.

![גודל הספרייה כפי שנמדד על Svelte, ב-gzip: ‏3.8 KiB עבור svelte-intlayer, ‏16.6 KiB עבור svelte-i18n, ‏1.8 KiB עבור paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="תחזוקתיות">

המילונים **מוגדרי טיפוסים**: עם `useIntlayer`, מפתח או שדה שגוי הוא שגיאת TypeScript. מזהי `$_` נשארים מחרוזות רגילות. אפשר למקם את התוכן לצד הקומפוננטות שמשתמשות בו.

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

1. **Compat adapter (מומלץ לאפליקציות קיימות)**: התקינו את `@intlayer/svelte-i18n`. הוא חושף את אותו API של `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) ומגיש את ההודעות מתוך המילונים של Intlayer. ICU MessageFormat עובד כמו קודם.
2. **מעבר מלא**: החליפו בהדרגה את ה-stores של svelte-i18n ב-`useIntlayer` מתוך `svelte-intlayer` ובקובצי `.content.ts` לצד הקומפוננטות.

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

היא מזהה את `svelte-i18n` ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאם `@intlayer/svelte-i18n`
- מעבירה את `svelte-i18n` ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות הקיימים שלכם
- מוסיפה את `svelteI18n()` ל-`vite.config.ts`
- לא נוגעת ב-routes, ב-providers וב-layouts שלכם

עם `--interactive`, אפשר גם להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה. לכל האפשרויות ופקודות המשנה, ראו את [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md).

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלבים 2 עד 4 כבר בוצעו: בדקו את הקבצים שנוצרו, ואז המשיכו לשלב 5. בכלל התוכן, הגדירו `format: "icu"`: כרגע `init` כותב `i18next`, שמדפיס את `{name}` כטקסט רגיל.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את חבילות Intlayer ואת מתאם התאימות:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> השאירו את `svelte-i18n` מותקן (מספיק ב-`devDependencies`): ייבואים של `svelte-i18n` שלא שונו מקבלים ממנו את טיפוסי TypeScript.

</Step>
<Step number={3} title="הגדרת Intlayer">

הפנו כלל תוכן לקבצי התרגום הקיימים שלכם. עם קובץ אחד לכל namespace (`src/locales/en/home.json`), כל קובץ הופך למילון:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` מפוענח לשדה `title` של המילון `home`. אם אתם משתמשים בקובץ יחיד לכל locale ‏(`src/locales/en.json`) עם namespaces מקוננים, השתמשו במקום זאת ב-`content: ({ locale }) => \`./src/locales/${locale}.json\``: כל מפתח ברמה העליונה הופך למילון.

</Step>
<Step number={4} title="הוספת תוסף ה-Vite">

`svelteI18n()` מריץ את ה-build של Intlayer ויוצר alias מ-`svelte-i18n` אל `@intlayer/svelte-i18n`, בלי שינוי בקובצי המקור.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> ב-SvelteKit, הוסיפו את `svelteI18n()` אחרי `sveltekit()` באותו מערך `plugins`.

</Step>
<Step number={5} title="פישוט הגדרת ה-i18n">

השאירו את `init()`, אבל הסירו את `register()` ו-`addMessages()`: ההודעות מגיעות מהמילונים של Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

הקומפוננטות שלכם ממשיכות לעבוד ללא שינוי:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

הגדרת `$locale = 'fr'` מחליפה את השפה גם ב-stores של svelte-i18n וגם ב-`useIntlayer`.

## מעבר מלא

<Steps>
<Step number={6} title="שינוי שם מפורש של imports (אופציונלי)" isOptional={true}>

תוסף ה-Vite כבר מטפל ב-aliases. כדי להפוך את התלות למפורשת:

| לפני                                         | אחרי                                                   |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="העברת התוכן לקובצי .content.ts" isOptional={true}>

קומפוננטות חדשות יכולות להשתמש בתוכן נייטיב של Intlayer לצד קריאות svelte-i18n קיימות:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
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

| קובץ / תבנית                          | למה כבר לא נחוץ                      |
| ------------------------------------- | ------------------------------------ |
| קריאות `register()` / `addMessages()` | Intlayer מקמפלת וטוענת את המילונים.  |
| `waitLocale()` לפני רינדור            | ההודעות זמינות מיד כשה-locale מוגדר. |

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

<Question title="האם אפשר עדיין לטעון חלק מההודעות בזמן ריצה עם register() של svelte-i18n?">

כן. ה-adapter שומר על `register()`, `addMessages()` ו-`waitLocale()` עבור קטלוגים שקיימים מחוץ ל-Intlayer, כמו הודעות שמובאות מה-API שלכם. הודעות שמגיעות מקובצי ה-content rule לא צריכות אף אחת מהן, לכן הסירו את ה-loaders שייבאו את הקבצים האלה.

</Question>

<Question title="איך עוברים מקובץ en.json יחיד לתוכן לפי קומפוננטה ב-Svelte?">

התחילו עם ``content: ({ locale }) => `./src/locales/${locale}.json` ``, כך שכל מפתח ברמה הראשונה הופך למילון וקריאות `$_` נשארות זהות. אחר כך העבירו מפתח אחד בכל פעם לקובץ `.content.ts` ליד הקומפוננטה שלו, קראו אותו עם `useIntlayer` מתוך `svelte-intlayer`, ומחקו את המפתח מכל קובצי ה-JSON.

</Question>

</FAQ>

## Go Further

- [svelte-i18n compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/svelte-i18n.md)
- [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md)
- [Intlayer עם Vite ו-Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+svelte.md)
- [Intlayer עם SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_svelte_kit.md)
- [העורך הוויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)

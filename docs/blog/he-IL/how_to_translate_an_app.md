---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "איך לתרגם את האפליקציה שלכם: השוואה בין 5 פתרונות (2027)"
description: "איך לתרגם אפליקציה לכמה שפות: ספריית i18n, קומפיילר, סוכן קוד, ווידג'ט לאתר או פלטפורמת תרגום. יתרונות, מגבלות ושלבים לכל פתרון."
keywords:
  - איך לתרגם את האפליקציה שלי
  - לתרגם אפליקציה
  - תרגום אפליקציה לכמה שפות
  - אפליקציה רב-לשונית
  - תרגום אתר
  - תרגום אפליקציות
  - תרגום AI
  - React
  - Next.js
  - Vue
  - Intlayer
  - בינאום
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# איך לתרגם את האפליקציה שלכם לכמה שפות

כדי לתרגם אפליקציה, הוציאו את הטקסטים מהקוד, תרגמו אותם לכל שפה והציגו לכל משתמש את הגרסה המתאימה. באפליקציית ווב שאתם מתחזקים, השתמשו בספריית i18n ותנו ל-AI לכתוב את התרגומים הראשונים. אם אי אפשר לשנות את הקוד, השתמשו בווידג'ט תרגום.

עם Intlayer, ספריית הקוד הפתוח שבפיתוחי, לאפליקציית JavaScript קיימת מספיקות ארבע פקודות:

```bash
npx intlayer init     # מזהה את הפריימוורק ומתקין את החבילות
npx intlayer extract  # מעביר טקסט שכתוב בקוד לקובצי תוכן
npx intlayer fill     # מתרגם עם AI את מה שחסר
npx intlayer test     # מציג את התרגומים שעדיין חסרים
```

אם האפליקציה כבר משתמשת ב-`next-intl`, ב-`i18next` או בספריית i18n אחרת, אפשר [להשאיר אותה ולהוסיף מעליה את Intlayer](#הוסיפו-את-intlayer-מעל-ספריית-ה-i18n-הנוכחית).

<TOC/>

## איזה פתרון מתאים לאפליקציה שלכם

| פתרון                  | דוגמאות                                                            | מתאים ל                                | המגבלה העיקרית                          |
| :--------------------- | :----------------------------------------------------------------- | :------------------------------------- | :-------------------------------------- |
| ספריית i18n            | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | אפליקציות שאתם מתחזקים                 | הטקסטים צריכים לצאת מהקומפוננטות        |
| קומפיילר או כלי חילוץ  | Intlayer, Lingo.dev, `i18next-cli`                                 | אפליקציות קיימות מלאות טקסט שכתוב בקוד | הזיהוי היוריסטי, לכן בדקו את התוצאה     |
| סוכן קוד               | Claude Code, Cursor, Codex                                         | ביצוע ההגדרה במקומכם                   | עלול לפספס סטרינגים אם אין בדיקה להריץ  |
| ווידג'ט או פרוקסי לאתר | Weglot, Localize                                                   | אתרים שאי אפשר לשנות את הקוד שלהם      | מנוי, והתרגומים נמצאים מחוץ ל-repo שלכם |
| פלטפורמת תרגום         | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | צוותים עם מתרגמים                      | עדיין צריך ספריית i18n באפליקציה        |

אפשר לשלב ביניהם. הרכב נפוץ הוא ספריית i18n, AI לטיוטה הראשונה ואדם שעובר על הדפים החשובים.

לאפליקציות מובייל נייטיב יש פורמטים משלהן: String Catalogs ב-Xcode, `strings.xml` ב-Android וקובצי ARB ב-Flutter. ל-React Native, עקבו אחרי [המדריך ל-React Native ול-Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_react_native+expo.md).

## האם לבנות פתרון i18n משלכם

אני ממליץ להשתמש בפתרון קיים. קובץ JSON לכל שפה ופונקציית `t()` הם עבודה של אחר צהריים אחד, וזו דרך כיפית ללמוד איך i18n עובד. בפרודקשן צריך אחר כך לתחזק את כל מה שבא בהמשך:

- זיהוי שפה, cookies והפניות
- כתובות URL מותאמות לשפה, `hreflang` ומפות אתר
- צורות רבים, תאריכים, מספרים ושפות שנכתבות מימין לשמאל
- רינדור בשרת בלי שגיאות hydration
- טעינה של השפה הנוכחית בלבד, כדי שהדפים יישארו קלים
- איתור תרגומים חסרים לפני שהמשתמשים מוצאים אותם

המתחזקים של ספריות i18n משקיעים שנים במקרים האלה. כשמשתמש אחר מדווח על באג או על דף איטי, אתם מקבלים את התיקון בעדכון הבא. ל-Intlayer לבדה יש כ-9,000 קומיטים (8,980 בדצמבר 2026), ו[נתוני הבדיקות והגרסאות שלה](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/is_intlayer_stable.md) פומביים. `i18next` מתוחזקת מאז 2011. בכל ספרייה שתבחרו, אתם מתחילים מהעבודה הזאת במקום לעשות אותה מחדש.

## 1. השתמשו בספריית i18n

ספריית i18n שומרת כל טקסט פעם אחת לכל שפה ומציגה את זה שמתאים למשתמש. היא מטפלת גם בצורות רבים, בתאריכים ובהתאם לספרייה, גם בכתובות URL מותאמות לשפה כמו `/fr/about`.

ברוב הספריות מחליפים כל טקסט במפתח ומחזיקים קובץ JSON אחד לכל שפה. ב-Intlayer התרגומים נמצאים בקובץ ליד הקומפוננטה:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      "he-IL": "ברוכים השבים",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

כדי לבחור ספרייה לפריימוורק שלכם:

- [איך לבחור ספריית i18n ל-React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_react_i18n_library.md)
- [איך לבחור ספריית i18n ל-Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_vue_i18n_library.md)
- [איך לבחור ספריית i18n ל-Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_svelte_i18n_library.md)
- [איך לבחור ספריית i18n ל-Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_solid_i18n_library.md)
- [השוואת ספריות i18n ל-Angular](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. חלצו את הטקסטים אוטומטית

באפליקציה קיימת, למצוא את כל הטקסטים שכתובים בקוד לוקח יותר זמן מלתרגם אותם. שני סוגי כלים עושים את העבודה הזאת:

- כלי חילוץ משכתבים את הקוד פעם אחת. `i18next-cli instrument` עוטף טקסטים בקריאות `t()`, ו-`intlayer extract` מעביר אותם לקובצי תוכן.
- קומפיילרים רצים בזמן ה-build, כך שאתם ממשיכים לכתוב טקסט רגיל בקומפוננטות. כך עובדים [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) ו-Lingo.dev.

שניהם מנחשים אילו סטרינגים המשתמש רואה. עברו על ה-diff, וקחו בחשבון שבטקסטים שקיימים רק בזמן ריצה, כמו שגיאות API, תצטרכו לטפל בעצמכם.

- [הפכו אפליקציית Next.js קיימת לרב-לשונית](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/transform_existing_nextjs_app_using_compiler.md)
- [הפכו אפליקציית Vite ו-React קיימת לרב-לשונית](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/transform_existing_vite_react_app_using_compiler.md)
- [i18n עם קומפיילר לעומת הצהרתי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md)

## 3. בקשו מסוכן קוד

"תתרגם את האפליקציה שלי" הוא פרומפט מעורפל. ציינו את השפות, את המילים שצריך להשאיר ואת הבדיקה שמוכיחה שהעבודה הסתיימה:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

אם הסוכן מתרגם את הקבצים בעצמו, לא צריך מפתח API בשביל `intlayer fill`. [ה-agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md) ו[שרת ה-MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md) נותנים לו את התיעוד העדכני.

- [על איזו ספריית i18n סוכני AI צריכים להמליץ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/best_i18n_library_for_ai_agents.md)

## 4. הוסיפו ווידג'ט תרגום

ווידג'ט או פרוקסי מתרגם את הדף אחרי הרינדור, ולכן הקוד כמעט לא משתנה. זה מתאים לאתר שיווקי שנבנה בבונה אתרים, או לאתר שאף אחד לא יכול לפרוס מחדש.

בדקו שלושה דברים לפני שנרשמים למנוי: איך המחיר עולה עם מספר המילים והשפות, האם לכל שפה יש URL משלה שמנועי חיפוש יכולים לאנדקס, ומה קורה לתרגומים אם מבטלים. בדפים שמאחורי התחברות, בדקו גם אילו נתונים השירות קורא.

## 5. עבדו עם מתרגמים בפלטפורמה

מערכת לניהול תרגומים (TMS) נותנת למתרגמים ממשק, שלב בקרה והיסטוריה. היא מסתנכרנת עם קובצי התרגום של האפליקציה אבל לא מציגה אותם, ולכן עדיין צריך את פתרון 1.

היא משתלמת כשכמה אנשים עורכים את הטקסטים. בפרויקט של אדם אחד, קובצי תרגום ב-Git מספיקים.

- [מהי מערכת לניהול תרגומים?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/translation_management_system.md)
- [כלי לוקליזציה לאפליקציות JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/software_localization_tools.md)

## הוסיפו את Intlayer מעל ספריית ה-i18n הנוכחית

לא צריך לבחור בין ספריית ה-i18n הנוכחית ל-Intlayer. יש שתי דרכים להשתמש בשתיהן.

![Intlayer עובדת עם ספריות i18n קיימות](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**השאירו את הספרייה ותרגמו עם Intlayer.** הפנו את Intlayer לקובצי ההודעות שלכם בעזרת [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md). `intlayer fill` משלים את קובצי ה-JSON או ה-PO, `intlayer test` מוצא את החוסרים, והאפליקציה ממשיכה לרוץ על הספרייה המקורית.

**השאירו את הקוד והחליפו את המנוע.** [מתאם compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) חושף את ה-API של הספרייה שלכם ומגיש את התוכן מ-Intlayer. הקריאות ל-`useTranslations()` או ל-`t()` וקובצי ההודעות נשארים, ואפשר לעבור ל-`useIntlayer` קומפוננטה אחת בכל פעם.

`npx intlayer init` מזהה את הספרייה, מתקין את המתאם המתאים וכותב את הקונפיגורציה. לאפשרות הראשונה, עקבו במקום זאת אחרי המדריך "בלי מתאם" של הספרייה שלכם.

| הספרייה שלכם    | בלי מתאם                                                                                                 | מתאם compat                                                                                      |
| :-------------- | :------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `next-intl`     | [מדריך](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_next-intl.md)     | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md)     |
| `next-i18next`  | [מדריך](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_next-i18next.md)  | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-i18next.md)  |
| `react-i18next` | [מדריך](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_react-i18next.md) | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-i18next.md) |
| `i18next`       | [מדריך](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_i18next.md)       | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/i18next.md)       |
| `react-intl`    | [מדריך](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_react-intl.md)    | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-intl.md)    |
| `vue-i18n`      | [מדריך](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_vue-i18n.md)      | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                          | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                          | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                          | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                          | [מתאם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/ngx-translate.md) |

ל-Paraglide אין מתאם, אבל יש [מדריך מעבר](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/migrate_from_paraglide_to_intlayer.md). ווידג'טים כמו Weglot שומרים את התרגומים בשירות שלהם, ולכן מתאם לא יכול לקרוא אותם.

## תרגום אפליקציה קיימת צעד אחר צעד

<Steps>
<Step number={1} title="הגדירו את הפרויקט">

הריצו בשורש הפרויקט:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

אחר כך ציינו את השפות ואת ספק ה-AI:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` מסביר למודל מה האפליקציה עושה, וזה עוזר בתוויות קצרות כמו "Save" או "Home".

</Step>
<Step number={2} title="חלצו את הטקסטים">

```bash
npx intlayer extract
```

בחרו את הקומפוננטות להמרה. התחילו בדף אחד ובדקו שהוא עדיין עובר רינדור לפני שממשיכים לשאר.

</Step>
<Step number={3} title="תרגמו">

```bash
npx intlayer fill
```

![הפקודה npx intlayer fill מתרגמת כותרת לאנגלית, לצרפתית ולספרדית](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

הפקודה מתרגמת את התוכן החסר ומשאירה את התרגומים הקיימים. על הטוקנים משלמים לספק ה-AI, או מריצים מודל מקומי עם Ollama.

</Step>
<Step number={4} title="בדקו את התוצאה">

```bash
npx intlayer test
```

בקשו מדובר ילידי לקרוא את הדפים החשובים ביותר: דף הבית, מחירים, תשלום וטקסטים משפטיים. חפשו גם כפתורים שהטקסט גולש מהם, כי טקסט בגרמנית או בצרפתית ארוך לרוב מאנגלית.

</Step>
<Step number={5} title="אפשרו למשתמשים ולמנועי חיפוש למצוא כל שפה">

הוסיפו בורר שפות, תנו לכל שפה URL משלה והצהירו על קישורי `hreflang`. הקוד מופיע במדריך לפריימוורק שלכם.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)
- [Vite ו-React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_tanstack.md)
- [Vite ו-Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro.md)
- [מדריך hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## שאלות נפוצות

<FAQ>

<Question title="איך אפשר לתרגם את האפליקציה שלי בחינם?">

השתמשו בספריית i18n בקוד פתוח וכתבו את התרגומים בעצמכם, או תנו אותם לסוכן קוד שאתם כבר משלמים עליו או למודל מקומי. הספרייה וה-CLI של Intlayer חינמיים ברישיון Apache 2.0, ו-`intlayer fill` עובד עם Ollama, כך שאפשר לתרגם בלי לשלם על API.

</Question>
<Question title="אפשר לתרגם את האפליקציה בלי לשכתב את הקוד?">

כן. קומפיילר מחלץ את הטקסטים בזמן ה-build בזמן שבקומפוננטות נשאר טקסט רגיל. ווידג'ט כמעט לא נוגע בקוד, אבל אז התרגומים תלויים בשירות חיצוני.

</Question>
<Question title="ChatGPT או Claude יכולים לתרגם את האפליקציה שלי?">

כן, שניהם יכולים לתרגם את קובצי התרגום שלכם. תנו למודל את מטרת האפליקציה ורשימת מילים שצריך להשאיר, ואז הריצו בדיקה כמו `intlayer test`, כי מודלים עלולים לדלג על סטרינגים בקבצים גדולים.

</Question>
<Question title="לבנות מערכת תרגום משלי או להשתמש בספרייה?">

לכל מה שעולה לפרודקשן, השתמשו בספרייה. פונקציית lookup נכתבת מהר, אבל הבעיות מופיעות בכתובות URL לפי שפה, ב-cookies, בצורות רבים, ברינדור בשרת וב-SEO, וספריות קיימות כבר מטפלות בהן.

</Question>
<Question title="אפשר להשתמש ב-Intlayer עם next-intl או i18next?">

כן. Intlayer יכולה להשלים את קובצי ההודעות בזמן שהספרייה שלכם ממשיכה להציג אותם, או להחליף את המנוע מאחורי אותו API בעזרת מתאם compat. קריאות התרגום נשארות זהות בשני המקרים.

</Question>
<Question title="לאילו שפות כדאי לתרגם את האפליקציה קודם?">

בדקו באנליטיקס את המדינות ואת שפות הדפדפן, והתחילו בשפה אחת או שתיים שכבר מביאות משתמשים. הוספת שפה בהמשך דורשת שורה אחת בקונפיגורציה והרצה נוספת של `intlayer fill`.

</Question>

</FAQ>

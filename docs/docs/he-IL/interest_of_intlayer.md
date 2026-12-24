---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "מדוע Intlayer? יתרונות על פני ספריות i18n אחרות"
description: גלו את היתרונות והמעלות של שימוש ב-Intlayer בפרויקטים שלכם. הבינו מדוע Intlayer בולט בין ספריות ושלדי פיתוח אחרים.
keywords:
  - יתרונות
  - מעלות
  - Intlayer
  - Framework
  - השוואה
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "הוספת סעיף מדוע Intlayer על פני חלופות"
  - version: 7.3.1
    date: 2025-11-27
    changes: "שחרור המהדר (Compiler)"
  - version: 5.8.0
    date: 2025-08-19
    changes: "עדכון טבלת השוואה"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריית גרסאות ראשונית"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# מדוע כדאי לשקול את Intlayer?

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## מה זה Intlayer?

**Intlayer** היא ספריית בינאום (internationalization) שתוכננה במיוחד עבור מפתחי JavaScript. היא מאפשרת להגדיר את התוכן שלכם בכל מקום בקוד. היא ממירה הצהרות תוכן רב-לשוני למילונים מובנים המשתלבים בקלות בקוד שלכם. באמצעות TypeScript, **Intlayer** הופכת את הפיתוח שלכם לבטוח, חזק ויעיל יותר.

## מדוע Intlayer על פני חלופות?

בהשוואה ל-`next-intl` או `i18next`, ב-Intlayer האופטימיזציות הבאות מובנות:

<AccordionGroup>
<Accordion header="גודל ה-Bundle">

עמוד טוען רק את התוכן שהוא משתמש בו, ולא קובצי JSON שלמים. כך **ה-bundle והעמודים קטנים בעד 50%**.

![כמות ה-JavaScript שיורדת לכל דף ב-13 תצורות i18n של Next.js, ב-static וב-scoped dynamic: מ-145.2 KB עם next-intlayer ועד 281.4 KB עם tolgee, לעומת 144.3 KB ללא i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="תחזוקתיות">

התוכן מחולק לפי פיצ'ר, מה ש**מקל על התחזוקה** של אפליקציות גדולות: אפשר לשכפל או למחוק תיקיית פיצ'ר בלי לעבור על כל התוכן. בנוסף, Intlayer **מוקלדת במלואה**, כך שהתוכן נשאר מדויק.

</Accordion>
<Accordion header="סוכני AI">

תוכן שיושב ליד הקומפוננטה **מצמצם את ההקשר** שמודל שפה גדול (LLM) צריך. לסוכני AI יש גם **CLI** לאיתור תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)** ו-**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="תכונות מתקדמות">

יכולות שאין לפתרונות i18n אחרים: [תמיכה ב-Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md), [משיכת תוכן חיצוני](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/function_fetching.md), [טעינת תוכן מקבצים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/file.md), [עדכון תוכן חי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/live.md), [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) ועוד.

- [תמיכה ב-Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [שליפת תוכן חיצוני](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/function_fetching.md)
- [טעינת תוכן מקבצים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/file.md)
- [עדכון תוכן חי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/live.md)
- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)

</Accordion>
<Accordion header="אוטומציה">

תרגמו ב-pipeline של CI/CD עם ה-LLM שתבחרו, במחיר של ספק ה-AI שלכם. **קומפיילר** מחלץ תוכן אוטומטית, ו-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) עוזר **לתרגם ברקע**.

- [פלטפורמת ווב](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

חיבור קובצי JSON גדולים לקומפוננטות עלול לפגוע בביצועים ובתגובתיות. Intlayer מייעלת את טעינת התוכן בזמן ה-build.

</Accordion>
<Accordion header="הרחבת העבודה לאנשי תוכן שאינם מפתחים">

**[עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)** באירוח עצמי ו-**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** מאפשרים למתרגמים, לקופירייטרים ולחברי הצוות לנהל תוכן ב**זמן אמת**. התוכן נשמר מקומית, מרחוק או גם וגם.

- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ארכיטקטורה חוצת-Frameworks">

משתמשים בכמה פריימוורקים (React, React Native, Vue, Angular, Svelte וכו')? Intlayer נותנת **תחביר ומימוש אחידים בפריימוורקים המרכזיים של ה-frontend**, ואפשר לשתף הצהרות תוכן בין ה-design system, האפליקציות וה-backend.

</Accordion>
</AccordionGroup>

## מדוע נוצר Intlayer?

Intlayer פותרת בעיה משותפת לספריות i18n נפוצות כמו `next-intl`, `react-i18next`, `react-intl`, `next-i18next` ו-`vue-i18n`: הן מנהלות את התוכן במקום מרכזי אחד. לדוגמה:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

או כאן בשימוש ב-namespaces:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

ארכיטקטורה כזו מאטה את הפיתוח ומקשה על תחזוקת ה-codebase:

1. **עבור כל רכיב חדש שנוצר, עליכם:**
   - ליצור את המשאב/namespace החדש בתיקיית `locales`
   - לזכור לייבא את ה-namespace החדש בדף שלכם
   - לתרגם את התוכן שלכם (לעיתים קרובות ידנית בהעתקה והדבקה מספקי AI)

2. **עבור כל שינוי שנעשה ברכיבים שלכם, עליכם:**
   - לחפש את המשאב/namespace הרלוונטי (הרחק מהרכיב)
   - לתרגם את התוכן שלכם
   - לוודא שהתוכן שלכם מעודכן עבור כל שפה
   - לוודא שה-namespace שלכם אינו כולל מפתחות/ערכים שאינם בשימוש
   - לוודא שמבנה קובצי ה-JSON זהה בכל השפות

פרויקטים מקצועיים מוסיפים לרוב פלטפורמת לוקליזציה לניהול התרגומים, וזה מתייקר ככל שהפרויקט גדל.

Intlayer מחלקת את התוכן לפי קומפוננטה ושומרת אותו לידה, כמו שנהוג עם CSS (`styled-components`), טיפוסים, תיעוד (`storybook`) או בדיקות יחידה (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      he: "שלום עולם",
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

גישה זו מאפשרת לכם:

1. **להאיץ את קצב הפיתוח**
   - קובצי `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` ניתנים ליצירה באמצעות תוסף VSCode
   - כלי השלמה אוטומטית מבוססי AI ב-IDE שלכם (כמו GitHub Copilot) יכולים לעזור בהגדרת התוכן ולצמצם העתקה והדבקה

2. **לשמור על בסיס קוד נקי**
   - הפחתת המורכבות
   - הגברת התחזוקתיות

3. **לשכפל רכיבים ואת התוכן הקשור אליהם בקלות רבה יותר (לדוגמה: רכיבי התחברות/הרשמה וכו')**
   - צמצום הסיכון להשפיע על תוכן של רכיבים אחרים
   - העתקה והדבקה של תוכן מאפליקציה אחת לאחרת ללא תלויות חיצוניות

4. **להימנע מלזהם את בסיס הקוד במפתחות/ערכים שאינם בשימוש עבור רכיבים שנמחקו**
   - אם אינכם משתמשים ברכיב, Intlayer לא ייבא את התוכן הקשור אליו
   - אם מחקתם רכיב, תזכרו בקלות רבה יותר להסיר את התוכן שלו מכיוון שהוא נמצא באותה התיקייה

5. **להפחית את עלות ה-Reasoning של סוכני AI בהגדרת תוכן רב-לשוני**
   - סוכן ה-AI לא יצטרך לסרוק את כל בסיס הקוד כדי לדעת היכן להטמיע את התוכן
   - תרגומים יכולים להתבצע בקלות באמצעות כלי השלמה אוטומטית מבוססי AI בסביבת הפיתוח

6. **לייעל את ביצועי הטעינה**
   - אם רכיב נטען בטעינה עצלה (lazy-loaded), התוכן המשויך אליו ייטען בדיוק באותו הזמן

> כדי להבין מהיכן הגיעו ספריות אלו, קראו על ההיסטוריה של בינאום ב-JavaScript.

- [ההיסטוריה של בינאום ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## תכונות נוספות של Intlayer

| תכונה                                                                                                                           | תיאור                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **תמיכה חוצת-Frameworks**<br><br>עובדת עם כל הפריימוורקים והספריות המרכזיים, כולל Next.js, React, Vite, Vue.js, Nuxt, Preact, Express ועוד.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **ניהול תוכן מבוסס JavaScript**<br><br>הגדירו ונהלו תוכן עם הגמישות של JavaScript.<br><br> - [הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **מהדר (Compiler)**<br><br>מחלץ תוכן מהקומפוננטות ומייצר את קובצי המילונים.<br><br> - [מהדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **קובץ הצהרת תוכן לפי שפה**<br><br>הצהירו על תוכן פעם אחת, לפני היצירה האוטומטית, ופתחו מהר יותר.<br><br> - [קובץ הצהרת תוכן לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **סביבה בטוחה מבחינת טיפוסים (Type-Safe)**<br><br>TypeScript תופס שגיאות בתוכן ובקוד, וה-IDE משלים אוטומטית.<br><br> - [הגדרות TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **הגדרה פשוטה ונוחה**<br><br>מתחילים עם קונפיגורציה מינימלית. בינאום, ניתוב, AI, build וטיפול בתוכן ניתנים להתאמה.<br><br> - [סקירת אינטגרציה עם Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **שליפת תוכן מפושטת**<br><br>hook אחד מחזיר את כל התוכן, בלי קריאה ל-`t` לכל סטרינג.<br><br> - [אינטגרציה עם React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **מימוש עקבי עבור Server Components**<br><br>קומפוננטות לקוח ו-server components של Next.js משתמשים באותו קוד, בלי להעביר פונקציית `t`.<br><br> - [רכיבי שרת](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **בסיס קוד מאורגן**<br><br>קומפוננטה 1 = מילון 1 באותה תיקייה, כך שקל למצוא ולתחזק תרגומים.<br><br> - [כיצד Intlayer עובד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **ניתוב משופר**<br><br>תמיכה מלאה בניתוב, כולל מבנים מורכבים, ל-Next.js, React, Vite, Vue.js וכו'.<br><br> - [סקירת אינטגרציה עם Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **תמיכה ב-Markdown**<br><br>ייבאו קבצים מקומיים ו-Markdown מרוחק לעמודים רב-לשוניים כמו מדיניות פרטיות או תיעוד, וקראו את ה-metadata של ה-Markdown בקוד.<br><br> - [קובצי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **עורך ויזואלי ו-Intlayer Studio חינמיים**<br><br>כותבי התוכן משתמשים בעורך ויזואלי חינמי וב-Intlayer Studio, בלי פלטפורמת לוקליזציה. סנכרנו את התוכן עם Git, או העבירו אותו חלקית או במלואו ל-Intlayer Studio.<br><br> - [עורך Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **תוכן הניתן לניפוי (Tree-shakable)**<br><br>טוען תוכן לפי קומפוננטה ומשאיר תוכן שאינו בשימוש מחוץ ל-bundle. תומך ב-lazy loading.<br><br> - [אופטימיזציית בנייה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **רינדור סטטי (Static Rendering)**<br><br>אינו חוסם רינדור סטטי כלל.<br><br> - [אינטגרציה עם Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **תרגום מבוסס AI**<br><br>תרגמו את האתר ל-231 שפות בלחיצה אחת, עם ספק ה-AI ומפתח ה-API שלכם.<br><br> - [שילוב ב-CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md) <br> - [מילוי אוטומטי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/autoFill.md)                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **אינטגרציית שרת MCP**<br><br>שרת MCP (Model Context Protocol) לניהול תוכן ותהליכי i18n מתוך ה-IDE.<br><br> - [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **תוסף VSCode**<br><br>נהלו תוכן ותרגומים, בנו מילונים, תרגמו ועוד.<br><br> - [תוסף VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **יכולת פעולה הדדית (Interoperability)**<br><br>עובדת עם react-i18next, next-i18next, next-intl ו-react-intl.<br><br> - [Intlayer ו-react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_react-intl.md) <br> - [Intlayer ו-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_next-intl.md) <br> - [Intlayer ו-next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/intlayer_with_next-i18next.md) <br> - [מתאמי תאימות של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) |
| בדיקת תרגומים חסרים (CLI/CI)                                                                                                    | ✅ CLI: npx intlayer content test (ביקורת מותאמת ל-CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## השוואת Intlayer מול פתרונות אחרים

| תכונה                                      | `intlayer`                                                                                            | `react-i18next`                                                          | `react-intl` (FormatJS)                                                          | `lingui`                                          | `next-intl`                                                  | `next-i18next`                                                 | `vue-i18n`                                            |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------- |
| **תרגומים בסמוך לרכיבים**                  | ✅ כן, תוכן ממוקם לצד כל רכיב                                                                         | ❌ לא                                                                    | ❌ לא                                                                            | ❌ לא                                             | ❌ לא                                                        | ❌ לא                                                          | ✅ כן, באמצעות `Single File Components` (SFCs)        |
| **אינטגרציה עם TypeScript**                | ✅ מתקדמת, טיפוסים קפדניים שנוצרים אוטומטית                                                           | ⚠️ בסיסית, דורש הגדרות נוספות לבטיחות                                    | ✅ טובה, אך פחות קפדנית                                                          | ⚠️ טיפוסים קיימים, דורש הגדרה                     | ✅ טובה                                                      | ⚠️ בסיסית                                                      | ✅ טובה (טיפוסים זמינים, בטיחות מפתחות דורשת הגדרה)   |
| **זיהוי תרגומים חסרים**                    | ✅ שגיאות טיפוס ב-TypeScript ושגיאות/אזהרות בזמן בנייה                                                | ⚠️ לרוב מחרוזות גיבוי (fallback) בזמן ריצה                               | ⚠️ מחרוזות גיבוי                                                                 | ⚠️ דורש הגדרה נוספת                               | ⚠️ גיבוי בזמן ריצה                                           | ⚠️ גיבוי בזמן ריצה                                             | ⚠️ גיבוי/אזהרות בזמן ריצה (ניתן להגדרה)               |
| **תוכן עשיר (JSX/Markdown/רכיבים)**        | ✅ תמיכה ישירה                                                                                        | ⚠️ מוגבל / אינטרפולציה בלבד                                              | ⚠️ תחביר ICU, לא JSX אמיתי                                                       | ⚠️ מוגבל                                          | ❌ לא תוכנן לצמתים עשירים                                    | ⚠️ מוגבל                                                       | ⚠️ מוגבל (רכיבים דרך `<i18n-t>`, Markdown דרך תוספים) |
| **תרגום מבוסס AI**                         | ✅ כן, תמיכה במספר ספקי AI. ניתן לשימוש עם מפתחות API שלכם. מתחשב בהקשר האפליקציה ובהיקף התוכן        | ❌ לא                                                                    | ❌ לא                                                                            | ❌ לא                                             | ❌ לא                                                        | ❌ לא                                                          | ❌ לא                                                 |
| **עורך ויזואלי**                           | ✅ כן, עורך ויזואלי מקומי + Intlayer Studio אופציונלי; ניתן להוציא תוכן מבסיס הקוד החוצה; ניתן להטמעה | ❌ לא / זמין דרך פלטפורמות לוקליזציה חיצוניות                            | ❌ לא / זמין דרך פלטפורמות לוקליזציה חיצוניות                                    | ❌ לא / זמין דרך פלטפורמות לוקליזציה חיצוניות     | ❌ לא / זמין דרך פלטפורמות לוקליזציה חיצוניות                | ❌ לא / זמין דרך פלטפורמות לוקליזציה חיצוניות                  | ❌ לא / זמין דרך פלטפורמות לוקליזציה חיצוניות         |
| **ניתוב מותאם שפה**                        | ✅ כן, תומך בנתיבים מתורגמים out of the box (עובד עם Next.js ו-Vite)                                  | ⚠️ לא מובנה, דורש תוספים (כגון `next-i18next`) או הגדרת נתב מותאמת       | ❌ לא, רק פירמוט הודעות, הניתוב חייב להיות ידני                                  | ⚠️ לא מובנה, דורש תוספים או הגדרה ידנית           | ✅ מובנה, App Router תומך במקטע `[locale]`                   | ✅ מובנה                                                       | ❌ אינו מסופק (מסופק על ידי Nuxt i18n)                |
| **יצירת נתיבים דינמית**                    | ✅ כן                                                                                                 | ⚠️ תוסף/אקוסיסטם או הגדרה ידנית                                          | ❌ אינו מסופק                                                                    | ⚠️ תוסף/ידני                                      | ✅ כן                                                        | ✅ כן                                                          | ❌ אינו מסופק (מסופק על ידי Nuxt i18n)                |
| **ריבוי (Pluralization)**                  | ✅ `plural()` (CLDR), `enu()`                                                                         | ✅ ניתן להגדרה (תוספים כמו i18next-icu)                                  | ✅ (ICU)                                                                         | ✅ (ICU/messageformat)                            | ✅ טוב                                                       | ✅ טוב                                                         | ✅ חוקי רבים מובנים                                   |
| **עיצוב (תאריכים, מספרים, מטבעות)**        | ✅ מעצבים מותאמים (Intl מאחורי הקלעים)                                                                | ⚠️ באמצעות תוספים או שימוש ישיר ב-Intl                                   | ✅ מעצבי ICU                                                                     | ✅ עזרי ICU/CLI                                   | ✅ טוב (עזרי Intl)                                           | ✅ טוב (עזרי Intl)                                             | ✅ מעצבי תאריך/מספר מובנים (Intl)                     |
| **פורמט תוכן**                             | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                            | ⚠️ .json                                                                 | ✅ .json, .js                                                                    | ⚠️ .po, .json                                     | ✅ .json, .js, .ts                                           | ⚠️ .json                                                       | ✅ .json, .js                                         |
| **תמיכה ב-ICU**                            | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                     | ⚠️ דרך תוסף (i18next-icu)                                                | ✅ כן                                                                            | ✅ כן                                             | ✅ כן                                                        | ⚠️ דרך תוסף (`i18next-icu`)                                    | ⚠️ דרך מעצב/מהדר מותאם                                |
| **כלי עזר ל-SEO (hreflang, sitemap)**      | ✅ כלים מובנים: עזרים ל-sitemap, robots.txt, metadata                                                 | ⚠️ תוספי קהילה/ידני                                                      | ❌ לא בליבה                                                                      | ❌ לא בליבה                                       | ✅ טוב                                                       | ✅ טוב                                                         | ❌ לא בליבה (Nuxt i18n מספק עזרים)                    |
| **אקוסיסטם וקהילה**                        | ⚠️ קטנה יותר אך צומחת במהירות ומגיבה                                                                  | ✅ הגדולה והבוגרת ביותר                                                  | ✅ גדולה                                                                         | ⚠️ קטנה יותר                                      | ✅ בינונית, ממוקדת Next.js                                   | ✅ בינונית, ממוקדת Next.js                                     | ✅ גדולה באקוסיסטם של Vue                             |
| **רינדור בצד שרת ו-Server Components**     | ✅ כן, מותאם במיוחד עבור SSR ו-React Server Components                                                | ⚠️ נתמך ברמת הדף אך דורש העברת פונקציות t במורד העץ עבור רכיבי שרת ילדים | ⚠️ נתמך ברמת הדף עם הגדרות נוספות, אך דורש העברת פונקציות t עבור רכיבי שרת ילדים | ✅ נתמך, דורש הגדרה                               | ✅ `useTranslations` / `getTranslations` (Server Components) | ⚠️ נתמך ברמת הדף אך דורש העברת פונקציות t עבור רכיבי שרת ילדים | ✅ SSR דרך Nuxt/Vue SSR (ללא RSC)                     |
| **Tree-shaking (טעינת תוכן שבשימוש בלבד)** | ✅ כן, לפי רכיב בזמן הבנייה באמצעות תוספי Babel/SWC                                                   | ⚠️ בדרך כלל טוען הכול (ניתן לשיפור עם namespaces ופיצול קוד)             | ⚠️ בדרך כלל טוען הכול                                                            | ❌ לא ברירת מחדל                                  | ⚠️ חלקי                                                      | ⚠️ חלקי                                                        | ⚠️ חלקי (עם פיצול קוד/הגדרה ידנית)                    |
| **טעינה עצלה (Lazy loading)**              | ✅ כן, לפי שפה / לפי מילון                                                                            | ✅ כן (למשל backends/namespaces לפי דרישה)                               | ✅ כן (פיצול חבילות שפה)                                                         | ✅ כן (ייבוא קטלוג דינמי)                         | ✅ כן (לפי נתיב/לפי שפה), דורש ניהול namespaces              | ✅ כן (לפי נתיב/לפי שפה), דורש ניהול namespaces                | ✅ כן (הודעות שפה אסינכרוניות)                        |
| **ניקוי תוכן שאינו בשימוש (Purge)**        | ✅ כן, לפי מילון בזמן הבנייה                                                                          | ❌ לא, רק באמצעות חלוקה ידנית של namespaces                              | ❌ לא, כל ההודעות המוצהרות נארזות                                                | ✅ כן, מפתחות שאינם בשימוש מזוהים ומושמטים בבנייה | ❌ לא, ניתן לניהול ידני עם namespaces                        | ❌ לא, ניתן לניהול ידני עם namespaces                          | ❌ לא, אפשרי רק דרך טעינה עצלה ידנית                  |
| **ניהול פרויקטים גדולים**                  | ✅ מעודד מודולריות, מתאים במיוחד למערכות עיצוב                                                        | ⚠️ דורש משמעת קבצים קפדנית                                               | ⚠️ קטלוגים מרכזיים עלולים לגדול לממדי ענק                                        | ⚠️ עלול להפוך למורכב                              | ✅ מודולרי עם הגדרה מתאימה                                   | ✅ מודולרי עם הגדרה מתאימה                                     | ✅ מודולרי עם הגדרת Vue Router/Nuxt i18n              |

## כוכבי GitHub

כוכבי GitHub מעידים על פופולריות, אמון הקהילה ורלוונטיות לטווח ארוך. הם לא מודדים איכות טכנית, אבל מראים כמה מפתחים מוצאים את הפרויקט שימושי, עוקבים אחריו ועשויים לאמץ אותו, וזה עוזר להשוות תנופה וצמיחה של האקוסיסטם.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## פעילות Commits

כוכבים מעידים על פופולריות. קומיטים מראים כמה עבודה מושקעת בפרויקט. נכון לעת כתיבת שורות אלו, ב-Intlayer נספרו כ-7,500 קומיטים, יותר מרוב הספריות המושוות כאן, וכפי 5 יותר מ-`next-intl` או `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer הוא monorepo, ולכן הספירה כוללת את כל חבילות ה-frameworks, ה-CLI והתיעוד. קראו קומיטים כאיתות לפעילות, ולא בהכרח לאיכות.

## הורדות npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

מספר ההורדות מיטיב עם הפתרונות הוותיקים: ספרייה שיצאה לפני שנים עדיין מותקנת בכל פרויקט שבחר בה אז, בכל ריצת CI ובכל package שתלוי בה. המספר מודד אינרציה יותר מאשר בחירה חדשה.

עוזרי AI מעצימים את זה. `next-intl`, `i18next` ו-`vue-i18n` נפוצים בקוד שעליו אומנו, ולכן הם מציעים אותם כברירת מחדל בלי להשוות חלופות, וכל הצעה מזינה את הבאה. השוו לפי ה-benchmark ולא לפי ההורדות.

## יכולת פעולה הדדית (Interoperability)

`intlayer` יכולה לנהל גם את ה-namespaces של `react-intl`, `react-i18next`, `next-intl`, `next-i18next` ו-`vue-i18n`: הצהירו על תוכן בפורמט של הספרייה שלכם, ו-Intlayer תייצר את ה-namespaces במקום שתבחרו (למשל `/messages/{{locale}}/{{namespace}}.json`).

כדי לשמור על ה-API של הספרייה הנוכחית, השתמשו ב-**compat adapters**: חבילות עם אותו API כמו `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` ועוד, שמוזנות ממילוני Intlayer. עוברים בהדרגה בלי לשכתב קוד. ראו את [תיעוד ה-compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md).

- [תיעוד מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

## שאלות נפוצות

<FAQ>

<Question title="מהם הפתרונות השונים הזמינים לבינאום אפליקציית JavaScript?">

שלושה דורות מתקיימים במקביל:

- **ספריות קטלוג בזמן ריצה (Runtime catalog libraries)**: `i18next`,‏ `react-i18next`,‏ `next-i18next`,‏ `vue-i18n`,‏ `ngx-translate`,‏ `svelte-i18n`. ‏namespaces של JSON הנטענים בזמן ריצה. פתרונות בוגרים, בלתי תלויים ב-framework, ללא טיפוסיות, ונשלחים במלואם לדף.
- **ספריות הודעות בזמן הידור (Compile time message libraries)**: `Lingui`,‏ `Paraglide`, ו-`next-intl` או `react-intl` עם שלב חילוץ (extraction). התנהגות bundle טובה יותר וטיפוסיות חלקית, אך עדיין קטלוג מרכזי.
- **ספריות שכבת תוכן (Content layer libraries)**: `Intlayer`. תוכן מוצהר ומהודר לפי רכיב, כך שטיפוסיות, ניפוי קוד מת (tree shaking), כלי עריכה ותרגום AI מגיעים כולם מאותן ההצהרות.

</Question>
<Question title="כמה בינאום (i18n) מוסיף לגודל ה-bundle שלי?">

הרבה פחות מהגדרה מבוססת namespaces: עמוד לעולם לא מוריד קטלוג שהוא לא מציג. markup שמרונדר בשרת פותר את התוכן בשרת, והקומפיילר מחליף בזמן ה-build את הקריאות ל-`useIntlayer` בדיוק ברשומות שהקומפוננטה משתמשת בהן, ומשמיט מפתחות ושפות שאינם בשימוש. [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md) מפצלים את השאר לפי locale. בהשוואה לחלופות הרגילות, ה-bundle והעמודים קטנים בעד 50%. ראו [אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md) ואת ה-[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md).

- [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md)
- [אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

</Question>
<Question title="האם ניתן להגר מ-`i18next`,‏ `next-intl` או `react-i18next` מבלי לשכתב את הרכיבים שלי?">

כן, בשתי דרכים. העבירו את התוכן בהדרגה עם [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md) או [מדריך ההגירה מ-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-intl_to_intlayer.md). או שמרו על ה-API הנוכחי: ה-[compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) תואמים ל-`i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` ו-`Lingui`, ומוזנים ממילוני Intlayer. ה-imports משתנים, קוד הקומפוננטות לא.

- [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)
- [מדריך ההגירה מ-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-intl_to_intlayer.md)
- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>
<Question title="האם ניתן לשמור על קובצי תרגום ה-JSON הקיימים שלי?">

כן. הפנו אליהם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md), למשל `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. הקבצים שלכם נשארים מקור האמת, והתרגומים נכתבים בחזרה אליהם. קטלוגים של gettext בפורמט `.po` עובדים באותה דרך, ו-[קבצים לפי locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) מאפשרים לפצל תוכן לפי שפה במקום לרכז את כל ה-locales בקובץ אחד. [תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) ו-[תוסף סנכרון PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md) עדיין עובדים ב-v10, אבל הוצאו משימוש ויוסרו בגרסה עתידית.

- [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md)
- [תוסף לסנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף לסנכרון PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. `npx intlayer extract` מוציא את הסטרינגים שהמשתמש רואה מקובצי המקור אל קובץ `.content` לצד כל אחד, כך שאתם בודקים diff במקום להעתיק סטרינגים ידנית. ראו את [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md).

- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

לאוטומציה מלאה, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) עושה אותו דבר בזמן ה-build על JSX, TSX, Vue ו-Svelte, ומייצר מחדש את המילונים בכל שינוי, בלי מפתחות לתחזק. הוא מסתמך על ניתוח סטטי, ולכן סטרינגים שקיימים רק ב-runtime מחוץ להישג ידו, ונדרשות כמה אנוטציות כדי להבדיל בין טקסט למשתמש לבין לוגיקת האפליקציה.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

</Question>
<Question title="אילו כלי עורך וסוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: קפיצה ישירה ממפתח ב-`useIntlayer` אל קובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת build, fill, test, push ו-pull מלוח הפקודות או מלשונית Intlayer ייעודית.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה מודעות בכל עורך התומך ב-LSP, עם go to definition, חיפוש כל ההפניות, תצוגה מקדימה בריחוף של ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, והתרעה כאשר מפתח אינו מוצהר בשום מקום. הוא גם מפענח קריאות של `i18next`,‏ `react-i18next`,‏ `next-intl` ו-`use-intl`, מה שמסייע בזמן תהליך ההגירה.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer עבור Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר יכול לענות מתוך התיעוד העדכני במקום לנחש, ויכול להריץ פקודות כגון `intlayer fill` בעצמו.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: מיומנויות ממוקדות כגון `intlayer-config`,‏ `intlayer-cli` ו-`intlayer-content`, בתוספת מיומנות ייעודית לכל framework, המלמדות סוכן על תצורת הניתוב שלכם ועל סוגי צומתי התוכן.
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: כלל `no-raw-text` מתריע על מחרוזות מוטמעות בקוד (hardcoded), עם כללים נוספים למפתחות מילון סטטיים ולתוכן שאינו בשימוש.

</Question>
<Question title="במה Intlayer שונה מ-next-intl?">

`next-intl` היא שכבת הודעות ל-Next.js: קובצי JSON לכל locale, שנקראים עם `useTranslations`. Intlayer היא שכבת תוכן: ההצהרות יושבות ליד הקומפוננטה, הטיפוסים נגזרים מההצהרה עצמה והקומפילציה נעשית לכל קומפוננטה, כך שעמוד שולח רק את מה שהוא מציג. היא מכסה גם את מה ש-`next-intl` משאירה לכם: תרגום AI, עורך ויזואלי, Intlayer Studio ובדיקת תרגומים חסרים ב-CI. כדי לשמור על ה-API של `next-intl`, השתמשו ב-[compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md).

- [מתאם תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>
<Question title="במה Intlayer שונה מ-i18next ומ-react-i18next?">

`i18next` פותרת מפתחות מחרוזת מול namespaces בזמן ריצה: מפתח ששונה שמו או נכתב בטעות נכשל בשקט, וכל namespace שעמוד נוגע בו מורד במלואו. Intlayer פותרת תוכן בזמן ה-build מול טיפוסים שנוצרו: מפתח שגוי הוא שגיאת קומפילציה, ורק רשומות שמוצגות מגיעות ל-bundle. ל-`i18next` אקוסיסטם תוספים גדול יותר וותק ארוך יותר; ל-Intlayer יש טיפוסים, גודל bundle וכלי עריכה ואוטומציה. ראו את [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md) או את ה-[compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md).

- [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)
- [מתאם תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>
<Question title="האם Intlayer מהיר יותר או קל יותר מהחלופות?">

בגודל ה-bundle והעמודים, כן: קטנים בעד 50% מהגדרות מבוססות namespaces. ה-[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md) מפרסם את השיטה והמספרים לכל פריימוורק, כולל [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md) ו-[Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md), כך שאפשר לשחזר אותם.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md)

</Question>
<Question title="האם כדאי להגר אפליקציה קיימת?">

תלוי במה שמפריע היום. אם זה גודל ה-bundle, תרגומים שחסרים בשקט או מתרגמים שתלויים במפתח, ההגירה משתלמת. אם הקטלוגים קטנים ויציבים, הרווח קטן יותר. אין צורך בשכתוב: ה-[compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) שומרים על ה-API שלכם, ו-[כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) משאירים את קובצי ה-JSON כמקור האמת בזמן ששתי השכבות מתקיימות יחד ([תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) הוצא משימוש ב-v10).

- [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md)
- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)
- [תוסף לסנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)

</Question>
<Question title="מה Intlayer מציע שספריות i18n אחרות אינן מציעות?">

[תוכן Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md), [תוכן שנשלף ממקור חיצוני](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md), טעינת תוכן מקבצים, [עדכוני תוכן חיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/live.md), [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md), [מהדר (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) שמחלץ תוכן מרכיבים קיימים, [וריאנטים של תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md) עבור בדיקות A/B, [אנליטיקה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md) על חשיפת תוכן, [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md), שרת [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md) ו-[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md).

- [תוכן Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [תוכן שנשלף ממקור חיצוני](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)
- [עדכוני תוכן חיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/live.md)
- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [מהדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [וריאנטים של תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md)
- [אנליטיקה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md)
- [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Question>
<Question title="האם ניתן להשתמש ב-Intlayer כמנהל תרגומים בלבד ולשמור על הספרייה הנוכחית שלי?">

כן. Intlayer יכול לייצר את ה-namespaces שלכם בפורמט ובמיקום שהספרייה הנוכחית שלכם מצפה להם, למשל `/messages/{locale}/{namespace}.json`, וכך תקבלו תרגום AI, עורך ויזואלי ובדיקות CI, בעוד קוד האפליקציה שלכם ממשיך להשתמש בספריית ה-i18n הקיימת שלו.

</Question>
<Question title="האם Intlayer הוא חינמי ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל שימוש מסחרי. ה-Studio המנוהל הוא שירות אופציונלי בתשלום שניתן גם [לארח עצמאית (self-hosted)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>

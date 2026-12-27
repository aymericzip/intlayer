---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: הרחבה רשמית ל-VS Code
description: למד כיצד להשתמש בהרחבת Intlayer ב-VS Code כדי לשפר את תהליך הפיתוח שלך. נווט במהירות בין תוכן מתורגם ונהל את המילונים שלך ביעילות.
keywords:
  - VS Code Extension
  - הרחבה ל-VS Code
  - Intlayer
  - Localization
  - לוקליזציה
  - Development Tools
  - כלי פיתוח
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "נוספו ספריות i18n תואמות ופקודת שינוי שם"
  - version: 10.0.0
    date: 2026-12-25
    changes: "הצגת תרגומים חסרים בלשונית Intlayer וחיפוש לפי טקסט"
  - version: 10.0.0
    date: 2026-12-23
    changes: "אזהרה כאשר גרסת Intlayer המותקנת אינה תואמת להרחבה"
  - version: 7.3.0
    date: 2025-11-25
    changes: "הוספת פקודת extract content"
  - version: 6.1.5
    date: 2025-09-30
    changes: "הוספת גיף הדגמה"
  - version: 6.1.0
    date: 2025-09-24
    changes: "הוספת סעיף בחירת סביבה"
  - version: 6.0.0
    date: 2025-09-22
    changes: "לשונית Intlayer / פקודות Fill ו-Test"
  - version: 5.5.10
    date: 2025-06-29
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הרחבה רשמית ל-VS Code

## סקירה כללית

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) היא ההרחבה הרשמית ל-Visual Studio Code עבור **Intlayer**, שנועדה לשפר את חוויית המפתח בעת עבודה עם תוכן מקומי בפרויקטים שלך.

- [קישור להרחבה](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## תכונות

### חילוץ תוכן (Extract Content)

חלצו תוכן מקומפוננטות React / Vue / Svelte / Angular שלכם, הכול בבת אחת או טקסט אחר טקסט בעזרת רמזי `Extract · Ignore` בסוף כל שורה.

![Extract content](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### השלמת מילונים (Fill Dictionaries)

תרגום השפות החסרות בקובץ תוכן בעזרת AI.

![Fill dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### ניווט מיידי

העבירו את העכבר מעל מפתח כדי לקרוא את התרגומים שלו, ולחצו עליו כדי לעבור לקובץ התוכן.

![ניווט בין קומפוננטה לקובץ התוכן שלה](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### שינוי שם מפתחות

לחצו על `F2` על מפתח מילון כדי לשנות את שמו בקובצי התוכן ובכל הקומפוננטות שמשתמשות בו.

![שינוי שם של מפתח מילון](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### מחולל הצהרות תוכן

צור קובצי תוכן של מילונים בפורמטים שונים (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Create content file](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### בדיקת מילונים (Test Dictionaries)

בדוק מילונים עבור תרגומים חסרים.

![Test dictionaties](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### שמור על המילונים שלך מעודכנים

שמור על המילונים שלך מעודכנים עם התוכן העדכני ביותר מהפרויקט שלך.

![Rebuild dictionary](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### סריקת הפרויקט

רשימת הקומפוננטות שהטקסטים שלהן עדיין hard-coded, והמילונים שהקוד שלכם אף פעם לא משתמש בהם.

![קומפוננטות שלא חולצו ותוכן שאינו בשימוש](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## ספריות i18n תואמות

אין צורך לשכתב את הקוד כדי להשתמש בהרחבה. ל-Intlayer יש אדפטר לכל אחת מהספריות הבאות: ה-imports וקריאות התרגום נשארים כפי שהם, ו-Intlayer מספק את התוכן.

![ריחוף ומעבר להגדרה על מפתח של react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

בקריאות האלה תקבלו את הטקסטים בסוף השורה, תצוגה מקדימה בריחוף, מעבר להגדרה, את רשימת **Active File** ואת הזיהוי של תוכן שאינו בשימוש.

| ספרייה                                                                                                         | אדפטר                     | קריאות שההרחבה מבינה                                                                                  |
| -------------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, גם בתבניות                                                      |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

כשפותחים פרויקט שמשתמש באחת מהספריות האלה בלי Intlayer, ההרחבה מציעה להגדיר את האדפטר. בחרו **Set up Intlayer** כדי להריץ את `intlayer init`.

## שימוש

### ניווט מהיר

1. פתחו פרויקט המשתמש ב-Intlayer או ב[ספריית i18n תואמת](#ספריות-i18n-תואמות).
2. אתר קריאה ל-`useIntlayer()`, כגון:

   ```tsx
   const content = useIntlayer("app");
   ```

3. לחץ על **Command-click** (`⌘+Click` ב-macOS) או **Ctrl+Click** (ב-Windows/Linux) על המפתח (למשל `"app"`).
4. VS Code יפתח אוטומטית את קובץ המילון המתאים, למשל `src/app.content.ts`.

### לשונית Intlayer (סרגל הפעילות)

ראו באילו מילונים חסרים תרגומים, השלימו אותם וחפשו תוכן לפי מפתח או לפי טקסט מתוך לשונית צד ייעודית.

![Intlayer Tab (Activity Bar)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

השתמש בלשונית הצדדית כדי לעיין ולנהל מילונים:

- פתחו את סמל Intlayer בסרגל הפעילות. התג שלו מציג את מספר המילונים שחסרים בהם תרגומים.
- **Actions** מתחיל בחשבון Studio שלכם: לחצו עליו כדי להתחבר, לפתוח את Studio או להתנתק. מתחתיו נמצאות כל הפקודות של Intlayer: תוכן (Fill, Review, Test, Build, Extract), Studio (Pull, Push), כלים והגדרה (ספק AI, שרת MCP, agent skills, שרת שפה, כללי lint, CI…).
- **Active File** מציג את המילונים שהקובץ הפתוח משתמש בהם או מצהיר עליהם, עם הטקסט של כל שדה. לחצו על שדה כדי לפתוח את ההצהרה שלו. אם יש בקובץ טקסטים שהם hard-coded, אפשר לחלץ אותם משם.
- **Missing Translations** מציג את המילונים שאינם שלמים ואת השפות שחסרות בהם. שפה חסרה היא אזהרה, או שגיאה אם היא אחת מה-`requiredLocales` שלכם.
- **All Dictionaries** מציג את כל המילונים עם המצב שלהם. העבירו את העכבר מעל שורה כדי לראות תצוגה מקדימה של התרגומים, ולחצו עליה כדי לפתוח את קובץ התוכן. קובץ התוכן הפתוח בעורך מסומן.
- **Not Extracted** מציג את הקומפוננטות שהטקסטים שלהן עדיין hard-coded. הרחיבו את החלק כדי לסרוק את הפרויקט, ואז חלצו קומפוננטה ישירות מהשורה שלה.
- **Unused Content** מציג את המילונים שהקוד שלכם אף פעם לא משתמש בהם. הרחיבו את החלק כדי לסרוק את הפרויקט.
- השתמשו בזכוכית המגדלת של **All Dictionaries** (**Intlayer: Search Dictionaries**) כדי למצוא מילון לפי מפתח, או שדה לפי הטקסט שהאפליקציה מציגה.
- השתמשו בשרביט של שורה כדי להשלים את התרגומים החסרים שלה. לחצו על שורה בלחצן הימני כדי לבצע pull או push.

### גישה לפקודות

בנייה, העלאה, משיכה, השלמה ובדיקה של מילוני תוכן בקלות.

![List commands](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

תוכל לגשת לפקודות מתוך **לוח הפקודות (Command Palette)**:

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Build Dictionaries (בניית מילונים)**
- **Push Dictionaries (העלאת מילונים)**
- **Pull Dictionaries (משיכת מילונים)**
- **Fill Dictionaries (השלמת מילונים)**
- **Test Dictionaries (בדיקת מילונים)**
- **Create Dictionary File (יצירת קובץ מילון)**

### תאימות גרסאות

ההרחבה תואמת לגרסה הראשית של Intlayer. כשהפרויקט משתמש בגרסה ראשית ישנה יותר (למשל Intlayer v9 עם הרחבה v10), פורמט קובצי התוכן, הקונפיגורציה ושרת השפה שונים, ולכן ההרחבה מציגה אזהרה עם שתי פעולות:

- **Run intlayer upgrade**: מריצה בטרמינל את [הפקודה `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/upgrade.md) של הגרסה החדשה. הפקודה משדרגת את החבילות, ואז מבצעת מיגרציה של הקונפיגורציה וקובצי התוכן.
- **Migration guide**: פותחת את הערות הגרסה של כל גרסה ראשית שצריך לעבור דרכה.

הפקודה מבצעת מיגרציה רק לקבצים של הגרסה הראשית הקודמת. מגרסה ישנה יותר, כמו v6, עקבו אחרי מדריכי המיגרציה לפי הסדר. ההרחבה מפנה אליהם גם כשהשדרוג לא הושלם.

### טעינת משתני סביבה

שמרו את מפתחות ה-API של ה-AI ואת ה-client ID וה-secret של Intlayer במשתני סביבה.

כאשר `intlayer.config` קורא את `process.env`, ההרחבה טוענת את קובץ ה-env הראשון שהיא מוצאת בפרויקט כדי להריץ את פקודות Intlayer.

- **סדר טעינה (לפי עדיפות)**: `.env.<env>.local` ← `.env.<env>` ← `.env.local` ← `.env`
- **לא הרסני**: ערכי `process.env` קיימים אינם נדרסים.
- **היקף**: הקבצים נקראים מהתיקייה של פרויקט Intlayer. ב-monorepo, כל פרויקט משתמש בקבצים שלו.

#### בחירת הסביבה הפעילה

פתחו את לוח הפקודות והריצו `Intlayer: Select Environment`, ואז בחרו את הסביבה (למשל `development`, `staging`, `production`). ברירת המחדל היא `development`.

## שאלות נפוצות

<FAQ>

<Question title="איך מוצאים תרגומים חסרים ב-VS Code?">

פתחו את אייקון Intlayer ב-Activity Bar. התג סופר את המילונים הלא שלמים, ו-**Missing Translations** מפרט כל אחד עם ה-locales שחסרים לו. locales שמפורטים ב-`requiredLocales` מוצגים כשגיאות, והאחרים כאזהרות. ה-wand בשורה ממלא את הפערים עם AI.

</Question>

<Question title="איך מחלצים מחרוזות מקודדות לקובצי תרגום ב-VS Code?">

פתחו קומפוננטת React, Vue, Svelte או Angular והשתמשו ברמז `Extract · Ignore` בסוף שורה כדי לטפל בטקסט אחד, או הריצו את פעולת ה-extract כדי להעביר את כולם לקובץ תוכן בבת אחת. כדי למצוא את הקומפוננטות שנותרו, פתחו את **Not Extracted** בלשונית Intlayer.

</Question>

<Question title="האם צריך להתקין את Intlayer LSP בנפרד מתוסף VS Code?">

לא. [שרת השפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md) מגיע עם התוסף ומתחיל מעצמו, כך ש-go to definition, תצוגות hover והשלמת מפתחות עובדים בלי תצורה נוספת. התקינו `@intlayer/lsp` בעצמכם רק עבור עורכים או סוכנים אחרים, כמו Neovim, Helix או Claude Code.

</Question>

</FAQ>

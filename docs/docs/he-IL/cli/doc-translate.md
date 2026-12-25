---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: תרגום מסמכי Markdown"
description: למד כיצד לתרגם קובצי תיעוד באופן אוטומטי באמצעות שירותי תרגום מבוססי AI.
keywords:
  - Translate
  - תרגום
  - Document
  - מסמך
  - Documentation
  - תיעוד
  - AI
  - בינה מלאכותית
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# תרגום מסמך (Translate Document)

הפקודה `doc translate` מתרגמת באופן אוטומטי קובצי תיעוד משפת בסיס לשפות יעד באמצעות שירותי תרגום מבוססי AI.

## נקודות מפתח:

- פיצול קובצי markdown גדולים למקטעים (chunks) שנכנסים בחלון ההקשר (context window) של מודל ה-AI.
- ניסיון חוזר של מקטע כאשר פורמט הפלט שגוי.
- שליחת הקשר האפליקציה והמקטעים הסמוכים לשיפור הדיוק.
- דריסת תרגומים קיימים. העבירו `--skip-if-exists` כדי לשמור עליהם.
- עיבוד קבצים, מקטעים ושפות במקביל באמצעות תור.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` ו-`--locales` הם חובה. הדוגמאות שלהלן משמיטות אותם כדי להציג אפשרות אחת בכל פעם.

## ארגומנטים:

**אפשרויות רשימת קבצים:**

- **`--doc-pattern [docPattern...]`**: תבניות גלוב (glob) להתאמת קובצי תיעוד לתרגום.

  > דוגמה: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: תבניות גלוב להחרגה מתרגום.

  > דוגמה: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: דילוג על הקובץ אם שונה לפני הזמן שצוין.
  - זמן מוחלט, כמו "2025-12-05" (מחרוזת או Date)
  - זמן יחסי במילי-שניות, כמו `1 * 60 * 60 * 1000` (שעה אחת)
  - קריאת זמן העדכון של הקובץ המתורגם באמצעות `fs.stat`, ולכן Git או כלים אחרים שמשנים קבצים עשויים להשפיע עליו.

  > דוגמה: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: דילוג על הקובץ אם שונה בתוך הזמן שצוין.
  - זמן מוחלט, כמו "2025-12-05" (מחרוזת או Date)
  - זמן יחסי במילי-שניות, כמו `1 * 60 * 60 * 1000` (שעה אחת)
  - קריאת זמן העדכון של הקובץ המתורגם באמצעות `fs.stat`, ולכן Git או כלים אחרים שמשנים קבצים עשויים להשפיע עליו.

  > דוגמה: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: דילוג על הקובץ אם הוא כבר קיים.

  > דוגמה: `npx intlayer doc translate --skip-if-exists`

**אפשרויות שפות קלט ופלט:**

- **`--locales [locales...]`**: שפות יעד לתרגום התיעוד אליהן.

  > דוגמה: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: שפת מקור לתרגום ממנה.

  > דוגמה: `npx intlayer doc translate --base-locale en`

**אפשרויות עיבוד קבצים:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: מספר המקטעים המתורגמים בו-זמנית, בכל הקבצים והשפות. ברירת מחדל: 20.

  > דוגמה: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**אפשרויות בינה מלאכותית (AI):**

- **`--model [model]`**: מודל ה-AI לשימוש עבור תרגום (למשל, `gpt-3.5-turbo`).
- **`--provider [provider]`**: ספק ה-AI לשימוש עבור תרגום.
- **`--temperature [temperature]`**: הגדרת טמפרטורה עבור מודל ה-AI.
- **`--api-key [apiKey]`**: מפתח API מותאם אישית עבור שירות ה-AI.
- **`--application-context [applicationContext]`**: הקשר נוסף עבור תרגום ה-AI.
- **`--data-serialization [dataSerialization]`**: פורמט סריאליזציית הנתונים לשימוש בתכונות ה-AI של Intlayer. אפשרויות: `json` (סטנדרטי, אמין), `toon` (פחות אסימונים, פחות עקבי).
- **`--custom-prompt [prompt]`**: התאמה אישית של פרומפט התרגום הבסיסי. ברוב המקרים עדיף להשתמש ב-`--custom-instructions`.

  > דוגמה: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**אפשרויות משתני סביבה:**

- **`--env`**: ציון הסביבה (למשל, `development`, `production`).
- **`--env-file [envFile]`**: קובץ סביבה מותאם אישית לטעינת משתנים ממנו.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.
- **`--no-cache`**: השבתת המטמון.

  > דוגמה: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: הרצת הפקודה בכל פרויקט Intlayer במונוריפו (או רק בנוכחי בהרצה מתוך תיקיית פרויקט). ניתן להזריק אישורים דרך `INTLAYER_PROJECT_CREDENTIALS`, מפת JSON של נתיב פרויקט ל-`{ "clientId", "clientSecret" }`.

  > דוגמה: `npx intlayer doc translate --ci`

**אפשרויות רישום (Log):**

- **`--verbose`**: הפעלת לוגים מפורטים לניפוי שגיאות (ברירת מחדל true בשימוש ב-CLI).

  > דוגמה: `npx intlayer doc translate --verbose`

**אפשרויות הנחיות מותאמות אישית (Custom instructions):**

- **`--custom-instructions [customInstructions]`**: הנחיות שנוספות לפרומפט, כגון כללי עיצוב או תרגום קישורים.

  > דוגמה: `npx intlayer doc translate --custom-instructions "Avoid translating urls, and keep the markdown format"`

  > דוגמה: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**אפשרויות Git:**

- **`--git-diff`**: הרצה רק על קבצים שהשתנו בין הבסיס (ברירת מחדל `origin/main`) לענף הנוכחי (ברירת מחדל `HEAD`).
- **`--git-diff-base`**: הפניית בסיס להשוואת git diff (ברירת מחדל `origin/main`).
- **`--git-diff-current`**: הפנייה נוכחית להשוואת git diff (ברירת מחדל: `HEAD`).
- **`--uncommitted`**: הכללת שינויים שטרם בוצע להם commit.
- **`--unpushed`**: הכללת שינויים שטרם נדחפו (unpushed).
- **`--untracked`**: הכללת קבצים שאינם במעקב (untracked).

  > דוגמה: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > דוגמה: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> נתיב קובץ הפלט נבנה על ידי החלפת התבניות הבאות:
>
> - `/{{baseLocale}}/` ב-`/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` ב-`\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` ב-`_{{locale}}.`
> - `{{baseLocale}}_` ב-`{{locale}}_`
> - `.{{baseLocale}}.` ב-`.{{locale}}.`
>
> אם אף תבנית לא מתאימה, `.{{locale}}` נוסף לפני סיומת הקובץ: `./my/file.md` הופך ל-`./my/file.fr.md` עבור צרפתית.

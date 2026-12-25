---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: סקירת מסמכים מתורגמים"
description: למד כיצד לסקור קובצי תיעוד עבור איכות, עקביות ושלמות בין שפות שונות.
keywords:
  - Review
  - סקירה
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
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "הוספת דגל `--ci`"
  - version: 9.0.0
    date: 2026-08-06
    changes: "החלפת --log ב---mode ורישום סיכום בסיום הריצה. הוספת אפשרות --log"
author: aymericzip
---

# סקירת מסמך (Review Document)

הפקודה `doc review` מנתחת קובצי תיעוד עבור איכות, עקביות ושלמות בין שפות (locales) שונות.

## נקודות מפתח:

- מפצל קבצי markdown גדולים ל-chunks שמתאימים לחלון ההקשר של מודל ה-AI.
- מדלג על chunks שכבר תורגמו ולא השתנו.
- מעבד קבצים ושפות במקביל באמצעות תור.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` ו-`--locales` הם חובה. הדוגמאות שלהלן משמיטות אותם כדי להציג אפשרות אחת בכל פעם.

השתמשו בו כדי לבדוק שקבצים שכבר תורגמו תקינים. ברוב המקרים:

- השתמשו ב-`doc translate` כשהקובץ המתורגם עדיין לא קיים.
- השתמשו ב-`doc review` כשהוא כבר קיים.

> סקירת קובץ שלם צורכת יותר טוקני קלט מתרגומו, אך `doc review` מדלג על החלקים שלא השתנו.

## ארגומנטים:

**אפשרויות רשימת קבצים:**

- **`--doc-pattern [docPattern...]`**: תבניות glob של הקבצים לסקירה.

  > דוגמה: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: תבניות glob של הקבצים להחרגה.

  > דוגמה: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: דילוג על הקובץ אם שונה לפני הזמן שצוין.
  - זמן מוחלט, כגון "2025-12-05" (מחרוזת או Date)
  - זמן יחסי ב-ms, כגון `1 * 60 * 60 * 1000` (שעה אחת)
  - קורא את זמן העדכון של הקובץ באמצעות `fs.stat`, ולכן Git או כלים אחרים שמשנים קבצים עלולים להשפיע עליו.

  > דוגמה: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: דילוג על הקובץ אם שונה לאחר הזמן שצוין.
  - זמן מוחלט, כגון "2025-12-05" (מחרוזת או Date)
  - זמן יחסי ב-ms, כגון `1 * 60 * 60 * 1000` (שעה אחת)
  - קורא את זמן העדכון של הקובץ באמצעות `fs.stat`, ולכן Git או כלים אחרים שמשנים קבצים עלולים להשפיע עליו.

  > דוגמה: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: דילוג על הקובץ אם הוא כבר קיים.

  > דוגמה: `npx intlayer doc review --skip-if-exists`

**אפשרויות מצב סקירה (Review mode):**

- **`--mode [mode]`**: אופן הרצת הסקירה. ברירת המחדל היא `apply`.

  - `apply`: תרגום הבלוקים השונים באמצעות AI וכתיבת הקבצים.
  - `report`: ללא קריאה ל-AI. רושם ליומן את הבלוקים הדורשים תשומת לב (מספרי שורות ותוכן, שפת הבסיס ושפות היעד), כדי שסוכן אחר יוכל לכתוב את התרגומים.
  - `synthesis`: ללא קריאה ל-AI וללא פלט לכל בלוק. רושם רק את הסיכום הסופי.

  > דוגמה: `npx intlayer doc review --mode report`

  > דוגמה: `npx intlayer doc review --mode synthesis`

כל מצב מסתיים בסיכום: המסמכים המתואמים עם מסמך הבסיס שלהם, ואלה שנותרו בהם בלוקים לעריכה.

**אפשרויות שפות קלט ופלט:**

- **`--locales [locales...]`**: שפות היעד לסקירה.

  > דוגמה: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: שפת מקור (מסמך בסיס) להשוואה מולה.

  > דוגמה: `npx intlayer doc review --base-locale en`

**אפשרויות עיבוד קבצים:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: מספר הסקירות (קובץ אחד בשפה אחת) שרצות בו-זמנית. ברירת מחדל: 3, מקסימום: 10.

  > דוגמה: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**אפשרויות בינה מלאכותית (AI):**

- **`--model [model]`**: מודל AI (למשל `gpt-3.5-turbo`).
- **`--provider [provider]`**: ספק AI.
- **`--temperature [temperature]`**: ה-temperature של מודל ה-AI.
- **`--api-key [apiKey]`**: מפתח API משלכם לשירות ה-AI.
- **`--application-context [applicationContext]`**: הקשר נוסף עבור ה-AI.
- **`--data-serialization [dataSerialization]`**: פורמט הנתונים של תכונות ה-AI: `json` (סטנדרטי, אמין), `toon` (פחות טוקנים, פחות עקבי).
- **`--custom-prompt [prompt]`**: התאמה אישית של prompt הסקירה הבסיסי. ברוב המקרים עדיף `--custom-instructions`.

  > דוגמה: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**אפשרויות משתני סביבה:**

- **`--env`**: ציון הסביבה (למשל, `development`, `production`).
- **`--env-file [envFile]`**: קובץ סביבה מותאם אישית לטעינת משתנים.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.
- **`--no-cache`**: השבתת המטמון.

  > דוגמה: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: הרצת הפקודה בכל פרויקט Intlayer במונוריפו (או רק בנוכחי בהרצה מתוך תיקיית פרויקט). ניתן להזריק אישורים דרך `INTLAYER_PROJECT_CREDENTIALS`, מפת JSON של נתיב פרויקט ל-`{ "clientId", "clientSecret" }`.

  > דוגמה: `npx intlayer doc review --ci`

**אפשרויות רישום (Log):**

- **`--verbose`**: הפעלת לוגים מפורטים לניפוי שגיאות (ברירת מחדל true בשימוש ב-CLI).

  > דוגמה: `npx intlayer doc review --verbose`

**אפשרויות הנחיות מותאמות אישית (Custom instructions):**

- **`--custom-instructions [customInstructions]`**: הוראות שמתווספות ל-prompt, כגון כללי עיצוב או תרגום כתובות URL.

  > דוגמה: `npx intlayer doc review --custom-instructions "Avoid translating urls, and keep the markdown format"`

  > דוגמה: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**אפשרויות Git:**

- **`--git-diff`**: רץ רק על קבצים שהשתנו בין הבסיס (ברירת מחדל `origin/main`) לענף הנוכחי (ברירת מחדל `HEAD`).
- **`--git-diff-base`**: הפניית בסיס להשוואת git diff (ברירת מחדל `origin/main`).
- **`--git-diff-current`**: הפנייה נוכחית להשוואת git diff (ברירת מחדל: `HEAD`).
- **`--uncommitted`**: הכללת שינויים שטרם בוצע להם commit.
- **`--unpushed`**: הכללת שינויים שטרם נדחפו (unpushed).
- **`--untracked`**: הכללת קבצים שאינם במעקב (untracked).

  > דוגמה: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > דוגמה: `npx intlayer doc review --uncommitted --unpushed --untracked`

> נתיב קובץ הפלט נבנה על ידי החלפת התבניות הבאות:
>
> - `/{{baseLocale}}/` ב-`/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` ב-`\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` ב-`_{{locale}}.`
> - `{{baseLocale}}_` ב-`{{locale}}_`
> - `.{{baseLocale}}.` ב-`.{{locale}}.`
>
> אם אף תבנית לא מתאימה, `.{{locale}}` מתווסף לפני סיומת הקובץ: עבור צרפתית, `./my/file.md` הופך ל-`./my/file.fr.md`.

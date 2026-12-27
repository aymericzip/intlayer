---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: ערך Locale שגוי מתקבל מתוך ה-URL
description: 'פתרון בעיה שבה נקרא locale שגוי מתוך ה-URL ב-Next.js, כגון "about" במקום "en", על ידי שימוש במבנה התיקיות [locale] ש-Intlayer מצפה לו.'
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - הגדרות
  - configuration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# ערך Locale שגוי מתקבל מתוך ה-URL

## תיאור הבעיה

בעת ניסיון לגשת לפרמטר ה-locale מתוך ה-URL, ייתכן שתיתקל בבעיה שבה ערך ה-locale שגוי:

```js
const { locale } = await params;
console.log(locale); // מחזיר "about" במקום ה-locale המצופה
```

## פתרון

### 1. אימות מבנה הקבצים

ודא שנתיב ה-App Router ב-Next.js עוקב אחר המבנה הבא:

```bash
src/app/[locale]/about/page.tsx
```

### 2. בדיקת הגדרות ה-Middleware

הבעיה מתרחשת לעתים קרובות כאשר ה-middleware אינו קיים או אינו מופעל. קובץ ה-middleware צריך להיות ממוקם בנתיב:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

במצב ברירת המחדל `prefix-no-default` ה-middleware משכתב נתיבים ללא קידומת. לדוגמה, הוא משכתב פנימית את `/about` ל-`/en/about`.

### 3. תבניות URL בהתאם להגדרות

#### הגדרת ברירת מחדל (`routing.mode: 'prefix-no-default'`)

- אנגלית: `/about`
- צרפתית: `/fr/about`
- ספרדית: `/es/about`

#### עם `routing.mode: 'prefix-all'`

- אנגלית: `/en/about`
- צרפתית: `/fr/about`
- ספרדית: `/es/about`

#### עם `routing.mode: 'no-prefix'`

- אנגלית: `/about`
- צרפתית: `/about`
- ספרדית: `/about`

לפרטים נוספים אודות אפשרויות הגדרה אלו, עיין ב-[תיעוד ההגדרות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

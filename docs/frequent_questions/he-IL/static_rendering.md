---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: רינדור סטטי לעומת דינמי עם i18n ב-Next.js
description: "מדוע כלי העזר של next-intl הופכים נתיבי i18n ב-Next.js לדינמיים, וכיצד לשמור על דפים מתורגמים מרונדרים באופן סטטי."
keywords:
  - סטטי
  - דינמי
  - רינדור
  - i18n
  - next.js
  - next-intl
  - intlayer
  - framework
  - middleware
  - הגדרות
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# רינדור סטטי לעומת דינמי עם i18n ב-Next.js

## הבעיה עם **next-intl**

- **מה קורה?**
  כאשר אתה משתמש ב-`useTranslations`, ב-`getTranslations` או בכל כלי עזר של next-intl _בתוך Server Component_ באפליקציה עם ניתוב i18n‏ (`/en/…`, `/fr/…`), Next.js מסמן את הנתיב כולו כ-**דינמי (dynamic)**. ([Next Intl][1])

- **מדוע?**
  next-intl מאתר את ה-locale הנוכחי מתוך כותרת שהיא ייעודית לבקשה בלבד (`x-next-intl-locale`) דרך `headers()`. מכיוון ש-`headers()` הוא **API דינמי**, כל רכיב שניגש אליו מאבד את האופטימיזציה הסטטית שלו. ([Next Intl][1], [Next.js][2])

- **מעקף רשמי (Boilerplate)**
  1. ייצוא `generateStaticParams` עם כל locale נתמך.
  2. קריאה ל-`setRequestLocale(locale)` ב-**כל** layout/page _לפני_ שאתה קורא ל-`useTranslations`. ([Next Intl][1])
     זה מבטל את התלות ב-header, אבל עכשיו יש קוד נוסף לתחזק.

## כיצד **intlayer** עוקף את הבעיה

**בחירות ארכיטקטוניות**

1. **פרמטר נתיב בלבד (Route-param only)**, ה-locale מגיע מתוך מקטע ה-URL של `[locale]` ש-Next.js כבר מעביר לכל עמוד.
2. **באנדלים בזמן הידור (Compile-time bundles)**, תרגומים מיובאים כמודולי ES רגילים, כך שהם עוברים tree-shaking ומוטמעים בזמן ה-build.
3. **ללא ממשקי API דינמיים**, `useIntlayer()` קורא מתוך React context, ולא מ-`headers()` או מ-`cookies()`.
4. **מעט הגדרות נוספות**, כשהדפים נמצאים תחת `app/[locale]/`, הוסיפו `export { generateStaticParams } from "next-intlayer";` כדי ש-Next.js יבצע prerendering לקובץ HTML לכל locale.

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers

---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "מתאמי תאימות של Intlayer עבור ספריות i18n קיימות"
description: "הגרו את פתרון ה-i18n הקיים שלכם ל-Intlayer ללא חיכוך באמצעות מתאמי תאימות (compat adapters)."
keywords:
  - תאימות
  - הגירה
  - בינאום
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# מתאמי תאימות של Intlayer

Intlayer מספקת **מתאמי תאימות** לספריות ה-i18n הנפוצות ביותר, כך שתוכלו להעביר אפליקציה גדולה בלי לשכתב אותה.

חבילות מתאמים אלו חושפות את **אותו ה-API הציבורי בדיוק** של ספריות ה-i18n הקיימות שלכם, אך מאצילות את כל עבודת התרגום ל-Intlayer בזמן ריצה.

## כיצד זה עובד

כאשר אתם משתמשים במתאם תאימות, אינכם צריכים לשכתב את הייבואים (imports) באפליקציה שלכם או לשנות את אופן השימוש ב-hooks וברכיבי התרגום. במקום זאת, תוספי ה-bundler של Intlayer מבצעים כינוי (aliasing) אוטומטי של הייבואים הקיימים שלכם לחבילות התאימות של Intlayer.

לדוגמה, מפתח מחליף את `import { useTranslation } from 'react-i18next'` ב-`import { useTranslation } from '@intlayer/react-i18next'` (מתבצע אוטומטית באמצעות תוסף ה-bundler), והאפליקציה ממשיכה לעבוד כשהתרגומים מוגשים כעת ממילוני Intlayer. המפתחות מקבלים טיפוסים לפי מילוני ה-Intlayer שלכם גם כאשר מייבאים מחבילת `@intlayer/*`: ‏TypeScript אינו עוקב אחר ה-alias של ה-bundler.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## מתאמי תאימות זמינים

בחרו את הספרייה הקיימת שלכם למטה כדי לראות כיצד להגר בצורה חלקה:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/lingui.md)

המדריכים שלב אחר שלב מופיעים ב[סקירת המעבר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration.md).

## שאלות נפוצות

<FAQ>

<Question title="האם adapters התאימות של Intlayer עובדים רק עם Vite?">

לא. `next-intl` ו-`next-i18next` כוללים תוסף ל-Next.js, `@nuxtjs/i18n` מוחלף במודול Nuxt, ול-`ngx-translate` יש תוסף esbuild עבור Angular CLI לצד תוסף ה-Vite. במקומות אחרים, אפשר לשנות את שמות ה-imports לחבילת `@intlayer/*` ולהוסיף את תוסף Intlayer של ה-bundler שלכם, כפי שמתואר ב[מדריכי המעבר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration.md). עם Astro, `astro-intlayer/compat` מייצא אינטגרציה אחת לכל מתאם.

</Question>

<Question title="מה ההבדל בין adapter תאימות לבין מעבר מלא ל-Intlayer?">

adapter תאימות שומר על הקריאות הקיימות שלכם, כמו `t()` או `<FormattedMessage>`, ומגיש אותן ממילוני Intlayer. מעבר מלא מחליף את הקריאות האלה ב-`useIntlayer` ומעביר את התוכן לקובצי `.content.ts` ליד הקומפוננטות. אפשר להתחיל עם ה-adapter ולהמיר קומפוננטה אחת בכל פעם.

</Question>

<Question title="האם צריך להמיר את קובצי ה-JSON של התרגומים כדי להשתמש ב-adapter תאימות?">

לא. [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) מפנה את Intlayer לקובצי ההודעות הקיימים שלכם ומצהיר על ה-`format` שלהם: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` או `po`. Intlayer מקמפל אותם למילונים בזמן ה-build, כך שהמתרגמים יכולים להמשיך לעבוד על אותם קבצים.

</Question>

</FAQ>

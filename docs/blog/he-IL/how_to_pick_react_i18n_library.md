---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "ספריית ה-i18n הטובה ביותר ל-React ב-2027: איך לבחור"
description: "השוואה בין react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee ו-Intlayer לפי גודל bundle, דליפת תוכן, בטיחות טיפוסים ו-RSC, עם נתוני benchmark."
keywords:
  - ספריית i18n הטובה ביותר ל-react
  - react i18n
  - react internationalization
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - השוואת ספריות react i18n
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# ספריית ה-i18n הטובה ביותר ל-React: איך לבחור ב-2027

React אינה מגיעה עם פרימיטיב i18n מובנה. הספרייה שתבחרו ביום הראשון תקבע כיצד יישמרו התרגומים, כיצד הם יגיעו ל-bundle, וכמה עבודה ידנית תישאר באחריותכם בשנים הבאות. רוב הצוותים בוחרים לפי פופולריות, ואז מגלים את הפשרות הארכיטקטוניות כשהם מגיעים ל-2,000 מפתחות.

מדריך זה מתמקד ב-React טהור (Vite, React Router, TanStack Start). ל-Next.js יש אילוצים משלו, הנסקרים ב-[השוואת ספריות ב-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md). המספרים לקוחים מ-[השוואת הביצועים ב-TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md) שהורצה ב-5 בדצמבר 2026: אותה אפליקציה של 10 עמודים ו-10 שפות, שנבנתה עם כל אחת מהספריות.

- [השוואת ספריות ב-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md)
- [השוואת הביצועים ב-TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)

## התשובה הקצרה

הספרייה הנכונה תלויה בפרויקט שלכם. ברירות המחדל הבאות מכסות את רוב המקרים.

- **אתם כבר משתמשים ב-`react-i18next` והיא עובדת**: השאירו אותה. יש לה את האקוסיסטם הגדול ביותר ואת מספר התשובות הגבוה ביותר ברשת. תכננו בעצמכם namespaces, טעינה מושהית וטיפוסים למפתחות, כי אף אחד מהם אינו פעיל כברירת מחדל.
- **התרגומים מגיעים אליכם בפורמט ICU מ-TMS או מסוכנות**: `react-intl` או `use-intl`. שתיהן קוראות ICU באופן מקורי.
- **אתם רוצים כמה שפחות JavaScript בכל עמוד ומקבלים שלב `extract` / `compile`**: Lingui. היא הוסיפה 4.5 KB לכל עמוד לעומת האפליקציה ללא i18n, הנמוך ביותר בקבוצה.
- **אתם רוצים מפתחות עם טיפוסים ותוכן ללא דליפה, בלי לפצל namespaces ידנית**: Intlayer. עם `importMode: "dynamic"`, היא הייתה הספרייה היחידה עם 0% תוכן מעמודים אחרים ו-0% תוכן משפות אחרות, בלי שום עבודה על namespaces.

## תוכן העניינים

<TOC/>

## שש שאלות שיש לענות עליהן לפני שמשווים בין ספריות

טבלת תכונות חסרת תועלת אם אינכם יודעים אילו שורות באמת רלוונטיות עבורכם. עברו תחילה על שאלות אלו:

1. **כיצד האפליקציה מרונדרת?** SPA בלבד, SSR עם hydration, או React Server Components (RSC). ב-SPA, פונקציות hooks מבוססות Context פועלות בכל מקום. ב-RSC, שימוש ב-hook מחייב הוספת `"use client"` לכל רכיב שמרנדר טקסט, כך שתזדקקו גם ל-API בצד השרת.
2. **מי כותב את התרגומים?** מפתחים, צוות פנימי שמשתמש במערכת TMS, סוכנות שמספקת קובצי ICU, או צינור אוטומטי מבוסס AI. גורם זה מכתיב את פורמט הקטלוג יותר מכל פרט API.
3. **כמה שפות ועמודים יש באפליקציה?** שתי שפות וחמישה עמודים יכולים להרשות לעצמם לטעון הכל מראש. עשר שפות וחמישים נתיבים לא יכולים, ואסטרטגיית הטעינה הופכת לגורם העלות העיקרי.
4. **האם אתם זקוקים לטיפוסים על מפתחות (Types on keys)?** שגיאת כתיב ב-`t("checkout.totl")` תעבור קומפילציה בכל ספרייה מבוססת מפתחות אלא אם תגדירו את הטיפוסים ידנית בעצמכם. החליטו האם זה קביל עבורכם.
5. **מה מכילה המחרוזת?** טקסט פשוט, צורות ריבוי, או משפטים עם רכיב `<Link>` באמצע. תוכן עשיר (rich content) הוא המקום שבו רוב ה-APIs הופכים למסורבלים.
6. **מהו אורך החיים המתוכנן של הפרויקט?** אב-טיפוס לשלושה חודשים ומוצר לחמש שנים אינם דורשים את אותה כמות של כלי בנייה ותשתיות.

רשמו לעצמכם את התשובות. כל הניתוח שלהלן מתייחס אליהן ישירות.

## תמונת המצב הכוללת

חמש עשרה שנות i18n ב-JavaScript מתחלקות לארבעה גלים ארכיטקטוניים, וספריות ה-React שתשוו מגיעות מתוכם.

![היסטוריית ספריות בינאום ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="מילוני זמן ריצה (2011 עד 2017): i18next, react-intl">

קטלוגי JSON הנטענים לזיכרון, חיפוש `t("a.b")` בזמן ריצה, וניתוח ICU או תחביר מותאם אישית בדפדפן. המערכות האקולוגיות הגדולות ביותר, סביבות זמן הריצה הכבדות ביותר, ותמיכה בטיפוסים רק בהגדרה ידנית (opt-in).

</Accordion>
<Accordion header="פקודות מאקרו בזמן בנייה (2018 עד 2021): Lingui, typesafe-i18n">

הודעות מחולצות בזמן בנייה, מקומפלות לקטלוגים קומפקטיים וארגומנטים מוגדרי טיפוסים. שלב בנייה נוסף (`extract`, `compile`) בתמורה לחבילות קוד (bundles) קטנות יותר.

</Accordion>
<Accordion header="ממוקדות שרת (2022 עד 2024): use-intl / next-intl">

תוכננו סביב SSR ורכיבי שרת. רינדור בשרת והידרציה רק של מה שהלקוח צריך. עדיין מבוססות מפתחות וריכוזיות.

</Accordion>
<Accordion header="מהדרים ותוכן המוצב בצמוד לרכיבים (2024 עד 2026): Paraglide, Intlayer, wuchale">

התוכן מקומפל לפונקציות התומכות ב-tree-shaking או למילונים ברמת הרכיב. טיפוסים נוצרים אוטומטית, תרגומים חסרים מכשילים את הבנייה, ותרגום מבוסס AI פועל ישירות מה-CLI.

</Accordion>
</AccordionGroup>

המאמר על [ההיסטוריה של בינאום ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md) מפרט כיצד כל גל ענה על הבעיות של הגל שקדם לו.

- [ההיסטוריה של בינאום ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## ההחלטה החשובה ביותר: היכן התוכן שמור ומתי הוא נטען

לכל ספריית i18n ב-React יש מבנה דומה: store, provider ו-hook. כל מה שה-provider מקבל מגיע בסופו של דבר ל-bundle של הלקוח או ל-payload של ה-hydration. לכן שתי הבחירות המבניות הן:

- **תוכן מרוכז או מתוחם (Scoped):** קובץ `en.json` יחיד לכל האפליקציה, או הצהרה אחת לכל רכיב (או לכל namespace).
- **ייבוא סטטי או דינמי:** הכל נכלל ב-bundle בעת ההפעלה, או שהשפה והנתיב הפעילים נמשכים לפי דרישה.

התרשים שלהלן מעריך את ה-payload של אפליקציה תיאורטית בעלת 1 עד 10 עמודים, המתורגמת ל-1 עד 10 שפות, עם כ-30 KB של טקסט לכל עמוד.

![דליפת תוכן תיאורטית לפי ארכיטקטורה](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

תוכן מרוכז עם ייבוא סטטי גדל בשני הצירים: 10 עמודים כפול 10 שפות שווים 300 KB של טקסט בכל עמוד. ייבוא דינמי מסיר את ציר השפות. תיחום (Scoping) מסיר את ציר העמודים. רק השילוב של שניהם שומר על גודל קבוע ושטוח.

אין זו תכונה מובנית של ספרייה, אלא עניין של משמעת הנדסית. ניתן לתחם את `react-i18next` באמצעות namespaces וטעינה מושהית. ניתן לפצל את `use-intl` לפי נתיב. אך שום דבר אינו כופה זאת, ורכיב `<Button>` משותף הקורא ל-`t("common:cta")` הופך בשקט את ה-namespace של `common` לתלות של כל נתיב באפליקציה. ה-[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md) מודד זאת כ"דליפה מנתיבים אחרים" ו"דליפה משפות אחרות", וזהו המקור לרוב הפערים בין הספריות.

- [Benchmark בדיקות השוואתיות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

אם תשובתכם לשאלה 3 הייתה "שפות רבות, עמודים רבים", העניקו לסעיף זה משקל רב יותר מכל העדפת API. המאמר על [i18n ברמת הרכיב לעומת מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md) מרחיב על היבט התחזוקה של אותה בחירה.

- [i18n ברמת הרכיב לעומת מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)

## הספריות המועמדות

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![אקוסיסטם של ספריות React i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| ספרייה                  | מודל תוכן                        | טיפוסים למפתחות                    | פורמט הודעות                | גודל ספרייה (gzip) |
| :---------------------- | :------------------------------- | :--------------------------------- | :-------------------------- | :----------------- |
| `react-i18next`         | JSON מרכזי, namespaces           | בהגדרה ידנית (`CustomTypeOptions`) | i18next (סיומות ריבוי)      | 20.0 KB            |
| `react-intl` (FormatJS) | JSON מרכזי, ICU                  | בהגדרה ידנית (חילוץ + union)       | ICU                         | 15.8 KB            |
| `@tolgee/react`         | מרכזי, עריכה בתוך ההקשר          | ללא                                | ICU                         | 13.8 KB            |
| `use-intl`              | JSON מרכזי, ICU                  | בהגדרה ידנית (declaration merging) | ICU                         | 13.0 KB            |
| `react-intlayer`        | `.content.ts` לכל רכיב           | נוצרים, פעילים כברירת מחדל         | Intlayer (+ ICU דרך מתאמים) | 4.8 KB             |
| Lingui                  | טקסט מקור בקוד, קטלוגים מקומפלים | מתוך המהדר                         | ICU דרך פקודות מאקרו        | 3.7 KB             |
| Paraglide               | פונקציות הודעה שנוצרות           | נוצרים                             | פורמט עצמאי                 | 1.7 KB             |

גודל הספרייה הוא ה-provider וה-hook בתוך רכיב ריק, לאחר bundling ו-minification. לבדו הוא אומר מעט: זמן הריצה של Paraglide קטן כי הקוד נוצר בתוך המאגר שלכם. מה שהמשתמשים מורידים בפועל הוא הספרייה יחד עם התוכן של העמוד, וזה מה שהטבלה הבאה מודדת.

### מה עמוד שולח בפועל

אותה אפליקציה, נמדדת לכל עמוד. האפליקציה ללא i18n שוקלת 117.3 KB של JavaScript (gzip). "JS נוסף" הוא התוצאה הטובה ביותר שכל ספרייה השיגה מבין ארבע אסטרטגיות טעינה. שתי עמודות הדליפה משתמשות בטעינה דינמית ללא namespaces, וכך מתחילות רוב האפליקציות.

| ספרייה          | JS נוסף לכל עמוד (האסטרטגיה הטובה ביותר) | תוכן מעמודים אחרים (ללא namespaces) | תוכן משפות אחרות (ללא namespaces) |
| :-------------- | :--------------------------------------- | :---------------------------------- | :-------------------------------- |
| Lingui          | +4.5 KB                                  | 0%                                  | 9.3%                              |
| Intlayer        | +10.5 KB                                 | 0%                                  | 0%                                |
| `use-intl`      | +13.2 KB                                 | 89.8%                               | 0%                                |
| Paraglide       | +13.6 KB                                 | 0%                                  | 49.7% (אין מצב דינמי)             |
| `react-intl`    | +15.6 KB                                 | 89.7%                               | 0%                                |
| `@tolgee/react` | +17.8 KB                                 | 90.0%                               | 0%                                |
| `react-i18next` | +19.7 KB                                 | 89.7%                               | 23.0%                             |

גרסאות: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. [התוצאות הגולמיות](https://github.com/intlayer-org/benchmark-i18n/tree/main) כוללות כל עמוד וכל שפה.

- [התוצאות הגולמיות](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` ו-Tolgee מגיעות כולן ל-0% דליפה, אבל רק אחרי שמפצלים את ההודעות ל-namespaces לכל נתיב וטוענים אותם בטעינה מושהית. Lingui שולחת הכי מעט קוד. Intlayer מגיעה ל-0% בשני הצירים כי התוכן כבר מוצהר ברמת הרכיב. ל-Paraglide אין טעינה לפי שפה, ולכן עם 2 שפות חצי מהטקסט המתורגם בעמוד לעולם אינו מוצג.

שני דברים שהטבלאות אינן מציגות: Paraglide מייצרת קוד לתוך המאגר שלכם, מה שמחייב שלב יצירה מחדש לפני כל commit וגורר קונפליקטים במיזוגים בקבצים שנוצרו. בנוסף, Intlayer דורשת תוסף bundler (`vite-intlayer` או מקביל), ולכן אינה יכולה לפעול בסביבה ללא שלב בנייה (no-build setup).

## פעילות Commits

כמות ה-commits מציגה כמה עבודה מושקעת בכל פרויקט. מונו-ריפו כולל את כל החבילות שהוא משחרר, לכן יש לקרוא את המספר כאינדיקציה לרמת הפעילות ולא כמדד איכות בלעדי.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## הורדות ב-npm

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

נתוני הורדות מתגמלים את הפתרונות הוותיקים ביותר ולא בהכרח את הטובים ביותר. ספרייה ששוחררה לפני שנים עדיין מותקנת על ידי כל פרויקט שבחר בה בעבר, בכל הרצת CI ועל ידי כל חבילה שתלויה בה. הכמות משקפת אינרציה יותר מאשר בחירה עדכנית.

עוזרי AI מעצימים את האפקט. ספריות כמו `next-intl`, `i18next` ו-`vue-i18n` נפוצות בכל הקוד שעליו אומנו המודלים, ולכן הם מציעים אותן כברירת מחדל ללא השוואה עם חלופות. כל הצעה כזו מייצרת הורדות נוספות, המזינות את ההמלצה הבאה. השוו על סמך נתוני ביצועים אמיתיים ולא על סמך ספירת הורדות בלבד.

## התאימו את התשובות שלכם לספרייה

<AccordionGroup>
<Accordion header="אב-טיפוס (MVP), צוות קטן, מעט שפות">

בחרו בפתרון הפשוט ביותר שעובד ואל תשקיעו יתר על המידה בתשתיות. `react-i18next` עם קובץ JSON בודד לכל שפה תספיק לחלוטין, ועשור של תשובות ב-Stack Overflow יחסוך לכם זמן יקר. דלגו על namespaces עד שיהיה בהם צורך אמיתי. אם האב-טיפוס יהפוך למוצר מלא, תכננו מראש מעבר לתוכן מתוחם; [מתאם התאימות של react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-i18next.md) הופך מעבר כזה להדרגתי ופשוט.

- [מתאם תאימות עבור react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-i18next.md)

</Accordion>
<Accordion header="התרגומים מגיעים מסוכנות או מ-TMS התומך ב-ICU">

פורמט הקטלוג שלכם נקבע מראש. הספרייה `react-intl` תומכת ב-ICU באופן מקורי וכלי החילוץ של FormatJS נבנו עבור צינור עבודה זה. גם `use-intl` קוראת פורמט ICU. הספרייה `react-i18next` דורשת את תוסף ה-ICU ומפתחות ריבוי משלה ללא התוסף. Intlayer קוראת ICU דרך המתאמים שלה ל-`react-intl` ול-`next-intl`, שמשאירים את הקטלוגים שלכם כפי שהם. פורמט ה-`.content.ts` שלה משתמש בתחביר ריבוי משלו, ולכן צינור עבודה מבוסס ICU צריך לעבור דרך מתאם.

</Accordion>
<Accordion header="אפליקציה גדולה, נתיבים רבים, תקציב ה-bundle קריטי">

העדיפו תוכן מתוחם וטעינה דינמית כברירת מחדל ולא כעניין של מוסכמה בלבד. `Lingui` מגיעה לכך באמצעות קומפילציה. Paraglide מפצלת לפי עמוד אך לא לפי שפה. Intlayer מגיעה לכך באמצעות הצהרות ברמת הרכיב: נתיב מייבא רק את המילונים שהרכיבים שלו משתמשים בהם. עם `react-i18next` או `use-intl`, תכננו את אסטרטגיית ה-namespaces והטעינה המושהית כבר ביום הראשון ואכפו אותה בסקירות קוד (code reviews), מכיוון שהכלים עצמם לא יאכפו זאת.

</Accordion>
<Accordion header="בטיחות טיפוסים (Type safety) היא דרישת חובה בלתי מתפשרת">

כל ספרייה מבוססת מפתחות יכולה לתמוך בטיפוסים, אך כמעט אף אחת אינה עושה זאת כברירת מחדל. אם אינכם רוצים לתחזק declaration merging שצריך להתמודד עם namespaces הנטענים בהשהיה, בחרו בספרייה שבה הטיפוסים נוצרים ישירות מתוך התוכן: `Lingui`, `Paraglide` או Intlayer. המאמר על [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md) משווה מה כל כלי מסוגל לתפוס בזמן הבנייה.

- [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md)

</Accordion>
<Accordion header="תוכן עשיר מרובה: markdown, קישורים בתוך משפטים, רכיבים מותאמי שפה">

צמתים עשירים (rich nodes) הם המקום שבו פונקציית `t()` המחזירה מחרוזת בלבד מתחילה להתפרק. ל-`react-i18next` ול-`Lingui` יש את רכיב `<Trans>`, ל-`react-intl` יש תגיות rich text, וכולן מסורבלות יותר בהשוואה למחרוזת פשוטה. צמתי התוכן של Intlayer מקבלים JSX, Markdown ואובייקטים מקוננים ישירות, מה שמתאים הרבה יותר כאשר התוכן מורכב יותר מסתם תוויות בממשק.

</Accordion>
<Accordion header="התרגומים ייווצרו על ידי AI וייבדקו על ידי מפתחים">

במקרה כזה, קובץ JSON מרכזי אינו עוד דרישת חובה, מכיוון שאין מערכת TMS לייבא אליה. תוכן המוצב בצמוד לרכיבים לצד כלי CLI שמשלים שפות חסרות מספקים את הנתיב הקצר ביותר. פקודת ה-`fill` של Intlayer פועלת עם מפתח ה-API האישי שלכם (OpenAI, Anthropic, Mistral, Gemini) או עם מודל מקומי, ומתרגמת אך ורק את מה שהשתנה. Tolgee ו-Locize מוכרות תרגום AI מנוהל בענן, וה-README של Paraglide מפנה כעת ל-General Translation לאותה משימה.

</Accordion>
<Accordion header="ייתכן שתעברו ל-Next.js App Router בעתיד">

מנגנון ה-Context של React אינו חוצה את גבול השרת והלקוח. ספריות שנבנו סביב hook של צד הלקוח בלבד (`react-i18next`, `react-intl`) יזדקקו ל-API מקביל בצד השרת ביום שבו תאמצו RSC. הספריות `use-intl` (כ-`next-intl`) ו-Intlayer (כ-`next-intlayer`) כבר כוללות הפרדה זו. קראו את [המדריך ל-i18n ב-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md) לפני שתקבעו דפוס קבוע.

- [המדריך ל-i18n ב-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## היכן כל ספרייה מתקשה

מגבלות גלויות, שכן לכל אפשרות יש כאלה:

- **`react-i18next`**: הכבדה ביותר בקבוצה, פורמט ריבוי משלה, תחזוקת טיפוסים דורשת הגדרות ידניות, ומפתחות מתים מצטברים בשקט לאורך זמן.
- **`react-intl`**: חוויית מפתח (DX) מסורבלת (`useIntl()` ואז `formatMessage({ id })`), מופע גלובלי הקשור לצמתים רבים.
- **`use-intl`**: קלה להתחלה, קשה למיטוב. שילוב של namespaces, טעינה דינמית וטיפוסים מאט מאוד את קצב הפיתוח.
- **`Lingui`**: שלב בנייה נוסף של `extract` ו-`compile`, מספר תחבירים חופפים (`t()`, תבנית מתויגת, `i18n.t()`, `<Trans>`) שמבלבלים הן מפתחים והן עוזרי AI.
- **`Paraglide`**: קבצים הנוצרים ישירות בתוך המאגר, כל הודעה נשלחת יחד עם כל השפות שלה, והשפה נקבעת מחדש בכל קריאה במקום להיקרא מתוך store. מאז נובמבר 2026 הפרויקט שייך ל-General Translation.
- **`Tolgee`**: ללא טיפוסים על מפתחות, תהליך קליטה מורכב יותר, עיקר המשיכה הוא עריכה בתוך ההקשר (in-context editing).
- **`Intlayer`**: מחייבת תוסף לבנייה, אקוסיסטם קטן יותר, ICU רק דרך מתאמי התאימות, ותוכן המפוזר על פני בסיס הקוד מעצם התכנון כך שייצוא קובץ JSON בודד למתרגם דורש שימוש בכלי עזר.
- **`gt-react`, `lingo.dev`**: אינן מומלצות ב-benchmark: שגיאות מכסה (quota) בזמן בנייה, נעילת ספק ובעיות בריאקטיביות שחייבו כפיית רינדור מחדש של ה-provider.

## כיצד כל אפשרות נראית בקוד

אותו רכיב בדיוק, סיכום עגלת קניות עם כותרת וצורת ריבוי, כתוב בכל אחת מהספריות המועמדות. החלק המעניין אינו הרכיב עצמו, אלא המקום שבו התוכן נשמר ומה שבודק הטיפוסים יודע עליו.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

צורות ריבוי הן מפתחות עם סיומת הנפתרים דרך `Intl.PluralRules`. הפונקציה `t` מוגדרת כ-`(key: string) => string` אלא אם תצהירו על `CustomTypeOptions`, כך שהקריאה `t("titel")` תעבור קומפילציה ללא שגיאה.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

שימוש ב-ICU מקצה לקצה, שזה הפורמט שרוב מערכות ה-TMS מייצאות. טיפוסים על `id` מגיעים משלב החילוץ של `formatjs` בתוספת union שנוצר אוטומטית, ולא ישירות מהקופסה.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

אותו מבנה כמו ב-`next-intl` ללא הקישורים הספציפיים ל-Next.js. מפתחות מקבלים טיפוסים ברגע שמרחיבים את `AppConfig` עם טיפוס ההודעות; פיצול ה-namespaces נשאר באחריותכם.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="English">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="French">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="Spanish">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

שפת המקור נכתבת ישירות בתוך הרכיב; שפות אחרות נשמרות בקובצי `.po` תחת מזהים מגובבים (hashed ids) לאחר הרצת `lingui extract`. שכחה של שלב `extract` או `compile` תוביל לנסיגה (fallback) שקטה לאנגלית.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

כל הודעה היא פונקציה מוגדרת טיפוסים שנוצרת אוטומטית, כך שמפתח חסר מהווה שגיאת ייבוא (import error). התיקייה `paraglide/` נוצרת בתוך המאגר שלכם ומיוצרת מחדש בכל שינוי.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

כל השפות נשמרות בקובץ יחיד בצמוד לרכיב. טיפוסים נוצרים בזמן בנייה, כך ש-`title` מושלם אוטומטית ושגיאת כתיב תכשיל את `tsc` ללא צורך ב-declaration merging. מחיקת התיקייה מוחקת את המחרוזות יחד איתה.

  </Tab>
</Tabs>

כבר משתמשים ב-`react-i18next`, `react-intl` או `Lingui`? מתאמי התאימות ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/lingui.md)) מספקים כינויים (aliases) לייבוא ברמת ה-bundler, כך שה-API הקיים ימשיך לפעול בזמן שאתם מעבירים רכיב אחר רכיב. [מדריך ההגירה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-i18next_to_intlayer.md) מכסה את שאר השלבים.

- [מתאם עבור react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-i18next.md)
- [מתאם עבור react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-intl.md)
- [מתאם עבור Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/lingui.md)
- [מדריך הגירה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-i18next_to_intlayer.md)

## נקודות למחשבה לפני שמתחייבים

טבלת תכונות מציגה מה הספרייה יודעת לעשות כיום. הנקודות הבאות ממחישות כיצד תיראה שגרת החיים איתה.

**בדקו את פעילות המאגר (Repository Activity).**

כמות commits, זמן מענה ל-issues, והאם גרסת ה-minor האחרונה שוחררה השנה. תכנון מעולה ללא מתחזק פעיל הוא הגירה שמחכה לקרות.

**אל תבחרו לפי כמות ההורדות ב-npm.**

הספרייה המותקנת ביותר היא זו ששוחררה ראשונה, לא זו שהכי מתאימה לבסיס קוד של React ב-2027. הורדות מודדות היסטוריה, לא התאמה.

![דירוג ספריות i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**שאלו מי מממן את המתחזק, ומה הוא מוכר.**

רוב ספריות ה-i18n הפופולריות ממומנות על ידי חברה שמוכרת ניהול תרגומים:

- `i18next`: ה-README שלה מציג את Locize כ-"the official service by i18next's creators", והפקודה `i18next-cli localize` מחברת אליה פרויקטים חדשים.
- Lingui: ב-README מופיע לוגו של Crowdin כשותפה, והמפתח השני הכי פעיל ב-commits הוא ראש צוות הנדסה ב-Crowdin.
- `next-intl` / `use-intl`: ה-README הציג את Crowdin כשותפה עד גרסה 4.15.
- Paraglide: הצטרפה ל-General Translation ב-16 בנובמבר 2026, וה-README שלה ממליץ כעת על GT לתרגום קובצי ההודעות.
- Tolgee: הספרייה היא שער הכניסה לפלטפורמה של Tolgee עצמה.

מתחזקים צריכים מימון, וחסות היא הדרך שבה רוב הקוד הפתוח שורד. ובכל זאת היא משפיעה על ה-roadmap: לחברה שגובה תשלום לפי מילה מאוחסנת או מילה מעובדת אין סיבה רבה להפוך את התרגום לחינמי בתוך ה-toolchain שלכם. Intlayer אינה גובה תשלום לפי מילה. `intlayer fill` קורא למודל עם המפתח שלכם, ול-[CMS באירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md) אין מגבלה על מושבים, מילים או פרויקטים.

- [CMS באירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

**האם הספרייה מוכנה לסוכני AI (AI Agents)?**

סוכנים מתקשים לעיתים קרובות עם i18n: הם שוכחים שפות, ממציאים מפתחות ומערבבים תחבירי הודעות. האם הספרייה מספקת [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md) או [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md) כך שהסוכן יוכל לרשום, למלא ולבדוק תוכן? והאם טעינת התוכן ממוטבת כברירת מחדל, או שמישהו יצטרך לבדוק namespaces וטעינות מושהות מדי רבעון?

- [כישורי סוכן (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)
- [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)

**בטיחות טיפוסים (Type safety) מהקופסה.**

לא "יכולה לתמוך בטיפוסים עם הגדרות נוספות", אלא "מפתח שגוי מכשיל את `tsc` בהתקנה חדשה". בדקו מה קורה עם מפתח שאינו קיים, ועם שפה שחסר בה תרגום אחד.

**זיהוי תוכן שאינו בשימוש.**

קטלוגים נוטים רק לגדול. תהליך הבנייה של Intlayer מנקה שדות שאינם בשימוש ומתעד אותם (`build.purge`). הספרייה Paraglide משיגה זאת באופן מבני, מכיוון שפונקציית הודעה שאינה נקראת מוסרת ב-tree-shaking. כל שאר הספריות משאירות את הניקוי לאחריותכם.

**חוויית פיתוח (DX).**

זמן הגדרה עד למחרוזת המתורגמת הראשונה, תמיכת [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md) או [תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md) המציג את התרגום בריחוף (hover) ומקפיץ להצהרה, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md) למילוי, בדיקה ודחיפת תוכן, [מהדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) או מחלץ המוציא מחרוזות מקודדות מתוך הרכיבים כדי שלא תנהלו כל מחרוזת מפתח-אחר-מפתח, ואפשרות לאנשי תוכן שאינם מפתחים לערוך תוכן ([עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) או [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)) ללא צורך ב-pull request.

- [שרת שפה (LSP)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [ממשק CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [מהדר (Compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [מערכת CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

## שאלות נפוצות

<FAQ>

<Question title="האם react-i18next היא עדיין ברירת מחדל טובה ב-2027?">

כן, עבור רוב הצוותים. יש לה את האקוסיסטם הגדול ביותר ואת כמות התשובות הגדולה ביותר ברשת. העלויות שלה ממשיות אך צפויות: סביבת זמן הריצה הכבדה ביותר, פורמט ריבוי מותאם אישית, ובטיחות טיפוסים ותיחום שעליכם להגדיר ולהגן עליהם בעצמכם.

</Question>

<Question title="לאיזו ספריית i18n ל-React יש את ה-bundle הקטן ביותר?">

ב-benchmark של TanStack Start מדצמבר 2026, Lingui הוסיפה הכי מעט JavaScript לכל עמוד (+4.5 KB מעל האפליקציה ללא i18n), אחריה Intlayer (+10.5 KB), `use-intl` (+13.2 KB) ו-Paraglide (+13.6 KB). `react-i18next` הוסיפה הכי הרבה (+19.7 KB). אלה מספרים של המקרה הטוב ביותר: ללא namespaces, רוב הספריות שולחות גם את התוכן של כל שאר העמודים.

</Question>

<Question title="מהי ספריית ה-i18n הנפוצה ביותר ל-React?">

`react-i18next`, בפער גדול בהורדות npm. ההורדות משקפות את מה שנבחר לפני שנים ואת מה שעוזרי AI מציעים כברירת מחדל, ולכן הן אומרות מעט על ההתאמה לפרויקט חדש.

</Question>

<Question title="האם אני זקוק לספרייה מבוססת מהדר (Compiler-based)?">

רק אם גודל ה-bundle, טיפוסים הנוצרים אוטומטית או בדיקות מפתחות חסרים בזמן בנייה הם בין הדרישות המרכזיות שלכם. עבור אפליקציה קטנה עם שתי שפות, ספריית זמן ריצה פשוטה יותר. המאמר על [i18n מבוסס מהדר לעומת דקלרטיבי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md) מסביר מה מהדרים מעניקים והיכן הם עלולים לטעות.

- [i18n מבוסס מהדר לעומת דקלרטיבי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md)

</Question>

<Question title="האם ניתן להחליף ספרייה מאוחר יותר מבלי לשכתב כל רכיב?">

באופן חלקי. ספריות מבוססות מפתחות חולקות מבנה דומה מספיק כדי שמתאם תאימות יוכל לספק כינוי (alias) מ-API אחד למשנהו, וזו הדרך שבה מתאמי Intlayer פועלים. פורמטים של הודעות (ICU לעומת i18next לעומת כלי עזר) אינם מומרים אוטומטית, כך שצורות ריבוי ואינטרפולציה הן החלק שתצטרכו לעדכן.

</Question>

<Question title="האם בחירת הספרייה משפיעה על SEO?">

באופן עקיף. מה שזחלנים (crawlers) רואים נקבע על ידי ניתוב, `hreflang`, תגית `<html lang>` והשאלה האם הטקסט נמצא ב-HTML שמרונדר בשרת. ספריות מסוימות מספקות כלי עזר לכך, ורובן משאירות זאת לאחריותכם. עיינו ב-[מדריך hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md).

- [מדריך hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## קריאה נוספת

<iframe title="פתרון ה-i18n הטוב ביותר עבור Vite ו-React? גלו את Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [השוואת ביצועים של ספריות i18n: גודל bundle, דליפות וזמני החלפת שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)
- [דוח TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)
- [react-i18next לעומת react-intl לעומת Intlayer, תכונה אחר תכונה](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next לעומת next-intl לעומת Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md)
- [ההיסטוריה של בינאום ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)
- [i18n מבוסס מהדר לעומת דקלרטיבי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md)
- [i18n ברמת הרכיב לעומת מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)
- [כיצד פועל מיטוב bundle בזמן בנייה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
- [הגדרת i18n באפליקציית Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md)
- [GT רכשה את Paraglide: האם כדאי לעבור ל-Intlayer?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/migrate_from_paraglide_to_intlayer.md)
- [חלופה בקוד פתוח ל-Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/crowdin.md)

מדריכים מקבילים עבור

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_solid_i18n_library.md)

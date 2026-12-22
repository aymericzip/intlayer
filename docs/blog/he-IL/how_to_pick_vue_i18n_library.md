---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "i18n ב-Vue וב-Nuxt: הספרייה הטובה ביותר ב-2027"
description: "vue-i18n, ‏@nuxtjs/i18n, ‏fluent-vue, ‏Tolgee, ‏Paraglide ו-Intlayer בהשוואה ל-Vue 3 ול-Nuxt: גודל bundle, טיפוסים למפתחות ו-SSR, עם נתוני benchmark."
keywords:
  - ספריית i18n הטובה ביותר ל-vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - בינאום vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - השוואת ספריות i18n ל-vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# ספריית ה-i18n הטובה ביותר ל-Vue ול-Nuxt: איך לבחור ב-2027

"Vue i18n" הוא גם מונח כללי וגם השם של הספרייה שכמעט כולם מתקינים. `vue-i18n` היא ברירת מחדל טובה, אבל היא לא האפשרות היחידה, והשאלות שצריכות להכתיב את הבחירה (SSR או לא, כמה דפים, מי כותב את התרגומים) כמעט אף פעם לא נשאלות לפני `npm install`.

המדריך הזה מכסה את Vite + Vue 3 ואת Nuxt. המספרים מגיעים מה-[benchmark של Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md) שהורץ ב-5 בדצמבר 2026: אותה אפליקציית Vite + Vue של 10 דפים, שנבנתה עם כל אחת מהספריות.

- [ה-benchmark של Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md)

## התשובה הקצרה

ברירות המחדל האלה מכסות את רוב הפרויקטים ב-Vue וב-Nuxt.

- **אפליקציית Vite + Vue 3 עם מעט לוקאלים**: `vue-i18n` במצב Composition API, עם `@intlify/unplugin-vue-i18n` ל-build מסוג runtime-only. יש לה האקוסיסטם הגדול ביותר, ובגודל כזה מספיק לטעון כל לוקאל בעצלות עם `import()`.
- **אפליקציית Nuxt שצריכה נתיבים לפי לוקאל, `hreflang` ותגיות SEO**: `@nuxtjs/i18n`. המודול עוטף את `vue-i18n` ומטפל בניתוב, בזיהוי השפה ובתגיות ה-head בלי לכתוב קוד.
- **התרגומים שלכם מגיעים כ-ICU מ-TMS או מסוכנות תרגום**: Tolgee קוראת ICU באופן מובנה. ‏`vue-i18n` משתמשת בתחביר ריבוי משלה וצריכה message compiler מותאם כדי לקרוא ICU.
- **אתם רוצים מפתחות עם טיפוסים בלי לתחזק סכמה**: Paraglide או Intlayer. שתיהן מג'נרטות את הטיפוסים מהתוכן.
- **התוכן שלכם חורג מתוויות UI (markdown, קישורים בתוך משפטים) או מתורגם על ידי AI**: Intlayer. צמתי התוכן שלה מקבלים markdown ו-HTML, ו-`intlayer fill` מתרגם את הלוקאלים החסרים עם מפתח ה-API שלכם.

## תוכן עניינים

<TOC/>

## שש שאלות לענות עליהן לפני שמשווים ספריות

1. **SPA של Vite + Vue 3 או Nuxt?** ב-SPA, עלות הקטלוג היא בעיה של ה-bundle של ה-JS. ב-Nuxt היא גם בעיה של ה-payload של ה-HTML, כי ההודעות עוברות סריאליזציה לתוך ה-state של ה-SSR ועוברות hydration. מהסיבה הזו רוב הדיווחים בנוסח "vue-i18n איטית" מגיעים מאפליקציות Nuxt.
2. **מי כותב את התרגומים?** מפתחים, TMS, סוכנות שמספקת סטרינגים ב-ICU, או pipeline של AI. ‏`vue-i18n` משתמשת בתחביר ריבוי משלה שמופרד ב-pipe, לא ב-ICU. זה משנה אם הסטרינגים מגיעים מבחוץ.
3. **כמה לוקאלים ודפים?** שני לוקאלים וחמישה דפים יכולים לשלוח הכול. עשרה לוקאלים וארבעים נתיבים לא יכולים, ואסטרטגיית הטעינה הופכת לעלות המרכזית.
4. **צריכים טיפוסים על המפתחות?** `t("cart.totl")` מתקמפל ב-`vue-i18n` אלא אם אתם מעבירים generic של סכמת הודעות, והסכמה הזו מתנגשת עם קטלוגים שנטענים בעצלות.
5. **מה התוכן מכיל?** תוויות UI בלבד, או markdown, קישורים בתוך משפטים ובלוקים לכל לוקאל. בתוכן עשיר, `t()` שמחזירה סטרינג נעשית מסורבלת.
6. **האם CSP הוא אילוץ?** ה-build ברירת המחדל של `vue-i18n` מקמפל הודעות בדפדפן עם `new Function`. ‏builds מסוג runtime-only צריכים את `@intlify/unplugin-vue-i18n` כדי לקמפל מראש בזמן ה-build.

רשמו את התשובות. כל מה שבהמשך מתייחס אליהן.

## תמונת המצב במבט אחד

לאקוסיסטם של Vue יש פחות ספריות i18n מאשר ל-React, והן מגיעות מגלים ארכיטקטוניים שונים.

![ההיסטוריה של ספריות i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="מילונים בזמן ריצה (2015 עד 2019): vue-i18n, ‏@nuxt/i18n">

`vue-i18n` הופיעה ב-2015 ומאז היא ברירת המחדל. ‏`@nuxt/i18n` עוטף אותה עם ניתוב לפי לוקאל, תגיות SEO וטעינה עצלה לכל לוקאל. ההודעות מתקמפלות לפונקציות render, בזמן ה-build אם מוסיפים את ה-unplugin, ובדפדפן אחרת.

</Accordion>
<Accordion header="פורמטים חלופיים (2020): fluent-vue">

קובצי `.ftl` של Mozilla Fluent הביאו תחביר הודעות ידידותי יותר, עם וריאנטים שמתחשבים בדקדוק. אין טיפוסים למפתחות, ופלאגין ה-Vite טוען את כל הלוקאלים לכל דף.

</Accordion>
<Accordion header="קומפיילר ותוכן לצד הקוד (2024 עד 2026): Paraglide, ‏Intlayer">

Paraglide מג'נרטת פונקציה אחת לכל הודעה ומשאירה ל-bundler לבצע tree-shaking לשאר. ‏Intlayer מצהירה על התוכן לכל קומפוננטה בקובצי `.content.ts` ומג'נרטת ממנו טיפוסים.

</Accordion>
</AccordionGroup>

[ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md) מתארת כל גל בפירוט.

- [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## ההחלטה החשובה ביותר: איפה התוכן נמצא ומתי הוא נטען

שתי בחירות מבניות מסבירות את רוב ההבדל ב-bundle בין ההגדרות:

- **תוכן מרוכז או מוגבל לקומפוננטה.** קובץ `locales/en.json` אחד לכל האפליקציה, או הצהרה אחת לכל קומפוננטה.
- **import סטטי או דינמי.** הכול בעלייה, או הלוקאל הפעיל (ובאופן אידיאלי גם הנתיב הפעיל) נטען לפי דרישה.

הגרף מעריך את ה-payload עבור אפליקציה תיאורטית של 1 עד 10 דפים, שמתורגמת ל-1 עד 10 לוקאלים, עם כ-30 KB טקסט לכל דף.

![זליגת תוכן תיאורטית לפי ארכיטקטורה](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` תומכת בציר הדינמי: `setLocaleMessage` אחרי `import()` אומר שאתם מפסיקים לשלוח תשעה לוקאלים שאף אחד לא קורא. מה שהיא לא נותנת לכם הוא ציר הדפים. קטלוג לוקאל הוא אובייקט אחד, וטעינה שלו טוענת את הטקסטים של כל הדפים. ב-SPA אף אחד לא שם לב. ב-Nuxt, עם `@nuxtjs/i18n` ויותר מעשרה דפים, כל נתיב נושא את הסטרינגים של כל שאר הנתיבים, פעמיים: ב-chunk של ה-JS וב-payload של ה-SSR.

[ה-benchmark של Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md) מודד את זה כ"זליגה מנתיבים אחרים" וכ"זליגה מלוקאלים אחרים". אם התשובה שלכם לשאלה 3 הייתה "הרבה דפים", תנו לחלק הזה משקל גדול יותר מכל העדפת API. הפוסט [i18n לפי קומפוננטה לעומת i18n מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md) מכסה את צד התחזוקה של אותה פשרה.

- [ה-benchmark של Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md)
- [i18n לפי קומפוננטה לעומת i18n מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)

## הספריות המועמדות

![האקוסיסטם של ספריות i18n ל-Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| ספרייה         | מודל התוכן                                                  | טיפוסים למפתחות               | פורמט הודעות                            | גודל הספרייה (gzip)    |
| :------------- | :---------------------------------------------------------- | :---------------------------- | :-------------------------------------- | :--------------------- |
| Paraglide      | פונקציות הודעה מג'ונרטות                                    | מג'ונרטים                     | משלה                                    | 59.2 KB                |
| `fluent-vue`   | קובצי `.ftl` ‏(Mozilla Fluent)                               | לא                            | Fluent                                  | 29.5 KB                |
| `vue-i18n`     | קטלוגים מרכזיים לכל לוקאל, בלוקי `<i18n>` אופציונליים ב-SFC | אופציונליים (generic של סכמה) | משלה (ריבוי עם pipe)                    | 27.3 KB                |
| `@nuxtjs/i18n` | כמו `vue-i18n`, ועוד ניתוב ותגיות SEO                       | כמו `vue-i18n`                | כמו `vue-i18n`                          | `vue-i18n` ועוד המודול |
| `@tolgee/vue`  | מרכזי, עריכה בהקשר                                          | לא                            | ICU                                     | 13.7 KB                |
| `vue-intlayer` | `.content.ts` לכל קומפוננטה                                 | מג'ונרטים, פעילים כברירת מחדל | Intlayer (+ ICU, ‏vue-i18n דרך `format`) | 5.3 KB                 |

גודל הספרייה הוא הפלאגין יחד עם ה-composable בקומפוננטה ריקה, אחרי bundling ו-minification. קראו את המספר של Paraglide בזהירות: הקוד שלה מג'ונרט לתוך ה-repo שלכם, כך שהגבול בין ספרייה לתוכן לא עובר באותו מקום כמו אצל האחרות.

גרסאות: `vue-i18n` 11.4.25, ‏`fluent-vue` 3.8.3, ‏`@tolgee/vue` 7.4.0, ‏Paraglide 3.5.0, ‏`vue-intlayer` 9.10.0. ‏`@nuxtjs/i18n` לא נכלל ב-benchmark.

### מה דף שולח בפועל

גודל הספרייה לבדו לא אומר הרבה. מה שהמשתמשים מורידים הוא הספרייה ועוד התוכן של הדף. באותה הרצה, האפליקציה בלי i18n טוענת 43.4 KB של JavaScript לכל דף ‏(gzip).

- **`vue-i18n`**: ‏65.3 KB לדף עם namespaces לכל נתיב וטעינה דינמית, ו-0% תוכן מדפים אחרים או מלוקאלים אחרים. בלי namespaces, ‏90% מהתוכן המתורגם ב-bundle של דף שייך לדפים אחרים.
- **`@tolgee/vue`**: ‏60.8 KB עם טעינה דינמית. התוכן מלוקאלים אחרים יורד ל-0%, התוכן מדפים אחרים נשאר ב-90%.
- **`fluent-vue`**: ‏174.0 KB בהגדרת ברירת המחדל שלה, כל לוקאל וכל דף בכל bundle, הדף הכבד ביותר בהרצה.
- **Intlayer**: ה-build הדינמי שלה נמדד זהה ל-build הסטטי, ‏141.4 KB כשכל הדפים וכל הלוקאלים ב-bundle, בכל ארבע הגרסאות שנבדקו מאז ספטמבר. ה-benchmark עוד לא אישר פיצול לפי נתיב ב-Vue, אז מדדו את זה על האפליקציה שלכם.
- **Paraglide**: הרצה לא מלאה, אין נתון ברמת הדף.

כמה מאפליקציות ה-Vue רצו רק באופן חלקי, ו-[התוצאות הגולמיות](https://github.com/intlayer-org/benchmark-i18n/tree/main) מסמנות את זה לכל מדד.

- [התוצאות הגולמיות](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## פעילות commits

ה-commits מראים כמה עבודה נכנסת לכל פרויקט. ‏monorepos סופרים כל package שהם מפרסמים, אז קראו את המספר כסימן לפעילות, לא לאיכות.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## הורדות ב-npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

ההורדות מתגמלות את הפתרונות הוותיקים ביותר, לא את הטובים ביותר. ספרייה שיצאה לפני שנים עדיין מותקנת על ידי כל פרויקט שבחר בה אז, בכל הרצת CI ועל ידי כל package שתלוי בה. המספר מודד אינרציה יותר מבחירה חדשה. עוזרי AI מוסיפים לזה: הם מציעים את `vue-i18n` כברירת מחדל כי היא ממלאת את הקוד שעליו הם אומנו.

## התאמת התשובות שלכם לספרייה

<AccordionGroup>
<Accordion header="SPA של Vite, צוות קטן, מעט לוקאלים">

`vue-i18n` במצב Composition ‏(`legacy: false`), עם `@intlify/unplugin-vue-i18n` ל-build מסוג runtime-only ולוקאלים שנטענים בעצלות עם `import()`. בלוקי `<i18n>` ב-SFC שמים את ההודעות לצד הקומפוננטה, אבל ה-tooling לחילוץ ול-TMS סביבם דל יותר מאשר סביב קטלוגי JSON, אז החליטו מוקדם במה הצוות משתמש.

</Accordion>
<Accordion header="התרגומים מגיעים מ-TMS או מסוכנות שמספקת ICU">

תחביר הריבוי של `vue-i18n` ‏(`"no item | one item | {count} items"`) הוא לא ICU והוא לא נייד. ייצוא מ-TMS לא ייצר אותו, וצריך להסביר אותו למתרגמים. ‏`vue-i18n` יכולה לקרוא ICU דרך message compiler מותאם, Tolgee קוראת אותו באופן מובנה, ו-Intlayer קוראת סטרינגים של ICU או של `vue-i18n` דרך האפשרות `format` שלה. הסכימו על הפורמט לפני שהקטלוג הראשון נוצר.

</Accordion>
<Accordion header="אפליקציה גדולה, הרבה נתיבים, תקציב ל-bundle או ל-payload של ה-SSR">

תכננו תוכן מוגבל לקומפוננטה וטעינה דינמית מהיום הראשון. ‏`vue-i18n` הגיעה ל-0% זליגה ב-benchmark, אבל רק עם namespaces לכל נתיב שאתם מגדירים ידנית, ושום דבר לא אוכף אותם: קומפוננטה משותפת שמייבאת namespace גלובלי מבטלת את הפיצול בשקט. ‏Intlayer מצהירה על התוכן לכל קומפוננטה כך שנתיב מייבא רק את המילונים שהוא משתמש בהם, אף שה-benchmark של Vue עוד לא אישר את זה. ‏Paraglide נשענת על tree-shaking של פונקציות מג'ונרטות ואין לה טעינה לפי לוקאל.

</Accordion>
<Accordion header="בטיחות טיפוסים היא דרישה שאין עליה ויכוח">

אפשר להוסיף טיפוסים ל-`vue-i18n` על ידי העברת generic של סכמה ל-`createI18n`. זה עובד, וזה נשבר ברגע שהקטלוגים נטענים בעצלות, כי הסכמה מתארת הודעות שאולי עוד לא נטענו. אם אתם לא רוצים לתחזק את זה, בחרו ספרייה שהטיפוסים שלה מג'ונרטים מהתוכן: Paraglide או Intlayer. הפוסט [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md) משווה מה כל אחת תופסת בזמן ה-build.

- [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md)

</Accordion>
<Accordion header="התוכן הוא יותר מתוויות UI">

דפי markdown, משפטים עם `<RouterLink>` באמצע, קומפוננטות לכל לוקאל. ל-`vue-i18n` יש `<i18n-t>` לאינטרפולציה של קומפוננטות, שעובד אבל מסורבל. צמתי התוכן של Intlayer מקבלים markdown, ‏HTML ואובייקטים מקוננים ישירות, וזה מתאים יותר כשהאפליקציה עתירת תוכן.

</Accordion>
<Accordion header="התרגומים ייוצרו על ידי AI">

במקרה כזה ל-JSON המרוכז לא נשאר צרכן שמצדיק אותו. תוכן לצד הקוד יחד עם CLI שממלא את הלוקאלים החסרים הוא הדרך הקצרה יותר. הפקודה `fill` של Intlayer רצה עם מפתח API משלכם (OpenAI, ‏Anthropic, ‏Mistral, ‏Gemini) ומתרגמת מחדש רק את מה שהשתנה.

</Accordion>
</AccordionGroup>

## Nuxt i18n: מה מוסיף @nuxtjs/i18n

`@nuxtjs/i18n` הוא `vue-i18n` ועוד מה שאתר Nuxt צריך סביבו:

- נתיבים לפי לוקאל: אסטרטגיית ניתוב (`prefix`, ‏`prefix_except_default`, ‏`prefix_and_default` או `no_prefix`) ו-helpers כמו `useLocalePath`, ‏`useSwitchLocalePath` ו-`<NuxtLinkLocale>`.
- זיהוי שפה מהדפדפן, שנשמר בעוגייה.
- תגיות SEO: ‏`useLocaleHead` מוציא קישורי `hreflang`, ‏`og:locale` ו-`<html lang>`.
- קובצי לוקאל שנטענים לפי לוקאל, במקום כולם בעלייה.

זה לבד מצדיק את המודול לאתר תוכן עם קומץ דפים. הוא חולק את המגבלה של `vue-i18n`: קטלוג מכסה לוקאל שלם, כך שמעבר לעשרה דפים בערך ה-payload של ה-SSR נושא את הטקסטים של כל הנתיבים. כדי לפצל אותו צריך לחבר ידנית הודעות לכל נתיב, או לעבור לתוכן מוגבל לקומפוננטה.

כדי לשמור על ה-API של `@nuxtjs/i18n` בזמן ש-Intlayer מגישה את התוכן, [מתאם התאימות `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/nuxtjs-i18n.md) משכפל את ה-composables של הניתוב שלו. [המדריך ל-Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nuxt.md) מכסה התקנה מאפס.

- [מתאם התאימות `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/nuxtjs-i18n.md)
- [המדריך ל-Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nuxt.md)

## איפה כל ספרייה נופלת

- **`vue-i18n`**: ‏runtime כבד, פורמט ריבוי משלה, טיפוסים אופציונליים ושבירים עם טעינה עצלה, אין הגבלה לפי נתיב כברירת מחדל, ומפתחות מתים מצטברים בשקט. השארת `legacy: true` באפליקציית Vue 3 שומרת את שכבת התאימות ל-Vue 2 ומאבדת את הטיפוסים של `useI18n()`.
- **`fluent-vue`**: תחביר הודעות נעים, אין טיפוסים למפתחות, והגדרת ה-Vite ברירת המחדל מאגדת כל שפה לתוך כל דף.
- **`@tolgee/vue`**: אין טיפוסים למפתחות, ועריכה בהקשר היא הסיבה העיקרית לבחור בה.
- **Paraglide**: קבצים מג'ונרטים שעושים להם commit ל-repo ומג'נרטים אותם מחדש לפני כל push, והלוקאל נפתר בכל קריאה להודעה במקום להיקרא מ-store ריאקטיבי. הפרויקט הצטרף ל-General Translation בנובמבר 2026.
- **Intlayer**: פלאגין build חובה, אקוסיסטם קטן יותר, התחביר המקורי שלה הוא לא ICU (‏ICU עובר דרך האפשרות `format` או דרך מתאמי התאימות), פיצול לפי נתיב שעוד לא אושר ב-benchmark של Vue, ותוכן שמפוזר ב-codebase מעצם התכנון, כך שייצוא JSON אחד למתרגם דורש tooling.

## איך כל אפשרות נראית בקוד

אותה קומפוננטה, סיכום עגלת קניות עם כותרת וריבוי, כתובה עם כל אחת מהמועמדות. החלק המעניין הוא לא ה-template, אלא איפה התוכן נמצא ומה `vue-tsc` יודע עליו.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

ריבוי שמופרד ב-pipe הוא הפורמט של vue-i18n עצמה, לא ICU, ו-`{count}` הוא אינטרפולציה עם שם. ה-templates יכולים לקרוא גם ל-`$t` הגלובלי. ‏`t` מקבל כל סטרינג, אלא אם אתם מעבירים generic של סכמת הודעות ל-`createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="English">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="French">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

התחביר של Fluent מטפל היטב בריבוי ובווריאנטים דקדוקיים. מזהי ההודעות הם סטרינגים בלי טיפוסים, ופלאגין ה-Vite מאגד כל לוקאל לתוך כל דף.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

כל הודעה היא פונקציה מג'ונרטת עם טיפוסים, כך שמפתח חסר הוא שגיאת import. התיקייה `paraglide/` מג'ונרטת לתוך ה-repo שלכם ומג'ונרטת מחדש בכל שינוי.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      "he-IL": "העגלה שלכם",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      "he-IL": plural({ one: "פריט אחד", other: "{{count}} פריטים" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

כל הלוקאלים בקובץ אחד לצד הקומפוננטה. הטיפוסים מג'ונרטים בזמן ה-build, כך ש-`title` מקבל השלמה אוטומטית ושגיאת הקלדה מכשילה את `vue-tsc`. ‏`<title />` מרנדר node שהעורך הוויזואלי יכול לסמן; `{{ items(props.count) }}` מחזיר את הסטרינג הפשוט.

  </Tab>
</Tabs>

כבר עובדים עם `vue-i18n`? [מתאם התאימות `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/vue-i18n.md) מגדיר alias ל-package ברמת ה-bundler, כך ש-`useI18n()`, ‏`$t`, ריבוי עם pipe ו-`v-t` ממשיכים לעבוד בזמן ש-Intlayer מגישה את התוכן. [מדריך המיגרציה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_vue-i18n_to_intlayer.md) מסביר איך לעזוב את המתאם בהמשך, ויש גם [מדריך ייעודי ל-Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_nuxtjs_i18n_to_intlayer.md).

- [מתאם התאימות `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/vue-i18n.md)
- [מדריך המיגרציה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_vue-i18n_to_intlayer.md)
- [מדריך ייעודי ל-Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_nuxtjs_i18n_to_intlayer.md)

## לפני שמתחייבים

טבלת פיצ'רים אומרת לכם מה ספרייה עושה היום. הנקודות האלה אומרות לכם איך יהיה לחיות איתה.

**בדקו את הפעילות ב-repository.**

commits, זמן התגובה ל-issues, והאם גרסת ה-minor האחרונה יצאה השנה. תכנון טוב בלי מתחזק הוא מיגרציה שמחכה לקרות.

![דירוג ספריות i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**שאלו מי משלם למתחזק, ומה הוא מוכר.**

כמה מספריות ה-i18n של Vue קשורות לחברה שמוכרת ניהול תרגומים:

- `vue-i18n`: ‏Crowdin נותנת חסות ב-GitHub למתחזק שלה.
- `@tolgee/vue`: הספרייה היא נקודת הכניסה לפלטפורמה של Tolgee עצמה.
- Paraglide: הצטרפה ל-General Translation ב-16 בנובמבר 2026, וה-README שלה ממליץ עכשיו על GT לתרגום קובצי ההודעות.

מתחזקים צריכים מימון, וחסות היא הדרך שבה רוב הקוד הפתוח שורד. ובכל זאת היא משפיעה על ה-roadmap: לחברה שגובה לפי מילה מתארחת או לפי מילה מעובדת אין הרבה סיבות להפוך את התרגום לחינמי בתוך ה-toolchain שלכם. ‏Intlayer לא גובה לפי מילה. `intlayer fill` קורא למודל עם המפתח שלכם, ול-[CMS בהתקנה עצמית](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md) אין מגבלת מושבים, מילים או פרויקטים.

- [CMS בהתקנה עצמית](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

**האם היא מוכנה לסוכני AI?**

סוכנים עדיין מתקשים עם i18n: הם שוכחים לוקאלים, ממציאים מפתחות ומערבבים תחבירי הודעות. האם הספרייה מגיעה עם [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md) או עם [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md) כדי שהסוכן יוכל להציג, למלא ולבדוק תוכן? והאם טעינת התוכן ממוטבת כברירת מחדל, או שמישהו צריך לעבור על namespaces ו-imports עצלים בכל רבעון?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)
- [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)

**זיהוי תוכן שלא בשימוש.**

קטלוגים רק גדלים. ה-build של Intlayer מסיר שדות שלא בשימוש ומתעד אותם בלוג (`build.purge`). ‏Paraglide מגיעה לשם דרך הארכיטקטורה, כי פונקציית הודעה שאף אחד לא קורא לה עוברת tree-shaking. כל השאר משאירות לכם את הניקוי.

**חוויית מפתח.**

חפשו [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md) או [הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md) שמציגים תרגומים ב-hover, ‏[CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md) למילוי ולבדיקה של תוכן, [קומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) שמחלץ סטרינגים מקודדים, ודרך שבה מי שאינם מפתחים יכולים לערוך תוכן ([עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) או [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)) בלי pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [קומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

## שאלות נפוצות

<FAQ>

<Question title="האם vue-i18n היא עדיין ברירת המחדל הנכונה ב-2027?">

עבור רוב אפליקציות ה-Vue, כן. האקוסיסטם הוא הגדול ביותר, התיעוד מקיף, והעלויות צפויות: ‏runtime כבד, פורמט ריבוי משלה, והגבלה לפי נתיב שאתם צריכים לבנות ולשמור עליה בעצמכם.

</Question>

<Question title="איזו גרסה של vue-i18n עובדת עם Vue 3?">

גרסה 9 ומעלה מיועדות ל-Vue 3, גרסה 8 היא ל-Vue 2. ב-Vue 3, השתמשו ב-Composition API ‏(`legacy: false`) וב-`useI18n()` בתוך `<script setup>`.

</Question>

<Question title="האם להשתמש ב-@nuxtjs/i18n או לחבר את vue-i18n ידנית ב-Nuxt?">

השתמשו במודול, אלא אם הניתוב שלכם חריג או שיש לאפליקציה מעט דפים. חיבור ידני פירושו לבנות מחדש בעצמכם את נתיבי הלוקאל, ה-middleware, ה-`hreflang` וה-sitemap, והם מסובכים יותר ממה שהם נראים.

</Question>

<Question title="האם אתם צריכים ספרייה מבוססת קומפיילר?">

רק אם גודל ה-bundle, ה-payload של ה-SSR, טיפוסים מג'ונרטים או בדיקת מפתחות חסרים בזמן ה-build הם דרישות אמיתיות. הפוסט [i18n מבוסס קומפיילר לעומת i18n הצהרתי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md) מסביר מה קומפיילרים נותנים לכם ואיפה הם יכולים לטעות.

- [i18n מבוסס קומפיילר לעומת i18n הצהרתי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md)

</Question>

<Question title="האם בחירת הספרייה משפיעה על SEO?">

בעקיפין. לסורקים חשובים הניתוב, ה-`hreflang`, ה-`<html lang>` והאם הטקסט נמצא ב-HTML שמרונדר בשרת. ראו את [מדריך ה-hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md).

- [מדריך ה-hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## להמשך קריאה

- [ה-benchmark של i18n ב-Vue: גודל bundle, זליגה וזמני החלפת לוקאל](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md)
- [vue-i18n לעומת Intlayer, פיצ'ר אחר פיצ'ר](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/vue-i18n_vs_intlayer.md)
- [האם vue-i18n מיושנת?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/is_vue-i18n_outdated.md)
- [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)
- [i18n מבוסס קומפיילר לעומת i18n הצהרתי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md)
- [i18n לפי קומפוננטה לעומת i18n מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)
- [הגדרת i18n באפליקציית Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+vue.md)
- [אפליקציית Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nuxt.md)

אותו מדריך עבור

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_solid_i18n_library.md)

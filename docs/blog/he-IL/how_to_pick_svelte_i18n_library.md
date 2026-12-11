---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n ב-Svelte ו-SvelteKit: הספרייה הטובה ביותר ב-2027"
description: "svelte-i18n, ‏Paraglide, ‏Tolgee, ‏wuchale ו-Intlayer בהשוואה ל-Svelte 5 ול-SvelteKit: גודל bundle, זליגה, טיפוסים למפתחות ו-SSR, עם נתוני benchmark."
keywords:
  - ספריית i18n הטובה ביותר ל-svelte
  - svelte i18n
  - sveltekit i18n
  - בינאום svelte
  - לוקליזציה svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - השוואת ספריות i18n ל-svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# ספריית ה-i18n הטובה ביותר ל-Svelte עבור SvelteKit ו-Vite: איך לבחור ב-2027

Svelte לא מגיעה עם שום דבר ל-i18n. אין `$t`, אין פרימיטיב ללוקאל, אין פורמט הודעות. כל אפשרות היא בחירה של צד שלישי, והאקוסיסטם של Svelte הוא המקום שבו i18n בזמן קומפילציה הגיע הכי רחוק, ולכן המועמדות שונות זו מזו יותר מאשר ב-React או ב-Vue.

המדריך הזה מכסה את Vite + Svelte ואת SvelteKit. המספרים מגיעים מה-[benchmark של Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md) שהורץ ב-5 בדצמבר 2026: אותה אפליקציית Vite + Svelte של 10 דפים ו-10 לוקאלים, שנבנתה עם כל אחת מהספריות.

- [ה-benchmark של Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md)

## התשובה הקצרה

ברירות המחדל האלה מכסות את רוב הפרויקטים.

- **יש לכם SPA של Vite על `svelte-i18n` והיא עובדת**: השאירו אותה. זו האפשרות המתועדת ביותר והיא קוראת ICU. עם זאת, כל קטלוג לוקאל נשלח בשלמותו: ב-benchmark, ‏90% מהטקסט המתורגם בדף היה שייך לדפים אחרים.
- **אתם על SvelteKit**: בחרו ספרייה ששומרת את הלוקאל לכל בקשה, ולא ב-store ברמת המודול. Paraglide ו-Intlayer מטפלות בזה. עם `svelte-i18n` אתם מחברים את זה בעצמכם (ראו את החלק על SvelteKit בהמשך).
- **התרגומים שלכם מגיעים כ-ICU מ-TMS או מסוכנות תרגום**: `svelte-i18n`, או Tolgee אם אתם רוצים עריכה בהקשר. שתיהן קוראות ICU באופן מובנה.
- **אתם רוצים את ה-runtime הקטן ביותר ומקבלים קבצים מג'ונרטים ב-repo**: Paraglide. הספרייה שלה שוקלת 1.8 KB, אבל כל הלוקאלים של הודעה נשלחים עם הדף.
- **אתם רוצים מפתחות עם טיפוסים ומינימום JavaScript לכל דף, בלי קבצים מג'ונרטים ב-repo**: Intlayer. במצב dynamic היא הוסיפה 11.2 KB לכל דף מעבר לאפליקציה בלי i18n, הנמוך ביותר בקבוצה.

## תוכן עניינים

<TOC/>

## שש שאלות לענות עליהן לפני שמשווים ספריות

1. **SPA של Vite או SvelteKit?** ב-SPA, ‏store ברמת המודול הוא בסדר. ב-SvelteKit הוא משותף בין בקשות בשרת, וזה משנה את רשימת המועמדות (ראו את החלק על SvelteKit).
2. **מי כותב את התרגומים?** מפתחים, TMS, סוכנות שמספקת סטרינגים ב-ICU, או pipeline של AI. ‏`svelte-i18n` ו-Tolgee מדברות ICU. ‏Paraglide ו-`typesafe-i18n` משתמשות בתחביר משלהן. התאימו לספק.
3. **כמה לוקאלים ודפים?** שני לוקאלים וחמישה דפים יכולים לשלוח הכול. עשרה לוקאלים וארבעים נתיבים לא יכולים, וההבדל בין קטלוגים בזמן ריצה להודעות מקומפלות הופך לעלות המרכזית.
4. **צריכים טיפוסים על המפתחות?** `$_("cart.totl")` הוא כשל בזמן ריצה ב-`svelte-i18n`. ספריות שעובדות בזמן קומפילציה הופכות אותו לשגיאת טיפוס מעצם המבנה שלהן.
5. **stores של Svelte 4 או runes של Svelte 5?** ה-runes משנים את התחביר של מצב הלוקאל, לא את בעיית השיתוף. אבל `$state` בקובץ `.ts` מתקמפל למשתנה רגיל, ולכן ה-runtime של הספרייה צריך להכיר runes אם אתם על Svelte 5.
6. **אתם יכולים לחיות עם קבצים מג'ונרטים ב-repo?** גם Paraglide וגם `typesafe-i18n` מייצרות JavaScript או TypeScript לתוך עץ המקור שלכם. יש צוותים שזה מתאים להם, ואחרים מקבלים merge conflicts בכל branch מקביל.

רשמו את התשובות. כל מה שבהמשך מתייחס אליהן.

## תמונת המצב במבט אחד

i18n ב-Svelte הגיע מאוחר יותר מאשר ב-React או ב-Vue, ודילג ישר לגלי הקומפילציה.

![ההיסטוריה של ספריות i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="מילונים בזמן ריצה (2019 עד 2020): svelte-i18n, ‏sveltekit-i18n">

קטלוגי JSON, ‏ICU שמפוענח בדפדפן דרך `intl-messageformat`, לוקאל ב-stores ברמת המודול (`$locale`, ‏`$_`). הכי נפוצים, מתועדים היטב, וחיבור ה-SSR עליכם.

</Accordion>
<Accordion header="טיפוסים מג'ונרטים (2020 עד 2022): typesafe-i18n">

גנרטור עוקב אחרי הקטלוגים שלכם ומייצר accessors עם טיפוסים (`$LL.cart.total()`). מודל טוב, קבצים מג'ונרטים ב-repo, וה-repository לא זז הרבה לאחרונה.

</Accordion>
<Accordion header="קומפיילר ותוכן לצד הקוד (2022 עד 2026): Paraglide, ‏wuchale, ‏Intlayer">

Paraglide מקמפלת כל הודעה לפונקציה מיוצאת, כך שה-bundler מבצע tree-shaking למה שנתיב אף פעם לא קורא לו. `wuchale` מחלצת סטרינגים מה-markup בזמן ה-build. ‏Intlayer מצהירה על התוכן לכל קומפוננטה ומייצרת טיפוסים ומילונים לכל קומפוננטה.

</Accordion>
</AccordionGroup>

[ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md) מתארת כל גל בפירוט.

- [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## ההחלטה החשובה ביותר: איפה התוכן נמצא ומתי הוא נטען

שתי בחירות מבניות מסבירות את רוב ההבדל ב-bundle בין ההגדרות:

- **תוכן מרוכז או מוגבל לקומפוננטה.** קובץ `locales/en.json` אחד לכל האפליקציה, או הצהרה אחת לכל קומפוננטה.
- **import סטטי או דינמי.** הכול בעלייה, או הלוקאל הפעיל (ובאופן אידיאלי גם הנתיב הפעיל) נטען לפי דרישה.

הגרף מעריך את המטען עבור אפליקציה תיאורטית של 1 עד 10 דפים, שמתורגמת ל-1 עד 10 לוקאלים, עם כ-30 KB טקסט לכל דף.

![זליגת תוכן תיאורטית לפי ארכיטקטורה](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` יושבת כברירת מחדל בפינה השמאלית העליונה: `register("fr", () => import("./fr.json"))` נותן טעינה דינמית לכל לוקאל, אבל קטלוג לוקאל הוא אובייקט אחד, וטעינה שלו טוענת את הטקסטים של כל הדפים. Paraglide הולכת בדרך ההפוכה: כל הודעה היא export נפרד, כך שה-tree-shaking מסיר את ציר הדפים, אבל אין טעינה לפי לוקאל. Intlayer מטפלת בציר הדפים דרך הצהרות לכל קומפוננטה, ובציר הלוקאלים דרך imports דינמיים.

אם התשובה שלכם לשאלה 3 הייתה "הרבה דפים", תנו לחלק הזה משקל גדול יותר מכל העדפת API. הפוסט [i18n לפי קומפוננטה לעומת i18n מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md) מכסה את צד התחזוקה של אותה פשרה.

- [i18n לפי קומפוננטה לעומת i18n מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)

## הספריות המועמדות

![האקוסיסטם של ספריות i18n ל-Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| ספרייה            | מודל התוכן                   | טיפוסים למפתחות               | פורמט הודעות              | גודל הספרייה (gzip) |
| :---------------- | :--------------------------- | :---------------------------- | :------------------------ | :------------------ |
| `svelte-i18n`     | קטלוגי JSON לכל לוקאל        | לא (union שנכתב ידנית)        | ICU                       | 16.6 KB             |
| `@tolgee/svelte`  | מרכזי, עריכה בהקשר           | לא                            | ICU                       | 13.0 KB             |
| `svelte-intlayer` | `.content.ts` לצד הקומפוננטה | מג'ונרטים, פעילים כברירת מחדל | Intlayer (+ ICU דרך מתאם) | 3.8 KB              |
| Paraglide         | פונקציות הודעה מג'ונרטות     | מג'ונרטים                     | משלה                      | 1.8 KB              |
| `wuchale`         | מחולץ מה-markup בזמן ה-build | לא נדרשים (אין מפתחות)        | משלה                      | לא נמדד             |
| `typesafe-i18n`   | מודולי TS מג'ונרטים          | מג'ונרטים                     | משלה                      | לא נבדק ב-benchmark |

גודל הספרייה הוא ה-store יחד עם ה-accessor בקומפוננטה ריקה, אחרי bundling ו-minification. לבדו הוא לא אומר הרבה: ה-runtime של Paraglide קטן כי הקוד מג'ונרט לתוך ה-repo שלכם. מה שהמשתמשים מורידים הוא הספרייה ועוד התוכן של הדף, ואת זה מודדת הטבלה הבאה.

### מה דף שולח בפועל

אותה אפליקציה, נמדדת לכל דף. האפליקציה בלי i18n שוקלת 31.5 KB של JavaScript ‏(gzip). "JS נוסף" הוא התוצאה הטובה ביותר שכל ספרייה השיגה מבין ארבע אסטרטגיות טעינה. עמודות הזליגה משתמשות בטעינה דינמית בלי namespaces, או במצב היחיד שספרייה תומכת בו.

| ספרייה           | JS נוסף לדף (האסטרטגיה הטובה ביותר) | תוכן מדפים אחרים | תוכן מלוקאלים אחרים     |
| :--------------- | :---------------------------------- | :--------------- | :---------------------- |
| Intlayer         | +11.2 KB                            | 58.7%            | 19.3%                   |
| `@tolgee/svelte` | +17.5 KB                            | 90.0%            | 0%                      |
| `svelte-i18n`    | +24.4 KB                            | 90.0%            | 23.1%                   |
| Paraglide        | +29.4 KB                            | 63.1%            | 50.0% (אין מצב dynamic) |
| `wuchale`        | +46.8 KB                            | 89.8%            | לא נמדד                 |

גרסאות: `svelte-i18n` 4.0.1, ‏`@tolgee/svelte` 7.4.0, ‏Paraglide 3.5.0, ‏`wuchale` 0.26.7, ‏`svelte-intlayer` 9.10.0. ל-Tolgee, ל-`svelte-i18n` ול-`wuchale` יש תוצאות חלקיות בחלק מהמצבים. [התוצאות הגולמיות](https://github.com/intlayer-org/benchmark-i18n/tree/main) כוללות כל דף וכל לוקאל.

- [התוצאות הגולמיות](https://github.com/intlayer-org/benchmark-i18n/tree/main)

קראו את עמודת הדפים האחרים ביחס לרצפה: האפליקציה בלי i18n כבר מגיעה ל-61.6%, כי ה-SPA הזו של Vite מאגדת את ה-markup של כל הדפים יחד. Intlayer ו-Paraglide נשארות ברצפה הזו, כך שהן כמעט לא מוסיפות תוכן מדפים אחרים. ספריות מבוססות קטלוג מגיעות ל-90%. בציר הלוקאלים, Tolgee הייתה היחידה עם 0%, ו-Paraglide שולחת את כל הלוקאלים של כל הודעה.

הטבלאות לא כוללות את עלויות תהליך העבודה. Paraglide מג'נרטת קוד לתוך ה-repo שלכם, כלומר שלב ג'ינרוט מחדש לפני כל commit ו-merge conflicts על קבצים מג'ונרטים. Intlayer דורשת פלאגין ל-bundler ‏(`vite-intlayer`), ולכן היא לא יכולה לרוץ בהגדרה בלי build.

## i18n ב-SvelteKit: לוקאל אחד לכל בקשה

ב-SPA של Vite, ‏store ברמת המודול הוא נכון: לשונית אחת, משתמש אחד, לוקאל אחד. ב-SvelteKit אותו מודול רץ בשרת עבור כל מבקר, כך שלוקאל שהוגדר במהלך בקשה אחת נקרא על ידי הבקשה הבאה, ובקשה ב' מתרנדרת בשפה של בקשה א'. הבאג מופיע רק תחת תעבורה מקבילה, ולכן הוא נוטה להגיע ל-production.

מה כל מועמדת עושה בעניין:

- **`svelte-i18n`**: ה-store הוא ברמת המודול. אתם קוראים את הלוקאל ב-`hooks.server.ts`, מעבירים אותו דרך `locals` ו-`load`, ואז מבצעים `setContext` בעצמכם.
- **Paraglide**: מגיעה עם אינטגרציה ל-SvelteKit שמטפלת בניתוב, וקוראת את הלוקאל בכל קריאה להודעה במקום מ-store משותף.
- **Intlayer**: מקטע נתיב אופציונלי `[[locale=locale]]`, זיהוי לוקאל מה-headers ומהעוגיות ב-`hooks.server.ts`, ו-`setupIntlayer(data.locale)` ב-root layout, שמכניס את הלוקאל ל-context. [המדריך ל-SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_svelte_kit.md) עובר על כל קובץ.

- [המדריך ל-SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_svelte_kit.md)

סגרו שתי שאלות ניתוב לפני שאתם בוחרים ספרייה: האם לוקאל ברירת המחדל מקבל קידומת (`/en/about` או `/about`), ומאיפה הבקשה הראשונה קוראת את הלוקאל (URL, עוגייה או `Accept-Language`). שתיהן חשובות ל-SEO יותר מהספרייה עצמה.

## פעילות commits

ה-commits מראים כמה עבודה נכנסת לכל פרויקט. monorepos סופרים כל package שהם מפרסמים, אז קראו את המספר כסימן לפעילות, לא לאיכות.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## הורדות ב-npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

ההורדות מודדות אינרציה. ספרייה שיצאה לפני שנים עדיין מותקנת על ידי כל פרויקט שבחר בה אז ובכל הרצת CI, ועוזרי AI מציעים את הספריות שראו הכי הרבה באימון, מה שמוסיף עוד הורדות.

## התאמת התשובות שלכם לספרייה

<AccordionGroup>
<Accordion header="SPA של Vite, צוות קטן, מעט לוקאלים">

`svelte-i18n`. זו האפשרות המתועדת ביותר, `$_` נקרא בטבעיות ב-markup, ו-`register` יחד עם `waitLocale()` מכסים טעינה עצלה לכל לוקאל. התנו את הרינדור הראשון ב-`isLoading`, אחרת יהבהבו מפתחות גולמיים. אם האפליקציה עשויה לקבל שרת בהמשך, שימו את הלוקאל ב-context של Svelte מהיום הראשון במקום להסתמך על ה-store של המודול; זה לא עולה כלום עכשיו וחוסך באג שמופיע רק ב-production בהמשך.

</Accordion>
<Accordion header="התרגומים מגיעים מ-TMS או מסוכנות שמספקת ICU">

`svelte-i18n` תומכת ב-ICU באופן מובנה דרך `intl-messageformat`, ולכן היא מתחברת ישירות לרוב הספקים. גם Tolgee קוראת ICU. ‏Paraglide ו-`typesafe-i18n` משתמשות בתחביר משלהן וצריכות המרה. Intlayer קוראת ICU דרך המתאם שלה ל-`svelte-i18n`, שמשאיר את הקטלוגים שלכם כמו שהם. פורמט ה-`.content.ts` שלה משתמש בתחביר ריבוי משלו, ולכן pipeline של ICU צריך לעבור דרך המתאם.

</Accordion>
<Accordion header="בטיחות טיפוסים היא דרישה שאין עליה ויכוח">

כל דבר חוץ מהגדרה חשופה של `svelte-i18n`, שבה הטיפוס היחיד הוא union שנכתב ידנית ומתרחק מה-JSON מיד. ‏`typesafe-i18n`, ‏Paraglide ו-Intlayer מייצרות כולן טיפוסים מהתוכן. בדקו את הפעילות ב-repository של `typesafe-i18n` לפני שאתם מתחייבים אליה עם codebase. הפוסט [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md) משווה מה כל אחת תופסת בזמן ה-build.

- [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md)

</Accordion>
<Accordion header="אתם לא רוצים קבצים מג'ונרטים ב-repo">

זה מוציא את Paraglide ואת `typesafe-i18n`. ‏`svelte-i18n` ו-Intlayer שומרות את הפלט שלהן ב-`node_modules` או בתיקיית build; ב-Intlayer קובצי ה-`.content.ts` הם קוד מקור שנכתב ידנית, והמילונים המקומפלים והטיפוסים נמצאים ב-`.intlayer/` ומוחרגים מ-git.

</Accordion>
<Accordion header="התרגומים ייוצרו על ידי AI">

במקרה כזה ל-JSON המרוכז לא נשאר צרכן שמצדיק אותו. תוכן לצד הקוד יחד עם CLI שממלא את הלוקאלים החסרים הוא הדרך הקצרה יותר. הפקודה `fill` של Intlayer רצה עם מפתח API משלכם (OpenAI, ‏Anthropic, ‏Mistral, ‏Gemini) או עם מודל מקומי, ומתרגמת רק את מה שהשתנה. Tolgee מוכרת תרגום AI מתארח, וה-README של Paraglide מפנה עכשיו ל-General Translation לאותה משימה.

</Accordion>
</AccordionGroup>

## איפה כל ספרייה נופלת

- **`svelte-i18n`**: ה-runtime הכבד ביותר בקבוצה, אין טיפוסים למפתחות, אין פיצול לפי דף, ו-store ברמת המודול שזולג בין בקשות ב-SvelteKit אלא אם אתם מחברים context בעצמכם.
- **Tolgee**: אין טיפוסים למפתחות, אין פיצול לפי דף (90% תוכן מדפים אחרים), ועריכה בהקשר היא נקודת המכירה.
- **`typesafe-i18n`**: תהליך watcher, קבצים מג'ונרטים ב-repo, ו-repository שלא זז הרבה לאחרונה.
- **Paraglide**: קבצים מג'ונרטים שעושים להם commit ל-repo ומג'נרטים אותם מחדש לפני כל push, ‏merge conflicts ב-branches מקבילים, כל הלוקאלים של הודעה נשלחים איתה, והלוקאל נפתר בכל קריאה במקום להיקרא מ-store. מנובמבר 2026 הפרויקט שייך ל-General Translation.
- **`wuchale`**: רעיון חילוץ מעניין, עדיין בשלב מוקדם. תוצאות חלקיות בלבד ב-benchmark של Svelte, בעיות reactivity ב-benchmark של React, ותיעוד דל.
- **Intlayer**: פלאגין build חובה, אקוסיסטם קטן יותר, ICU רק דרך המתאם, ותוכן שמפוזר ב-codebase מעצם התכנון, כך שייצוא JSON אחד למתרגם דורש tooling. במצב dynamic, ה-benchmark עדיין מצא 19.3% תוכן מלוקאלים אחרים בדף.

## איך כל אפשרות נראית בקוד

אותה קומפוננטה, סיכום עגלת קניות עם כותרת וריבוי, כתובה עם כל אחת מהמועמדות. השוו איפה התוכן נמצא, איך הלוקאל נשמר, ומה בודק הטיפוסים יודע.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU דרך `intl-messageformat`, לוקאל ב-store ברמת המודול. `$_` מקבל כל סטרינג; הטיפוס היחיד הוא union שאתם כותבים ידנית.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

כל הודעה היא פונקציה מג'ונרטת עם טיפוסים, שעוברת tree-shaking אם אף אחד לא קורא לה. התיקייה `paraglide/` מג'ונרטת לתוך ה-repo שלכם, והלוקאל נקרא בכל קריאה ולא מ-store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="English">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="French">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

accessors עם טיפוסים שמג'ונרטים על ידי תהליך watcher. המודל טוב; הקבצים המג'ונרטים נמצאים ב-repo והפרויקט שקט לאחרונה.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ "he-IL": "העגלה שלכם", en: "Your cart", fr: "Votre panier" }),
    items: t({
      "he-IL": plural({ one: "פריט אחד", other: "{{count}} פריטים" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

כל הלוקאלים בקובץ אחד לצד הקומפוננטה. `useIntlayer` מחזיר readable store, כך ש-`$content` הוא ה-auto-subscription שאתם כבר מכירים, והלוקאל נשמר ב-context (בטוח ל-SSR) ולא ב-singleton ברמת המודול.

  </Tab>
</Tabs>

כבר עובדים עם `svelte-i18n`? [מתאם התאימות `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/svelte-i18n.md) מגדיר alias ל-package ברמת ה-bundler, כך ש-`$_`, ‏`$date`, ‏`$number` והמפתחות השטוחים שלכם ממשיכים לעבוד בזמן ש-Intlayer מגישה את התוכן.

- [מתאם התאימות `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/svelte-i18n.md)

## לפני שמתחייבים

**בדקו את הפעילות ב-repository.**

commits, זמן התגובה ל-issues, והאם גרסת ה-minor האחרונה יצאה השנה. תכנון טוב בלי מתחזק הוא מיגרציה שמחכה לקרות.

**אל תבחרו לפי ההורדות ב-npm.**

הספרייה המותקנת ביותר היא זו שיצאה ראשונה, לא זו שמתאימה ל-codebase של Svelte ב-2027. ההורדות מודדות היסטוריה, לא התאמה.

![דירוג ספריות i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**שאלו מי משלם למתחזק, ומה הוא מוכר.**

שתיים מהמועמדות ל-Svelte מובילות לחברה שמוכרת תרגום:

- Paraglide: הצטרפה ל-General Translation ב-16 בנובמבר 2026, וה-README שלה ממליץ עכשיו על GT לתרגום קובצי ההודעות.
- Tolgee: הספרייה היא נקודת הכניסה לפלטפורמה של Tolgee עצמה.

מתחזקים צריכים מימון, וחסות היא הדרך שבה רוב הקוד הפתוח שורד. ובכל זאת היא משפיעה על ה-roadmap: לחברה שגובה לפי מילה מתארחת או לפי מילה מעובדת אין הרבה סיבות להפוך את התרגום לחינמי בתוך ה-toolchain שלכם. Intlayer לא גובה לפי מילה. `intlayer fill` קורא למודל עם המפתח שלכם, ול-[CMS בהתקנה עצמית](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md) אין מגבלת מושבים, מילים או פרויקטים.

- [CMS בהתקנה עצמית](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

**האם היא מוכנה לסוכני AI?**

סוכנים עדיין מתקשים עם i18n: הם שוכחים לוקאלים, ממציאים מפתחות ומערבבים תחבירי הודעות. האם הספרייה מגיעה עם [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md) או עם [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md) כדי שהסוכן יוכל להציג, למלא ולבדוק תוכן? והאם טעינת התוכן ממוטבת כברירת מחדל, או שמישהו צריך לעבור על namespaces ו-imports עצלים בכל רבעון?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)
- [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)

**זיהוי תוכן שלא בשימוש.**

קטלוגים רק גדלים. ה-build של Intlayer מסיר שדות שלא בשימוש ומתעד אותם בלוג (`build.purge`). Paraglide מגיעה לשם דרך הארכיטקטורה, כי פונקציית הודעה שאף אחד לא קורא לה עוברת tree-shaking. כל השאר משאירות לכם את הניקוי.

**חוויית מפתח.**

הזמן עד הסטרינג המתורגם הראשון, תמיכה בעורך ([הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md) עם hover ו-go-to-definition), [קומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) שמחלץ סטרינגים מקודדים מהקומפוננטות שלכם, ודרך שבה מי שאינם מפתחים יכולים לערוך תוכן ([עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)) בלי pull request.

- [הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [קומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)

## שאלות נפוצות

<FAQ>

<Question title="האם svelte-i18n היא עדיין ברירת המחדל הנכונה ב-2027?">

עבור SPA של Vite עם קטלוג קטן, כן. זו האפשרות המתועדת ביותר, ותאימות ל-ICU חשובה לצוותים רבים. ב-SvelteKit או מעבר לכמה עשרות דפים, העלויות שלה (אין טיפוסים, אין הגבלה לפי דף, store משותף) מתחילות להצטבר.

</Question>

<Question title="איזו ספריית i18n ל-Svelte בטוחה ל-SSR של SvelteKit?">

כזו ששומרת את הלוקאל לכל בקשה: Paraglide פותרת אותו בכל קריאה, ו-Intlayer מחזיקה אותו ב-context של Svelte. גם `svelte-i18n` עובדת, ברגע שאתם מעבירים את הלוקאל דרך `locals`, ‏`load` ו-`setContext` בעצמכם.

</Question>

<Question title="האם ה-tree-shaking של Paraglide אמיתי?">

לגבי דפים, כן: ב-benchmark ‏Paraglide כמעט לא הוסיפה תוכן מדפים אחרים. היא לא מפצלת לפי לוקאל, כך שכל הלוקאלים של הודעה נשלחים עם הדף. בדקו את שני הצירים ב-stack שלכם.

</Question>

<Question title="האם בחירת הספרייה משפיעה על SEO?">

בעקיפין. לסורקים חשובים הניתוב, ה-`hreflang`, ה-`<html lang>` והאם הטקסט נמצא ב-HTML שמרונדר בשרת. ראו את [מדריך ה-hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md).

- [מדריך ה-hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## להמשך קריאה

- [ה-benchmark של i18n ב-Svelte: גודל bundle, זליגה וזמני החלפת לוקאל](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md)
- [מתאם תאימות drop-in ל-`svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/svelte-i18n.md)
- [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)
- [i18n מבוסס קומפיילר לעומת i18n הצהרתי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md)
- [i18n לפי קומפוננטה לעומת i18n מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)
- [איך אופטימיזציית ה-bundle עובדת בזמן ה-build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
- [הגדרת i18n באפליקציית Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+svelte.md)
- [אפליקציית SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_svelte_kit.md)

אותו מדריך עבור

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_solid_i18n_library.md)

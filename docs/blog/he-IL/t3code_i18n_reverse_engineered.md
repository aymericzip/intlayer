---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "ה-i18n של T3 Code: ‏370 KB לפני הפיקסל הראשון"
description: "T3 Code אומרת שביצועים הם הדבר היחיד שהיא אף פעם לא מתפשרת עליו. ואז היא שחררה תרגומים. פירקתי את חבילות הייצור: 370 KB של i18n לפני הפיקסל הראשון עבור משתמש צרפתית, 63% מהקטלוג עבור מסכים שהוא לא פתח, כל סטרינג נשלח פעמיים, 18,000 קריאות לספרייה, וקישור למשקיעים שאיש לא הזכיר."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - בינאום
  - i18n
  - גודל חבילה
  - בלוג
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# עשינו הנדסה לאחור ל-i18n של T3 Code: איכות היא כבר לא הבטחה

לפני פחות משבוע, כולם הסתכלו על הטלמטריה של T3 Code ([סיכום טוב כאן](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code היא אפליקציית הקוד הפתוח של Theo Browne לסוכני קוד. הטלמטריה עסקה בנתונים שיוצאים מהמחשב שלכם. אז גם אני התעמקתי בקוד. הפוסט הזה עוסק בנתונים שנכנסים.

ב-12 בנובמבר, T3 Code מיזגה את [#31313](https://github.com/pingdotgg/t3code/pull/31313) ואת [#33169](https://github.com/pingdotgg/t3code/pull/33169) והפכה לרב-לשונית: ווב, דסקטופ ומובייל. שבועיים אחר כך: 10 שפות ו-10,298 סטרינגים. בניתי את חבילות הייצור ופירקתי אותן.

<iframe title="עשינו הנדסה לאחור ל-i18n של T3 Code: איכות היא כבר לא הבטחה" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

מה שמשתמש צרפתית מקבל:

- **370 KB** של i18n בפורמט gzip לפני שהפיקסל הראשון מופיע: סביבת ריצה של 39 KB ועוד קטלוג של 331 KB.
- **יותר ממחצית** מזה עבור מסכים שהוא לא פתח.
- **כל סטרינג פעמיים**: פעם באנגלית, פעם בצרפתית.
- סביבת ריצה של i18n במשקל **38 KB**, פי שניים מ-react-i18next, גם עבור משתמשי אנגלית.
- רכיב `<T>` שעובר על ה-JSX שלו, ממיר אותו לסריאליזציה, מחשב לו האש ובונה אותו מחדש בכל רינדור: **בערך פי 29** מהעלות של JSX רגיל. בנוסף **שלושה פאצ'ים שנכתבו ידנית** לקוד המקומפל של הספרייה, בתוך שבועיים, כדי למנוע קריאות אחרות מלחשב האש ולפרש סטרינגים מחדש בכל רינדור.
- **18,000 קריאות** לספרייה בכל הקודבייס, ממופתחות לפי האש שנשבר כשמישהו מתקן שגיאת כתיב.
- במובייל, **כל תשע השפות** בכל התקנה (3.6 MB של בייטקוד). פחות דרמטי, אבל עדיין משקל מת.

Theo הוא גם אחד המשקיעים בחברה שמאחורי הספרייה הזו. אגיע לזה.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> ה-`AGENTS.md` של T3 Code, תחת "Performance without compromise"

[![ה-AGENTS.md של T3 Code, עם הדגשות: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

זה דבר נועז לכתוב בריפו. ביצועים נמצאים ברשימת הדברים ש-T3 Code "can never compromise on". אז לקחתי אותם במילה.

Theo השאיר באותו קובץ גם כלל נוסף:

[![הערה מ-Theo ב-AGENTS.md של T3 Code, עם הדגשה: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

מודדים פעמיים, חותכים פעם אחת. אז בואו נמדוד.

> **גילוי נאות:** בניתי את [Intlayer](https://intlayer.org), ספריית i18n מתחרה. קראו את הפוסט הזה כהערה תחרותית, ולא כסקירה ניטרלית.

<TOC/>

## הספרייה ש-T3 Code בחרה: GT

T3 Code בחרה ב-[General Translation](https://github.com/generaltranslation/gt) (GT): `gt-react` בווב ובדסקטופ, `gt-react-native` במובייל.

GT היא חברה יותר מאשר ספרייה. ה-SDKs ברישיון MIT ובחינם. הכסף נמצא בתרגום בינה מלאכותית: `gt translate` שולח את הסטרינגים שלכם לשרתי GT ומגיש אותם בחזרה מה-CDN של GT. ה-SDK הוא הדרך פנימה.

המכירה היא "בלי מפתחות": הטקסט באנגלית _הוא_ המפתח. עוטפים JSX ב-`<T>`, סטרינגים ב-`gt()`, קבועים ב-`msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

לאחר מכן `gt generate` מחשב האש לכל סטרינג באנגלית וכותב קטלוג גדול אחד לכל שפה, ממופתח לפי אותו האש:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code בכלל לא משתמשת בשירות התרגום של GT. _"There is no GT cloud"_, אומר מדריך ה-i18n שלה עצמה. הצוות כותב את התרגומים ישירות לתוך ה-JSON. זכרו את זה לקראת החלק על הנעילה.

## #1 סביבת הריצה: 38 KB, כולם משלמים

סביבת הריצה נשלחת לכל משתמש, בכל טעינת עמוד. ספריית i18n מזהה את השפה, טוענת את התרגומים הנכונים, חוזרת לברירת מחדל כשתרגום חסר, ומעצבת צורות רבים, תאריכים ומספרים. הספריות המקובלות עושות זאת ב-**5 עד 20 KB בפורמט gzip**.

GT מציבה שבע חבילות בנתיב ההפעלה של T3 Code: **117 KB מכווצים (minified), בערך 39 KB ב-gzip**. גם עבור משתמשי אנגלית.

| חבילה                            | Minified |
| -------------------------------- | -------: |
| `@generaltranslation/react-core` |  23.4 KB |
| `gt-i18n`                        |  23.4 KB |
| `@generaltranslation/icu`        |  20.1 KB |
| `generaltranslation`             |  16.2 KB |
| `@generaltranslation/format`     |  15.9 KB |
| `@generaltranslation/api`        |  12.4 KB |
| `gt-react`                       |   5.7 KB |

`@generaltranslation/api` הוא הלקוח של הענן של GT, כולל נקודות הקצה. T3 Code לא משתמשת בענן הזה, והלקוח עדיין נשלח בהפעלה.

זו סביבת הריצה הכבדה ביותר בבנצ'מרק: פי שניים מ-react-i18next, יותר מפי עשרה מ-Lingui.

[![עלות סביבת הריצה של ספריית ה-i18n בלבד (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### הטקסט שוקל יותר מהספרייה

ספרייה גדולה יותר היא לא בהכרח שלמה יותר. וממילא הספרייה היא רק לעיתים נדירות החלק הכבד.

קחו אפליקציה כלשהי. ספריית i18n טיפוסית שוקלת בערך 20 KB. הטקסט שמוצג בעמוד, בערך 30 KB. עכשיו ערמו את אותו טקסט לכל שפה: 30 באנגלית, 30 בצרפתית, 30 בספרדית, וכן הלאה. הערימה הזו היא מה שמכביד.

ב-T3 Code הפער אפילו גדול יותר: 39 KB של ספרייה מול 331 KB של טקסט צרפתי. שמרו את זה בראש לסעיף הבא.

### הצוות ידע

הצוות ידע. ה-PR המקורי נותן את המספר:

[![ה-PR #31313 של T3 Code: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

הם מדדו וקיבלו את זה. בסדר. הקטלוגים הם סיפור אחר.

## #2 הקטלוג: 331 KB לפני הפיקסל הראשון

אותו PR מדד גם את הקטלוגים: _"loaded with a lazy `import()` per locale (3.6 kB each)"_. נכון באותו זמן, כשרק עמוד ההגדרות היה מתורגם.

שבועיים ו-10,000 סטרינגים אחר כך, כל שפה היא chunk אחד של **705 KB עד 1.16 MB**. הצרפתית היא **842 KB גולמיים, 331 KB ב-gzip**. אי אפשר לפספס אותם במנתח החבילה: עשרת הבלוקים הענקיים (מסומנים באדום) הם לא פיצ'רים, הם שפות.

![Treemap של בניית הווב של T3 Code, עם עשרת קטלוגי השפות מסומנים](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

והאפליקציה לא מרנדרת דבר עד שהקטלוג נטען:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

הכוונה טובה: אף אחד לא רוצה הבהוב של אנגלית. אבל לפני הפריים הראשון, משתמש אנגלית מוריד 39 KB של i18n. משתמש צרפתית: **370 KB**.

![JavaScript של i18n שהורד לפני הצביעה הראשונה, אפליקציית ווב (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

זה **+18% JavaScript ב-gzip לפני הפריים הראשון** עבור משתמש צרפתית.

בדסקטופ, Electron קורא את זה מהדיסק, אז אף אחד לא מבחין. בווב, כולם מבחינים: app.t3.codes, ובנוסף כל דפדפן שמתחבר לשרת T3 דרך Tailscale או מנהרת T3 Connect, שהפרויקט מכנה "core to the product". לעיתים קרובות מטלפון, דרך הרשת.

### 63% מזה מיועד למסכים אחרים

אז מה יש ב-331 ה-KB האלה? התאמתי כל אחת מ-10,298 הרשומות הצרפתיות ל-chunks של JavaScript שמכילים את המקור האנגלי שלהן:

![מי צריך את 10,298 הסטרינגים בקטלוג הצרפתי של T3 Code?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**רק 35% בשימוש בהפעלה. 63% מיועדים למסכים שעדיין לא פתחתם**: תצוגת השרשור (1,014 סטרינגים), בקרות פריסת הפאנלים (630), הגדרות חיבור (510), דיאלוג "add provider" (392)… ו-177 סטרינגים בכלל לא בשימוש על ידי הלקוח.

למען ההגינות, פריימוורקים רבים טוענים עמוד מראש ברגע שמרחפים מעל הקישור שלו. הראוטר של T3 Code (TanStack Router, עם `defaultPreload: "intent"`) עושה זאת עבור chunks של נתיבים, ופס ההגדרות הצדדי טוען מראש את הסעיפים שלו באותו אופן. כך שגם עם טקסט לכל עמוד, הייתם מורידים חלק ממנו בכל מקרה, אבל ברקע, אחרי הפריים הראשון, ורק עבור עמודים שמצביעים עליהם. כאן, הכול חוסם את הצביעה הראשונה.

זו הבעיה בקטלוג אחד לכל שפה. זה מאגר גלובלי ענק, מחובר לכל רכיב. כל `<T>` ו-`gt()` קורא מאותו אובייקט, כך שאף עמוד לא יכול לטעון רק את הטקסט שלו. כדי להציג עמוד אחד, טוענים את כולם.

### הם הוזהרו בינואר

עוד בינואר, Theo צייץ ש-General Translation הפכה בינאום מ-"f\*\*\* this" ל-"trivial". ענינו שלקסם יש מחיר: קובץ JSON עצום, שנטען בכל עמוד.

[![שרשור ינואר 2026 של Theo בשבח General Translation, התגובה שלנו על ה-JSON שנטען בכל עמוד, והתשובה של GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

התשובה של GT: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

אפס טעינות JSON בעמודים באנגלית. נכון. הרבה עבודה באופטימיזציה של עמודים מתורגמים? עשרה חודשים אחר כך, משתמש צרפתית עדיין מוריד 331 KB לפני הפיקסל הראשון.

### כל סטרינג, פעמיים

GT מוצאת תרגומים על ידי חישוב האש של האנגלית, בזמן ריצה. אז גם האנגלית חייבת להישלח:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

משתמש צרפתית מוריד כל סטרינג פעמיים: באנגלית בתוך הרכיבים, בצרפתית בקטלוג.

![תוכן מול ספרייה מול מפרש ICU, הפעלת הווב (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 KB של אנגלית** לכולם בהפעלה (162 KB גולמיים). **331 KB של צרפתית** מעל זה. לעומת זאת, כל שאר הספרייה היא 32 KB. המשקל נמצא בתוכן.

## #3 מתוקן בכל רינדור

גודל הוא לא העלות היחידה. שנים עשר ימים אחרי אימוץ GT, PR של ביצועים ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") נאלץ לתקן את קבצי ה-`dist/` המקומפלים של GT. ההערות בפאצ'ים מסבירות למה.

ב-`patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

ב-`patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

עד ש-T3 Code תיקנה את זה, GT ביצעה האשינג, פירסור ואימות בכל רינדור. (תיקון רביעי, מ-[#38982](https://github.com/pingdotgg/t3code/pull/38982), מתקן את ה-locale setter של `gt-react-native` באנדרואיד.)

הפאצ'ים מקובעים לגרסאות מדויקות, ו-GT משחררת מהר: **694 גרסאות של `gt-react` מאז יולי 2024**, 20 בחודש האחרון, v12 כבר בגרסת טרום-שחרור. בכל שדרוג, מישהו עושה אותם מחדש ידנית.

### מה `<T>` עושה כשהוא מתרנדר

כש-`<T>Clone <Var>{repo}</Var> and bring the local files.</T>` מתרנדר, הרכיב צריך:

<Steps spacing="xs">
<Step number={1} title="עובר">

עובר על עץ ה-JSX שנתתם לו.

</Step>
<Step number={2} title="ממיר">

ממיר אותו ל-JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="מחשב האש">

מחשב האש לאותו JSON (אלא אם מועבר `$_hash` שחושב מראש).

</Step>
<Step number={4} title="מחפש">

מחפש את ההאש בקטלוג.

</Step>
<Step number={5} title="בונה מחדש">

בונה מחדש עותק מתורגם של האלמנטים שלכם עם `cloneElement`.

</Step>
</Steps>

בכל פעם שהילדים שלו משתנים.

הרצתי בנצ'מרק: 2,000 פסקאות שרונדרו עם `react-dom/server`, אותו פלט צרפתי בשני המקרים.

![רינדור של 2,000 פסקאות מתורגמות: JSX רגיל 1.1 ms מול רכיב T 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

בערך **16 µs לכל `<T>`, כמעט פי 30 מ-JSX רגיל.** זה לא קטסטרופלי: `<T>` מבצע memoization לפי locale, פרמטרים וילדים, T3 Code נבנית עם React Compiler שמדלג על חלק מזה, והאפליקציה נשארת שמישה. זה חסם עליון: רינדור ראשון, או רינדור מחדש שבו הילדים השתנו.

Intlayer, Paraglide ו-i18next מדלגים על העבודה הזו. אתם מצהירים על התוכן מראש, והרכיב קורא אותו בלי לעבור על עצים ובלי האשינג.

### ICU: תקן, אבל כבד

למה בכלל צריך מפרש? הקטלוג הוא רק JSON: טקסט, בלי לוגיקה. משהו צריך להפוך צורת רבים שנכתבה כ-`{count, plural, one {# file} other {# files}}` למשהו שה-SDK יכול להריץ, כדי ש-`t.myKey({ count: 2 })` יחזיר "2 files". זה התפקיד של המפרש: הגשר בין פורמט ההודעות ללוגיקה של ה-SDK.

המפרש שמאחורי ההודעות האלה הוא ICU MessageFormat. כן, ICU הפך לתקן. אבל הוא כבד: `@generaltranslation/icu` הוא בערך **7 KB ב-gzip** (20 KB minified) בבנייה של T3 Code. והוא תוכנן ל-Java ול-C (ICU4J, ICU4C), לא לאפליקציות JavaScript ששולחות את הקוד שלהן ברחבי רשתות העולם. כבד, ולא בהכרח יעיל: לכן כמה ספריות אחרות (i18next, vue-i18n, Paraglide, Intlayer) בחרו בפורמט הודעות משלהן. כתבתי על כך עוד:

- [ICU לא מתאים ל-JavaScript בצד הלקוח](https://intlayer.org/blog/why-icu-is-not-made-for-js)

כשצוות צריך שלושה פאצ'ים בשבועיים כדי למנוע מספריית ה-i18n שלו לשרוף CPU, הבעיה היא בתכנון של הספרייה.

## מובייל: תשע שפות בכיס (וזה בעיקר בסדר)

במובייל, הקטלוגים הם "required on demand":

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

`require()` עצל מעכב מתי הם _רצים_, אבל הם עדיין _נשלחים_: Metro לא מפצל קוד, אז כל תשעת הקטלוגים נמצאים באפליקציה.

![קטלוגי תרגום בתוך חבילת ה-iOS של T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **21.7% מחבילת ה-JavaScript** (4.86 MB מתוך 22.4 MB) הם תרגומים.
- כבייטקוד Hermes, **+3.61 MB** (28.53 ← 32.14 MB). בניתי עם ובלי כדי לאמת.
- משתמש אנגלית לא קורא מזה דבר. כל השאר קוראים תשיעית.

במובייל, זו בעיה קטנה. האפליקציה מותקנת פעם אחת והכול כבר על המכשיר, אז שום דבר לא חוסם את הפריים הראשון, והחלפת שפה היא מיידית. גם טעינה עצלה לכל עמוד לא הייתה משנה הרבה, כי Metro שולח חבילה אחת בכל מקרה.

העלות האמיתית היחידה היא גודל: 3.6 MB נוספים בכל התקנה, ובכל עדכון over-the-air (`expo-updates`, `frequentUpdates: true`). מעצבן, לא שערורייה. אפליקציות מובייל רב-לשוניות רבות סובלות מאותה בעיה.

פתרון אחד: **לתת למשתמש להוריד את השפה שלו מתוך האפליקציה ולשמור אותה מקומית**.

ואז יש את Hermes, שחסרים בו `Intl.Locale`, `Intl.DisplayNames` ו-`Intl.PluralRules`. GT צריכה אותם, אז נכנסים פוליפילים של FormatJS. סביבת ריצה ועוד פוליפילים: **609 KB minified, 178 KB ב-gzip**. `@formatjs/intl-getcanonicallocales` לבדו הוא 162 KB.

## #4 נעולים פנימה: 18,000 קריאות

### "בלי מפתחות" לא אומר בלי עבודה

`<T>` מתרגם רק [את הטקסט שנכתב ישירות בין התגיות שלו](https://github.com/generaltranslation/gt). כל placeholder, תווית, toast והודעת שגיאה צריכים קריאת פונקציה משלהם:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

ספרתי אותן: **18,087 קריאות ל-GT ב-1,279 קבצים**, בווב (11,576), במובייל (4,934) ובחבילות משותפות ועוד דסקטופ (1,577). זה **8,954 `gt()`, 6,888 `msg()` ו-2,245 `<T>`**, ובנוסף כלל lint מותאם אישית כדי לתפוס את אלה ששוכחים.

### מתקנים שגיאת כתיב, מאבדים תשעה תרגומים

ואז, תחזוקה. למדריך ה-i18n של T3 Code עצמה יש אזהרות:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

האנגלית היא המפתח. מתקנים "recieve", וההאש משתנה. התרגום הצרפתי נעלם, ואיתו שמונת האחרים. בלי שגיאה ובלי אזהרה: האפליקציה חוזרת לאנגלית.

### מפתחות מתים

מפתחות מתים מצטברים בכל מקרה. ה-CLI סורק תיקיות שלמות, במקום לעקוב אחרי מה שהאפליקציה מייבאת. שבועיים אחרי, **177 רשומות (1.7%)** שייכות לקוד שאפליקציית הווב אף פעם לא שולחת, כמו "Enter a project path." כולם מורידים אותן, בכל שפה. אבדוק שוב בעוד שישה חודשים. אני מוכן לשים את היד באש ש-5 עד 10% מהתוכן הנטען יהיה יתום.

### קשה לעזוב

זכרו: T3 Code לא משתמשת בענן של GT. היא דילגה על הדבר היחיד ש-GT מוכרת. מה שנשאר הוא החלק שהיא הכי פחות צריכה: סביבת הריצה הכבדה ביותר בהשוואה, עטופה סביב **18,000 אתרי קריאה**.

ועזיבה לא תהיה זולה. הקטלוגים ממופתחים לפי פונקציית ההאש של GT עצמה, והקוד מלא ב-`<T>`, `gt()` ו-`msg()`.

## עקבו אחרי הכסף

אז למה GT?

עוד בפברואר, General Translation [חסתה סרטון](https://www.youtube.com/watch?v=RYWrK2hsIB8) בערוץ של Theo ("Never mind (OpenAI won again)", 6 בפברואר 2026: _"Thank you General Translation for sponsoring!"_).

[![האתר של General Translation בקטע הממומן בסרטון של Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

ב-10 בנובמבר, GT [הכריזה על גיוס של 27 מיליון דולר](https://slator.com/general-translation-raises-27-million/) (Seed ו-Series A, ה-A בהובלת a16z). שישה ימים אחר כך, היא הכריזה בבלוג שלה ש-Paraglide JS "is now part of General Translation". משתמשי Paraglide מופנים לאותו כיוון: GT מבטיחה "new, optional paths to GT inference", ו-paraglidejs.com ממליץ עכשיו על GT לתרגום הודעות.

`gt-react` עבר מ-3,300 הורדות שבועיות לפני שנה ל-**443,000** בשבוע שעבר:

[![הורדות npm שבועיות של gt-react](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

המודל העסקי? מכירת תרגום בינה מלאכותית. וה-CLI שלהם מקבל רק מפתח GT (`GT_API_KEY`). בלי להביא מפתח OpenAI או Anthropic משלכם.

אבל תתרחקו קצת. ב-12 החודשים האחרונים, react-i18next הורדה כמעט **700 מיליון** פעמים. `gt-react`: **3.4 מיליון**. פי מאתיים פחות.

![הורדות npm ב-12 החודשים האחרונים](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

המימון הוא הימור על שירות התרגום. אם ה-SDK עומד במבחן, זו שאלה אחרת. T3 Code היא התשובה הציבורית הגדולה ביותר עד כה.

עכשיו, החלק שרמזתי עליו. אותה הודעת מימון מודה למשקיעי האנג'ל של GT, ו-**Theo Browne** ברשימה. Theo לא כתב את ה-PRs שהביאו את GT ל-T3 Code, חבר צוות כתב, והפוסט לא אומר מתי הוא השקיע. אבל זו האפליקציה שלו, הכלל שלו ("measure twice"), והכסף שלו ב-GT.

אז, האם מישהו מדד את זה בקנה מידה מלא לפני ששלח את זה?

## כדאי להימנע מ-General Translation?

כנראה. לדלג על שמות מפתחות זה מפתה, אבל ב-T3 Code החשבון כלל:

<AccordionGroup>
<Accordion header="ה-runtime הכבד ביותר">

סביבת הריצה הכבדה ביותר שמדדתי: 38 KB ב-gzip, עם לקוח ענן שהאפליקציה לא משתמשת בו.

</Accordion>
<Accordion header="עבודה בכל רינדור">

האשינג ופירסור בכל רינדור, שתוקנו ידנית בתוך שבועיים.

</Accordion>
<Accordion header="קטלוג שחוסם את הציור הראשון">

קטלוג של 331 KB שחוסם את הצביעה הראשונה, ברובו עבור מסכים שלא פתחתם.

</Accordion>
<Accordion header="סטרינגים שנשלחים פעמיים">

כל סטרינג נשלח פעמיים למשתמשים שאינם דוברי אנגלית.

</Accordion>
<Accordion header="18,000 קריאות ידניות">

18,000 קריאות ידניות.

</Accordion>
<Accordion header="תרגומים שנעלמים בגלל שגיאת הקלדה">

תרגומים שנעלמים בגלל שגיאת כתיב.

</Accordion>
<Accordion header="קשה לעזוב">

בסיס קוד שקשה לעזוב, מולחם להאש של GT.

</Accordion>
<Accordion header="העלות במובייל">

במובייל, עלות קטנה יותר: +3.6 MB של בייטקוד לשפות שאתם לא קוראים, ועוד פוליפילים של Intl.

</Accordion>
</AccordionGroup>

GT היא לא חסרת תועלת. דילוג על שמות מפתחות חוסך זמן, ICU הוא תקן אמיתי, ותרגום מתארח נוח אם קונים אותו. אבל GT מוותרת על המפתחות ושומרת על העבודה הידנית. מהדר יכול לחלץ את הטקסט הזה בזמן בנייה, ולשלוח לכל עמוד רק את התוכן שלו, בשפה שלו. זה עולה בזמן בנייה, נכון. אני מעדיף לשלם על מכונת הבנייה מאשר בדפדפן של כל משתמש.

אגב, שימוש בטקסט המקור כמפתח הוא לא חדש. גם Lingui עושה זאת, אבל מחשבת האש ומקמפלת בזמן בנייה, עבור סביבת ריצה של 3.4 KB. GT עושה את העבודה הזו בדפדפן, בזמן רינדור.

שלוש הגישות זו לצד זו:

|                         | i18next (+ react-i18next)                     | GT (gt-react)                            | Intlayer (react-intlayer)                                                     |
| ----------------------- | --------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------- |
| סימון סטרינגים          | מחליפים כל אחד ב-`t("key")`, כותבים את ה-JSON | עוטפים כל אחד ב-`<T>`, `gt()` או `msg()` | כלום עם המהדר, שמחלץ טקסט JSX רגיל בזמן בנייה. או `useIntlayer("key")`        |
| מפתח                    | שם שאתם בוחרים: `t("thread.scrollHint")`      | האש של הטקסט באנגלית                     | המהדר בונה אחד מהמילים הראשונות, ניתן לעריכה אחרי שהמהדר כותב אותו לקוד המקור |
| מבנה הקטלוג             | Namespaces, שאפשר לטעון לכל נתיב              | קובץ אחד לכל שפה, נוצר על ידי ה-CLI      | מילון אחד לכל רכיב, לכל שפה; משותפים מקובצים לפי הדפים שמשתמשים בהם           |
| פורמט הודעות            | תחביר `{{var}}` משלה, ICU דרך תוסף            | ICU MessageFormat, מפורש בזמן ריצה       | פונקציות תוכן עם טיפוסים (`insert`, `enu`, `cond`…), ICU אופציונלי            |
| עלות ריצה (gzip)        | 18.3 KB                                       | 38.0 KB                                  | 4.8 KB                                                                        |
| עבודה ברינדור           | קורא מפתח                                     | עובר על ה-JSX, ממיר ומחשב האש            | קורא מפתח                                                                     |
| תרגום אוטומטי           | אין מובנה: השתמשו בכל כלי או TMS              | השירות של GT                             | CLI עם מפתח ספק ה-AI שלכם. רץ מקומית או ב-CI                                  |
| בשלות                   | מאז 2012                                      | צעירה, נתמכת על ידי ספק תרגום            | מאז 2024                                                                      |
| Commits (30 בנוב' 2026) | 2,804 + 2,085 (שני ריפואים)                   | 4,053 (מונוריפו `generaltranslation/gt`) | 8,040 (מונוריפו `aymericzip/intlayer`)                                        |

T3 Code כן מדדה את GT. פעם אחת, על עמוד הגדרות, עם קטלוג של 3.6 kB. אף אחד לא מדד שוב אחרי שכל האפליקציה תורגמה. המדידה השנייה היא חלק ה-"measure twice".

## מי כותב את הקוד עכשיו?

המדריך של T3 Code עצמה אומר שרוב התרומות באות כעת מ-T3 Code עצמה:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> ה-`AGENTS.md` של T3 Code, "A note from Theo"

כלומר סוכני קוד. האם הצוות עדיין זהיר עם הקוד שלו כמו פעם, או שקוד שנוצר על ידי AI וכסף של קרנות הון סיכון הופכים את התוכנה לגרועה יותר?

ב-2026, האם אתם רוצים שחברה הנתמכת על ידי קרנות הון סיכון תהיה אחראית על התרגומים שלכם?

## אותה אפליקציה, על Intlayer (תוצאות ראשונות)

אז העברתי את אפליקציית הווב של T3 Code ל-Intlayer, על גבי אותו commit: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

נמדד עם Intlayer 9.9.4, באנגלית (שאר השפות עוד לא מולאו). בקצרה:

<AccordionGroup>
<Accordion header="גודל ה-runtime">

סביבת הריצה קלה פי 6 עם Intlayer.

</Accordion>
<Accordion header="i18n לפני הפריים הראשון">

לפני הפריים הראשון, משתמש באנגלית מוריד 44 KB של i18n עם Intlayer, לעומת 78 KB עם GT. משתמש בצרפתית: עדיין 44 KB, לעומת 409 KB.

</Accordion>
<Accordion header="משקל העמודים וזמן הרינדור">

כל עמוד מוריד פחות JavaScript (2.0 עד 2.1 MB, לעומת 2.2 MB). אבל באנגלית GT עדיין מרנדרת ראשונה: מסך הבית מוכן תוך 578 ms לעומת 948 ms, ועמודי ההגדרות מוכנים מוקדם יותר ב-4 עד 17%. ההשערה שלי: המילונים ש-Intlayer טוענת בעלייה הם 19 קבצים נפרדים, בעוד שהאנגלית של GT יושבת בתוך הרכיבים.

</Accordion>
<Accordion header="זמן ה-build">

הבנייה לוקחת 33 שניות עם המהדר של Intlayer, לעומת 19 שניות עם GT. זה הצעד הנוסף: בכל בנייה, המהדר מפרש כל רכיב, מחלץ את הטקסט שלו ומזריק את הקריאות ל-`useIntlayer()`, בזיכרון. (האפשרות `compiler.saveComponents` כותבת במקום זאת את הטרנספורמציה הזו חזרה לקבצי המקור. הריצו אותה פעם אחת, או מדי פעם כשנכנס טקסט חדש: הרכיבים עוברים טרנספורמציה לצמיתות, והצעד הנוסף נעלם.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![בייטים של i18n לפני הצביעה הראשונה, אפליקציית ווב (gzip): General Translation מול Intlayer, משתמש באנגלית ומשתמש בצרפתית](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_בייטים של i18n לפני הצביעה הראשונה, אפליקציית ווב (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap של בניית הווב של T3 Code על Intlayer, עם chunks המילונים שנטענים בהפעלה מסומנים](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: chunks המילונים שנטענים בהפעלה_

  </Column>
</Columns>

> **הערה:** המספרים של Intlayer לצרפתית משתמשים מחדש במדידה של האנגלית. ב-Intlayer, אנגלית היא מילון אחד בין אחרים, בלי שכבת תרגום מעליה, כך שמשתמש צרפתית טוען מילונים צרפתיים בדיוק כפי שמשתמש אנגלית טוען מילונים באנגלית.

## סיכום

גם Intlayer לא מושלם. אחרי שנים של הנדסה סביב הבעיה הזו, אני משוכנע שאין דרך מושלמת לעשות i18n ברשת בדצמ' 2026. תמיד משלמים איפשהו: בבקשות ובעבודה נוספות בזמן ריצה, או בזמן build נוסף כדי לעבד הכול מחדש. Intlayer משלם בעיקר על מכונת ה-build.

אבל GT היא אחד המימושים הגרועים ביותר שראיתי. היא מזכירה לי את [Lingo.dev](https://github.com/lingodotdev/lingo.dev), עוד ספק תרגום עם SDK שנוצר בבינה מלאכותית כשער כניסה. Lingo.dev עדיין משחררת תיקונים, אבל נראה שהיא דועכת: החבילה `lingo.dev` מזהירה עכשיו בכל הרצה שהיא מוחלפת, ושהתמיכה בה מסתיימת בסוף 2026.

כדי להיות הוגן, GT צעירה. עם הכסף החדש, ועם מה שהבינה המלאכותית משנה, ה-SDK עשוי להשתפר. מהצד העסקי, 27 מיליון דולר זה מרשים, אחד מסבבי הגיוס הגדולים ביותר בתחום כלי הלוקליזציה:

![סבבי גיוס בתחום כלי הלוקליזציה: Smartling 160 מיליון דולר, Lokalise 50 מיליון דולר, Weglot 45 מיליון אירו, Smartcat 43 מיליון דולר, General Translation 27 מיליון דולר, Lingo.dev 4.2 מיליון דולר](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

אני חושב ש-GT שמה את הכסף לפני ה-SDK. וחוץ מזה, מכירת תרגום היא מודל עסקי מוזר היום, כשכל מודל בינה מלאכותית יכול לתרגם את הסטרינגים שלכם (שוב, ה-CLI של Intlayer רץ עם מפתח ספק ה-AI שלכם).

כן, חלק מהפוסט הזה הוא מתחרה מתוסכל שתוקף ספרייה שלא הבינה את האתגר.

החלק השני מכוון ל-Theo, ואותו קשה יותר לכתוב. במשך שנים הוא היה עבורי מודל לחיקוי. היום אכפת לנו מדברים שונים: הוא מוציא יותר ויותר סרטונים, רודף אחרי יותר ויותר צפיות והכנסות, ומקדיש פחות תשומת לב לאיכות של מה שהוא משחרר. ה-i18n של T3 Code הוא המקרה הברור ביותר שמצאתי.

**דיסקליימר:** מעולם לא השתמשתי באפליקציית הווב של GT לניהול תרגומים. מבחוץ, היא נראית עשויה היטב.

## מקורות

- PRs של T3 Code: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (web i18n), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (mobile i18n), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (הפאצ'ים של GT)
- מסמכי T3 Code: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- טלמטריה: [סיכום של Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [קוד המקור של General Translation SDK](https://github.com/generaltranslation/gt)
- השרשור של Theo על GT והתגובות, 5–7 בינואר 2026 (X)
- סרטון ממומן: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- מימון GT: הבלוג של GT, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- הורדות npm: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react ב-npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: הודעת ההחלפה ב-[lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [בנצ'מרק ספריות i18n](https://github.com/intlayer-org/benchmark-i18n)
- [מדידת Intlayer על T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

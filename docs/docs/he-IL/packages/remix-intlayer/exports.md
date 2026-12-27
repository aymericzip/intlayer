---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: תיעוד חבילת remix-intlayer
description: אינטגרציית Remix 3 עבור Intlayer, המספקת תוכנת תיווך (middleware), קונטקסט, הוקים ומעצבי פורמט לניתוב מבוסס שפה וניהול תוכן.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - בינאום
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "נוספו `setVariant`, `serializeLocaleCookies`, תתי-הנתיבים `remix-intlayer/flags` ו-`remix-intlayer/analytics`, ותועד ערך ההחזרה של `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "נוספו ה-subpaths `remix-intlayer/navigation` ו-`remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "תיעוד מאוחד לכל הייצואים"
author: aymericzip
---

# חבילת remix-intlayer

חבילת `remix-intlayer` מספקת את הכלים הנדרשים לשילוב Intlayer ביישומי Remix 3. בנויה במלואה על תקני אינטרנט (`Request`, `Response`, `Headers` ו-`URL`), ומציעה תוכנת תיווך לנתב (router middleware) עבור ניתוב מבוסס שפה ושכתובים פנימיים, אחסון קונטקסט, הוקים וכלי עזר לעיצוב פורמט לניהול חלק של תוכן רב-לשוני.

## התקנה

```bash
npm install remix-intlayer
```

## ייצואים

### תוכנת תיווך (Middleware)

ייבוא:

```tsx
import { intlayer } from "remix-intlayer";
```

| פונקציה    | תיאור                                                                                                                                                        | תיעוד קשור                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | תוכנת תיווך לנתב של Remix 3 המטפלת בניתוב מבוסס שפה (הפניות ושכתובים פנימיים), מפענחת את שפת הבקשה, שומרת אותה בעוגיות/כותרות, ומבססת את היקף קונטקסט הבקשה. | [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/remix-intlayer/intlayerMiddleware.md) |

### קונטקסט (Context)

ייבוא:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| ייצוא                       | טיפוס        | תיאור                                                                                                                         | תיעוד קשור                                                                                                       |
| --------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | `ContextKey` | מפתח RequestContext המחזיק את ה-`IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) עבור הבקשה הנוכחית.           | [Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`     | שם המאפיין (`'intlayer'`) המותקן ישירות על קונטקסט הבקשה, המאפשר גישה דרך `context.intlayer` וכן דרך `context.get(Intlayer)`. | -                                                                                                                |

### הוקים (Hooks)

ייבוא:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| הוק             | תיאור                                                                                                    | תיעוד קשור                                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | בוחר מילון אחד לפי המפתח שלו ומחזיר את תוכנו עבור שפת הבקשה המטופלת. קורא אוטומטית מקונטקסט/אחסון הבקשה. | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | מעבד אובייקט מילון מיובא ומחזיר את תוכנו עבור שפת הבקשה הנוכחית. תומך בדריסות בוררים (selectors).        | [useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | מחזיר את השפה שפוענחה של הבקשה הנוכחית, לצד `defaultLocale` ו-`availableLocales` שהוגדרו.                | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/remix-intlayer/useLocale.md)         |

### כלי עזר (Utilities)

ייבוא:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| פונקציה                  | תיאור                                                                                                                                                                | תיעוד קשור |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `createLocaleRouting`    | פונקציה טהורה המחשבת החלטות ניתוב שפה (`redirect`, `rewrite` או `pass`) בהינתן בקשה, תצורה ואפשרויות.                                                                | -          |
| `getIntlayerState`       | קורא את ה-`IntlayerState` הנוכחי (`locale`, `defaultLocale`, `availableLocales`) מתוך היקף הבקשה של `AsyncLocalStorage` מחוץ לרכיבי React.                           | -          |
| `setVariant`             | מגדיר את ה-variant הסביבתי של הבקשה המטופלת: כל `useIntlayer` / `useDictionary` מאוחר יותר באותה בקשה קורא אותו, כמו ה-prop `variant` של `IntlayerProvider` ב-React. | -          |
| `serializeLocaleCookies` | מחזיר את מחרוזות `document.cookie` ששומרות locale. העבירו אותן ל-client entry של בורר השפה, שכותב אותן לפני הניווט.                                                  | -          |
| `getAnalyticsProps`      | ה-props של ה-client entry `IntlayerAnalytics` עבור הבקשה המטופלת: הגדרות הלקוח מ-`intlayer.config.ts`, ה-locale, המבקר והניסויים.                                    | -          |

### מעצבי פורמט (remix-intlayer/format)

ייבוא:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| הוק               | תיאור                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `useIntl`         | מחזיר `{ intl, subscribe }`: `intl` הוא ה-Intl השמור במטמון וקשור ל-locale של הבקשה. ראו את ההערה למטה. |
| `useDate`         | מחזיר פונקציית עיצוב תאריכים המקושרת מראש לשפת הבקשה (`Intl.DateTimeFormat`).                           |
| `useNumber`       | מחזיר פונקציית עיצוב מספרים המקושרת מראש לשפת הבקשה (`Intl.NumberFormat`).                              |
| `useCurrency`     | מחזיר פונקציית עיצוב מטבע המקושרת מראש לשפת הבקשה.                                                      |
| `usePercentage`   | מחזיר פונקציית עיצוב אחוזים המקושרת מראש לשפת הבקשה.                                                    |
| `useRelativeTime` | מחזיר פונקציית עיצוב זמן יחסי המקושרת מראש לשפת הבקשה (`Intl.RelativeTimeFormat`).                      |
| `useList`         | מחזיר פונקציית עיצוב רשימות המקושרת מראש לשפת הבקשה (`Intl.ListFormat`).                                |
| `useUnit`         | מחזיר פונקציית עיצוב יחידות מידה המקושרת מראש לשפת הבקשה.                                               |
| `useCompact`      | מחזיר פונקציית עיצוב מספרים קומפקטיים המקושרת מראש לשפת הבקשה (למשל `1.5K`).                            |

`useIntl()` מחזיר `{ intl, subscribe }`, בעוד ש-`react-intlayer` מחזיר את אובייקט ה-Intl עצמו. בצעו destructuring: `const { intl } = useIntl();`. `subscribe` קורא בחזרה עם `intl` חדש כאשר ה-locale משתנה בדפדפן. רכיב שרת מרונדר פעם אחת לכל בקשה: קראו את `intl` ישירות.

### כלי עזר ל-HTML‏ (remix-intlayer/html)

ייבוא:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| ייצוא             | טיפוס      | תיאור                                             |
| ----------------- | ---------- | ------------------------------------------------- |
| `renderHTML`      | `Function` | פונקציית עזר עצמאית לרינדור צומתי HTML מחוץ ל-UI. |
| `useHTML`         | `Hook`     | הוק לקבלת קונטקסט ותצורת ספק ה-HTML.              |
| `useHTMLRenderer` | `Hook`     | הוק לקבלת פונקציית רינדור HTML מוגדרת מראש.       |

### כלי עזר ל-Markdown‏ (remix-intlayer/markdown)

ייבוא:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| ייצוא                 | טיפוס      | תיאור                                           |
| --------------------- | ---------- | ----------------------------------------------- |
| `compileMarkdown`     | `Function` | מהדר מחרוזות Markdown לייצוג מובנה.             |
| `renderMarkdown`      | `Function` | מרנדר תוכן Markdown לצומתי פלט.                 |
| `parseMarkdown`       | `Function` | מפענח תוכן Markdown גולמי ל-AST.                |
| `useMarkdown`         | `Hook`     | הוק לקבלת קונטקסט ספק ה-Markdown.               |
| `useMarkdownRenderer` | `Hook`     | הוק לקבלת פונקציית רינדור Markdown מוגדרת מראש. |

### ניווט עם לוקליזציה

מבצע לוקליזציה לקישורים ולהפניות לפי השפה של הבקשה: `/about` מוביל אל `/fr/about`. ראו [קישורים בינלאומיים (Internationalized Links)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_remix_3.md).

| ייצוא (`remix-intlayer/navigation`) | תיאור                                                                                              |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| `localize`                          | עוטף פונקציה, כמו `redirect` (`remix/response/redirect`), כדי שהיעדים שלה יעקבו אחר השפה של הבקשה. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

הגדירו `"jsxImportSource": "remix-intlayer"` ב-`tsconfig.json` (`remix-intlayer/jsx-runtime`) כדי לבצע לוקליזציה ל-`href` של אלמנטי `<a>` בזמן הרינדור.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| ייצוא                   | תיאור                                                                                                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | ערכו של flag מתוך `intlayer.config.ts` עבור המבקר של הבקשה: ה-cookie `INTLAYER_VISITOR` שלו, ה-locale, הנתיב, המדינה, המכשיר והערכים שנכפו באמצעות `?intlayer_force=`. |
| `useFlags` / `getFlags` | ערכי כל ה-flags, לפי מפתח, עבור המבקר של הבקשה.                                                                                                                        |

ה-middleware `intlayer()` מגדיר את המבקר של כל בקשה. ה-cookie `INTLAYER_VISITOR` נכתב רק כאשר flag או ניסוי קורא את מזהה המבקר.

### Analytics (remix-intlayer/analytics)

התקינו את `@intlayer/analytics`, ואז רנדרו את ה-client entry במסמך עם ה-props שנקראו בשרת:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| ייצוא               | תיאור                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | client entry שמפעיל את לקוח האנליטיקה בדפדפן: צפיות בדפים, שינויי locale וחשיפות תוכן.                                    |
| `useTracker`        | מחזיר `{ track }` לתיעוד יעד מתוך client entry: `track('signup', { value: 49 })`. לא עושה דבר בשרת וכאשר האנליטיקה כבויה. |

ההגדרות מגיעות מהשרת כ-props, כך שהדפדפן לעולם לא קורא את קובץ ההגדרות. הגישו את `remix-intlayer` דרך ה-asset server (`allowPackages`).

### עורך ויזואלי (remix-intlayer/editor)

התקינו את `@intlayer/editor`, ואז רנדרו את ה-client entry במסמך עם ה-props שנקראו בשרת:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| ייצוא            | תיאור                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| `IntlayerEditor` | Client entry שמחבר את הדף לעורך הוויזואלי ול-Intlayer Studio. לא טוען דבר כשהדף אינו בתוך frame. |

`getEditorProps` מגיע מ-`remix-intlayer`. הגישו את `remix-intlayer` דרך ה-asset server (`allowPackages`).

### טיפוסים (Types)

ייבוא:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| טיפוס                       | תיאור                                                                                                    |
| --------------------------- | -------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | אובייקט המצב המחזיק את `locale`, `defaultLocale` ו-`availableLocales` המאוחסנים בקונטקסט הבקשה של Remix. |
| `IntlayerMiddlewareOptions` | אפשרויות תצורה המועברות לתוכנת התיווך `intlayer()`.                                                      |
| `LocaleRoutingOptions`      | אפשרויות להתאמה אישית של קידומות שפה, זיהוי והפניות.                                                     |
| `LocaleRoutingAction`       | איחוד מובחן (Discriminated union) המייצג את החלטת הניתוב: `redirect`, `rewrite` או `pass`.               |
| `LocaleRoutingRequest`      | ייצוג מינימלי של בקשה הנדרש על ידי `createLocaleRouting`.                                                |
| `UseLocaleResult`           | הטיפוס המוחזר של `useLocale()`, המכיל את `locale`, `defaultLocale` ו-`availableLocales`.                 |

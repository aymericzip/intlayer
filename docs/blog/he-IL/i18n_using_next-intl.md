---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl ב-Next.js 16: מדריך הגדרה ל-App Router"
description: "הגדירו את next-intl ב-Next.js 16 עם next/root-params ו-proxy.ts, ראו מה שונה ב-Next.js 14 ו-15, ואז הפכו את התרגומים לאוטומטיים עם Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - בינאום
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# איך להגדיר את next-intl ב-Next.js 16 (App Router)

החל מ-Next.js 16.3, ‏next-intl קורא את הלוקאל מתוך `next/root-params`. הדפים נשארים סטטיים בלי `setRequestLocale`. החלק הראשון מגדיר זאת, ובחלק השני Intlayer מחלץ ומתרגם את התוכן של אותה אפליקציה.

## תוכן עניינים

<TOC/>

## מה משתנה לפי גרסת Next.js

| Next.js      | קובץ הניתוב     | איך next-intl קורא את הלוקאל        | כדי לשמור על דפים סטטיים                                          |
| :----------- | :-------------- | :---------------------------------- | :---------------------------------------------------------------- |
| 16.3+        | `proxy.ts`      | `next/root-params`                  | `generateStaticParams` ב-layout הראשי                             |
| 16.0 עד 16.2 | `proxy.ts`      | `next/root-params`, מאחורי flag     | `generateStaticParams` ב-layout הראשי                             |
| 15.5         | `middleware.ts` | `next/root-params`, מאחורי flag     | `generateStaticParams` ב-layout הראשי                             |
| עד 15.4      | `middleware.ts` | `requestLocale`, נשלח מה-middleware | `generateStaticParams`, וגם `setRequestLocale` בכל layout ובכל דף |

ה-flag הוא `experimental: { rootParams: true }` בקובץ `next.config.ts`. ‏`requestLocale` ו-`setRequestLocale` עדיין עובדים בגרסאות החדשות, אבל next-intl מגדיר אותם כיום כ-legacy.

## חלק 1: הגדרת next-intl

אם סוכן קוד כותב את ההגדרה, תנו לו את ה-prompt הזה והשתמשו בשלבים שבהמשך כדי לבדוק את התוצאה:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="התקנת next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

לאחר מכן רשמו את ה-plugin. הוא מוצא את `src/i18n/request.ts` בעצמו.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="הצהרה על הלוקאלים ועל proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

ה-proxy לוקח את הלוקאל מה-URL, אחר כך מה-cookie בשם `NEXT_LOCALE`, ואחר כך משפת הדפדפן.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="טעינת ההודעות עם getRequestConfig">

צרו קובץ JSON אחד לכל לוקאל. הרמה הראשונה של המפתחות היא ה-namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

ה-request config טוען אותם. זה הקובץ שתלוי בגרסת Next.js שלכם.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 ומעלה'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` מקבל את שמו מהתיקייה `[locale]`. לפני 16.3, הפעילו את ה-flag בשם `rootParams`, אחרת ה-build נכשל ב-import הזה.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 ומטה'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

קראו ל-`setRequestLocale(locale)` בכל layout ובכל דף, לפני כל פונקציה אחרת של next-intl. דף שהקריאה חסרה בו מרונדר בכל בקשה.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="העברת הנתיבים אל app/[locale]">

`[locale]/layout.tsx` חייב להיות ה-layout הראשי, זה שמרנדר את `<html>`. אחרת `locale` אינו root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` שולח לדפדפן את כל ההודעות, כולל אלה של דפים אחרים. באפליקציה גדולה, העבירו לו prop בשם `messages` עם ה-namespaces שהדף צריך בלבד.

</Step>
<Step number={5} title="קריאת ההודעות: useTranslations מול getTranslations">

| איפה                                                   | API                                                     |
| :----------------------------------------------------- | :------------------------------------------------------ |
| Server Components אסינכרוניים, `generateMetadata`      | `await getTranslations("about")`                        |
| Client Components, ‏Server Components שאינם אסינכרוניים | `useTranslations("about")`                              |
| Server Actions, Route Handlers                         | `await getTranslations({ locale, namespace: "about" })` |

ב-Server Actions וב-Route Handlers אין root params, ולכן שם צריך להעביר את הלוקאל בעצמכם.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

הריצו `next build` כדי לבדוק את התוצאה. כל דף צריך להופיע פעם אחת לכל לוקאל עם הסימן `●`. הסימן `ƒ` אומר שהדף מרונדר בכל בקשה.

לגבי `hreflang`, מפת האתר ו-`robots.txt`, ראו [בינאום ו-SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/internationalization_and_SEO.md).

- [בינאום ו-SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/internationalization_and_SEO.md)

## חלק 2: אוטומציה של התוכן עם Intlayer

next-intl מציג את ההודעות שלכם. עדיין צריך לכתוב את המפתחות, להעביר את המחרוזות ל-JSON ולתרגם כל קובץ. Intlayer יכול לקחת על עצמו את העבודה הזו בלי להחליף את הקריאות ל-`useTranslations`.

<Steps>
<Step number={1} title="הרצת intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

הפקודה מזהה את next-intl ומשנה ארבעה דברים:

| מה                    | שינוי                                                                                                      |
| :-------------------- | :--------------------------------------------------------------------------------------------------------- |
| חבילות                | מוסיפה את `intlayer`, ‏`next-intlayer` ו-`@intlayer/next-intl`, ומעבירה את `next-intl` אל `devDependencies` |
| `next.config.ts`      | מייבאת את ה-plugin מתוך `@intlayer/next-intl/plugin`                                                       |
| `intlayer.config.ts`  | קובץ חדש, עם הלוקאלים שלכם והנתיב של הודעות ה-JSON                                                         |
| טיפוסים, `.gitignore` | מוסיפה את התיקייה `.intlayer` שנוצרת אוטומטית                                                              |

הקומפוננטות, הנתיבים וקובצי ה-JSON נשארים כפי שהם.

</Step>
<Step number={2} title="בדיקת הניתוב">

[המתאם `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md) עונה לייבוא של `next-intl` בקוד שלכם. שתי נקודות לבדיקה אחרי `init`:

- בקובץ `intlayer.config.ts`, הגדירו את `routing.enableProxy` ל-`true`. הקובץ `proxy.ts` עובר עכשיו דרך Intlayer, ולא עושה דבר כל עוד הערך הוא `false`.
- המתאם עדיין לא קורא את `next/root-params`. קראו ל-`setRequestLocale` ב-layouts ובדפים כדי שיישארו סטטיים, כמו ב-Next.js 15.4.

- [המתאם `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md)

</Step>
<Step number={3} title="חילוץ טקסט שכתוב ישירות בקוד">

כתבו את הקומפוננטה עם טקסט רגיל, ואז הריצו:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

הטקסט עובר לקובץ תוכן, והקומפוננטה קוראת אותו משם:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

כברירת מחדל, הטקסט עובר לקובץ `.content.ts` ליד הקומפוננטה. כדי לשמור הכול בקובצי ה-JSON של next-intl, הוסיפו [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md)

</Step>
<Step number={4} title="או לתת ל-compiler לעשות זאת">

[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) מחלץ את הטקסט בזמן ה-build של Next.js, ולא נוגע בקומפוננטות שלכם. התקינו את `@intlayer/babel`, ואז הפעילו אותו:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| מה רוצים לעשות                          | במה להשתמש         |
| :-------------------------------------- | :----------------- |
| לבדוק כל שינוי, או לנקות אפליקציה קיימת | `intlayer extract` |
| לכתוב טקסט רגיל ולעולם לא לנהל מפתחות   | Compiler           |

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

</Step>
<Step number={5} title="תרגום מה שחסר">

```bash
npx intlayer fill
```

`fill` מתרגם את הלוקאלים החסרים עם ספק ה-AI והמפתח שמוגדרים ב-`intlayer.config.ts`, ושומר על התרגומים הקיימים. הריצו אותו לפני build לפרודקשן: בקובץ תוכן חדש יש רק את לוקאל ברירת המחדל, ו-TypeScript דוחה אותו עד שהאחרים קיימים. ‏`npx intlayer test` מציג מה חסר, למשל ב-CI שלכם.

- [הפקודה `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [הפקודה `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/test.md)

</Step>
<Step number={6} title="הגדרת העורך והסוכן">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[התוסף ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md) מבין את `useTranslations` ואת `getTranslations`. העבירו את העכבר מעל מפתח כדי לקרוא את התרגומים שלו, לחצו עליו כדי לפתוח את ההודעה, וחלצו טקסט מהרמז שבסוף השורה.

[ה-skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md) ו[שרת ה-MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md) נותנים לסוכן הקוד שלכם את התיעוד והפקודות של Intlayer, כך שאפשר לבקש ממנו "חלץ ותרגם את דף המחירים".

- [תוסף ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [Skills לסוכנים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)
- [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)

</Step>
</Steps>

[התבנית של next-intl](https://github.com/aymericzip/next-intl-template) היא אפליקציה מלאה שרצה על המתאם.

## גודל ה-bundle: ‏next-intl מול המתאם

ה-[benchmark של Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md) בונה את אותה אפליקציה של 10 דפים ו-10 לוקאלים עם כל אחת מההגדרות (`next-intl` 4.14.2) ומודד מה נשלח לדפדפן.

- [ה-benchmark של Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

נתונים מרכזיים (gzip):

| הגדרה                            | גודל הספרייה | ממוצע JS לדף | זליגת לוקאלים אחרים | זליגת דפים אחרים |
| :------------------------------- | -----------: | -----------: | ------------------: | ---------------: |
| בסיס (בלי i18n)                  |            - |     141.0 KB |                0.0% |             0.0% |
| `next-intl`                      |      14.7 KB |     153.6 KB |                4.2% |            89.8% |
| `@intlayer/next-intl` (compat)   |       8.0 KB |     148.7 KB |                0.0% |             0.0% |
| `next-intlayer` (Intlayer מקורי) |       5.5 KB |     141.3 KB |                0.0% |             0.0% |

בהגדרה עם `next-intl`, כל ההודעות נטענות ב-layout משותף. לכן 89.8% מהטקסט שנשלח לדף שייך לדפים אחרים.

## שאלות נפוצות

<FAQ>

<Question title="האם עדיין צריך את setRequestLocale עם next-intl?">

החל מ-Next.js 16.3 לא, אם `src/i18n/request.ts` קורא את הלוקאל מתוך `next/root-params`. מ-15.5 עד 16.2, הפעילו קודם את `experimental.rootParams`. בגרסאות ישנות יותר, קראו לו בכל layout ובכל דף שצריכים להיות סטטיים.

</Question>

<Question title="האם next-intl עובד עם Next.js 16 ועם proxy.ts?">

כן. Next.js 16 משנה את השם של `middleware.ts` ל-`proxy.ts`. תוכן הקובץ לא משתנה.

</Question>

<Question title="האם צריך את NextIntlClientProvider?">

רק עבור Client Components שקוראים ל-hooks של next-intl. ‏Server Components קוראים את ה-request config ישירות.

</Question>

<Question title="האם צריך לשכתב את קוד ה-next-intl כדי להשתמש ב-Intlayer?">

לא. ל-`@intlayer/next-intl` יש אותו API, ולכן הקריאות ל-`useTranslations` ול-`getTranslations` נשארות. אפשר לעבור ל-`useIntlayer` קומפוננטה אחר קומפוננטה, או לא לעבור בכלל.

</Question>

<Question title="next-intl או next-i18next?">

שניהם עובדים עם App Router. ‏next-intl משתמש בהודעות ICU, ו-next-i18next משתמש בפורמט ובתוספים של i18next. ראו [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## להמשך קריאה

- [מעבר מ-next-intl ל-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer עם Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)
- [תיעוד `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)
- [חבילת ה-benchmark של i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

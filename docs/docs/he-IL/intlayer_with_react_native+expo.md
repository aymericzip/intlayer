---
createdAt: 2025-06-18
updatedAt: 2026-12-20
priority: 9
title: "Expo + React Native i18n: מדריך תרגום מלא"
description: "הגדירו את Intlayer ב-Expo ו-React Native: תוכן בעל טיפוסיות מלאה לכל רכיב, זיהוי שפת המכשיר, בורר שפות ואריזת Metro."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - React Native
  - Expo
  - JavaScript
slugs:
  - doc
  - environment
  - react-native-and-expo
applicationTemplate: https://github.com/aymericzip/intlayer-react-native-template
applicationShowcase: https://intlayer-react-native.vercel.app
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "הוספת קישורי Expo Router עם לוקליזציה לאפליקציות שנפרסות ב-web"
  - version: 9.0.0
    date: 2026-06-25
    changes: "ייבוא ספקים ו-hooks ישירות מ-react-native-intlayer, אין צורך יותר ב-react-intlayer כתלות ישירה"
  - version: 7.5.9
    date: 2025-12-30
    changes: "הוספת פקודת init"
  - version: 6.1.6
    date: 2025-10-02
    changes: "הוספת סעיף ניפוי שגיאות (debug)"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תרגום אפליקציית Expo ו-React Native שלכם

<Tabs defaultTab="code">
  <Tab label="קוד" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-native-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="דמו" value="demo">

<iframe
  src="https://intlayer-react-native.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-react-native-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## תוכן עניינים

<TOC/>

## מדוע לבחור ב-Intlayer על פני חלופות?

בהשוואה לפתרונות מובילים כמו `react-native-localize` או `i18next`, ‏Intlayer הוא פתרון המגיע עם אופטימיזציות מובנות כגון:

<AccordionGroup>
<Accordion header="כיסוי מלא עבור React Native">

Intlayer מותאם לפעולה מושלמת עם React Native ו-Expo על ידי מתן **תיחום תוכן ברמת הרכיב**, **תמיכה ב-TypeScript**, וכל התכונות הנדרשות להרחבת הבינאום (i18n) באפליקציות מובייל.

</Accordion>
<Accordion header="תחזוקתיות">

תיחום התוכן של האפליקציה שלכם **מקל על התחזוקה** באפליקציות בקנה מידה גדול. תוכלו לשכפל או למחוק תיקיית תכונה (feature) בודדת מבלי הנטל המחשבתי של סקירת כל קוד התוכן שלכם. בנוסף, Intlayer **בעל טיפוסיות מלאה** כדי להבטיח את דיוק התוכן שלכם.

</Accordion>
<Accordion header="סוכני AI">

מיקום התוכן לצד הקוד (co-location) **מפחית את ההקשר (context) הנדרש** עבור מודלי שפה גדולים (LLMs). ‏Intlayer מגיע גם עם חבילת כלים, כגון **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**, ו**[כישורי סוכנים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**, כדי להפוך את חוויית המפתח (DX) לחלקה אף יותר עבור סוכני AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [כישורי סוכנים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

השתמשו באוטומציה כדי לתרגם בצינור ה-CI/CD שלכם באמצעות מודל ה-LLM לבחירתכם בעלות ספק ה-AI שלכם. Intlayer מציע גם **מהדר (compiler)** לאוטומציה של חילוץ תוכן, וכן [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) המסייעת **לתרגם ברקע**.

- [פלטפורמת ווב](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

חיבור קובצי JSON ענקיים לרכיבים עלול לגרום לבעיות ביצועים ותגובתיות. Intlayer מבצע אופטימיזציה לטעינת התוכן שלכם בזמן הבנייה.

</Accordion>
<Accordion header="צמיחה ועבודה עם אנשי צוות שאינם מפתחים">

יותר מסתם פתרון i18n, ‏Intlayer מספק **[עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) באירוח עצמי** ו**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** כדי לעזור לכם לנהל את התוכן הרב-לשוני שלכם **בזמן אמת**, מה שהופך את שיתוף הפעולה עם מתרגמים, כותבי תוכן וחברי צוות אחרים לפשוט וזורם. ניתן לאחסן תוכן באופן מקומי ו/או מרחוק.

- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="התקנה מהירה עם `intlayer init`">

הריצו את הפקודה `init` בתיקיית השורש של הפרויקט:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

היא מזהה את ה-framework ואת מנהל החבילות שלכם, ואז:

- מתקינה את חבילות Intlayer המתאימות ל-stack שלכם
- יוצרת את קובץ התצורה `intlayer.config.ts`
- מוסיפה את הטיפוסים של Intlayer ל-`tsconfig.json` ואת `.intlayer` ל-`.gitignore`
- מוסיפה את פלאגין ה-Metro של Intlayer ל-`metro.config.js`, ויוצרת את הקובץ במידת הצורך
- רושמת את הפלאגינים של Intlayer ל-lint ול-Prettier אם הפרויקט משתמש ב-ESLint, oxlint או Prettier

עם `--interactive`, היא גם שואלת איך אתם מצהירים על התוכן, ואז מאפשרת להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה. לכל האפשרויות ופקודות המשנה, ראו את [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md).

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלבים 2 עד 4 כבר בוצעו: בדקו את הקבצים שנוצרו והוסיפו את ה-locales שלכם ל-`intlayer.config.ts`, ואז המשיכו לשלב 5.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את החבילות עם מנהל החבילות שלכם:

```bash packageManager="npm"
npm install intlayer react-native-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-native-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-native-intlayer
```

```bash packageManager="bun"
bun add intlayer react-native-intlayer
```

### חבילות

- **intlayer**  
  ארגז הכלים המרכזי של i18n עבור הגדרות תצורה, תוכן מילונים, יצירת טיפוסים ופקודות CLI.

- **react-native-intlayer**  
  אינטגרציית React Native המספקת את ספקי ההקשר (context providers) וה-hooks של React שתשתמשו בהם לקבלת והחלפת שפות, את ה-polyfills של React Native, ואת תוסף Metro לשילוב Intlayer עם ה-bundler של React Native. החבילה מייצאת מחדש את כל התוכן מ-`react-intlayer`, כך שזו החבילה היחידה שתצטרכו באפליקציית React Native.

</Step>
<Step number={3} title="יצירת תצורת Intlayer">

### ארכיטקטורה

בארכיטקטורה זו, `react-native-intlayer` מספקת את ה-`IntlayerProvider` הראשי ו-hooks של React Native לניהול תרגומים בין מסכים ורכיבים. הצהרות התוכן נמצאות לצד הרכיבים שלהן.

```bash
.
├── src
│   ├── app
│   │   ├── _layout.tsx               # פריסת שורש עם IntlayerProvider
│   │   └── index.tsx
│   └── components
│       ├── HomeScreen.content.ts
│       ├── HomeScreen.tsx
│       └── LocaleSwitcher.tsx
├── app.json
├── intlayer.config.ts
├── metro.config.js
├── package.json
└── tsconfig.json
```

### הגדרת תצורה

בתיקיית השורש של הפרויקט (או בכל מיקום נוח), צרו קובץ **הגדרת תצורה של Intlayer**. הוא עשוי להיראות כך:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
/**
 * אם הטיפוסים של Locales אינם זמינים, נסו להגדיר moduleResolution ל-"bundler" בקובץ ה-tsconfig.json שלכם
 */
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... הוסיפו כל שפה נוספת הדרושה לכם
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

בתוך תצורה זו, תוכלו:

- להגדיר את **רשימת השפות הנתמכות** שלכם.
- לקבוע שפת **ברירת מחדל**.
- בהמשך, תוכלו להוסיף אפשרויות מתקדמות יותר (למשל, לוגים, תיקיות תוכן מותאמות אישית וכו').
- ראו את [תיעוד תצורת Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md) לפרטים נוספים.

</Step>
<Step number={4} title="הוספת תוסף Metro">

Metro הוא ה-bundler של Expo ו-React Native. הוסיפו את תוסף Intlayer לקובץ `metro.config.js` שלכם:

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig);
})();
```

> `configMetroIntlayer` מחזירה promise כי היא בונה את המילונים כש-Metro עולה. `configMetroIntlayerSync` מדלגת על ה-build הזה, לכן השתמשו בה רק אם אתם מריצים `npx intlayer build` לפני Metro.

> Metro לא בונה מחדש את המילונים כשקובץ `.content` משתנה. במהלך הפיתוח, השאירו את `npx intlayer watch` רץ בטרמינל נוסף.

</Step>
<Step number={5} title="הוספת ה-Provider של Intlayer">

כדי לשמור על שפת המשתמש מסונכרנת ברחבי האפליקציה שלכם, עליכם לעטוף את רכיב השורש שלכם עם הרכיב `IntlayerProvider` מתוך `react-native-intlayer`.

> ייבאו תמיד מ-`react-native-intlayer`. ה-`IntlayerProvider` שלו כולל polyfills עבור ה-Web API המשמש את Intlayer, והחבילה מייצאת מחדש את כל ה-hooks וכלי העזר מ-`react-intlayer`.

שפת המכשיר נקראת באמצעות `expo-localization`:

```bash
npx expo install expo-localization
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import { getLocales } from "expo-localization";
import { Stack } from "expo-router";
import { type FC } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => (
  <IntlayerProvider defaultLocale={getDeviceLocale()}>
    <Stack />
  </IntlayerProvider>
);

export default RootLayout;
```

</Step>
<Step number={6} title="הצהרת התוכן שלכם">

צרו קובצי **הצהרת תוכן** בכל מקום בפרויקט שלכם (בדרך כלל בתוך `src/`), באמצעות כל אחד מפורמטי הסיומות ש-Intlayer תומך בהם:

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- וכו'.

> **Expo Router (אינטרנט): שמרו על קובצי `.content.*` מחוץ לתיקיית `app/`.** Expo Router מתייחס לכל קובץ JavaScript/TypeScript בתוך `app/` כאל נתיב (route). באינטרנט, תהליך גילוי הנתיבים שלו סורק את מערכת הקבצים ישירות ו**אינו** מכבד את ה-`resolver.blockList` של Metro, ולכן קובץ `*.content.ts` שממוקם שם יירשם כנתיב. קובץ כגון `app/(tabs)/_layout.content.ts` אף מפוענח כ-layout (החלק `.content` נקרא כסיומת פלטפורמה), מה שמתנגש עם `_layout.tsx` האמיתי וזורק שגיאה:
>
> ```
> The layouts "./(tabs)/_layout.content.ts" and "./(tabs)/_layout.tsx" conflict on the route "/(tabs)/_layout.content". Remove or rename one of these files.
> ```
>
> מקמו את ההצהרות שלכם בתיקייה מחוץ ל-`app/` (למשל `content/` או `src/content/`). Intlayer מגלה קובצי `.content.*` בכל מקום בפרויקט והמילונים מתייחסים לפי ה-`key` שלהם, כך שלא נדרש שינוי בייבואים. ב-native זה לא נדרש (ה-`blockList` של Metro כבר מסתיר אותם), אך שימוש בתיקייה מחוץ ל-`app/` שומר על תקינות העבודה בשתי הפלטפורמות.

דוגמה:

```typescript fileName="src/components/HomeScreen.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeScreenContent = {
  key: "home-screen",
  content: {
    title: t({
      en: "Welcome!",
      fr: "Bienvenue!",
      es: "¡Bienvenido!",
    }),
  },
} satisfies Dictionary;

export default homeScreenContent;
```

```json fileName="src/components/HomeScreen.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home-screen",
  "content": {
    "title": {
      "nodeType": "translation",
      "translation": {
        "en": "Welcome!",
        "fr": "Bienvenue!",
        "es": "¡Bienvenido!"
      }
    }
  }
}
```

> לפרטים נוספים על הצהרות תוכן, עיינו ב[תיעוד התוכן של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md).

- [תיעוד התוכן של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

</Step>
<Step number={7} title="שימוש ב-Intlayer ברכיבים שלכם">

השתמשו ב-hook של `useIntlayer` ברכיבי צאצא כדי לקבל תוכן מתורגם.

### דוגמה

```tsx fileName="src/components/HomeScreen.tsx" codeFormat={["typescript", "esm"]}
import { type FC } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useIntlayer } from "react-native-intlayer";

export const HomeScreen: FC = () => {
  const { title } = useIntlayer("home-screen");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
});
```

```tsx fileName="src/app/index.tsx" codeFormat={["typescript", "esm"]}
export { HomeScreen as default } from "@/components/HomeScreen";
```

> `Text` מציג את התוכן כפי שהוא. props שמקבלים רק סטרינג, כמו `placeholder`, `accessibilityLabel` או ה-`title` של `Button`, צריכים `.value`, לדוגמה `accessibilityLabel={title.value}`.

> אם האפליקציה שלכם כבר קיימת, תוכלו להשתמש ב-[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md), כמו גם ב[פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md), כדי לשנות אלפי רכיבים בשניות.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

</Step>
<Step number={8} title="שינוי שפת האפליקציה" isOptional={true}>

כדי להחליף שפות מתוך הרכיבים שלכם, תוכלו להשתמש במתודה `setLocale` של ה-hook ‏`useLocale`:

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat={["typescript", "esm"]}
import { type FC } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-native-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales } = useLocale();

  return (
    <View style={styles.container}>
      {availableLocales.map((locale) => (
        <TouchableOpacity
          key={locale}
          style={styles.button}
          onPress={() => setLocale(locale)}
        >
          <Text style={styles.text}>{getLocaleName(locale)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#ddd",
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
});
```

פעולה זו מפעילה רינדור מחדש של כל הרכיבים המשתמשים בתוכן של Intlayer, וכעת הם יציגו תרגומים עבור השפה החדשה.

> עיינו ב[תיעוד של `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useLocale.md) לפרטים נוספים.

- [תיעוד של `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useLocale.md)

> ב-iOS וב-Android, `getLocaleName` מחזירה את קוד השפה (`fr`) עד שתוסיפו את ה-polyfills מסעיף ניפוי השגיאות.

### שמירת השפה אחרי הפעלה מחדש

ב-iOS וב-Android, השפה שנבחרה עם `setLocale` נשמרת בזיכרון ואובדת כשהאפליקציה מופעלת מחדש. כדי לשמור אותה, אחסנו אותה, למשל עם AsyncStorage, והעבירו אותה בחזרה ל-provider:

```bash
npx expo install @react-native-async-storage/async-storage
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { Stack } from "expo-router";
import { type FC, useEffect, useState } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const LOCALE_STORAGE_KEY = "locale";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => {
  const [locale, setLocale] = useState<string>();

  useEffect(() => {
    AsyncStorage.getItem(LOCALE_STORAGE_KEY).then((storedLocale) => {
      if (storedLocale) setLocale(storedLocale);
    });
  }, []);

  const saveLocale = (newLocale: string) => {
    setLocale(newLocale);
    AsyncStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
  };

  return (
    <IntlayerProvider
      locale={locale}
      defaultLocale={getDeviceLocale()}
      setLocale={saveLocale}
    >
      <Stack />
    </IntlayerProvider>
  );
};

export default RootLayout;
```

</Step>
<Step number={9} title="לוקליזציה של קישורי Expo Router" isOptional={true}>

ב-iOS וב-Android מספיק `setLocale`: למסכים אין כתובת URL גלויה. אם אתם פורסים את האפליקציה גם ב-web, ה-routes של Expo Router הופכים לכתובות URL. הכניסו אליהן את השפה, כדי שלכל שפה יהיה עמוד משלה שאפשר לשתף ולאנדקס (`/fr/about`). אותן כתובות פותחות את האפליקציה דרך deep links במובייל.

ב-Expo Router אין מקטעי route אופציונליים, ולכן כל URL נושא את השפה. הגדירו את מצב הניתוב `prefix-all`:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-all",
  },
};

export default config;
```

העבירו את המסכים אל `src/app/[locale]/`, קראו את השפה מה-URL והפנו את `/` לשפת המשתמש:

```bash
src/app
├── _layout.tsx        # IntlayerProvider, השפה נקראת מה-URL
├── index.tsx          # מפנה את / אל /en, /fr...
└── [locale]
    ├── index.tsx
    └── about.tsx
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import { getLocales } from "expo-localization";
import { Stack, useGlobalSearchParams } from "expo-router";
import { type FC } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => {
  // השפה מה-URL (`/fr/about`), undefined ב-`/`
  const { locale } = useGlobalSearchParams<{ locale?: string }>();

  return (
    <IntlayerProvider locale={locale} defaultLocale={getDeviceLocale()}>
      <Stack />
    </IntlayerProvider>
  );
};

export default RootLayout;
```

```tsx fileName="src/app/index.tsx" codeFormat={["typescript", "esm"]}
import { Redirect } from "expo-router";
import { localizeHref } from "intlayer";
import { useLocale } from "react-native-intlayer";

const Index = () => {
  const { locale } = useLocale();

  return <Redirect href={localizeHref("/", locale)} />;
};

export default Index;
```

לאחר מכן התאימו את הקישורים לשפה. בחרו אחת משלוש גישות: רכיב קטן (הקל ביותר), `localize()` (שומר על הטיפוסים של הנתב) או האפשרות `navigation` של פלאגין Metro (בלי לשנות imports, לאפליקציות קיימות).

<Tabs group="localized-link">
  <Tab label="רכיב" value="component">

רכיב שמתאים את היעד שלו לשפה בעזרת `localizeHref`:

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link, type LinkProps } from "expo-router";
import { localizeHref } from "intlayer";
import { type FC } from "react";
import { useLocale } from "react-native-intlayer";

type LocalizedLinkProps = Omit<LinkProps, "href"> & { href: string };

export const LocalizedLink: FC<LocalizedLinkProps> = ({ href, ...props }) => {
  const { locale } = useLocale();

  return <Link {...props} href={localizeHref(href, locale)} />;
};
```

- קישורים חיצוניים, נתיבים יחסיים (`#faq`, `../`) וקבצים (`/logo.png`) נשארים ללא שינוי.

מהקוד, התאימו את היעד לשפה באותה דרך. עם ה-hook שלהלן, `router.push("/about")` מוביל אל `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localizeHref } from "intlayer";
import { useLocale } from "react-native-intlayer";

export const useLocalizedRouter = () => {
  const router = useRouter();
  const { locale } = useLocale();

  return {
    ...router,
    push: (href: string) => router.push(localizeHref(href, locale)),
    replace: (href: string) => router.replace(localizeHref(href, locale)),
  };
};
```

  </Tab>
  <Tab label="localize()" value="localize">

עטפו את `Link` (`expo-router`) ב-`localize`: ה-props והטיפוסים נשמרים, וכתובות ה-URL הפנימיות מותאמות לשפה הנוכחית. משתמש דובר צרפתית שלוחץ על `/about` מגיע אל `/fr/about`.

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const LocalizedLink = localize(Link);
```

- קישורים חיצוניים, נתיבים יחסיים (`#faq`, `../`) וקבצים (`/logo.png`) נשארים ללא שינוי.
- העבירו `locale` כדי לקשר לשפה אחרת: `<LocalizedLink href="/about" locale="es">` מקשר אל `/es/about`. כשהשפה נמצאת ב-URL, החליפו שפה כך ולא עם `setLocale`: `<LocalizedLink href={pathname} locale="es">`, כש-`pathname` מגיע מ-`usePathname()`, נשאר בעמוד הנוכחי.
- href בצורת אובייקט שומר על ה-route שלו: `{ pathname: "/[locale]/users/[id]", params: { id } }` מקבל את הפרמטר `locale`. Expo מחייב צורה זו ב-routes דינמיים כש-typed routes מופעלים.

`localize` עוטף גם את ה-router. עם ה-hook שלהלן, `router.push("/about")` מוביל אל `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const useLocalizedRouter = localize(useRouter);
```

  </Tab>
  <Tab label="פלאגין" value="plugin">

האפשרות `navigation` מבצעת לוקליזציה של `Link`, `Redirect`, `useRouter` ו-`router` (`expo-router`) כש-Metro בונה את ה-bundle, רק בקוד שלכם: ה-imports נשארים ללא שינוי, ו-`<Link href="/about">` מוביל אל `/fr/about`.

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig, { navigation: true });
})();
```

עם הפלאגין, הקישורים עוקבים אחר השפה הנוכחית. לקישור לשפה אחרת, כמו בבורר שפה, השתמשו ב-`localize()` וב-prop `locale` שלו (הלשונית הקודמת).

  </Tab>
</Tabs>

</Step>

</Steps>

## הגדרת TypeScript (אם אתם משתמשים ב-TypeScript)

Intlayer מייצר הגדרות טיפוסים בתיקייה מוסתרת (כברירת מחדל `.intlayer`) כדי לשפר את ההשלמה האוטומטית ולתפוס שגיאות תרגום:

```json5 fileName="tsconfig.json"
{
  // ... תצורת ה-TS הקיימת שלכם
  "include": [
    "src", // קוד המקור שלכם
    ".intlayer/types/**/*.ts", // <-- ודאו שהטיפוסים שנוצרו אוטומטית נכללים
    // ... כל דבר אחר שכבר כללתם
  ],
}
```

זה מה שמאפשר תכונות כגון:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות המילון שלכם.
- **בדיקת טיפוסים (Type checking)** המזהירה אם אתם ניגשים למפתח שאינו קיים או אי התאמה בטיפוס.

## הגדרת Git

כדי להימנע מהעלאת קבצים שנוצרו אוטומטית על ידי Intlayer למאגר ה-Git שלכם, הוסיפו את השורה הבאה לקובץ ה-`.gitignore`:

```bash
# התעלמות מקבצים שנוצרו על ידי Intlayer
.intlayer
```

## תוסף ל-VS Code

כדי לשפר את חוויית הפיתוח שלכם עם Intlayer, תוכלו להתקין את **התוסף הרשמי של Intlayer ל-VS Code**.

- [התקנה מ-VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

תוסף זה מספק:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות תרגום.
- **זיהוי שגיאות בזמן אמת** עבור תרגומים חסרים.
- **תצוגה מקדימה מוטבעת (Inline previews)** של תוכן מתורגם.
- **פעולות מהירות (Quick actions)** ליצירה ועדכון קלים של תרגומים.

לפרטים נוספים על אופן השימוש בתוסף, עיינו ב[תיעוד התוסף של Intlayer ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md).

- [תיעוד התוסף של Intlayer ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

## ניפוי שגיאות (Debug)

רשימת בדיקה (Checklist):

- השתמשו בגרסאות העדכניות ביותר של `intlayer` ו-`react-native-intlayer`.
- Hermes, מנוע ה-JavaScript של React Native, לא מממש את `Intl.DisplayNames` ואת `Intl.ListFormat`. בלעדיהם, `getLocaleName` מחזירה את קוד השפה (`fr` במקום `Français`). התקינו את ה-polyfills של FormatJS:

```bash
npx expo install @formatjs/intl-getcanonicallocales @formatjs/intl-locale @formatjs/intl-displaynames @formatjs/intl-listformat
```

לאחר מכן ייבאו אותם בראש `src/app/_layout.tsx`, יחד עם הנתונים של כל שפה שאתם מצהירים עליה:

```ts fileName="src/app/_layout.tsx"
import "@formatjs/intl-getcanonicallocales/polyfill";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
import "@formatjs/intl-displaynames/locale-data/en";
import "@formatjs/intl-displaynames/locale-data/fr";
import "@formatjs/intl-displaynames/locale-data/es";
import "@formatjs/intl-listformat/polyfill";
import "@formatjs/intl-listformat/locale-data/en";
import "@formatjs/intl-listformat/locale-data/fr";
import "@formatjs/intl-listformat/locale-data/es";
```

- ודאו את תצורת Metro שלכם (כינויי שמות של resolver, תוספי assets, נתיבי `tsconfig`) אם מודולים אינם נפתרים.

## הרחבה נוספת

- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)

תהנו מבניית אפליקציות **React Native** עם בינאום מלא ועוצמתי באמצעות **Intlayer**!

## שאלות נפוצות

<FAQ>

<Question title="מהם הפתרונות השונים הזמינים לבינאום אפליקציית React Native או Expo?">

- **`i18n-js`** בשילוב עם `expo-localization`: השילוב הוותיק, אובייקט פשוט של הודעות ללא הגדרת טיפוסים.
- **`react-i18next`**: התקן הנפוץ באקוסיסטם של React, עם מרחבי שמות של JSON הנטענים בזמן ריצה.
- **`Intlayer`**: הפתרון המתקדם ביותר. תוכן מוצהר בכל מקום בקוד שלכם ([לצד כל רכיב או בצורה מרוכזת](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)) ומקומפל על ידי תוסף Metro בזמן הבנייה, בעל טיפוסיות מלאה, עם תרגום מבוסס AI, עורך ויזואלי ו-Intlayer Studio.

במובייל, כל התוכן נארז בתוך הקובץ הבינארי של האפליקציה. תוכן שמוצהר לצד הרכיב שלו נעלם יחד עם הפיצ'ר כשאתם מוחקים אותו, ומפתחות עם טיפוסים תופסים מפתח שגוי כבר בזמן הקומפילציה. ראו [למה Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md).

- [למה Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)

</Question>
<Question title="בכמה משפיע ה-i18n על גודל החבילה של האפליקציה שלי?">

התוכן שלכם נארז בתוך הקובץ הבינארי של האפליקציה, כמו בכל קטלוג: כל מילון, בכל שפה שמוצהרת ב-`intlayer.config.ts`. [אופטימיזציית החבילות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md), שמסירה מפתחות ושפות שלא בשימוש באינטרנט, עדיין לא פועלת עם Metro, לכן הצהירו רק על השפות שאתם משחררים.

- [אופטימיזציית חבילות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)

</Question>
<Question title="האם ניתן להגר מ-i18n-js או מ-react-i18next מבלי לשכתב את הרכיבים שלי?">

כן, ויש שני נתיבים אפשריים. תוכלו להגר את התוכן בהדרגה בעזרת [מדריך ההגירה מ-i18n-js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/i18n-js.md) או [מדריך ההגירה מ-react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-i18next_to_intlayer.md). לחלופין, תוכלו לשמור על ה-API הנוכחי שלכם לחלוטין: [מתאמי התאימות (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) חושפים בדיוק את אותו ה-API כמו `react-i18next` ו-`react-intl`, אך מוגשים על ידי מילוני Intlayer, כך שרק הייבואים משתנים וקוד הרכיב נשאר ללא שינוי.

- [מדריך הגירה מ-i18n-js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/i18n-js.md)
- [מדריך הגירה מ-react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-i18next_to_intlayer.md)
- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>
<Question title="האם אוכל לשמור על קובצי תרגום ה-JSON הקיימים שלי?">

כן. [תוסף סנכרון ה-JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קובצי ה-`/messages/{locale}/{namespace}.json` כמקור האמת ומייצר מהם מילוני Intlayer בשני הכיוונים. [תוסף סנכרון ה-PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md) עושה את אותו הדבר עבור קטלוגי gettext, ו[קבצים לפי שפה (per locale files)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) מאפשרים לפצל תוכן לפי שפה במקום לקבץ את כל השפות בקובץ אחד.

- [תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף סנכרון PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. הריצו `npx intlayer extract` ו-Intlayer יקרא את קובצי המקור שלכם, ישלוף את המחרוזות המוצגות למשתמש ויכתוב קובץ `.content` לצד כל קובץ מקור, כך שתוכלו לסקור diff במקום להעתיק מחרוזות לקטלוג אחת אחת. ראו את [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md).

- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

עבור צינור עבודה אוטומטי לחלוטין, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) עושה את אותו הדבר בזמן הבנייה על קוד מקור של JSX, TSX, Vue ו-Svelte, ומייצר את המילונים בכל שינוי כך שאין צורך לתחזק מפתחות ידנית. הוא פועל באמצעות ניתוח סטטי, כך שמחרוזות שקיימות רק בזמן ריצה אינן נגישות עבורו, והוא דורש מעט ביאורים (annotations) כדי להבדיל בין טקסט המוצג למשתמש לבין לוגיקת האפליקציה.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

</Question>
<Question title="אילו כלי עריכה וסוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[תוסף ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: קפיצה ממפתח ב-`useIntlayer` אל קובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת build, fill, test, push ו-pull מלוח הפקודות או מטאב ייעודי של Intlayer.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה רמת מודעות בכל עורך שתומך ב-LSP, עם מעבר להגדרה (go to definition), מציאת כל המופעים (find all references), תצוגה מקדימה בריחוף עכבר של ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, ואזהרה כאשר מפתח אינו מוצהר בשום מקום. הוא גם מפענח קריאות של `i18next`, `react-i18next`, `next-intl` ו-`use-intl`, מה שעוזר בזמן ההגירה.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer עבור Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר חכם עונה מתוך התיעוד העדכני במקום לנחש, ויכול להריץ פקודות כמו `intlayer fill` בעצמו.
- **[כישורי סוכנים (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: כישורים ממוקדים כגון `intlayer-config`, `intlayer-cli` ו-`intlayer-content`, בנוסף לכישור ייעודי לכל framework, המלמדים את הסוכן שלכם על הגדרות הניתוב וסוגי צמתי התוכן.
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: הכלל `no-raw-text` מסמן מחרוזות מקודדות (hardcoded), עם כללים נוספים עבור מפתחות מילון סטטיים ותוכן שאינו בשימוש.

</Question>
<Question title="האם Intlayer עובד עם Expo וה-bundler של Metro?">

כן. שלב 4 מוסיף את תוסף Metro, שבונה את המילונים שלכם כש-Metro עולה. Metro לא בונה אותם מחדש כשקובץ `.content` משתנה, לכן השאירו את `npx intlayer watch` רץ במהלך הפיתוח. זה עובד הן ב-Expo Go והן ב-development builds.

</Question>
<Question title="כיצד מזהים את שפת המכשיר?">

קראו אותה מתוך `expo-localization` והעבירו אותה ל-`IntlayerProvider` בתור `defaultLocale`, כמו בשלב 5. תג כמו `en-US` מתפרש כ-`en`, ושפה שלא הצהרתם עליה חוזרת לשפת ברירת המחדל שלכם. שלב 8 מראה איך לשמור את בחירת המשתמש אחרי הפעלה מחדש.

</Question>
<Question title="כיצד משנים את שפת האפליקציה בזמן ריצה?">

שלב 8 מכסה זאת. `useLocale` חושף את השפה הפעילה, את השפות המוצהרות ופונקציית setter, והרכיבים שקוראים את התוכן מתרנדרים מחדש באופן מיידי, כך שהשפה משתנה מבלי להפעיל מחדש את האפליקציה.

</Question>
<Question title="כיצד תומכים בשפות הנכתבות מימין לשמאל כמו ערבית או עברית?">

השתמשו ב-`getHTMLTextDir` כדי לדעת אם השפה הפעילה נכתבת מימין לשמאל, והחילו זאת דרך `I18nManager` של React Native. זכרו כי React Native דורשת טעינה מחדש (reload) עבור היפוך עיצוב מלא (RTL flip), ולכן רוב האפליקציות מציגות הודעה למשתמש פעם אחת כאשר הוא בוחר שפת RTL.

</Question>
<Question title="כיצד מתרגמים את האפליקציה באופן אוטומטי באמצעות AI?">

הריצו `npx intlayer fill`, אשר ממלא תרגומים חסרים בעזרת מודל ה-LLM לבחירתכם תוך שימוש בספק ובמפתח ה-API שלכם, והדגל `--git-diff` מגביל את ההרצה לתוכן שהשתנה בענף הנוכחי בלבד. ראו את [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md) ו[אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md).

- [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Question>
<Question title="האם Intlayer תומך בצורות רבים, מגדר וטקסט עשיר?">

כן: [צורות רבים (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md), [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md), תנאים, [הטמעות (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md) ו[מעצבים (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md) עבור מספרים, תאריכים ומטבעות.

- [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- [הטמעות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [מעצבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md)

</Question>
<Question title="כיצד מתרגמים יכולים לערוך תוכן מבלי לגעת בקוד?">

באמצעות ה-[עורך הויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md), הפועל על גבי התשתית שלכם ומאפשר לכל אחד לערוך טקסט במקום באפליקציה הפועלת, או באמצעות ה-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md), אשר מוציא את התוכן החוצה כך שיוכל להשתנות ללא צורך בפריסה מחודשת (deployment).

- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Question>
<Question title="האם Intlayer חינמי ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל שימוש מסחרי. מערכת ה-Studio המאוחסנת היא שירות אופציונלי בתשלום שניתן גם [לארח עצמאית (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>

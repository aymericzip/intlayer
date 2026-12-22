<p align="center">
  <a href="https://intlayer.org" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="לוגו Intlayer" />
  </a>
</p>

<h1 align="center">
  <strong>בינאום מבוסס רכיב (Per-component i18n)</strong>
</h1>
<h2 align="center">
  <strong>תרגום מבוסס AI. עורך ויזואלי. Intlayer Studio.</strong>
</h2>

<br />

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md" rel="">תיעוד</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md" rel="">Next.js</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md" rel="">React + Vite</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">דיסקורד</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="גרסת npm" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="כוכבי GitHub" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="הורדות חודשיות" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="רישיון"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="commit אחרון"/>
  </a>
</p>

![צפו בסרטון](https://github.com/aymericzip/intlayer/blob/main/docs/assets/demo_video.gif)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Get_Started-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## מה זה Intlayer?

מרבית ספריות ה-i18n הן מורכבות מדי, קשיחות מדי, או שלא נבנו עבור סביבות פיתוח מודרניות.

Intlayer הוא **פתרון i18n מודרני** עבור יישומי ווב ומובייל.  
Intlayer פועל עם מגוון פריימוורקים וכולל **תרגום בעזרת AI** ו**עורך חזותי** חינמי.

עם **קובצי תוכן לכל שפה (per-locale)**, **השלמה אוטומטית ב-TypeScript**, **מילונים תומכי Tree-shaking** ו**אינטגרציית CI/CD**, Intlayer הופך את תהליך הבינאום ל**מהיר, נקי וחכם יותר**.

## יתרונות מרכזיים של Intlayer:

| תכונה                                                                                                                                    | תיאור                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/frameworks.svg" alt="Feature" width="1100">      | **תמיכה חוצת סביבות עבודה (Cross-Frameworks)**<br><br>Intlayer תואם לכל ה-frameworks והספריות המובילים, כולל Next.js, React, Solid, Remix, Vue.js, Nuxt, Preact, Express ועוד.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/content.svg" alt="Feature" width="1100">         | **ניהול תוכן מבוסס JavaScript**<br><br>נצלו את הגמישות של JavaScript כדי להגדיר ולנהל את התוכן שלכם ביעילות.<br><br> - [הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/compiler.svg" alt="Feature" width="1100">        | **קומפיילר (Compiler)**<br><br>הקומפיילר של Intlayer מחלץ אוטומטית את התוכן מהרכיבים ומייצר את קובצי המילון.<br><br> - [קומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/autocomplete.svg" alt="Feature" width="1100">    | **סביבה בטוחה מסוגים (Type-Safe Environment)**<br><br>השתמשו ב-TypeScript כדי להבטיח שהגדרות התוכן והקוד שלכם נקיים משגיאות, תוך הנאה מהשלמה אוטומטית ב-IDE.<br><br> - [הגדרת TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/config.svg" alt="Feature" width="1100">          | **הגדרה פשוטה ומהירה**<br><br>התחילו לעבוד במהירות עם תצורה מינימלית. התאימו בקלות הגדרות עבור בינאום, ניתוב, AI, בנייה וניהול תוכן.<br><br> - [גלו את השילוב עם Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/hook.svg" alt="Feature" width="1100">            | **אחזור תוכן פשוט**<br><br>אין צורך לקרוא לפונקציית ה-`t` שלכם עבור כל פריט תוכן בנפרד. שלפו את כל התוכן ישירות באמצעות hook יחיד.<br><br> - [שילוב עם React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/server.svg" alt="Feature" width="1100">          | **מימוש עקבי ברכיבי שרת (Server Components)**<br><br>מותאם בצורה מושלמת לרכיבי שרת של Next.js, השתמשו באותו המימוש הן ברכיבי לקוח והן ברכיבי שרת, ללא צורך להעביר את פונקציית ה-`t` בין רכיבי השרת השונים.<br><br> - [רכיבי שרת](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/files.svg" alt="Feature" width="1100">           | **בסיס קוד מאורגן ומסודר**<br><br>שמרו על בסיס קוד מאורגן יותר: רכיב 1 = מילון 1 באותה התיקייה. תרגומים קרובים לרכיבים המתאימים להם משפרים את התחזוקתיות והבהירות.<br><br> - [כיצד Intlayer עובד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/routing.svg" alt="Feature" width="1100">         | **ניתוב משופר (Enhanced Routing)**<br><br>תמיכה מלאה בניתוב אפליקציה, תוך הסתגלות חלקה למבני יישומים מורכבים עבור Next.js, React, Vite, Vue.js ועוד.<br><br> - [גלו את השילוב עם Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/markdown.svg" alt="Feature" width="1100">        | **תמיכה ב-Markdown**<br><br>ייבאו ופענחו קובצי שפה ו-Markdown מרוחק עבור תוכן רב-לשוני כגון מדיניות פרטיות, תיעוד ועוד. פענחו והפכו מטא-נתונים של Markdown לנגישים בקוד שלכם.<br><br> - [קובצי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/editor.svg" alt="Feature" width="1100">          | **עורך חזותי חינמי**<br><br>לחצו על טקסט באפליקציה כדי לערוך את התרגומים שלו בהקשר שבו הוא מופיע. שמרו את השינויים בקובצי התוכן ובדקו אותם ב-Git.<br><br> - [עורך Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/studio.svg" alt="Intlayer Studio" width="1100">  | **Intlayer Studio**<br><br>נהלו מסד נתונים רב-לשוני, הפעילו תרגום אוטומטי, הריצו מבחני A/B ועקבו אחר המרות לפי שפה. אפשר להשתמש בגרסה המנוהלת של Studio או לארח אותו בעצמכם.<br><br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) <br> - [מסד נתונים (גרסת תצוגה מקדימה)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_database.md) <br> - [מבחני A/B (גרסת תצוגה מקדימה)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md) <br> - [ניתוח נתונים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md)                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/self-hosting.svg" alt="אירוח עצמי" width="1100"> | **אירוח עצמי**<br><br>הפעילו את Studio ואת ה-API שלו בתשתית שלכם בעזרת Docker או Docker Compose ללא צורך בחשבון Intlayer Cloud.<br><br> - [מדריך התקנה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md) <br> - [`intlayer init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/infra.md)                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/ai.svg" alt="Feature" width="1100">              | **תרגום מבוסס בינה מלאכותית (AI)**<br><br>חברו את סוכן ה-AI המועדף עליכם כדי לתרגם ל-231 שפות. עם מפתח API משלכם תשלמו רק על הטוקנים שצרכתם לפי התעריף של הספק שלכם. Intlayer אינו גובה תשלום נוסף על התרגום.<br><br> - [אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)<br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)<br> - [מילוי אוטומטי (Auto fill)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/autoFill.md)                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/mcp.svg" alt="Feature" width="1100">             | **מותאם לסוכני AI**<br><br>המיומנויות של Intlayer מדריכות סוכנים כמו Claude Code בהגדרת הפרויקט. שרת MCP מאפשר להם לבנות מילונים ולהשלים תרגומים חסרים. תוסף LSP מאפשר ל-Claude Code לאתר את ההגדרה של כל מפתח ואת המקומות שבהם הוא מופיע.<br><br> - [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md) <br> - [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md) <br> - [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/vscode.svg" alt="Feature" width="1100">          | **הרחבה ל-VS Code**<br><br>מקמו את הסמן על מפתח במילון או על שדה ולחצו על `F12` כדי לעבור להגדרה בקובץ `.content.ts`.<br><br> - [הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/interop.svg" alt="Feature" width="1100">         | **יכולת פעולה הדדית (Interoperability)**<br><br>מאפשר אינטגרציה חלקה עם react-i18next, next-i18next, next-intl, react-intl, vue-i18n.<br><br> - [Intlayer ו-react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_react-intl.md)<br> - [Intlayer ו-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_next-intl.md)<br> - [Intlayer ו-next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_next-i18next.md)<br> - [Intlayer ו-vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_vue-i18n.md)<br> - [מתאמי תאימות של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) |

| חבילות קלות                                                                                                                                                                                                                                                                                                                 | ביצועים ומבחני השוואה                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle.svg" alt="Next.js · Gzip (KiB)" width="1100">                                                                                                                                                                                | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark.svg" alt="Next.js · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-react.svg" alt="TanStack Start (React) · Gzip (KiB)" width="1100">                                                                                                                                                           | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-react.svg" alt="TanStack Start (React) · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-vue.svg" alt="Vue · Gzip (KiB)" width="1100">                                                                                                                                                                                | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-vue.svg" alt="Vue · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-svelte.svg" alt="Svelte · Gzip (KiB)" width="1100">                                                                                                                                                                          | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-svelte.svg" alt="Svelte · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Intlayer טוען תרגומים לכל רכיב בנפרד ומשמיט מהחבילה מילונים שאינם בשימוש.<br><br> - [אופטימיזציה של תהליך הבנייה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md#אופטימיזציית-בניית-האפליקציה) <br> - [intlayer-org/benchmark-i18n](https://github.com/intlayer-org/benchmark-i18n) | השוו את זמני טעינת הדף והחלפת השפה של ארבע ספריות i18n בכל פריימוורק.<br><br> - [כל מבחני הביצועים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md) <br> - [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md) · [TanStack Start (React)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md) · [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md) · [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md) · [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md) |

## 📦 התקנה

התחילו את המסע שלכם עם Intlayer עוד היום ותיהנו מגישה חלקה ועוצמתית יותר לבינאום.

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Get_Started-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

⚡ התחלה מהירה (React)

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```ts fileName="app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home",
  content: {
    title: t({
      he: "בית",
      en: "Home",
      fr: "Accueil",
      es: "Inicio",
    }),
  },
} satisfies Dictionary;

export default content;
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "react-intlayer";

const HomePage = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md"> קבלו את המדריך המלא ← </a>

## 🎥 הדרכה חיה ב-YouTube

[![How to Internationalize your application using Intlayer](https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/tutorial.svg)](https://youtu.be/e_PPG7PTqGU?si=GyU_KpVhr61razRw)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Get_Started-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## תוכן עניינים

גלו את התיעוד המקיף שלנו כדי להתחיל עם Intlayer וללמוד כיצד לשלב אותו בפרויקטים שלכם.

<details open>
<summary style="font-size:16px; font-weight:bold;">📘 התחלת עבודה</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md" rel=''>למה Intlayer?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/introduction.md" rel=''>מבוא</a></li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🧩 המוצרים של Intlayer</summary>
<ul>
  <li><a href="https://intlayer.org/he-IL/tms" rel=''>TMS</a></li>
  <li><a href="https://intlayer.org/he-IL/ab-testing" rel=''>בדיקת A/B</a></li>
  <li><a href="https://intlayer.org/he-IL/database" rel=''>מסד נתונים</a></li>
  <li><a href="https://intlayer.org/he-IL" rel=''>ספריית i18n</a></li>
  <li><a href="https://intlayer.org/he-IL/translate" rel=''>CLI</a></li>
  <li><a href="https://intlayer.org/he-IL/markdown" rel=''>Markdown</a></li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">⚙️ קונספט</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md" rel=''>כיצד עובד Intlayer</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md" rel=''>תצורה (Configuration)</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md" rel=''>Intlayer CLI</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md" rel=''>קומפיילר</a></li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md" rel=''>עורך Intlayer</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md" rel=''>Intlayer Studio</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md">אירוח עצמי</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md" rel=''>מילון</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md" rel=''>קובץ הצהרת תוכן לפי שפה</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md" rel=''>תרגום</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/enumeration.md" rel=''>ספירה (Enumeration)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/condition.md" rel=''>תנאי (Condition)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/nesting.md" rel=''>קינון (Nesting)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md" rel=''>Markdown</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/function_fetching.md" rel=''>שליפה באמצעות פונקציה (Function Fetching)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md" rel=''>שיבוץ משתנים (Insertion)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/file.md" rel=''>קובץ</a></li>
    </ul>
  </li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🌐 סביבות פיתוח וספריות</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md" rel=''>Intlayer עם Next.js 16</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md" rel=''>Next.js 15</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_14.md" rel=''>Next.js 14 (App Router)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_page_router.md" rel=''>Next.js Page Router</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md" rel=''>Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_react_router_v7.md" rel=''>React-router-v7</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_remix_3.md" rel=''>Remix 3</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_tanstack.md" rel=''>Tanstack start</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_tanstack+solid.md" rel=''>Solid</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro.md" rel=''>Astro</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_react.md" rel=''>React</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_vue.md" rel=''>Vue</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_svelte.md" rel=''>Svelte</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_solid.md" rel=''>Solid</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_lit.md" rel=''>Lit</a></li>
    </ul>
  </li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_react_native+expo.md" rel=''>React Native</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+svelte.md" rel=''>Vite + Svelte</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_svelte_kit.md" rel=''>SvelteKit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+preact.md" rel=''>Vite + Preact</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+vue.md" rel=''>Vite + Vue</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nuxt.md" rel=''>Vite + Nuxt</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+solid.md" rel=''>Vite + Solid</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+lit.md" rel=''>Vite + Lit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_angular_21.md" rel=''>Angular</a></li>
  <li>
     <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_express.md" rel=''>Backend</a>
     <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_express.md" rel=''>Express</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nestjs.md" rel=''>NestJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_fastify.md" rel=''>Fastify</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_adonisjs.md" rel=''>AdonisJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_hono.md" rel=''>Hono</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_elysia.md" rel=''>Elysia</a></li>
    </ul>
  </li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📊 מבחני השוואה (Benchmark)</summary>
<table>
  <tr>
    <th width="50%">חבילות קלות</th>
    <th width="50%">ביצועים ומבחני השוואה</th>
  </tr>
  <tr>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md#אופטימיזציית-בניית-האפליקציה">אופטימיזציה של תהליך הבנייה</a><br><a href="https://github.com/intlayer-org/benchmark-i18n">intlayer-org/benchmark-i18n</a></td>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md">כל מבחני הביצועים</a><br><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md">Next.js</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md">TanStack Start (React)</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md">Vue</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md">Solid</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md">Svelte</a></td>
  </tr>
</table>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📰 בלוג</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/what_is_internationalization.md" rel=''>מה זה בינאום (i18n)</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/internationalization_and_SEO.md" rel=''>בינאום ו-SEO</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_next-i18next.md" rel=''>Intlayer ו-i18next</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_react-i18next.md" rel=''>Intlayer ו-react-intl</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_next-intl.md" rel=''>Intlayer ו-next-intl</a></li>
</ul>
</details>

## Intlayer Studio

נהלו תוכן ודגלי תכונות במקום אחד. תרגמו תיאורי מוצרים אוטומטית ובדקו איזו משתי כותרות מובילה ליותר המרות בכל שפה.

[Intlayer Studio](https://studio.intlayer.org) · [מערכת ניהול תוכן רב-לשונית](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

![תצוגה מקדימה של ה-CMS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

### אירוח עצמי

לניסיון השתמשו בקונטיינר Docker יחיד. כדי להפעיל כל שירות בנפרד השתמשו ב-Docker Compose. הפעילו את אשף ההגדרה ובחרו באחת מאפשרויות Docker.

```bash
npx intlayer init infra
```

הזינו את הדומיין שלכם באשף ההגדרה. לדוגמה, אם תזינו `example.com`, האשף יציע את `studio.example.com` ככתובת של Studio.

[מדריך התקנה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

## 🌐 Readme בשפות אחרות

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/README.md">English</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/readme.md">简体中文</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/readme.md">Русский</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/readme.md">日本語</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/readme.md">Français</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/readme.md">한국어</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/readme.md">Español</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/readme.md">Deutsch</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/readme.md">العربية</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/readme.md">Italiano</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/readme.md">English (UK)</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/readme.md">Português</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/readme.md">हिन्दी</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/readme.md">Türkçe</a>
</p>

## 🤝 קהילה

Intlayer נבנה יחד עם ולמען הקהילה, ונשמח מאוד למשוב ולתרומה שלכם!

- יש לכם הצעה? [פתחו issue](https://github.com/aymericzip/intlayer/issues)
- מצאתם באג או שיפור? [הגישו PR](https://github.com/aymericzip/intlayer/pulls)
- צריכים עזרה או רוצים לשוחח? [הצטרפו לדיסקורד שלנו](https://discord.gg/7uxamYVeCk)

אתם מוזמנים גם לעקוב אחרינו ב:

  <div>
    <br/>
    <p align="center">
      <a href="https://discord.gg/528mBV4N" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/discord-5865F2.svg?style=for-the-badge&logo=discord&logoColor=white"
         alt="Intlayer Discord" height="30"/></a>
      <a href="https://www.linkedin.com/company/intlayerorg" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/linkedin-%231DA1F2.svg?style=for-the-badge&logo=linkedin&logoColor=white"
         alt="Intlayer LinkedIn" height="30"/></a>
      <a href="https://www.instagram.com/intlayer/" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/instagram-%23E4405F.svg?style=for-the-badge&logo=Instagram&logoColor=white"
         alt="Intlayer Instagram" height="30"/></a>
      <a href="https://x.com/Intlayer183096" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/x-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white"
         alt="Intlayer X" height="30"/></a>
      <a href="https://www.youtube.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/youtube-FF0000.svg?style=for-the-badge&logo=youtube&logoColor=white"
         alt="Intlayer YouTube" height="30"/></a>
      <a href="https://www.tiktok.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/tiktok-000000.svg?style=for-the-badge&logo=tiktok&logoColor=white"
         alt="Intlayer TikTok" height="30"/></a>
      <br>
    </p>
</div>

### תרומה לפרויקט (Contribution)

להנחיות מפורטות יותר בנושא תרומה לפרויקט זה, עיינו בקובץ [`CONTRIBUTING.md`](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md). הוא מכיל מידע חיוני על תהליך הפיתוח שלנו, מוסכמות הודעות commit ותהליכי גרסאות ושחרור (release). התרומות שלכם יקרות לנו, ואנו מעריכים את המאמצים שלכם לשפר את הפרויקט הזה!

תרמו ב-[GitHub](https://github.com/aymericzip/intlayer), [GitLab](https://gitlab.com/ay.pineau/intlayer) או [Bitbucket](https://bitbucket.org/intlayer/intlayer/).

### תודה רבה על התמיכה

אם אתם אוהבים את Intlayer, תנו לנו ⭐ ב-GitHub. זה עוזר לאחרים לגלות את הפרויקט! [ראו מדוע כוכבי GitHub חשובים](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md#why-github-stars-matter-).

[![Star History Chart](https://api.star-history.com/svg?repos=aymericzip/intlayer&type=Date)](https://star-history.com/#aymericzip/intlayer&Date)

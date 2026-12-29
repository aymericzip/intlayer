---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | עדכנו את תוכן האפליקציה בפרודקשן בלי rebuild
description: עדכנו את התוכן של אפליקציה שרצה, גם בפרודקשן, מתוך Intlayer Studio או מהעורך החזותי, בלי בנייה מחדש ובלי פריסה מחדש.
keywords:
  - סנכרון חי
  - Live Content
  - Studio
  - עורך ויזואלי
  - בינאום
  - תיעוד
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit ו-SolidStart מרנדרים את התוכן החדש בשרת, נתיב `/_intlayer/health`, אפשרות `--snapshot`, ו-`intlayer live` נעצר יחד עם האפליקציה. התצורה `liveSync` שונתה ל-`liveContent`. מצב proxy (`intlayer live 3000:4143`), נתיבי live תחת `/_intlayer`, `liveSyncURL` אופציונלי (origin בלבד), דפים מתעדכנים ללא טעינה מחדש בכל מצבי הייבוא, ושום דבר לא נכתב ל-`.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "חולץ מתיעוד Intlayer CMS לדף עצמאי"
  - version: 6.0.1
    date: 2025-09-22
    changes: "הוספת תיעוד סנכרון חי"
  - version: 6.0.0
    date: 2025-09-04
    changes: "החלפת שדה `hotReload` ב-`liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content מעדכן את התוכן של אפליקציה שרצה, גם בפרודקשן, בלי rebuild או deploy מחדש: שינויים שנעשו ב-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) או בעורך החזותי מגיעים אליה. דפים פתוחים מתעדכנים בלי רענון, והשרת שלכם מרנדר את התוכן החדש.

האפליקציה שלכם שומרת את התוכן של ה-build שלה. ‏`intlayer live` רץ לצדה, שומר את שינויי ה-Studio בזיכרון ומגיש רק את המילונים ששונו מאז ה-build. הוא אף פעם לא כותב ל-`.intlayer`, ולכן הוא רץ בקונטיינרים לקריאה בלבד.

## תוכן עניינים

<TOC/>

## הפעלת Live Content

<Steps>
<Step number={1} title="הפעילו אותו בקונפיגורציה">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // מפתח הגישה של הפרויקט שלכם, לקבלת שינויי ה-Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

בצעו build מחדש לאפליקציה אחרי השינוי הזה: כל מילון נושא revision ש-Live Content משווה אליו. ‏Live Content עובד עם כל `importMode`.

נתיבי ה-live נמצאים תמיד תחת `/_intlayer`. בלי `liveContent.url`, הדפים מחפשים אותם ב-origin של האפליקציה: מצב ה-proxy שלמטה מגיש אותם שם, ולכן זה עובד בכל דומיין בלי שינוי ב-CORS או ב-CSP.

</Step>
<Step number={2} title="הפעילו את האפליקציה מאחורי intlayer live">

`intlayer live 3000:4143` מאזין על port ‏`3000`, מפעיל את האפליקציה שלכם על port ‏`4143`, מעביר אליה כל בקשה ומגיש את נתיבי ה-live תחת `/_intlayer`. האפליקציה מקבלת את ה-port שלה במשתנה הסביבה `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite לא קורא את `PORT`: תנו לו את ה-port השני עם `--port`. עם `--strictPort`, ‏Vite נעצר במקום לעבור ל-port אחר כשה-port הזה תפוס.

  </Tab>
  <Tab label="שרת Node" value="node">

עבור שרת שנבנה על ידי TanStack Start, ‏React Router, ‏Nuxt, ‏SvelteKit, ‏SolidStart או Astro וקורא את `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

האפליקציה רצה על מכשיר, לא מאחורי proxy: הפעילו את `intlayer live` לבדו והפנו את `liveContent.url` ל-IP של המחשב שלכם.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 באמולטור Android
},
```

  </Tab>
</Tabs>

בלי ports, ‏`intlayer live` רץ לבדו ולא מגיש את האפליקציה שלכם. הגדירו את `liveContent.url` ל-origin שלו, בלי נתיב: ‏`intlayer live` מאזין על ה-port של ה-URL הזה (`4000` כשאין בו port).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` נעצר בעת ההפעלה כש-`liveContent.url` מקומי לא מצביע על ה-port שעליו הוא מאזין, כמו `http://localhost:4000` עם `intlayer live 3000:4143`. מאחורי reverse proxy, שבו ל-URL הציבורי יש port אחר, הגדירו את `liveContent.port` ל-port שעליו `intlayer live` מאזין.

</Step>
<Step number={3} title="ערכו מילון ב-Studio">

פתחו את האפליקציה ושמרו שינוי ב-Studio: הקומפוננטות שמציגות את המילון הזה מתעדכנות תוך שניות.

</Step>
</Steps>

## שתי דרכים להריץ את intlayer live

|                         | מאחורי `intlayer live` (proxy)                | בפורט משלו                                                               |
| ----------------------- | --------------------------------------------- | ------------------------------------------------------------------------ |
| פקודה                   | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                      |
| `liveContent.url`       | לא מוגדר                                      | ה-origin הציבורי של `intlayer live`                                      |
| פורטים ציבוריים         | אחד                                           | שניים: האפליקציה ו-`intlayer live`                                       |
| `connect-src` ב-CSP     | ללא שינוי                                     | חייב לאפשר את `liveContent.url`                                          |
| אם `intlayer live` נופל | גם האתר נופל                                  | האתר שומר את התוכן האחרון שקיבל                                          |
| מתי לבחור               | כשאתם מפעילים את שרת האפליקציה                | כשהאפליקציה סטטית על CDN, רצה על מכשיר, או כבר נמצאת מאחורי ה-proxy שלכם |

### מאחורי intlayer live

![מצב proxy: הדפדפן מדבר רק עם intlayer live, שמעביר בקשות לשרת ה-web ומקבל שינויים מ-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` מתחבר ל-Studio עם מפתח הגישה שלכם ומקבל כל שינוי.
2. הוא מעביר כל בקשה לשרת ה-web, מלבד אלו שתחת `/_intlayer`.
3. הדפדפן מקבל את הדפים והשינויים מאותו origin.

### בפורט משלו

![פורט נפרד: הדפדפן מקבל את הדפים משרת ה-web ואת השינויים מ-intlayer live, שמאזין בפורט אחר](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` מתחבר ל-Studio עם מפתח הגישה שלכם ומקבל כל שינוי.
2. שרת ה-web קורא את התוכן שהשתנה מ-`intlayer live` כדי לרנדר את הדפים.
3. הדפדפן מקבל את הדפים מהאתר, ואת השינויים מ-`liveContent.url`.

## איך התוכן מתעדכן

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **דפדפנים** שומרים זרם אירועים אחד פתוח כל עוד קומפוננטה מציגה תוכן. כשמילון שהם מציגים משתנה, הם טוענים את המילון הזה ב-locale המוצג בלבד, ואז מרנדרים מחדש את הקומפוננטות שקוראות אותו.
- **השרת שלכם** שומר בזיכרון את המילונים שהשתנו: רינדור דף לעולם לא שולח בקשה. כשהוא מופעל על ידי `intlayer live` (`--with`), הוא עולה עם התוכן הנוכחי ומקבל את השינויים ברגע שהם קורים. כשהוא מופעל לבדו, הוא בודק את המצב לכל היותר פעם בשנייה בזמן הרינדור, ובינתיים מגיש את התוכן הקודם.
- **React Native** בודק את המצב כל 10 שניות בזמן שהאפליקציה בחזית.

כל framework מרנדר את השינוי בדרך הבאה:

| Framework                                                 | רינדור בשרת                                                                         | דפדפן                                                        |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Next.js                                                   | מרנדר את התוכן החדש ושולח אותו עם ה-HTML. דפים פתוחים מרעננים את Server Components. | עושה hydrate עם התוכן שהשרת שלח, ואז עוקב אחר השינויים.      |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | מרנדר את התוכן החדש ושולח אותו עם ה-HTML.                                           | עושה hydrate עם התוכן שהשרת שלח, ואז עוקב אחר השינויים.      |
| שרתים אחרים (Angular, Preact, Lit, Solid 2, Vue SSR)      | הקומפוננטות מרנדרות את התוכן של ה-build.                                            | עושות hydrate עם התוכן של ה-build, ואז מציגות את התוכן החדש. |
| אפליקציות Vite בעמוד יחיד                                 | אין.                                                                                | מציג את התוכן החדש.                                          |
| דפי Astro, ‏loaders, נתיבי API (`getIntlayer`)             | קורא את התוכן החדש.                                                                 | ה-islands עוקבים אחר ה-framework שלהם שלמעלה.                |
| React Native                                              | אין.                                                                                | מציג את התוכן החדש.                                          |

SvelteKit צריך hook כדי לשלוח את התוכן עם ה-HTML. בלעדיו, הרכיבים מרנדרים בשרת את תוכן ה-build:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` הוא ה-hook הקיים שלכם, אם יש
export const handle = sequence(handleLiveContent, handleLocale);
```

לאחר שינוי, דפי Next.js פתוחים מרעננים את ה-Server Components ברגע אקראי בתוך 3 שניות, כדי שלא יגיעו כולם לשרת בבת אחת.

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md) משתמשים באותו חיבור. בלי Live Content, `intlayer build` כולל את ערכי ה-flags והניסויים מה-Studio כשמוגדר מפתח גישה.

## עם Intlayer Database

‏`intlayer live` משרת גם את [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_database.md):

- קריאות של דפדפנים מטבלאות `publicRead` נשמרות בזיכרון עד שאחת הטבלאות משתנה, למשך 60 שניות לכל היותר. אם `intlayer live` לא עונה, הדפדפן פונה ל-backend של Intlayer.
- עם `database.exposeFunctions: true`, הדפדפן יכול לקרוא ל[פונקציות `query` ו-`mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_database.md#הרצת-קוד-משלכם-בשרת) בקובצי `.db` שלכם. הן רצות בתוך `intlayer live`, עם משתני הסביבה שלו וקובצי `.env` שלכם.

## פריסת Live Content

<Steps>
<Step number={1} title="חשפו port אחד">

במצב proxy, האפליקציה שלכם ונתיבי ה-live חולקים את ה-port הציבורי (`3000` למעלה). עם Docker, פרסמו רק את ה-port הזה. מאחורי דומיין, העבירו אליו את כל האתר: אין צורך בתת-דומיין או בנתיב נוסף.

</Step>
<Step number={2} title="השאירו את זרם האירועים ללא buffering">

`intlayer live` עונה על `/_intlayer/events` עם `X-Accel-Buffering: no`, ש-nginx מכבד. ב-reverse proxy או load balancer אחר, כבו את ה-buffering של התשובות עבור הנתיב הזה, ואפשרו חיבורים שנשארים פתוחים.

</Step>
<Step number={3} title="אפשרו לו להגיע ל-backend של Intlayer">

`intlayer live` שומר חיבור HTTPS פתוח אל `studio.backendURL` (כברירת מחדל `https://back.intlayer.org`) כדי לקבל את שינויי ה-Studio. אפשרו את החיבור היוצא הזה.

</Step>
<Step number={4} title="הפעלה מחדש ללא Studio" isOptional={true}>

בעלייה, `intlayer live` טוען את השינויים שבוצעו ב-Studio מאז ה-build ואז מפעיל את האפליקציה. הוא ממתין 3 שניות לכל היותר: אם Studio לא עונה בזמן, האפליקציה עולה עם תוכן ה-build ומתעדכנת כש-Studio עונה.

כדי לעלות במקום זאת עם התוכן האחרון שהתקבל, תנו לו קובץ על volume ששורד הפעלות מחדש:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

קובץ ישן יותר מה-build נדחה.

</Step>
</Steps>

## בדיקה שזה עובד

### עם תוסף הדפדפן

[תוסף Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/chrome_extension.md) בודק באתר הפרוס כל חוליה בתרשימים שלמעלה. דחפו קודם את התצורה עם `npx intlayer config push`, כדי ש-Studio ידע שהפרויקט משתמש ב-Live Content.

1. פתחו את האתר, ואז את התוסף, ולחצו על **Test Intlayer features**.
2. התחברו ל-Studio, ואז לחצו על **Test live server** בשורה **Live content**.

Studio שולח בדיקה ל-`intlayer live`, והתוסף מוודא שהדף יכול לקרוא אותה:

| חוליה                      | כשהיא נכשלת                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Studio אל `intlayer live`  | ודאו ש-`intlayer live` רץ, שמפתח הגישה שלו שייך לפרויקט ולסביבה האלה, ושהוא מגיע אל `studio.backendURL`.                        |
| `intlayer live` ושרת ה-web | Proxy: האפליקציה חייבת להאזין בפורט השני. פורט משלו: אזהרה בלבד, כי לאתר סטטי אין שרת שקורא את השינויים.                        |
| `intlayer live` אל הדפדפן  | בדקו את `liveContent.url`, את `connect-src` ב-CSP, את `auth.applicationURL`, ושאף reverse proxy לא אוגר את `/_intlayer/events`. |

### עם בקשה

`/_intlayer/health` מחזיר את מצב `intlayer live`. במצב proxy קראו לו באתר שלכם. בפורט משלו קראו לו ב-`liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy`, או `standalone` בפורט משלו.
- `isStudioConnected`: האם החיבור ל-Studio פתוח.
- `lastCheckId`: הבדיקה האחרונה ששלח Studio.
- `isApplicationReachable`: האם האפליקציה עונה בפורט שלה. `null` בפורט משלו.
- `isReadByServer`: האם שרת קרא את נתיבי ה-live מאז ש-`intlayer live` עלה.

## הערות ומגבלות

- דף שרונדר בזמן ה-build (סטטי) מוגש עם תוכן ה-build. הרכיבים שלו מציגים את השינויים בדפדפן, מלבד Server Components של Next.js: הפכו את הדף לדינמי כדי לעדכן אותם.
- `intlayer live` נעצר כשהאפליקציה שהופעלה עם `--with` נעצרת, עם אותו קוד יציאה: ה-container או מנהל התהליכים מפעיל מחדש את שניהם.
- כאשר `liveContent.url` נמצא ב-origin שונה מזה של האתר, רק דפים מהדומיינים של `auth.applicationURL` ודפים מקומיים יכולים לקרוא את נתיבי ה-live. מקורות אחרים מקבלים `403`.
- `liveContent.url` ב-origin שונה מזה של האתר שלכם חייב להיות מותר ב-`connect-src` של מדיניות האבטחה (CSP) שלכם.
- אם אי אפשר להגיע ל-`intlayer live`, דפים פתוחים שומרים את התוכן האחרון שקיבלו ומתחברים מחדש מעצמם.
- ה-routes תחת `/_intlayer` הם ציבוריים ולקריאה בלבד. היוצא מן הכלל הוא הפונקציות בקובצי `.db` שלכם, כש-`database.exposeFunctions` מופעל. תוכן ו-flags משתנים רק ב-Studio, עם חשבון או מפתח גישה שמורשים לכתוב. `clientSecret` אף פעם לא מגיע לדפדפן.
- מבקרים יכולים לקרוא כל flag ומילון שמוגשים. אף פעם אל תשימו בהם סוד, ובדקו הרשאות בשרת שלכם, לא עם flag.

## FAQ

<FAQ>

<Question title="האם intlayer live כותב לתיקייה .intlayer?">

לא. הוא קורא את `.intlayer` בעת ההפעלה ושומר את שינויי ה-Studio בזיכרון. הקונטיינר שלכם יכול לעשות לה mount לקריאה בלבד.

</Question>
<Question title="האם Live Content מאט את הדפים שלי?">

לא. קומפוננטות אף פעם לא ממתינות ל-Live Content: עד שמילון ששונה נטען, הן מציגות את התוכן הקודם. נטענים רק המילונים ששונו מאז ה-build. build בלי `liveContent` מסיר את הקוד של Live Content מהבאנדל.

</Question>
<Question title="האם אני צריך importMode: 'fetch'?">

לא. כל מצב import עוקב אחר שינויי ה-Studio.

</Question>

</FAQ>

## קישורים שימושיים

- [תוסף דפדפן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [מדריך תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)
- [מדריך אירוח עצמי (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

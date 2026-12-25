---
createdAt: 2026-07-08
updatedAt: 2026-12-24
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
    date: 2026-12-20
    changes: "שינוי שם ההגדרה `liveSync` ל-`liveContent`. מצב proxy (`intlayer live 3000:4143`), נתיבי live תחת `/_intlayer`, ‏`liveSyncURL` אופציונלי (origin בלבד), דפים מתעדכנים בלי רענון בכל מצב import, שום דבר לא נכתב ל-`.intlayer`"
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

## איך התוכן מתעדכן

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **דפדפנים** שומרים זרם אירועים אחד פתוח כל עוד קומפוננטה מציגה תוכן. כשמילון שהם מציגים משתנה, הם טוענים את המילון הזה ב-locale המוצג בלבד, ואז מרנדרים מחדש את הקומפוננטות שקוראות אותו.
- **השרת שלכם** בודק את המצב לכל היותר פעם בשנייה בזמן הרינדור, ובינתיים מגיש את התוכן הקודם. כשהוא מופעל על ידי `intlayer live`, הוא מקבל את השינויים ברגע שהם קורים.
- **React Native** בודק את המצב כל 10 שניות בזמן שהאפליקציה בחזית.

כל framework מרנדר את השינוי בדרך הבאה:

| Framework                                                 | רינדור בשרת                                                                         | דפדפן                                                        |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Next.js                                                   | מרנדר את התוכן החדש ושולח אותו עם ה-HTML. דפים פתוחים מרעננים את Server Components. | עושה hydrate עם התוכן שהשרת שלח, ואז עוקב אחר השינויים.      |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | הקומפוננטות מרנדרות את התוכן של ה-build.                                            | עושות hydrate עם התוכן של ה-build, ואז מציגות את התוכן החדש. |
| אפליקציות Vite בעמוד יחיד                                 | אין.                                                                                | מציג את התוכן החדש.                                          |
| דפי Astro, ‏loaders, נתיבי API (`getIntlayer`)             | קורא את התוכן החדש.                                                                 | ה-islands עוקבים אחר ה-framework שלהם שלמעלה.                |
| React Native                                              | אין.                                                                                | מציג את התוכן החדש.                                          |

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md) משתמשים באותו חיבור. בלי Live Content, `intlayer build` כולל את ערכי ה-flags והניסויים מה-Studio כשמוגדר מפתח גישה.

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
</Steps>

## הערות ומגבלות

- דף Next.js שמרונדר בזמן ה-build (סטטי) שומר ב-Server Components את התוכן של ה-build שלו: הפכו אותו לדינמי כדי להציג את השינויים. קומפוננטות client מתעדכנות בכל דף.
- כאשר `liveContent.url` נמצא ב-origin שונה מזה של האתר, רק דפים מהדומיינים של `auth.applicationURL` ודפים מקומיים יכולים לקרוא את נתיבי ה-live. מקורות אחרים מקבלים `403`.
- `liveContent.url` ב-origin שונה מזה של האתר שלכם חייב להיות מותר ב-`connect-src` של מדיניות האבטחה (CSP) שלכם.
- אם אי אפשר להגיע ל-`intlayer live`, דפים פתוחים שומרים את התוכן האחרון שקיבלו ומתחברים מחדש מעצמם.
- ה-routes תחת `/_intlayer` הם ציבוריים ולקריאה בלבד. תוכן ו-flags משתנים רק ב-Studio, עם חשבון או מפתח גישה שמורשים לכתוב. `clientSecret` אף פעם לא מגיע לדפדפן.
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

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [מדריך תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)
- [מדריך אירוח עצמי (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

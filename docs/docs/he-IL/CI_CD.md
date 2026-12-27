---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "שילוב Intlayer ב-CI/CD עבור תרגומים"
description: למד כיצד לשלב את Intlayer בצינור ה-CI/CD שלך לניהול תוכן ופריסה אוטומטיים.
keywords:
  - CI/CD
  - אינטגרציה רציפה
  - פריסה רציפה
  - אוטומציה
  - בינאום
  - תיעוד
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הפקה אוטומטית של תרגומים בצינור CI/CD

Intlayer מאפשר יצירה אוטומטית של תרגומים עבור קובצי הצהרת התוכן שלך. ישנן מספר דרכים להשיג זאת בהתאם לתהליך העבודה שלך.

## תוכן העניינים

<TOC/>

## שימוש ב-Studio

באמצעות Intlayer, תוכל לאמץ תהליך עבודה שבו שפה אחת בלבד מוצהרת מקומית, בעוד שכל שאר התרגומים מנוהלים מרחוק דרך ה-Studio. הדבר מאפשר לנתק את התוכן והתרגומים לחלוטין מבסיס הקוד, ומעניק גמישות רבה יותר לעורכי תוכן תוך הפעלת Live Content (ללא צורך בבנייה מחדש של האפליקציה כדי להחיל שינויים).

<StudioView page="translate" />

### דוגמה לתצורה

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // ה-locales האופציונליים ינוהלו מרחוק
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // פרטי הזדהות ל-Studio, אם אתם משתמשים בו
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // עוזר להבטיח יצירת תרגומים עקבית
  },
};

export default config;
```

כדי ללמוד עוד על ה-Studio, עיין ב[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

## שימוש ב-Husky

תוכל לשלב יצירת תרגומים בתהליך ה-Git המקומי שלך באמצעות [Husky](https://typicode.github.io/husky/).

### דוגמה לתצורה

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // ה-locales האופציונליים ינוהלו מרחוק
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // עוזר להבטיח יצירת תרגומים עקבית
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # כדי לוודא שהמילונים מעודכנים
npx intlayer fill --unpushed --mode complete    # ממלא רק תוכן חסר, ולא מעדכן קיים
```

> למידע נוסף על פקודות Intlayer CLI והשימוש בהן, עיין ב[תיעוד ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

- [תיעוד ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)

> אם יש לך מספר אפליקציות במאגר המשתמשות במופעי Intlayer נפרדים, תוכל להשתמש בארגומנט `--base-dir` באופן הבא:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## בצינור ה-CI שלכם

`intlayer init ci` כותב שתי משימות (jobs) שרצות בכל pull request או merge request:

- **fill** מתרגמת עם AI את התוכן החסר ב-pull request, ואז מבצעת לו commit ל-branch.
- **test** נכשלת כשחסרים תרגומים ל-locales הנדרשים.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

ב-GitHub, גם ה-[GitHub App של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/github_app.md) יכול להציע את הקבצים האלה ב-pull request.

הספק נקבע לפי ה-remote `origin`. אפשר להגדיר אותו עם `--provider <github|gitlab|bitbucket|codeberg>`.

| ספק                         | קבצים                                                                          |
| --------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions              | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, כולל self-hosted | `.gitlab/intlayer.gitlab-ci.yml`, נכלל מתוך `.gitlab-ci.yml`                   |
| Bitbucket Pipelines         | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)  | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

קובץ `.gitlab-ci.yml` או `bitbucket-pipelines.yml` קיים לעולם לא משתנה: הפקודה מדפיסה את השורות שיש להוסיף.

### תנו לצינור גישה ל-AI

הוסיפו אחת מהאפשרויות ל-secrets או למשתנים של המאגר:

- `AI_API_KEY`: מפתח משלכם לספק AI. `AI_PROVIDER` ו-`AI_MODEL` בוחרים את המודל.
- `INTLAYER_CLIENT_ID` ו-`INTLAYER_CLIENT_SECRET`: [מפתח הגישה ל-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/access_keys.md) שלכם. ב-GitHub וב-Codeberg, בטלו גם את ההערה בשורות אלה ב-workflow.

היכן להוסיף אותם:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. השאירו את "Protect variable" לא מסומן.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### אפשרו ל-GitLab לדחוף את התרגומים

משימת GitLab זקוקה להרשאת push. אפשרו בקשות Git push ב-Settings → CI/CD → Job token permissions, או הוסיפו משתנה `INTLAYER_GIT_TOKEN` עם project access token בהיקף `write_repository`.

### קוד הרכיבים כהקשר

המשימה רצה ב-checkout של הקוד שלכם, ולכן `intlayer fill` שולח ל-AI את קוד המקור של הרכיבים שחולצו על ידי [המהדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md), כמו בהרצה מקומית. עריכת רכיב מספיקה כדי לבחור את המילון שלו. הוסיפו `--no-component-context` לפקודה כדי לכבות זאת.

> ב-monorepo, `--ci` מריץ כל פקודה בכל פרויקטי Intlayer שבמאגר.

> `--git-diff` בוחר רק תוכן שהשתנה מאז ענף היעד, המוגדר עם `--git-diff-base` (ברירת מחדל `origin/main`).

- [תיעוד ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)

## שאלות נפוצות

<FAQ>

<Question title="למה בדיקת ה-test של Intlayer עדיין אדומה אחרי ש-job ה-fill ביצע commit לתרגומים?">

ב-GitHub Actions, ה-workflows של fill ו-test מתחילים יחד על ה-pull request, ולכן job ה-test בודק את ה-commit שהיה קיים לפני התרגומים. הודעת ה-commit של הבוט מכילה `[skip ci]`, כלומר לא מתחילה ריצה חדשה. הריצו מחדש את job ה-test לאחר ש-fill ביצע push, או בצעו push של commit נוסף ל-branch.

</Question>

<Question title="למה ה-workflow של Intlayer fill לא רץ על pull requests מ-forks?">

ה-workflow שנוצר עבור GitHub מדלג על forks בכוונה: ל-pull request מ-fork אין גישה ל-secrets של המאגר והוא לא יכול לקבל push מה-job. ה-workflow של test לא צריך מפתח AI. כדי לתרגם את התוכן של התורם, הריצו בעצמכם `intlayer fill` על branch במאגר הראשי.

</Question>

<Question title="האם job ה-CI מתרגם את כל הפרויקט בכל pull request?">

לא. הפקודה שנוצרת היא `intlayer fill --git-diff --mode complete`, בהשוואה ל-branch היעד. היא בוחרת את התוכן ששונה על ידי ה-pull request וממלאת את התרגומים החסרים בלי לשכתב תרגומים קיימים. ראו את [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md) עבור המסננים האחרים.

</Question>

</FAQ>

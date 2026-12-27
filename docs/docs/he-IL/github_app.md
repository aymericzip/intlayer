---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App של Intlayer: אוטומציה של תרגומים ב-pull requests"
description: "התקינו את ה-GitHub App של Intlayer כדי לתרגם תוכן חסר ב-pull requests, לבדוק locales נדרשים ולעשות commit לעריכות מ-Intlayer Studio במאגר שלכם."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - תרגום אוטומטי
  - CI/CD
  - Intlayer
  - לוקליזציה
  - כלי פיתוח
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# GitHub App: אוטומציה של תרגומים ב-pull requests שלכם

ה-[GitHub App של Intlayer](https://github.com/apps/intlayer-i18n) מחבר את המאגר שלכם ל-Intlayer. לאחר ההתקנה הוא:

- פותח pull request עם ה-workflows שמתרגמים ובודקים את התוכן שלכם,
- מאפשר ל-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) לעשות commit למאגרים שבחרתם, בלי להיות תלוי בחשבון ה-GitHub של חבר צוות.

ה-build של הקוד שלכם רץ ב-GitHub Actions שלכם, לא בשרתים של Intlayer.

## הגדרת האפליקציה

<Steps>

<Step number={1} title="הכינו את המאגר">

ב-branch ברירת המחדל שלכם צריך להיות קובץ `intlayer.config`. אם עדיין אין לכם, הריצו:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

אפשר גם להתקין קודם את האפליקציה: היא תפתח את ה-pull request כשהקובץ יגיע ל-branch ברירת המחדל.

</Step>

<Step number={2} title="התקינו את האפליקציה">

מתקינים את האפליקציה מהדף שלה ב-GitHub. הדף הזה אינו מאגר קוד המקור של Intlayer, ושום דבר לא נוסף למחשב שלכם או לתלויות שלכם.

1. פתחו את [דף האפליקציה של Intlayer](https://github.com/apps/intlayer-i18n) ולחצו על **Install**.
2. בחרו את החשבון או הארגון שלכם.
3. בחרו **Only select repositories**, ואז את המאגרים שמשתמשים ב-Intlayer.
4. לחצו על **Install**.

GitHub נותן לאפליקציה גישה למאגרים האלה בלבד. לאחר מכן האפליקציה פותחת pull request בכל מאגר שיש בו קובץ `intlayer.config`.

בארגון, ייתכן שבעלים יצטרך לאשר את ההתקנה.

</Step>

<Step number={3} title="הוסיפו מפתח AI">

ה-workflow של התרגום צריך גישה ל-AI. במאגר שלכם, פתחו את **Settings → Secrets and variables → Actions** והוסיפו אחד מאלה:

- `AI_API_KEY`: המפתח של ספק ה-AI שלכם. ברירת המחדל היא OpenAI. כדי להשתמש בספק אחר, שנו את `AI_PROVIDER` ואת `AI_MODEL` ב-`intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: [מפתח הגישה ל-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/access_keys.md) שלכם. הסירו גם את סימון ההערה מהשורות המתאימות ב-`intlayer-fill.yml`.

בלי מפתח, שלב התרגום מדולג וה-workflow נשאר ירוק.

</Step>

<Step number={4} title="עשו merge ל-pull request">

האפליקציה פותחת pull request בשם **ci: add Intlayer workflows**. עברו עליו ואז עשו merge. הוא מוסיף:

| קובץ                                  | בכל pull request                                                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | מתרגם את התוכן החסר ועושה לו commit ב-branch                                                                            |
| `.github/workflows/intlayer-test.yml` | נכשל כשחסרים תרגומים ב-[locale נדרש](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md) |

הפקודות מתאימות למנהל החבילות שלכם, ול-monorepo אם יש לכם. קבצים שכבר קיימים לא משתנים.

</Step>

<Step number={5} title="חברו את המאגר ל-Studio" isOptional={true}>

בצעו את השלב הזה כדי ש-Studio יעשה commit לעריכות שלו במאגר שלכם, או יריץ את ה-pipeline כשהתוכן משתנה.

1. פתחו את [/projects#repository](https://studio.intlayer.org/projects#repository) ולחצו על **GitHub**.
2. בחרו את המאגר. לחשבון ה-GitHub שלכם צריכה להיות גישת כתיבה אליו.
3. הפעילו את האפשרויות הרצויות, למשל **שמירת עריכות ה-Studio במאגר (commit)**.

<StudioView page="projects#repository" highlight="provider" />

אם המאגר חובר לפני התקנת האפליקציה, נתקו אותו וחברו אותו מחדש. מאותו רגע Studio משתמש באפליקציה במקום בחשבון ה-GitHub שלכם.

</Step>

</Steps>

## בדקו שזה עובד

פתחו pull request שמוסיף טקסט רק בשפת ברירת המחדל שלכם. **Intlayer Fill** עושה commit לתרגומים החסרים ב-branch.

## הרשאות

| הרשאה             | גישה         | משמשת ל                                                               |
| ----------------- | ------------ | --------------------------------------------------------------------- |
| **Contents**      | קריאה וכתיבה | איתור התצורה שלכם ו-commit לתוכן                                      |
| **Pull requests** | קריאה וכתיבה | פתיחת ה-pull request של ההגדרה, והצעת עריכות מ-Studio כשה-branch מוגן |
| **Workflows**     | קריאה וכתיבה | הוספת קובצי ה-workflow                                                |
| **Metadata**      | קריאה בלבד   | GitHub דורש אותה מכל אפליקציה                                         |

כדי לשנות את המאגרים שנבחרו או להסיר את האפליקציה, פתחו ב-GitHub את **Settings → Applications → Installed GitHub Apps**. עבור ארגון, פתחו בו את **Settings → GitHub Apps**.

## שאלות נפוצות

<FAQ>

<Question title="למה האפליקציה לא פתחה pull request?">

האפליקציה לא עושה דבר כאשר:

- ב-branch ברירת המחדל אין קובץ `intlayer.config`,
- שני קובצי ה-workflow כבר קיימים,
- היא כבר פתחה את ה-pull request הזה בעבר, גם אם סגרתם אותו.

במקרה האחרון, הוסיפו את ה-workflows בעצמכם עם `npx intlayer init ci`.

</Question>

<Question title="האם צריך את האפליקציה כדי להשתמש ב-Intlayer ב-GitHub Actions?">

לא. `npx intlayer init ci` כותב את אותם workflows. ראו [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md).

</Question>

<Question title="האם היא עובדת עם GitLab, Bitbucket או Codeberg?">

האפליקציה מיועדת ל-GitHub בלבד. לספקים האחרים, השתמשו ב-`npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="למה ה-pull request שלי ממתין ל-checks אחרי התרגומים?">

ה-commit של **Intlayer Fill** לא מפעיל מחדש את ה-workflows שלכם. אם ה-branch שלכם דורש checks, דחפו commit נוסף ל-pull request כדי להריץ אותם.

</Question>

</FAQ>

## תיעוד קשור

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)
- [פרויקטים ב-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md)
- [השלמת תרגומים עם ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)

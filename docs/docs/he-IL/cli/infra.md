---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: אירוח עצמי של Intlayer Studio"
description: "התקן את אפליקציית שולחן העבודה של Intlayer או ארח בעצמך את Intlayer Studio עם Docker, כקונטיינר All-in-One או כסטאק Docker Compose."
keywords:
  - CLI
  - Infrastructure
  - תשתית
  - Self-hosting
  - אירוח עצמי
  - Desktop app
  - אפליקציית שולחן עבודה
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "הוספת פקודת init infra"
author: aymericzip
---

# פקודת Intlayer CLI Init Infra

## תיאור

`init infra` מגדירה את Intlayer במחשב שלך: אפליקציית שולחן העבודה או Studio באירוח עצמי. היא מורידה את תוכנית ההתקנה המקוונת (`https://intlayer.org/install.sh` ב-macOS / Linux, `https://intlayer.org/install.ps1` ב-Windows) ומריצה אותה בטרמינל שלך, כך שהשאלות וההתקדמות שלה מוצגות ללא שינוי.

הפקודה שואלת כיצד תרצה להריץ את Intlayer, או מאפשרת לדלג על השלב:

- **Desktop app (אפליקציית שולחן עבודה)**: מורידה את לוח הבקרה המקורי עבור מערכת ההפעלה והמעבד שלך, ואז פותחת או מתקינה אותו. הוא מתקשר עם שרתי Intlayer Cloud.
- **All-in-one Docker**: לוח בקרה + API + MongoDB + Redis + MinIO בקונטיינר אחד עם volume אחד. כותבת את הסודות שנוצרו אל `./intlayer.env` ומושכת את `intlayer/cms-all`.
- **Docker Compose**: קונטיינר אחד לכל שירות, לאירוח עצמי הניתן להרחבה (scalable). כותבת `docker-compose.yml` ו-`.env` לתוך `./intlayer/` ומושכת את התמונות.

ה-CLI מריץ את תוכנית ההתקנה המקוונת במקום לממש מחדש את שלביה, כך ש-`npx intlayer init infra` ו-`curl -fsSL https://intlayer.org/install.sh | sh` מבצעים את אותה ההתקנה.

## שימוש

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

אותו שלב מוצע גם מתוך רשימת המשימות של `npx intlayer init --interactive`, תחת **Infrastructure (desktop app / self-hosting)**.

## אפשרויות

- `-m, --mode <mode>` - אופציונלי, אך חובה ללא טרמינל. מדלג על התפריט: `desktop`, `docker` (all-in-one) או `compose`. כל ערך אחר ייצא עם שגיאה המפרטת את המצבים האלה.

## דוגמאות

### בחירת המצב באופן אינטראקטיבי

```bash
npx intlayer init infra
```

### התקנת אפליקציית שולחן העבודה

```bash
npx intlayer init infra --mode desktop
```

### אירוח עצמי באמצעות קונטיינר All-in-One

```bash
npx intlayer init infra --mode docker
```

### אירוח עצמי באמצעות Docker Compose

```bash
npx intlayer init infra --mode compose
```

## דוגמה לפלט

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

כאשר מציינים דומיין (למשל `example.org`), תוכנית ההתקנה מציעה את `https://studio.example.org` ללוח הבקרה ואת `https://back.example.org` ל-API, וכותבת אותם לקובץ הסביבה. תמונת לוח הבקרה המפורסמת פועלת רק על `localhost`, ולכן לאחר מכן עליך לבנות מתוך המאגר.

- [Custom domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md#custom-domain)

## הגדרות תוכנית ההתקנה

ה-CLI מעביר את משתני הסביבה האלה לתוכנית ההתקנה. הגדר אותם לפני הרצת הפקודה:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| משתנה                     | ברירת מחדל                | תקף עבור | תיאור                                                           |
| ------------------------- | ------------------------- | -------- | --------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(נשאל)_                  | הכל      | `desktop`, `docker` או `compose`, בהרצה ישירה (ב-CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop  | המיקום שבו נשמרת תוכנית ההתקנה של האפליקציה                     |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker   | תמונת All-in-one למשיכה                                         |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker   | המיקום שבו ייכתב קובץ הסביבה                                    |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker   | שם הקונטיינר                                                    |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker   | Named volume המעוגן ב-`/data`                                   |
| `INTLAYER_APP_PORT`       | `3000`                    | docker   | פורט במחשב המארח עבור לוח הבקרה                                 |
| `INTLAYER_API_PORT`       | `3100`                    | docker   | פורט במחשב המארח עבור ה-API                                     |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker   | פורט במחשב המארח עבור לוח הניהול של MinIO                       |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose  | המיקום שבו ייכתבו `docker-compose.yml` ו-`.env`                 |
| `INTLAYER_SELFHOST_REF`   | `main`                    | שניהם    | Git ref שממנו נמשכים קובץ ה-compose ותבנית ה-env                |

> משתני הפורטים משנים רק את צד ה-**host** של המיפוי. בתמונות המפורסמות `http://localhost:3000` ו-`http://localhost:3100` מהודרים לתוך הבאנדל של לוח הבקרה, לכן שמור על ברירות המחדל אלא אם אתה בונה תמונות משלך.

- [מדריך אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md#limitations)

## דרישות

- **אפליקציית שולחן העבודה** דורשת את [Node.js](https://nodejs.org): האפליקציה כוללת את שרת לוח הבקרה ומפעילה אותו באמצעות הבינארי של `node` המותקן במחשב.
- **מצבי Docker** דורשים את [Docker](https://docs.docker.com/get-docker/) (Docker Desktop עם תשתית WSL 2 ב-Windows). מצב Compose דורש בנוסף את התוסף `docker compose`.

## הערות

- הרצה חוזרת בטוחה ומשמשת גם כשדרוג: תוכנית ההתקנה לעולם אינה דורסת קובץ סביבה קיים, מושכת את התמונות העדכניות ושומרת על הסודות שלך.
- תוכנית ההתקנה מורדת לספרייה זמנית ונמחקת כשהיא מסתיימת, ללא קשר לתוצאה.
- הפקודה מסתיימת עם קוד היציאה של תוכנית ההתקנה. אם ההורדה נכשלת, ה-CLI מדפיס את הפקודה `curl … | sh` (או `irm … | iex`) להרצה ישירה של תוכנית ההתקנה.
- מצבי Docker דורשים שירות דואר (mailer) לשליחת הודעות התחברות. תוכנית ההתקנה שואלת עליו. אם תדלג על השאלה, או תריץ ללא טרמינל (ואז כל השאלות מדולגות), הגדר Resend או SMTP בקובץ הסביבה שנוצר: ראה [שירות דואר גלובלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md#global-mailer).

## נושאים קשורים

- [מדריך אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)
- [אתחול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

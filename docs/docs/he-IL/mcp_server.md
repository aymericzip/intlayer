---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "שרת Intlayer MCP עבור עוזרי AI"
description: "חבר את שרת Intlayer MCP ל-Cursor, VS Code או Claude Desktop כדי שעוזר ה-AI שלך יוכל לקרוא את התיעוד ולעזור בהגדרת Intlayer."
keywords:
  - MCP Server
  - שרת MCP
  - Server Management
  - ניהול שרת
  - Optimization
  - אופטימיזציה
  - Intlayer
  - Documentation
  - תיעוד
  - Setup
  - הגדרה
  - Features
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "כלי Studio מוצגים רק לאחר חיבור ל-Intlayer Studio. נוספו כלים למנהלי הפלטפורמה"
  - version: 9.13.0
    date: 2026-12-22
    changes: "נוספו כלים להתחברות עם session, מפתחות גישה ודחיפת תצורה"
  - version: 9.7.3
    date: 2026-11-10
    changes: "נוספו כלי אנליטיקה ואימות במפתח גישה בשרת המרוחק"
  - version: 9.3.3
    date: 2026-08-21
    changes: "קיבוץ סעיפי הגדרת הפלטפורמות לתוך לשוניות (tabs)"
  - version: 5.5.12
    date: 2025-07-11
    changes: "הוספת הגדרה עבור ChatGPT. הוספת הגדרה עבור Claude Desktop. הוספת תעבורת Streamable HTTP ושרת מרוחק"
  - version: 5.5.10
    date: 2025-06-29
    changes: "אתחול היסטוריה"
author: aymericzip
---

# שרת Intlayer MCP

**שרת ה-MCP (Model Context Protocol) של Intlayer** מספק סיוע מבוסס AI בסביבת הפיתוח (IDE), המותאם במיוחד לאקוסיסטם של Intlayer.

## הגדרה דרך Intlayer CLI (מומלץ)

Intlayer מספק פקודת CLI כדי להגדיר אוטומטית את שרת ה-MCP בפרויקט שלך.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

פקודה זו:

1. תשאל באיזו פלטפורמה אתה משתמש (Cursor, VS Code, Claude Code וכו').
2. תשאל באיזו שיטת תעבורה תרצה להשתמש (שרת מקומי (stdio) או שרת מרוחק (Streamable HTTP)).
3. תעדכן את קובץ התצורה שלך (למשל `.cursor/mcp.json`, `.vscode/mcp.json`, או `.mcp.json` עבור Claude Code).

## היכן ניתן להשתמש בו?

- בסביבות פיתוח מודרניות כגון **Cursor**, **VS Code** וכל IDE התומך בפרוטוקול MCP.
- בעוזרי ה-AI המועדפים עליך כגון **Claude Desktop**, **Gemini**, **ChatGPT** ועוד.

## מדוע להשתמש בשרת Intlayer MCP?

על ידי הפעלת שרת ה-Intlayer MCP ב-IDE שלך, תפתח:

- **תיעוד מודע-הקשר (Context-Aware Documentation)**
  שרת ה-MCP טוען וחושף את התיעוד של Intlayer, כדי להאיץ את ההגדרה שלך, תהליכי הגירה ועוד.
  זה מבטיח שהצעות הקוד, אפשרויות הפקודות וההסברים יהיו תמיד מעודכנים ורלוונטיים.

- **שילוב חכם עם ה-CLI**
  גישה והרצה של פקודות Intlayer CLI ישירות מממשק ה-IDE שלך. באמצעות שרת ה-MCP, תוכל לאפשר לעוזר ה-AI שלך להריץ פקודות כגון `intlayer dictionaries build` כדי לעדכן את המילונים שלך, או `intlayer dictionaries fill` כדי למלא תרגומים חסרים.

  > צפה ברשימה המלאה של פקודות ואפשרויות ב[תיעוד של Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

- **גישה ל-Studio ולאנליטיקה**
  לאחר ההתחברות, העוזר שלך יכול להגדיר את פרויקט Intlayer Studio, לנהל את המילונים שלו ולנתח את הקהל: תעבורה לפי locale ודף, חשיפת תוכן, המרות ובדיקות A/B.

## שרת מקומי (stdio) לעומת שרת מרוחק (Streamable HTTP)

ניתן להשתמש בשרת ה-MCP בשתי דרכים:

- שרת מקומי (stdio)
- שרת מרוחק (Streamable HTTP)

### שרת מקומי (stdio) (מומלץ)

Intlayer מספק חבילת NPM שניתן להתקין מקומית במחשב שלך. ניתן להתקין אותה ב-IDE המועדף עליך, כגון VS Code, Cursor, וכן באפליקציית העוזר המקומית שלך, כגון ChatGPT, Claude Desktop ועוד.

שרת זה הוא הדרך המומלצת לשימוש בשרת ה-MCP, שכן הוא משלב את כל התכונות של שרת ה-MCP, כולל כלי ה-CLI.

### שרת מרוחק (Streamable HTTP)

Intlayer מארחת אותו בכתובת https://mcp.intlayer.org, עם תעבורת Streamable HTTP. הוא ציבורי, חינמי ואינו דורש אימות.

אין בו כלי CLI, השלמה אוטומטית מבוססת AI וכדומה. ללא פרטי הרשאה פועלים רק כלי התיעוד. שלח מפתח גישה כדי להשתמש גם בכלי Studio והאנליטיקה, ראה [כלי אנליטיקה](#כלי-אנליטיקה).

> עקב עלויות אירוח שרתים, זמינות השרת המרוחק אינה מובטחת בכל עת. אנו מגבילים את מספר החיבורים הבו-זמניים. אנו ממליצים להשתמש בשיטת התעבורה של שרת מקומי (stdio) לחוויה האמינה ביותר.

## הגדרה דרך הרחבת Intlayer ל-VS Code

1. פתח את לוח הפקודות (Ctrl+Shift+P או Cmd+Shift+P).
2. הקלד `Intlayer: Setup MCP`
3. בחר בפלטפורמה שבה אתה משתמש (למשל `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` ועוד).
4. בחר את ה-MCP להתקנה (stdio, Streamable HTTP).
5. לחץ Enter.

## הגדרה ידנית

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### הגדרה ב-Cursor

עקוב אחר [התיעוד הרשמי](https://docs.cursor.com/context/mcp) להגדרת שרת MCP ב-Cursor.

בשורש הפרויקט שלך, הוסף את קובץ התצורה הבא `.cursor/mcp.json`:

#### שרת מקומי (stdio) (מומלץ)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### שרת מרוחק (Streamable HTTP)

הפנה את לקוח ה-MCP שלך לשירות המאוחסן:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

עם `@latest`, `npx` מושך את הגרסה האחרונה שפורסמה בכל הפעלה, במקום להשתמש בעותק מה-cache.

  </Tab>
  <Tab label="VS Code" value="vscode">

### הגדרה ב-VS Code

עקוב אחר [התיעוד הרשמי](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) להגדרת שרת MCP ב-VS Code.

כדי להשתמש בשרת Intlayer MCP עם VS Code, עליך להגדיר אותו בסביבת העבודה או בהגדרות המשתמש שלך.

#### שרת מקומי (stdio) (מומלץ)

צור קובץ `.vscode/mcp.json` בשורש הפרויקט שלך:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### שרת מרוחק (Streamable HTTP)

הפנה את לקוח ה-MCP שלך לשירות המאוחסן:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### הגדרה ב-ChatGPT

#### שרת מרוחק (Streamable HTTP)

עקוב אחר [התיעוד הרשמי](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) להגדרת שרת MCP ב-ChatGPT.

1. עבור אל [לוח הבקרה של הפרומפטים](https://platform.openai.com/prompts).
2. לחץ על `+ Create`.
3. לחץ על `Tools (Create or +)`.
4. בחר ב-`MCP Server`.
5. לחץ על `Add new`.
6. מלא את השדות הבאים:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. לחץ על `Save`.

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### הגדרה ב-Claude Desktop

עקוב אחר [התיעוד הרשמי](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) להגדרת שרת MCP ב-Claude Desktop.

נתיב קובץ התצורה:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### שרת מקומי (stdio) (מומלץ)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### שרת מרוחק (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### הגדרה ב-Claude Code (CLI)

עקוב אחר [התיעוד הרשמי](https://modelcontextprotocol.io/quickstart/user) להגדרת שרת MCP ב-Claude Code.

#### שרת מקומי (stdio) (מומלץ)

לחיבור שרת Intlayer MCP ל-Claude Code באמצעות stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### שרת מרוחק (Streamable HTTP)

לחיבור שרת Intlayer MCP ל-Claude Code באמצעות Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## שימוש בשרת MCP דרך ה-CLI

תוכל גם להריץ את שרת Intlayer MCP ישירות משורת הפקודה לצורך בדיקה, ניפוי שגיאות או שילוב עם כלים אחרים.

```bash
# התקנה גלובלית
npm install -g @intlayer/mcp

# או שימוש ישיר באמצעות npx (מומלץ)
npx @intlayer/mcp
```

## הגדרת Intlayer Studio מתוך העוזר שלך

בשרת המקומי, העוזר שלך יכול להתחבר בשמך ולחבר את האפליקציה שלך ל-Intlayer Studio. בקש למשל:

> התחבר בשמי ל-Intlayer Studio, צור פרויקט לאפליקציה הזו, חבר אותה, ואז דחוף את התצורה והתוכן שלה.

| כלי                                              | שימוש                                                     |
| ------------------------------------------------ | --------------------------------------------------------- |
| `intlayer-login`                                 | התחברות דרך הדפדפן. ה-session נמשך שעתיים ומשותף עם ה-CLI |
| `intlayer-session-get`                           | הצגת המשתמש המחובר והארגון, הפרויקט והסביבה שנבחרו        |
| `intlayer-organization-select`                   | עבודה בארגון אחר                                          |
| `intlayer-cms-project-create`, `-select`         | יצירה או בחירה של הפרויקט                                 |
| `intlayer-cms-environment-create`, `-select`     | יצירה או בחירה של סביבה                                   |
| `intlayer-access-key-create`, `-list`, `-delete` | ניהול מפתחות הגישה של הפרויקט                             |
| `intlayer-config-push`                           | פרסום התצורה המקומית: locales, עורך, feature flags        |
| `intlayer-push`                                  | פרסום התוכן המקומי                                        |
| `intlayer-logout`                                | הסרת ה-session מהמחשב שלך                                 |

`intlayer-access-key-create` כותב את `INTLAYER_CLIENT_ID` ואת `INTLAYER_CLIENT_SECRET` לקובץ הסביבה של האפליקציה, מוסיף את הקובץ ל-`.gitignore` ומפעיל את פרטי ההרשאה ב-`intlayer.config`. ה-secret לא מוצג בשיחה. כברירת מחדל, המפתח יכול לקרוא ולכתוב תוכן, תצורה ו-feature flags, אך לא למחוק אותם.

הארגון, הפרויקט והסביבה שנבחרו כך חלים רק על ה-session: ה-dashboard שלך לא משתנה. ה-CLI משתף את ה-session, ולכן `intlayer push` משתמש בסביבה שנבחרה לאחרונה. העבר `--env production` כדי לחזור ל-production.

> ל-session יש אותן הרשאות כמו לחשבון שלך, למעט מחיקת פרויקטים וארגונים.

### אילו כלים מוצגים

כדי לשמור על context קטן לעוזר שלך, השרת מציג רק את הכלים שניתן להשתמש בהם:

- **ללא חיבור ל-Studio**: תיעוד, כלי CLI מקומיים, ו-`intlayer-login` בשרת המקומי.
- **מחובר** עם session או מפתח גישה: גם תוכן, פרויקטים, מפתחות גישה, אנליטיקה, מסד נתונים, feature flags, `intlayer-push` ו-`intlayer-pull`.

הרשימה מתעדכנת אחרי התחברות או התנתקות. אם הלקוח שלך לא מציג את הכלים החדשים, חבר מחדש את שרת ה-MCP.

בשרת המרוחק `intlayer-login` אינו זמין. שלח את ה-session token בכותרת `Authorization: Bearer <session-token>`, או השתמש במפתח גישה. במקרה כזה `intlayer-access-key-create` מחזיר את ה-secret בתוך השיחה.

## כלים למנהלי הפלטפורמה

הכלים האלה מיועדים למנהלי הפלטפורמה, למשל בהתקנה self-hosted. הם מוצגים רק בשרת המקומי, אחרי שמנהל התחבר עם `intlayer-login`. גם מפתח גישה של מנהל עובד, אם יש לו את ההרשאה `user:admin`.

| כלי                                   | שימוש                                                                         |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | הצגת החשבונות, מההרשמות האחרונות                                              |
| `intlayer-admin-user-deletion-impact` | הצגת ה-sessions, סביבות העבודה והפרויקטים שנמחקים עם חשבון                    |
| `intlayer-admin-user-sessions-revoke` | ניתוק חשבון מכל הדפדפנים וה-CLI                                               |
| `intlayer-admin-user-delete`          | מחיקה לצמיתות של חשבון, ה-sessions שלו וסביבות העבודה שאיש מלבדו לא משתמש בהן |

סגירת sessions ומחיקת חשבון דורשות את האימייל של החשבון וסיבה. השרת רושם אותן יחד עם המנהל שביקש. לא ניתן למחוק בדרך זו את החשבון שלך, מנהלים אחרים וחשבונות עם מינוי פעיל.

## כלי אנליטיקה

השרת עונה על שאלות כמו "אילו locales צמחו החודש?", "לאילו דפים מגיעים מבקרים מצרפת?" או "למה ההמרות ירדו בשבוע שעבר?" בעזרת האנליטיקה שאוסף פרויקט Intlayer Studio שלך.

| כלי                                      | שימוש                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| `intlayer-analytics-get-schema`          | רשימת הממדים והמדדים הזמינים, שמירת הנתונים, locales וניסויי A/B                           |
| `intlayer-analytics-run-report`          | צפיות בדפים, מבקרים, דפי נחיתה, חשיפת תוכן והמרות לפי תאריך, locale, דף…                   |
| `intlayer-analytics-run-realtime-report` | הפעילות ב-60 הדקות האחרונות                                                                |
| `intlayer-analytics-list-annotations`    | אירועים מתוארכים שמסבירים שינוי: עריכות תוכן, commits ב-repository, locales חדשים, ניסויים |
| `intlayer-analytics-page-flow`           | מסלולי ניווט מדף מסוים                                                                     |

הדוחות מכילים רק נתונים מצטברים ואנונימיים. כל התאריכים ב-UTC.

### משפכים

משפך עוקב אחר הביקורים לאורך שלבים מסודרים, שלכל אחד מהם מגיעים דרך דף או יעד `track()`.

| כלי                       | שימוש                                            |
| ------------------------- | ------------------------------------------------ |
| `intlayer-funnel-list`    | הצגת המשפכים השמורים והשלבים שלהם                |
| `intlayer-funnel-targets` | הצגת הדפים ויעדי `track()` ששלב יכול להשתמש בהם  |
| `intlayer-funnel-report`  | המרה, זמן חציוני ונטישות בכל שלב, לפי שפה ומדינה |
| `intlayer-funnel-create`  | שמירת משפך, שמוצג בדף **Analytics** ב-dashboard  |
| `intlayer-funnel-update`  | שינוי שם של משפך או החלפת השלבים שלו             |
| `intlayer-funnel-delete`  | מחיקת משפך שמור                                  |

יצירה, עדכון ומחיקה של משפך דורשים את ההרשאה **ANALYTICS : WRITE**.

### אימות

בשרת המקומי, התחבר עם `intlayer-login`. לגישה מתמשכת, צור מפתח גישה ב-dashboard של הפרויקט (**Project settings > Access keys**) והפעל את ההרשאה **ANALYTICS : READ**. השאר רק את ההרשאות שהעוזר שלך צריך.

<Tabs>
  <Tab label="שרת מקומי (stdio)" value="local-server">

הגדר את פרטי ההרשאה כמשתני סביבה של השרת:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="שרת מרוחק (Streamable HTTP)" value="remote-server">

שלח את פרטי ההרשאה ככותרות:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> הימנע מהדבקת ה-client secret בצ'אט: הוא יישמר בהיסטוריית השיחה.

## שאלות נפוצות

<FAQ>

<Question title="האם צריך חשבון Intlayer כדי להשתמש בשרת ה-MCP?">

לא עבור הבסיס. בלי להתחבר, אפשר לחפש בתיעוד, והשרת המקומי מריץ גם כלי CLI כמו build ו-content test. כלי Studio ו-analytics דורשים `intlayer-login` או מפתח גישה. תרגום עם `intlayer-fill` דורש גישה ל-AI, מפתח API משלכם לספק או חשבון Intlayer.

</Question>

<Question title="האם עוזר ה-AI שלי יכול לתרגם את האפליקציה דרך שרת ה-MCP של Intlayer?">

כן, בשרת המקומי. הכלי `intlayer-fill` מתרגם תוכן חסר, ואפשר להגביל אותו לפי מפתח מילון, קובץ, locale פלט או שינויי git. הוא כותב לקובצי התוכן שלכם, לכן בדקו את ה-diff אחר כך. בקשו מהעוזר להריץ `intlayer-content-test` כדי לראות מה עדיין חסר. ראו את [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md).

</Question>

<Question title="מה ההבדל בין שרת ה-MCP של Intlayer לבין Agent Skills?">

שרת ה-MCP הוא תהליך רץ שחושף כלים שהעוזר שלכם יכול להפעיל: חיפוש בתיעוד, פקודות CLI ופעולות Studio. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md) הם קובצי הוראות שמועתקים לפרויקט ומסבירים איך לכתוב קוד Intlayer עבור ה-framework שלכם. הם עובדים היטב יחד.

</Question>

</FAQ>

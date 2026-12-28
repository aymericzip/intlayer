---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: תרגום מילונים באמצעות AI"
description: "השלם תרגומים חסרים, בצע ביקורת על תרגומים קיימים ותרגם את מילוני ה-Intlayer שלך באמצעות AI משורת הפקודה, באופן מקומי או ב-CI."
keywords:
  - Fill
  - השלמה
  - Audit
  - ביקורת
  - Translate
  - תרגום
  - Dictionaries
  - מילונים
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# השלמת / ביקורת / תרגום מילונים (Fill / audit / translate dictionaries)

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` בודקת בקובצי הצהרת התוכן תרגומים חסרים, חוסר עקביות מבנית ואי-התאמות של טיפוסים, ואז כותבת את העדכונים ששומרים על המילונים שלך עקביים ומלאים.

<iframe title="קובצי ה-JSON של i18n שלכם, נבדקים ומושלמים על ידי AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## נקודות מפתח:

- פיצול קובצי JSON גדולים למקטעים (chunks) כדי להישאר בתוך גבולות חלון ההקשר (context window) של מודל ה-AI.
- ניסיון חוזר של התרגום אם פורמט הפלט שגוי.
- שילוב הקשר ספציפי של האפליקציה והקובץ לדיוק תרגום משופר.
- עבור תוכן שחולץ על ידי הקומפיילר, שולח את קומפוננטת המקור יחד עם הסטרינגים, כך שכל סטרינג מתורגם בידיעה היכן הוא מוצג (כפתור, כותרת, placeholder…).
- במצב `complete`, לעולם לא דורסת תרגומים קיימים.
- עיבוד קבצים, מקטעים ושפות במקביל באמצעות מערכת תורים להגברת המהירות.

## כינויים (Aliases):

- ל-`fill` אין כינוי: `intlayer dictionary` (`dictionaries`, `dic`) מאגדת רק את `build`, `watch`, `pull` ו-`push`.

## דוגמה לפלט:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## ארגומנטים:

**אפשרויות רשימת קבצים:**

- **`-f, --file [files...]`**: רשימה של קובצי הצהרת תוכן ספציפיים לביקורת. אם לא סופקה, כל קובצי `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` שהתגלו בהתאם לתצורת הקובץ שלך ייבדקו.

  > דוגמה: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: סינון מילונים לפי מפתחות. אם לא סופק, כל המילונים ייבדקו.

  > דוגמה: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: סינון מילונים לפי מפתחות (כינוי עבור --keys).

  > דוגמה: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: החרגת מילונים לפי מפתחות. אם לא סופק, כל המילונים ייבדקו.

  > דוגמה: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: החרגת מילונים לפי מפתחות (כינוי עבור --excluded-keys).

  > דוגמה: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: סינון מילונים לפי נתיב קובץ. הנתיבים מושווים בדיוק, ביחס לספריית הבסיס: תבניות glob אינן מורחבות.

  > דוגמה: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**אפשרויות שפות קלט ופלט:**

- **`--source-locale [sourceLocale]`**: שפת המקור לתרגום ממנה. אם לא צוינה, שפת ברירת המחדל מהתצורה שלך תהיה בשימוש.

- **`--output-locales [outputLocales...]`**: שפות יעד לתרגום אליהן. אם לא צוינו, כל השפות מהתצורה שלך ייכללו מלבד שפת המקור.

- **`--mode [mode]`**: מצב תרגום: `complete`, `review`. ברירת המחדל היא `complete`. המצב `complete` ישלים את כל התוכן החסר, ואילו `review` ישלים תוכן חסר ויבצע סקירה של מפתחות קיימים.

**אפשרויות Git:**

- **`--git-diff`**: הרצה רק על מילונים הכוללים שינויים מגרסת הבסיס (ברירת מחדל `origin/main`) לענף הנוכחי (ברירת מחדל: `HEAD`).
- **`--git-diff-base`**: הפניית בסיס להשוואת git diff (ברירת מחדל `origin/main`).
- **`--git-diff-current`**: הפנייה נוכחית להשוואת git diff (ברירת מחדל: `HEAD`).
- **`--uncommitted`**: הכללת שינויים שטרם בוצע להם commit.
- **`--unpushed`**: הכללת שינויים שטרם נדחפו (unpushed).
- **`--untracked`**: הכללת קבצים שאינם במעקב (untracked).

  > דוגמה: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > דוגמה: `npx intlayer fill --uncommitted --unpushed --untracked`

**אפשרויות בינה מלאכותית (AI):**

- **`--model [model]`**: מודל ה-AI לשימוש עבור התרגום (ברירת מחדל: `claude-haiku-5-5`). חל רק עם מפתח API משלך, או עם `ollama` / `lmstudio`.
- **`--provider [provider]`**: ספק ה-AI לשימוש עבור התרגום. ברירת המחדל היא `ai.provider` מהתצורה שלך, אחרת `anthropic`.
- **`--temperature [temperature]`**: הגדרת טמפרטורה עבור מודל ה-AI.
- **`--api-key [apiKey]`**: מפתח API מותאם אישית עבור שירות ה-AI.
- **`--custom-prompt [prompt]`**: פרומפט מותאם אישית עבור הוראות התרגום.
- **`--application-context [applicationContext]`**: הקשר נוסף עבור תרגום ה-AI.
- **`--data-serialization [dataSerialization]`**: פורמט סריאליזציית הנתונים לשימוש בתכונות ה-AI של Intlayer. אפשרויות: `json` (סטנדרטי, אמין), `toon` (פחות אסימונים, פחות עקבי).

  > דוגמה: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**אפשרויות משתני סביבה:**

- **`-e, --env`**: ציון הסביבה (למשל, `development`, `production`).
- **`--env-file [envFile]`**: קובץ סביבה מותאם אישית לטעינת משתנים ממנו.

  > דוגמה: `npx intlayer fill --env-file .env.production.local`

  > דוגמה: `npx intlayer fill --env production`

**אפשרויות תצורה:**

- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.

  > דוגמה: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: השבתת המטמון.

  > דוגמה: `npx intlayer fill --no-cache`

- **`--ci`**: הרצת הפקודה בכל פרויקט Intlayer במונוריפו (או רק בנוכחי בהרצה מתוך תיקיית פרויקט). ניתן להזריק אישורים דרך `INTLAYER_PROJECT_CREDENTIALS`, מפת JSON של נתיב פרויקט ל-`{ "clientId", "clientSecret" }`.

  > דוגמה: `npx intlayer fill --ci`

**אפשרויות הכנה (Preparation):**

- **`--build`**: כופה בניית מילונים לפני המילוי, `--build false` מדלג עליה. ללא הדגל נעשה שימוש במטמון הבנייה.

- **`--skip-metadata`**: דילוג על מילוי מטא-דאטה חסרה (description, title, tags) עבור מילונים.

- **`--no-component-context`**: אי-שליחה של קומפוננטת המקור של מילונים שחולצו על ידי הקומפיילר ל-AI. כברירת מחדל, קוד הקומפוננטה (מקוצר ל-30,000 תווים) מצורף לבקשת התרגום כהקשר.

**אפשרויות רישום (Log):**

- **`--verbose`**: הפעלת לוגים מפורטים לניפוי שגיאות (ברירת מחדל true בשימוש ב-CLI).

## תרגום עם Claude Code, Codex או OpenCode

אם אתם כבר מחוברים לסוכן קוד, `intlayer fill` יכול לתרגם באמצעותו. אין צורך במפתח API:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

כדי להשתמש בו כברירת מחדל, הגדירו את ה-provider בתצורה:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- התקינו את ה-CLI של הסוכן והתחברו, ואז התקינו את `@intlayer/ai` בפרויקט.
- Intlayer מפעיל את ה-CLI במחשב שלכם ולעולם לא קורא את פרטי ההתחברות שלו. השימוש נספר בחשבון שלכם ובמגבלות שלו.
- `claude-code` משתמש כברירת מחדל במודל `haiku`, ואילו `codex` ו-`opencode` בוחרים מודל משלהם. אפשר לשנות עם `--model`.
- אם `ANTHROPIC_API_KEY` מוגדר בסביבה שלכם, Claude Code משתמש במפתח הזה במקום במינוי שלכם.
- ה-providers האלה עובדים רק ב-CLI, לא ב-Studio. ל-`--temperature` אין השפעה עליהם.

## דוגמה:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

פקודה זו תתרגם תוכן מאנגלית לצרפתית וספרדית עבור כל קובצי הצהרת התוכן בתיקיית `src/home/` באמצעות מודל Claude Haiku 5.5.

## שאלות נפוצות

<FAQ>

<Question title="האם צריך חשבון Intlayer כדי לתרגם עם intlayer fill?">

לא. עם מפתח API משלכם לספק AI (`--api-key` או `ai.apiKey` בתצורה) וכשהחבילה `@intlayer/ai` מותקנת, התרגום רץ במחשב שלכם ואתם משלמים לספק. Ollama לא צריך מפתח. ללא מפתח מקומי, הפקודה עוברת דרך ה-backend של Intlayer, שדורש פרטי התחברות של Studio (`npx intlayer login`).

</Question>

<Question title="באילו ספקי AI תומך intlayer fill?">

Anthropic היא ברירת המחדל. אפשר גם להגדיר `ai.provider` או `--provider` ל-OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI או מודל מקומי עם Ollama, בין היתר. [מדריך התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md) מפרט את כל הערכים המתקבלים. בחרו את המודל עם `ai.model` או `--model`.

</Question>

<Question title="איך מתרגמים רק את התוכן ששונה ב-pull request?">

הריצו `fill` עם `--git-diff`. הוא מגביל את הריצה למילונים עם שינויים בין reference בסיס לבין ה-reference הנוכחי, `origin/main` ו-`HEAD` כברירת מחדל:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

ב-CI, משכו מספיק היסטוריית git כדי שה-branch הבסיסי יהיה זמין.

</Question>

</FAQ>

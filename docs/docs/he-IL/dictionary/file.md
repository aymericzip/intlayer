---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "תוכן קובץ: הטמעת קבצים חיצוניים"
description: "הטמע קבצים חיצוניים כגון markdown או טקסט לתוך מילוני Intlayer שלך באמצעות הפונקציה file(), תוך שמירה על סנכרון עם קובץ המקור."
keywords:
  - קובץ
  - בינאום
  - תיעוד
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "דוגמאות ה-JSON משתמשות במפתח `$file`, שמחליף את `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תוכן קובץ / הטמעת קבצים ב-Intlayer

הפונקציה `file()` מטמיעה קובץ חיצוני במילון. Intlayer מכיר את קובץ המקור, ולכן היא עובדת עם העורך החזותי ו-Studio של Intlayer.

## מדוע להשתמש ב-`file` במקום ב-`import`, `require` או `fs`?

בניגוד ל-`import`, `require` או `fs`, ‏`file` מקשרת את הקובץ למילון. Intlayer עוקב אחריו ומעדכן את התוכן כשאתם עורכים את הקובץ, מה שמשתלב טוב יותר עם העורך החזותי ו-Studio.

## הגדרת תוכן קובץ

קראו ל-`file()` בקובץ תוכן:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> בקבצי `.content.json` ו-`.content.yaml`, המפתח `$file` מכיל את נתיב הקובץ, כפי ש-`file()` עושה ב-TypeScript. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

## שימוש בתוכן קובץ

<Tabs group="framework">
  <Tab label="React" value="react">

קראו אותו עם `useIntlayer` מ-`react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

ב-Client Component, קראו אותו עם `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

קראו אותו עם `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

קראו אותו עם `useIntlayer` וגשו ל-store עם `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

קראו אותו עם `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

קראו אותו עם `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

קראו אותו עם `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

עם `vanilla-intlayer`, קראו אותו באמצעות `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// רינדור ראשוני
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## דוגמה ל-Markdown רב-לשוני

שלבו את `file` עם `t()` ו-`md()` כדי להצהיר על קובץ Markdown הניתן לעריכה לכל שפה:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        he: file("src/components/test.he.md"),
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

התוכן עוקב אחר שפת המשתמש. העורך החזותי ו-Studio מזהים שהוא מגיע מקובצי Markdown אלה ומשאירים אותם ניתנים לעריכה.

## סוגי נתיבים שונים

`file` מקבלת שלושה סוגי נתיבים:

- `file("./path/to/file.txt")` - נתיב יחסי לקובץ הנוכחי
- `file("path/to/file.txt")` - נתיב יחסי לתיקיית השורש של הפרויקט
- `file("/users/username/path/to/file.txt")` - נתיב מוחלט

## כיצד Intlayer מטפל בתוכן קובץ

`file` קוראת את הקובץ באמצעות המודול `fs` של Node.js ומכניסה אותו למילון. עם העורך החזותי או Studio, ‏Intlayer עוקב אחר הקשר בין השניים, וכך הוא יכול:

- לזהות שהתוכן מגיע מקובץ ספציפי.
- לעדכן אוטומטית את תוכן המילון כאשר הקובץ המקושר נערך.
- להבטיח סנכרון בין הקובץ למילון, תוך שמירה על שלמות התוכן.

## שאלות נפוצות

<FAQ>

<Question title="האם הפונקציה `file()` של Intlayer עובדת בדפדפן?">

כן, כי הדפדפן אף פעם לא קורא את הקובץ. `file()` רצה ב-Node.js כש-Intlayer בונה את המילונים: היא קוראת את הקובץ כטקסט UTF-8 ושומרת את הטקסט במילון. קומפוננטת React, Vue או Svelte שלכם מקבלת מחרוזת, בלי מודול `fs` או loader של bundler ב-client.

</Question>

<Question title="מה קורה אם הקובץ שמועבר ל-`file()` לא קיים?">

טעינת הצהרת התוכן נכשלת עם שגיאת `File not found` בפלט ה-build, והמילון שלה לא נבנה מהקובץ הזה. בדקו איך הנתיב כתוב: `./` ו-`../` נפתרים ביחס לקובץ התוכן, נתיב בלעדיהם נפתר ביחס לשורש הפרויקט, ונתיב מוחלט עובד רק במחשבים עם אותו מבנה תיקיות.

</Question>

<Question title="האם קבצים גדולים שנטענים עם `file()` מגדילים את ה-bundle?">

כן, הטקסט של הקובץ הופך לחלק מהמילון, כך שמאמר ארוך שוקל כמו אילו כתבתם אותו inline, פעם אחת לכל שפה. עבור מסמכים ארוכים, הגדירו `importMode: 'dynamic'` על המילון כדי לטעון אותו לפי דרישה ורק עבור ה-locale הנוכחי. ראו [אופטימיזציה של ה-bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md).

</Question>

</FAQ>

## משאבים נוספים

- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [תיעוד Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)
- [תיעוד תוכן Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [תיעוד תוכן תרגום](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md)

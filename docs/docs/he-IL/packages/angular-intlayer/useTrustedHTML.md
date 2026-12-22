---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "תיעוד useTrustedHTML | angular-intlayer"
description: "רנדרו צמתי html() ו-md() של Intlayer ב-Angular עם [innerHTML], עם רכיבים משלכם לתגיות מותאמות וללא אזהרות sanitizer."
keywords:
  - useTrustedHTML
  - provideIntlayerHTMLComponents
  - provideIntlayerMarkdownComponents
  - innerHTML
  - Markdown
  - HTML
  - Angular
  - Intlayer
slugs:
  - doc
  - packages
  - angular-intlayer
  - useTrustedHTML
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents"
author: aymericzip
---

# אינטגרציה עם Angular: תיעוד `useTrustedHTML`

ה-sanitizer של `[innerHTML]` ב-Angular מסיר תגיות מותאמות כמו `<Callout>`, וגם את המאפיינים `id`, `style` ו-`data-*`. `useTrustedHTML` מרנדר את צמתי `html()` ו-`md()` של המילונים שלכם כמו React: תגיות רגילות שומרות על המאפיינים שלהן, ותגיות מותאמות מרונדרות עם הרכיבים שלכם.

## שימוש

```typescript fileName="article.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";
import { useTrustedHTML } from "angular-intlayer/html";

@Component({
  selector: "app-article",
  template: `<div [innerHTML]="renderHTML(content().article)"></div>`,
})
export class ArticleComponent {
  content = useIntlayer("article");
  renderHTML = useTrustedHTML();
}
```

קראו ל-`useTrustedHTML()` בתוך injection context, למשל באתחול של שדה.

## רכיבים לתגיות מותאמות

רכיב מקבל את המאפיינים של התגית שלו ואת התוכן שלה (`children`, כ-HTML), ומחזיר HTML.

```typescript fileName="app.config.ts"
import type { ApplicationConfig } from "@angular/core";
import { provideIntlayer } from "angular-intlayer";
import { provideIntlayerHTMLComponents } from "angular-intlayer/html";
import { provideIntlayerMarkdownComponents } from "angular-intlayer/markdown";

export const appConfig: ApplicationConfig = {
  providers: [
    provideIntlayer(),
    // Custom tags of md() nodes, such as <Callout>
    provideIntlayerMarkdownComponents({
      Callout: ({ children }) => `<aside class="callout">${children}</aside>`,
    }),
    // Custom tags of html() nodes, such as <PlanLink plan="pro">
    provideIntlayerHTMLComponents({
      PlanLink: ({ plan, children }) =>
        `<a href="/pricing#${String(plan)}">${children}</a>`,
    }),
  ],
};
```

הפלט של רכיב נחשב מהימן: בצעו escape לערכי המאפיינים שהוא כותב. תגית בלי רכיב שומרת רק על התוכן שלה.

הרכיבים פועלים לפי ה-dependency injection של Angular: רשמו אותם שוב ב-`providers` של רכיב כדי להחליף אותם בכל הצמתים שמתחתיו. הם יכולים גם להחליף תגיות רגילות, כמו `h2` או `a`.

## מודל האמון

- רק הצמתים ש-Intlayer בונה מהמילונים שלכם נחשבים מהימנים. כל ערך אחר, כמו string מ-API או מטופס, מוחזר כ-string, ו-Angular מנקה אותו כרגיל.
- גם צמתים מהימנים מנוקים לפני הרינדור: `<script>`, `<style>`, `<iframe>`, מטפלי אירועים (`onclick`) וכתובות `javascript:` מוסרים.
- HTML שמשתמשים מקלידים, סננו עם allowlist משלכם לפני שאתם מסמנים אותו כבטוח.

## צמתים מ-`.use()`

`.use()` מחזיר צומת חדש בכל קריאה. אם קוראים לו ב-template, ה-HTML מרונדר מחדש בכל change detection. שמרו את הצומת ב-`computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| פונקציה                                         | תיאור                                                                                        |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | מחזירה פונקציה שמרנדרת צומת `html()` או `md()` עבור `[innerHTML]`. כל ערך אחר חוזר כ-string. |
| `provideIntlayerHTMLComponents(components)`     | רושמת את הרכיבים של התגיות המותאמות בצמתי `html()`.                                          |
| `provideIntlayerMarkdownComponents(components)` | רושמת את הרכיבים של התגיות המותאמות בצמתי `md()`.                                            |

`useTrustedHTML` ו-`provideIntlayerMarkdownComponents` מיוצאים גם מ-`angular-intlayer/markdown`.

ראו גם את התיעוד של תוכן [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md) ו-[HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/html.md).

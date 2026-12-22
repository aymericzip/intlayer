---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Документація useTrustedHTML | angular-intlayer"
description: "Рендеріть вузли html() і md() Intlayer в Angular через [innerHTML], з вашими компонентами для кастомних тегів і без попереджень санітайзера."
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

# Інтеграція з Angular: документація `useTrustedHTML`

Санітайзер `[innerHTML]` в Angular видаляє кастомні теги, як-от `<Callout>`, а також атрибути `id`, `style` і `data-*`. `useTrustedHTML` рендерить вузли `html()` і `md()` ваших словників так само, як React: стандартні теги зберігають атрибути, а кастомні рендеряться вашими компонентами.

## Використання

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

Викликайте `useTrustedHTML()` в injection context, наприклад під час ініціалізації поля.

## Компоненти для кастомних тегів

Компонент отримує атрибути свого тегу та його вміст (`children`, у вигляді HTML) і повертає HTML.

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

Вивід компонента вважається довіреним: екрануйте значення атрибутів, які він пише. Тег без компонента зберігає лише свій вміст.

Компоненти слідують dependency injection Angular: зареєструйте їх знову в `providers` компонента, щоб замінити їх для всіх вузлів нижче. Вони також можуть замінювати стандартні теги, як-от `h2` чи `a`.

## Модель довіри

- Довіреними вважаються лише вузли, які Intlayer будує з ваших словників. Будь-яке інше значення, наприклад рядок з API чи форми, повертається рядком, і Angular очищає його як зазвичай.
- Довірені вузли все одно очищаються перед рендером: `<script>`, `<style>`, `<iframe>`, обробники подій (`onclick`) і URL `javascript:` видаляються.
- HTML, який вводять користувачі, фільтруйте власним allowlist, перш ніж позначати його як безпечний.

## Вузли з `.use()`

`.use()` повертає новий вузол при кожному виклику. Якщо викликати його в шаблоні, HTML рендериться знову при кожній перевірці змін. Зберігайте вузол у `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Функція                                         | Опис                                                                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `useTrustedHTML()`                              | Повертає функцію, яка рендерить вузол `html()` або `md()` для `[innerHTML]`. Будь-яке інше значення повертається рядком. |
| `provideIntlayerHTMLComponents(components)`     | Реєструє компоненти кастомних тегів вузлів `html()`.                                                                     |
| `provideIntlayerMarkdownComponents(components)` | Реєструє компоненти кастомних тегів вузлів `md()`.                                                                       |

`useTrustedHTML` і `provideIntlayerMarkdownComponents` також експортуються з `angular-intlayer/markdown`.

Див. також документацію щодо контенту [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md) та [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/html.md).

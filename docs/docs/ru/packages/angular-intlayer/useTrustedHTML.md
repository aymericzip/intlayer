---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Документация useTrustedHTML | angular-intlayer"
description: "Рендерите узлы html() и md() Intlayer в Angular через [innerHTML], с вашими компонентами для кастомных тегов и без предупреждений санитайзера."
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

# Интеграция с Angular: документация `useTrustedHTML`

Санитайзер `[innerHTML]` в Angular удаляет кастомные теги, такие как `<Callout>`, а также атрибуты `id`, `style` и `data-*`. `useTrustedHTML` рендерит узлы `html()` и `md()` ваших словарей так же, как React: стандартные теги сохраняют атрибуты, а кастомные рендерятся вашими компонентами.

## Использование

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

Вызывайте `useTrustedHTML()` в injection context, например при инициализации поля.

## Компоненты для кастомных тегов

Компонент получает атрибуты своего тега и его содержимое (`children`, в виде HTML) и возвращает HTML.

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

Вывод компонента считается доверенным: экранируйте значения атрибутов, которые он пишет. Тег без компонента сохраняет только своё содержимое.

Компоненты следуют dependency injection Angular: зарегистрируйте их снова в `providers` компонента, чтобы заменить их для всех узлов ниже. Они также могут заменять стандартные теги, например `h2` или `a`.

## Модель доверия

- Доверенными считаются только узлы, которые Intlayer строит из ваших словарей. Любое другое значение, например строка из API или формы, возвращается как строка, и Angular очищает её как обычно.
- Доверенные узлы всё равно очищаются перед рендером: `<script>`, `<style>`, `<iframe>`, обработчики событий (`onclick`) и URL `javascript:` удаляются.
- HTML, который вводят пользователи, фильтруйте собственным allowlist, прежде чем помечать его как безопасный.

## Узлы из `.use()`

`.use()` возвращает новый узел при каждом вызове. Если вызывать его в шаблоне, HTML рендерится заново при каждой проверке изменений. Храните узел в `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Функция                                         | Описание                                                                                                                     |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Возвращает функцию, которая рендерит узел `html()` или `md()` для `[innerHTML]`. Любое другое значение возвращается строкой. |
| `provideIntlayerHTMLComponents(components)`     | Регистрирует компоненты кастомных тегов узлов `html()`.                                                                      |
| `provideIntlayerMarkdownComponents(components)` | Регистрирует компоненты кастомных тегов узлов `md()`.                                                                        |

`useTrustedHTML` и `provideIntlayerMarkdownComponents` также экспортируются из `angular-intlayer/markdown`.

См. также документацию по контенту [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md) и [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/html.md).

---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "Как сделать компонент React или Next.js многоязычным"
description: Узнайте, как объявлять и получать локализованный контент для создания многоязычного компонента React или Next.js с помощью Intlayer.
keywords:
  - i18n
  - компонент
  - react
  - многоязычный
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# Как сделать компонент многоязычным (i18n) с Intlayer

В этом руководстве показаны минимальные шаги для создания многоязычного UI-компонента в двух популярных конфигурациях:

- React (Vite/SPA)
- Next.js (App Router)

## 1) Объявите ваш контент (общий для React и Next.js)

Создайте файл объявления контента рядом с вашим компонентом. Это позволяет держать переводы близко к месту их использования и обеспечивает типобезопасность.

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

Также поддерживается JSON, если вы предпочитаете конфигурационные файлы.

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "A multilingual React component",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) Получение вашего контента

### Случай A. React приложение (Vite/SPA)

Стандартный подход: используйте `useIntlayer` для получения по ключу.

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Серверный рендеринг или использование вне провайдера: используйте `react-intlayer/server` и передавайте явный `locale` при необходимости.

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

Альтернатива: `useDictionary` может читать весь объявленный объект, если вы предпочитаете размещать структуру непосредственно в месте вызова.

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react-intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### Случай B. Next.js (App Router)

Предпочитайте серверные компоненты для безопасности данных и производительности. Используйте `useIntlayer` из `next-intlayer/server` в серверных файлах и `useIntlayer` из `next-intlayer` в клиентских компонентах.

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Совет: Для метаданных страницы и SEO вы также можете получать контент с помощью `getIntlayer` и генерировать многоязычные URL с помощью `getMultilingualUrls`.

## Почему подход Intlayer к компонентам лучший

- **Совмещение**: Объявления контента находятся рядом с компонентами, что снижает рассогласование и улучшает повторное использование в дизайн-системах.
- **Типобезопасность**: Ключи и структуры строго типизированы; отсутствующие переводы выявляются на этапе сборки, а не во время выполнения.
- **Server-first**: Работает нативно в серверных компонентах для лучшей безопасности и производительности.
- **Tree-shaking**: В бандл включается только контент, используемый компонентом, что позволяет сохранять размер payload небольшим в больших приложениях.
- **DX и инструменты**: Встроенный middleware, помощники SEO и опциональные Визуальный редактор/AI-переводы упрощают повседневную работу.

Смотрите сравнения и шаблоны в обзоре, ориентированном на Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md

## Часто задаваемые вопросы

<FAQ>

<Question title="Как перевести атрибуты alt, placeholder или aria-label в React?">

Читайте `.value` поля контента: это обычная строка, которую ожидают HTML-атрибуты:

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

Когда вы рендерите поле как дочерний элемент, используйте его без `.value`, чтобы визуальный редактор мог по-прежнему на него нацелиться.

</Question>

<Question title="Как добавить переменную в переведённую строку в React?">

Напишите плейсхолдер `{{name}}` в каждом переводе и оберните их в `insert`, например `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`. Тогда поле становится функцией: вызовите `content.greeting({ name: "Alice" })` в компоненте. Каждый язык может поставить переменную там, где этого требует грамматика. См. [вставки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md).

</Question>

<Question title="Как обрабатывать множественные числа в многоязычном компоненте React или Next.js?">

Объявите узел `plural` внутри каждого языка в `t` с категориями, которые использует этот язык (`one`, `few`, `many`, `other`). В компоненте вызовите поле со значением count, например `content.openings({ count: 3 })`. Intlayer выбирает категорию по правилам текущей локали и подставляет `{{count}}`. См. [множественные числа](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md).

</Question>

</FAQ>

## Связанные руководства и ссылки

- Настройка React (Vite): https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_react_router_v7.md
- TanStack Start: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_tanstack.md
- Настройка Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md
- Почему Intlayer вместо next-intl или next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md

Эти страницы включают полную настройку, провайдеры, маршрутизацию и помощники SEO.

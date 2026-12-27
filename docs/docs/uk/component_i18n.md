---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "Як зробити компонент React або Next.js багатомовним"
description: Дізнайтеся, як оголошувати та отримувати локалізований вміст для створення багатомовного компонента React або Next.js за допомогою Intlayer.
keywords:
  - i18n
  - component
  - react
  - multilingual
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

# Як зробити компонент багатомовним (i18n) за допомогою Intlayer

У цьому посібнику показано мінімальні кроки, щоб зробити UI-компонент багатомовним у двох поширених налаштуваннях:

- React (Vite/SPA)
- Next.js (App Router)

## 1) Оголосіть свій вміст (спільно для React і Next.js)

Створіть файл оголошення вмісту поруч із вашим компонентом. Це тримає переклади близько до місця їх використання і забезпечує type safety.

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      uk: "Привіт",
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      uk: "Багатомовний React-компонент",
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

JSON також підтримується, якщо ви віддаєте перевагу конфігураційним файлам.

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": {
        "uk": "Привіт",
        "en": "Hello",
        "fr": "Bonjour",
        "es": "Hola"
      }
    },
    "description": {
      "$t": {
        "uk": "Багатомовний React-компонент",
        "en": "A multilingual React component",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) Отримайте свій вміст

### Випадок A. React-додаток (Vite/SPA)

Стандартний підхід: використовуйте `useIntlayer` для отримання за ключем.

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

Для server-side рендерингу або за межами провайдера: використовуйте `react-intlayer/server` і передавайте явний параметр `locale`, коли це потрібно.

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

Альтернатива: `useDictionary` може зчитувати всю оголошену структуру, якщо ви віддаєте перевагу розміщенню структури в місці виклику.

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

### Варіант B. Next.js (App Router)

Надавайте перевагу server components для безпеки даних та продуктивності. Використовуйте `useIntlayer` з `next-intlayer/server` у серверних файлах, а `useIntlayer` з `next-intlayer`, у client components.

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

Порада: Для метаданих сторінки та SEO ви також можете отримувати контент за допомогою `getIntlayer` та генерувати багатомовні URL-адреси за допомогою `getMultilingualUrls`.

## Чому компонентний підхід Intlayer найкращий

- **Колокація**: декларації контенту знаходяться поруч із компонентами, що зменшує розбіжності та покращує повторне використання в дизайн-системах.
- **Типобезпека**: ключі та структури строго типізовані; відсутні переклади виявляються під час збірки, а не під час виконання.
- **Server-first**: Працює нативно в серверних компонентах для кращої безпеки та продуктивності.
- **Tree-shaking**: У бандл потрапляє лише контент, який використовує компонент, що допомагає зменшити розмір payload у великих додатках.
- **DX & tooling**: Вбудований middleware, SEO-хелпери та необов'язкові Visual Editor/AI-переклади спрощують щодену роботу.

Дивіться порівняння та шаблони в огляді, орієнтованому на Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md

## Поширені запитання

<FAQ>

<Question title="Як перекласти атрибути alt, placeholder або aria-label у React?">

Читайте `.value` поля контенту, це звичайний рядок, якого очікують HTML-атрибути:

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

Коли рендерите поле як дочірній елемент, використовуйте його без `.value`, щоб візуальний редактор міг на нього вказати.

</Question>

<Question title="Як додати змінну в перекладений string у React?">

Напишіть плейсхолдер `{{name}}` у кожному перекладі та обгорніть їх в `insert`, наприклад `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`. Тоді поле стає функцією: викличте `content.greeting({ name: "Alice" })` у компоненті. Кожна мова може розмістити змінну там, де цього вимагає її граматика. Див. [вставку](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md).

</Question>

<Question title="Як обробляти множину в багатомовному React або Next.js компоненті?">

Оголосіть вузол `plural` всередині кожної мови в `t` з категоріями, які використовує ця мова (`one`, `few`, `many`, `other`). У компоненті викличте поле з кількістю, наприклад `content.openings({ count: 3 })`. Intlayer обирає категорію за правилами поточної локалі та замінює `{{count}}`. Див. [множину](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md).

</Question>

</FAQ>

## Пов'язані посібники та довідкові матеріали

- Налаштування React (Vite): https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_react_router_v7.md
- TanStack Start: https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_tanstack.md
- Налаштування Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md
- Чому обрати Intlayer замість next-intl та next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md

Ці сторінки містять end-to-end налаштування, провайдери, маршрутизацію та SEO-хелпери.

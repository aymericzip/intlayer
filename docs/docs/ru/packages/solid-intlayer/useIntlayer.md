---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Документация хука useIntlayer | solid-intlayer
description: "Используйте useIntlayer в Solid, чтобы читать локализованный контент словаря по ключу в виде реактивных значений, следующих за локалью."
keywords:
  - useIntlayer
  - dictionary
  - Intlayer
  - intlayer
  - Интернационализация
  - Документация
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Второй аргумент каждого хука чтения может быть функцией, возвращающей локаль или селектор"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Обновление использования API useIntlayer в Solid для прямого доступа к свойствам"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Унифицированная документация для всех экспортов"
author: aymericzip
---

# Документация хука useIntlayer

Хук `useIntlayer` позволяет получать локализованный контент из словаря по его ключу. В Solid этот хук возвращает реактивную **accessor** функцию, которая обновляется при изменении текущей локали.

## Использование

```tsx
import { useIntlayer } from "solid-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Описание

Хук выполняет следующие задачи:

1. **Определение локали**: Использует текущую локаль из контекста `IntlayerProvider`.
2. **Внедрение словаря**: автоматически вставляет содержимое словаря, соответствующего указанному ключу, используя оптимизированные декларации, сгенерированные компилятором Intlayer.
3. **Реактивность**: Возвращает Solid accessor (`Accessor<T>`), который автоматически пересчитывается при изменении глобального состояния локали.
4. **Обработка переводов**: он определяет содержимое на основе обнаруженной локали, обрабатывая любые определения `t()`, `enu()` и т.д., найденные в словаре.

## Параметры

- **key**: Уникальный ключ словаря (как определено в ваших файлах декларации контента).
- **localeOrSelector** (необязательно): Локаль, селектор (`{ variant }`, `{ item }`, при необходимости с `locale`) или функция, которая возвращает одно из них.

## Реактивный селектор

Тело компонента Solid выполняется один раз. Чтобы следовать за сигналом, передайте функцию: хук вызывает её в своей реактивной области, и контент обновляется при изменении сигнала.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Возвращает

Функция accessor (`() => Content`), которая возвращает локализованный контент.

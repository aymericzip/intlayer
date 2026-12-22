---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Документація хука useIntlayer | solid-intlayer
description: "Використовуйте useIntlayer у Solid, щоб читати локалізований контент словника за ключем у вигляді реактивних значень, що стежать за локаллю."
keywords:
  - useIntlayer
  - словник
  - Intlayer
  - intlayer
  - Інтернаціоналізація
  - Документація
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
    changes: "Другий аргумент кожного хука читання може бути функцією, що повертає локаль або селектор"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлення використання API useIntlayer у Solid для прямого доступу до властивостей"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Уніфікована документація для всіх експортів"
author: aymericzip
---

# Документація хука useIntlayer

Хук `useIntlayer` дозволяє отримувати локалізований вміст зі словника за його ключем. У Solid цей хук повертає реактивну функцію **accessor**, яка оновлюється щоразу при зміні локалі.

## Використання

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

## Опис

Хук виконує наступні завдання:

1. **Визначення локалі**: Він використовує поточну локаль з контексту `IntlayerProvider`.
2. **Ін’єкція словника**: він автоматично підставляє вміст словника, що відповідає наданому ключу, використовуючи оптимізовані декларації, згенеровані компілятором Intlayer.
3. **Реактивність**: Повертає Solid accessor (`Accessor<T>`), який автоматично повторно обчислюється при зміні глобального стану локалі.
4. **Обробка перекладу**: він визначає вміст на основі виявленої локалі, обробляючи будь-які визначення `t()`, `enu()` тощо, які знайдені у словнику.

## Параметри

- **key**: Унікальний ключ словника (як визначено у ваших файлах декларацій контенту).
- **localeOrSelector** (необов'язково): Локаль, селектор (`{ variant }`, `{ item }`, за потреби з `locale`) або функція, що повертає одне з них.

## Реактивний селектор

Тіло компонента Solid виконується один раз. Щоб стежити за сигналом, передайте функцію: хук викликає її у своїй реактивній області, і контент оновлюється, коли змінюється сигнал.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Повертає

Функцію-аксесор (`() => Content`), яка повертає локалізований контент.

---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "Тестування перекладів з Intlayer"
description: "Тестуйте контент Intlayer: знаходьте відсутні переклади, перевіряйте словники в CI та рендерте компоненти за локалями в модульних тестах."
keywords:
  - Тестування
  - Intlayer
  - Інтернаціоналізація
  - Studio
  - Система управління контентом
  - Візуальний редактор
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "Уточнення, що content test завершується з ненульовим кодом, коли відсутні обов'язкові локалі"
  - version: 6.0.1
    date: 2025-10-05
    changes: "Зробити тест асинхронним і додати опцію build"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Впровадження тестування"
author: aymericzip
---

# Тестування вашого контенту

Цей посібник показує, як автоматично перевіряти повноту ваших словників, виявляти відсутні переклади до релізу та тестувати локалізований UI у вашому додатку.

## Що ви можете перевірити

- **Відсутні переклади**: провалювати CI, якщо для будь-якого словника відсутні обов'язкові локалі.
- **Локалізований рендер UI**: відрендерити компоненти з провайдером конкретної локалі та перевірити видимий текст/атрибути.
- **Перевірки під час збірки**: запустити `npx intlayer content test` локально або в CI; команда завершується з ненульовим кодом, якщо відсутні обов'язкові переклади.

## Швидкий старт: аудит через CLI

Запустіть аудит з кореня вашого проєкту:

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

Корисні прапорці:

- `--env-file [path]`: завантажити змінні середовища з файлу.
- `-e, --env [name]`: вибрати профіль середовища.
- `--base-dir [path]`: встановити базову директорію додатку для вирішення шляхів.
- `--verbose`: показувати детальні логи.
- `--prefix [label]`: додавати префікс до рядків логу.
- `--build [build]`: збирати словники перед тестуванням, щоб переконатися, що вміст актуальний. True примусово виконає збірку, false пропустить збірку, undefined дозволить використовувати кеш збірки.

Команда завершується з кодом `1`, якщо відсутня будь-яка обов'язкова локаль (див. `requiredLocales` у вашій конфігурації), і з кодом `0` в іншому випадку. Її можна використовувати безпосередньо, щоб провалювати завдання CI або хуки комітів. Програмний тест нижче є необов'язковою альтернативою.

## Програмний тест (Vitest/Jest)

Використайте API Intlayer CLI, щоб переконатися, що для обов'язкових локалей немає відсутніх перекладів.

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("translations", () => {
  it("has no missing required locales", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // Корисно, коли тест не проходить локально або в CI
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Jest еквівалент:

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("has no missing required locales", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    // Корисно, коли тест не проходить локально або в CI
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

Як це працює:

- Intlayer читає вашу конфігурацію (locales, requiredLocales) та оголошені словники, а потім звітує:
  - `missingTranslations`: по‑ключу, які локалі відсутні та з якого файлу.
  - `missingLocales`: об'єднання всіх відсутніх локалей.
  - `missingRequiredLocales`: підмножина, обмежена `requiredLocales` (або всі локалі, якщо `requiredLocales` не встановлено).

## Тестування локалізованого інтерфейсу (React / Next.js)

Рендерте компоненти під провайдером Intlayer та перевіряйте видимий вміст.

Приклад для React (Testing Library):

```tsx
import { IntlayerProvider } from "react-intlayer";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

test("рендерить локалізований заголовок англійською", () => {
  render(
    <IntlayerProvider locale="en-US">
      <MyComponent />
    </IntlayerProvider>
  );

  expect(
    screen.getByText("Очікуваний заголовок англійською")
  ).toBeInTheDocument();
});
```

Приклад для Next.js (App Router): використовуйте обгортку відповідного фреймворку:

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("відображає локалізований заголовок французькою", () => {
  render(
    <IntlayerClientProvider locale="fr-FR">
      <MyPage />
    </IntlayerClientProvider>
  );
  expect(
    screen.getByRole("heading", { name: "Titre attendu" })
  ).toBeInTheDocument();
});
```

Поради:

- Коли потрібні сирі рядкові значення для атрибутів (наприклад, `aria-label`), отримуйте поле `.value`, яке повертає `useIntlayer` в React.
- Тримайте словники поруч з компонентами для спрощення юніт-тестування та очищення.

## Неперервна інтеграція

Запустіть аудит CLI в CI. Він провалює завдання, якщо відсутні обов'язкові переклади.

`package.json`:

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

Альтернатива: Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

Приклад GitHub Actions:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx intlayer content test
```

Необов'язково: запустіть аудит CLI, щоб отримати зрозумілий для людини підсумок разом із тестами:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

## Усунення неполадок

- Переконайтеся, що ваша конфігурація Intlayer визначає `locales` і (за потреби) `requiredLocales`.
- Якщо ваш застосунок використовує динамічні або віддалені словники, запускайте тести в середовищі, де ці словники доступні.
- Для змішаних монорепозиторіїв використовуйте `--base-dir`, щоб вказати CLI правильний корінь застосунку.

## Поширені запитання

<FAQ>

<Question title="Чому `intlayer content test` проходить, коли деяких перекладів бракує?">

Команда падає лише через локалі, перелічені в `requiredLocales`. Відсутній переклад в необов'язковій локалі не змінює код виходу. Якщо `requiredLocales` не задано, Intlayer вимагає всі локалі з `locales`. Додайте мову в `requiredLocales` у своїй [конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md), щойно вона має бути повною.

</Question>

<Question title="Як тестувати React-компонент кількома мовами з Vitest або Jest?">

Параметризуйте тест через `test.each` і передавайте кожну локаль в `IntlayerProvider` разом з очікуваним текстом:

```tsx
test.each([
  ["en", "Welcome"],
  ["fr", "Bienvenue"],
])("renders the title in %s", (locale, title) => {
  render(
    <IntlayerProvider locale={locale}>
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText(title)).toBeInTheDocument();
});
```

</Question>

<Question title="Чи потрібно збирати словники Intlayer перед запуском тестів у CI?">

Так, для тестів компонентів: ваші компоненти читають зібрані словники, а свіжий checkout у CI може їх не мати. Виконайте `npx intlayer build` перед запуском тестів. Лише для аудиту команда `npx intlayer content test --build` спершу перезбирає словники, тож перевіряє ваш поточний контент. Див. [команду build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/build.md).

</Question>

</FAQ>

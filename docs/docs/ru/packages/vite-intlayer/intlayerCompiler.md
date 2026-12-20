---
createdAt: 2026-06-25
updatedAt: 2026-12-19
priority: 5
title: Документация плагина Vite intlayerCompiler | vite-intlayer
description: Плагин Vite, который извлекает встроенные объявления контента Intlayer из файлов компонентов и записывает их в файлы JSON словаря во время сборки/трансформации.
keywords:
  - intlayerCompiler
  - vite
  - плагин
  - компилятор
  - контент
  - словарь
  - интернационализация
  - i18n
slugs:
  - doc
  - packages
  - vite-intlayer
  - intlayerCompiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Извлечённый контент записывается туда, куда указывают правила контента"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Правила контента вместо `contentDir` и `compiler.output`"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Интегрировано в intlayer(); инициализация доки"
author: aymericzip
---

# intlayerCompiler

`intlayerCompiler`: это плагин Vite, который сканирует исходные файлы компонентов на наличие **встроенных объявлений контента Intlayer** (inline declarations) (контента, определенного непосредственно внутри компонента, а не в отдельном файле `.content.ts`,) и записывает их в файлы JSON словаря во время фазы трансформации.

> **Начиная с Intlayer v9** `intlayerCompiler` автоматически входит в основной плагин [`intlayer()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/vite-intlayer/intlayer.md), когда в конфигурации Intlayer `compiler.enabled` равно `true`. Регистрировать его отдельно нужно, только если вам нужен полный контроль над настройками компилятора.

- [`intlayer()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/vite-intlayer/intlayer.md)

## Использование

### В составе `intlayer()` (рекомендуется, v9+)

Включите компилятор в конфигурации Intlayer:

```ts fileName="intlayer.config.ts"
import { defineConfig } from "intlayer";

export default defineConfig({
  compiler: {
    enabled: true,
  },
});
```

Затем используйте стандартный плагин без дополнительной регистрации:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

### Отдельно (при необходимости)

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayerCompiler()],
});
```

## Опции

```ts
import type { IntlayerCompilerOptions } from "vite-intlayer";
```

| Опция            | Тип                       | Описание                                                                                       |
| ---------------- | ------------------------- | ---------------------------------------------------------------------------------------------- |
| `configOptions`  | `GetConfigurationOptions` | Переопределение конфигурации Intlayer, передаваемое в `getConfiguration()`.                    |
| `compilerConfig` | `Partial<CompilerConfig>` | Переопределение специфичных настроек компилятора (например, `enabled`, `output`, `filesList`). |

### Пример

```ts
intlayerCompiler({
  configOptions: { configFile: "./config/intlayer.config.ts" },
  compilerConfig: { enabled: true, output: "./src/dictionaries" },
});
```

## Как это работает

### Фаза трансформации

Для каждого исходного файла, соответствующего `compiler.filesList`, плагин компилятора:

1. Пропускает содержимое файла через `extractContent` из `@intlayer/babel`.
2. Вызывает `onExtract` для каждой найденной декларации, что записывает контент в файл, выбранный [правилами контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) компонента.
3. Возвращает трансформированный исходный код со встроенными объявлениями, замененными стандартными вызовами `useIntlayer('key')` / `getIntlayer('key')`.

Поддерживаемые типы файлов: `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.svelte`, `.astro`.

### HMR (Hot Module Replacement)

Когда файл компонента сохраняется в режиме разработки, компилятор:

1. Обнаруживает изменение файла через хук `handleHotUpdate` в Vite.
2. Повторно извлекает контент из обновленного файла.
3. Записывает обновленный JSON словаря.
4. Запускает полную перезагрузку страницы (`server.ws.send({ type: 'full-reload' })`).

Задержка (debounce) в 500 мс предотвращает бесконечный цикл повторного извлечения, вызываемый самой записью словаря (которая также запускает событие изменения файла).

### Дедупликация

`intlayerCompiler` использует тот же механизм дедупликации `createPrimaryInstanceGuard`, что и другие встроенные плагины. Когда присутствуют как `intlayer()` (который включает компилятор), так и ручной вызов `intlayerCompiler()`, запускается только первый зарегистрированный экземпляр, словари не записываются дважды.

---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer extract: извлечение строк из компонентов"
description: Узнайте, как извлекать строки из ваших компонентов в файл .content, расположенный рядом с компонентом.
keywords:
  - Извлечение
  - Компоненты
  - Миграция
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - extract
author: aymericzip
---

# Извлечение строк

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Эта команда анализирует ваши файлы кода и извлекает строки из компонентов в файл .content, расположенный рядом с компонентом. Поддерживается интерактивный выбор файлов или указание конкретных файлов.

## Алиасы:

- `npx intlayer ext`

## Аргументы:

**Опции выбора файлов:**

- **`-f, --file [files...]`**: Список конкретных файлов для извлечения. Если не указано, CLI просканирует файлы, соответствующие шаблону (`**/*.{tsx,jsx,vue,svelte,ts,js}`) и предложит выбрать, какие из них извлечь.

  > Пример: `npx intlayer extract -f src/components/MyComponent.tsx`

- **`--code-only`**: Извлекать только код компонента (не создавать файлы деклараций контента).

  > Пример: `npx intlayer extract --code-only`

- **`--declaration-only`**: Только сгенерировать декларацию контента (не переписывать компонент).

  > Пример: `npx intlayer extract --declaration-only`

- **`--check`**: Ничего не записывает и завершается с кодом 1, если текст отсутствует в своём словаре или остался в компоненте при `compiler.saveComponents`. Предназначена для CI.

  > Пример: `npx intlayer extract --check`

**Параметры конфигурации:**

- **`--base-dir`**: Указать базовую директорию проекта.
- **`--env`**: Указать окружение.
- **`--env-file`**: Указать пользовательский файл окружения.
- **`--verbose`**: Включить подробный вывод логирования.
- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.

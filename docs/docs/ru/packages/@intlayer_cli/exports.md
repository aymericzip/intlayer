---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Документация пакета @intlayer/cli"
description: CLI-инструмент для Intlayer, предоставляющий команды для сборки и аудита словарей.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` удалён, CLI поставляется в `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Унифицированная документация для всех экспортов"
author: aymericzip
---

# Пакет @intlayer/cli

Пакет `@intlayer/cli` предоставляет набор команд для управления словарями Intlayer и конфигурацией.

## Установка

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> Если пакет `intlayer` уже установлен, CLI устанавливается автоматически. Вы можете пропустить этот шаг.

## Экспорты

### Команды CLI (функции)

Пакет экспортирует функции, лежащие в основе команд CLI, позволяя запускать операции Intlayer программно.

Импорт:

```tsx
import { build } from "@intlayer/cli";
```

| Функция                   | Описание                                                  |
| ------------------------- | --------------------------------------------------------- |
| `build`                   | Собирает словари Intlayer.                                |
| `liveSync`                | Синхронизирует словари в реальном времени.                |
| `pull`                    | Загружает словари из удалённого источника.                |
| `push`                    | Отправляет словари в удалённый источник.                  |
| `testMissingTranslations` | Запускает тесты для словарей.                             |
| `fill`                    | Заполняет словари отсутствующими переводами с помощью ИИ. |
| `reviewDoc`               | Проверяет документацию на предмет интернационализации.    |
| `translateDoc`            | Переводит документацию с помощью AI.                      |

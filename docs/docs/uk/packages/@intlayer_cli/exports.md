---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "@intlayer/cli Пакетна документація"
description: CLI-інструмент для Intlayer, що надає команди для побудови та аудиту словників.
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
    changes: "`intlayer-cli` видалено, CLI постачається в `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Уніфікована документація для всіх експортів"
author: aymericzip
---

# Пакет @intlayer/cli

Пакет `@intlayer/cli` надає набір команд для керування словниками та конфігурацією Intlayer.

## Встановлення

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

> Якщо пакет `intlayer` вже встановлено, CLI буде встановлено автоматично. Ви можете пропустити цей крок.

## Експорти

### Команди CLI (Функції)

Пакет експортує функції, які забезпечують роботу команд CLI, дозволяючи запускати операції Intlayer програмно.

Імпорт:

```tsx
import { build } from "@intlayer/cli";
```

| Функція                   | Опис                                                      |
| ------------------------- | --------------------------------------------------------- |
| `build`                   | Будує словники Intlayer.                                  |
| `liveSync`                | Синхронізує словники в реальному часі.                    |
| `pull`                    | Отримує словники з віддаленого джерела.                   |
| `push`                    | Відправляє словники до віддаленого джерела.               |
| `testMissingTranslations` | Запускає тести для словників.                             |
| `fill`                    | Заповнює словники відсутніми перекладами за допомогою ШІ. |
| `reviewDoc`               | Переглядає документацію для інтернаціоналізації.          |
| `translateDoc`            | Перекладає документацію за допомогою AI.                  |

---
createdAt: 2026-06-13
updatedAt: 2026-12-20
priority: 7
title: "@intlayer/vue-i18n: адаптер совместимости для vue-i18n"
description: "Сохраните код на vue-i18n и обслуживайте его через Intlayer: установите @intlayer/vue-i18n, настройте алиасы импортов и узнайте, что адаптер меняет под капотом."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# @intlayer/vue-i18n: адаптер совместимости для vue-i18n

Если ваше приложение Vue в настоящее время использует `vue-i18n`, вы можете перейти на Intlayer без переписывания ваших компонентов или переводов хуков. Intlayer предоставляет адаптер совместимости, который идеально отражает API `vue-i18n`, используя мощные возможности Intlayer под капотом.

## Что делать

Чтобы начать, просто запустите команду инициализации в вашем проекте:

```bash
npx intlayer init --interactive
```

Во время инициализации Intlayer установит ваш файл конфигурации (`intlayer.config.ts`) и подготовит ваш проект к миграции. Вам нужно будет просто добавить плагин Intlayer в вашу конфигурацию Vite для автоматического создания псевдонима импортов `vue-i18n`.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## Что происходит под капотом

`vueI18nVitePlugin` впрыскивает псевдоним модуля в ваш bundler. Любой импорт `vue-i18n` в вашей кодовой базе будет прозрачно перенаправлен на `@intlayer/vue-i18n`.

**Под капотом адаптер обрабатывает сложный синтаксис `vue-i18n` изначально:**

- **Интерполяция и множественное число:** Разрешает интерполяции `{name}` и список `{0}`. Трубные множественные числа (`"car | cars"`) преобразуются в перечисление/плюральные узлы Intlayer на основе позиционной семантики.
- **Форматы:** Функции как `d()` и `n()` оборачивают `Intl` под капотом, соблюдая `datetimeFormats` и `numberFormats`, определенные в ваших опциях.
- **Глобальное и локальное состояние:** `global.locale` отображается на `WritableComputedRef`, поддерживаемый клиентом Intlayer, поэтому реактивность ведет себя точно, как ожидалось (например, `locale.value = 'fr'`).
- **Директивы:** Директива `v-t` зарегистрирована и функционирует нормально.

Ваше приложение продолжает отображаться точно, как раньше, но контент питается ваши словари Intlayer, давая вам безопасность типов, лучшую оптимизацию bundle и беспрепятственную интеграцию Studio.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

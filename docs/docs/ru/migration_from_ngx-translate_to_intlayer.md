---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Миграция с ngx-translate на Intlayer"
description: "Пошагово перенесите Angular-приложение с ngx-translate на Intlayer. Pipe translate, директива translate и TranslateService продолжают работать с compat adapter @intlayer/ngx-translate."
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Кастомный сборщик esbuild заменён сборщиками angular-intlayer"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Миграция с ngx-translate на Intlayer

## Зачем переходить с ngx-translate на Intlayer?

<AccordionGroup>
<Accordion header="Без HTTP-загрузчика">

ngx-translate загружает файлы локалей в runtime через `TranslateHttpLoader`, что задерживает первый рендер. Intlayer компилирует словари при сборке, поэтому переводы доступны сразу.

</Accordion>
<Accordion header="Поддерживаемость">

С `useIntlayer` ключи **типизированы** по вашим словарям: неверный ключ приводит к ошибке при сборке. Pipe и сервис из compat принимают обычные строковые ключи. Контент может лежать рядом с компонентами, которые его используют.

</Accordion>
<Accordion header="ИИ-агент">

Контент рядом с компонентами **уменьшает необходимый контекст** для LLM. Intlayer поставляется с **CLI** для поиска недостающих переводов, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**, **[MCP-сервером](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)** и **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**.

</Accordion>
<Accordion header="Автоматизация">

Переводите недостающие сообщения в CI/CD-пайплайне с помощью выбранной вами LLM или в фоне через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md).

</Accordion>
<Accordion header="Масштабирование с не-разработчиками">

Intlayer предоставляет self-hosted **[визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)** и **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)**, чтобы переводчики и копирайтеры редактировали контент в реальном времени.

</Accordion>
</AccordionGroup>

> Чтобы понять, откуда появились эти библиотеки, прочитайте [историю i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md).

## Стратегии миграции

1. **Compat adapter (рекомендуется для существующих приложений)**: установите `@intlayer/ngx-translate`. Он предоставляет тот же API, что и `@ngx-translate/core` (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`), и отдаёт сообщения из словарей Intlayer. Ваши шаблоны остаются без изменений.
2. **Полная миграция**: постепенно заменяйте вызовы ngx-translate на `useIntlayer` из `angular-intlayer` и файлы `.content.ts` рядом с компонентами.

## Содержание

<TOC/>

## Быстрая миграция

<Steps>
<Step number={1} title="Быстрая настройка с `intlayer init`">

Запустите команду `init` в корне вашего проекта:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Она находит `@ngx-translate/core` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптер `@intlayer/ngx-translate`
- переносит `@ngx-translate/core` в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- переключает цели `build`, `serve` и `test` в `angular.json` на сборщики Intlayer с плагином ngx-translate
- не трогает ваши маршруты, провайдеры и layouts

С флагом `--interactive` можно также добавить дополнительные инструменты: перевод с помощью ИИ, workflows GitHub Actions, skills для агентов, MCP-сервер, расширение VS Code и Studio.

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Команда пропускает то, что уже настроено, поэтому её можно безопасно запускать повторно.

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

Если вы запустили `init`, шаги со 2 по 4 уже выполнены: проверьте созданные файлы, затем переходите к шагу 5.

</Step>
<Step number={2} title="Установка пакетов Intlayer">

Установите пакеты Intlayer и адаптер совместимости:

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> Оставьте `@ngx-translate/core` установленным: он предоставляет типы TypeScript. `@ngx-translate/http-loader` можно удалить.

</Step>
<Step number={3} title="Настройка Intlayer">

Направьте правило контента на ваши существующие файлы переводов. При одном файле на namespace (`src/i18n/en/home.json`) каждый файл становится словарём:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `'home.title' | translate` разрешается в поле `title` словаря `home`. Если вы используете один файл на локаль (`src/assets/i18n/en.json`) с вложенными ключами, укажите вместо этого ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` и `splitKeys: true`: каждый ключ верхнего уровня становится словарём.

</Step>
<Step number={4} title="Настройка плагина ngx-translate">

Плагин запускает сборку Intlayer и перенаправляет `@ngx-translate/core` на `@intlayer/ngx-translate`, без изменений в исходных файлах.

<Tabs>

<Tab label="Сборщики Intlayer" value="intlayer-builders">

В `angular.json` переключите цели `build`, `serve` и `test` на сборщики Intlayer и подключите плагин ngx-translate через опцию `plugins`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

</Tab>

<Tab label="Кастомный сборщик esbuild" value="custom-esbuild">

Уже используете кастомный сборщик esbuild (`@angular-builders/custom-esbuild`, Nx)? Оставьте его и добавьте плагин в его плагины esbuild:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Затем укажите этот файл в цели `build` в `angular.json`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

Сборщик `angular-intlayer:unit-test` читает плагины цели `build`, а `ng test --watch=false` завершается после выполнения тестов.

</Tab>

<Tab label="Vite (Analog)" value="vite">

Добавьте плагин Vite рядом с `analog()` в `vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

Он принимает те же опции, что и плагин `intlayer()` из `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Удаление HTTP-загрузчика">

Оставьте `provideTranslateService()`, но уберите опцию `loader`: сообщения берутся из словарей Intlayer.

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> `TranslateHttpLoader` и `@ngx-translate/http-loader` можно удалить.

</Step>
</Steps>

Ваши шаблоны и сервисы продолжают работать без изменений:

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## Полная миграция

<Steps>
<Step number={6} title="Явное переименование импортов (необязательно)" isOptional={true}>

esbuild-плагин уже настраивает алиасы. Чтобы сделать зависимость явной:

| До                                                              | После                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="Перенос контента в файлы .content.ts" isOptional={true}>

Новые компоненты могут использовать нативный контент Intlayer рядом с существующими вызовами ngx-translate. Зарегистрируйте `provideIntlayer()` из `angular-intlayer` рядом с `provideTranslateService()` в `app.config.ts`, затем:

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
```

</Step>
<Step number={8} title="Включение перевода с помощью ИИ" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Заполненные переводы записываются обратно в ваши JSON-файлы. Настройка ИИ описана в [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md).

</Step>
</Steps>

## Что можно удалить после миграции

| Файл / шаблон                                                  | Почему больше не нужен                           |
| -------------------------------------------------------------- | ------------------------------------------------ |
| `TranslateHttpLoader` / собственные загрузчики                 | Словари компилирует и загружает Intlayer.        |
| `@ngx-translate/http-loader`                                   | Файлы переводов больше не загружаются в runtime. |
| `provideHttpClient()` (если используется только для переводов) | По той же причине.                               |

## Настройка TypeScript

Добавьте сгенерированные типы в `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Настройка Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Почему Angular-приложение после миграции с ngx-translate всё ещё показывает старые переводы?">

Поищите `loader`, оставшийся в `provideTranslateService()`. Сохранённый loader по-прежнему выполняется, и его переводы имеют приоритет над словарями Intlayer. Удалите опцию `loader` и `TranslateHttpLoader`, чтобы файлы, читаемые вашим content rule, стали единственным источником.

</Question>

<Question title="Нужно ли менять Angular builder при миграции с ngx-translate?">

Со стандартными builders `@angular/build` да: перейдите на builders `angular-intlayer` и передайте `@intlayer/ngx-translate/esbuild` в `plugins`. Пользовательский esbuild builder можно оставить, в него только добавляется плагин. Analog и другие сборки на Vite используют `ngxTranslate()`.

</Question>

</FAQ>

## Go Further

- [Compat adapter для ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/ngx-translate.md)
- [Правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md)
- [Intlayer с Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_angular_21.md)
- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)

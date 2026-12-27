---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Міграція з ngx-translate на Intlayer"
description: "Покроково перенесіть Angular-застосунок з ngx-translate на Intlayer. Pipe translate, директива translate і TranslateService продовжують працювати з compat adapter @intlayer/ngx-translate."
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
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Кастомний збирач esbuild замінено збирачами angular-intlayer"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Налаштування розділено на швидкий крок з `intlayer init` і крок ручного встановлення"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Міграція з ngx-translate на Intlayer

## Навіщо переходити з ngx-translate на Intlayer?

<AccordionGroup>
<Accordion header="Без HTTP-завантажувача">

ngx-translate завантажує файли локалей у runtime через `TranslateHttpLoader`, що затримує перший рендер. Intlayer компілює словники під час збірки, тож переклади доступні одразу.

</Accordion>
<Accordion header="Підтримуваність">

З `useIntlayer` ключі **типізовані** за вашими словниками: неправильний ключ спричиняє помилку під час збірки. Pipe і сервіс із compat приймають звичайні рядкові ключі. Контент може лежати поруч із компонентами, які його використовують.

</Accordion>
<Accordion header="ШІ-агент">

Контент поруч із компонентами **зменшує потрібний контекст** для LLM. Intlayer постачається з **CLI** для пошуку відсутніх перекладів, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP-сервером](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** та **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**.

</Accordion>
<Accordion header="Автоматизація">

Перекладайте відсутні повідомлення в CI/CD-пайплайні за допомогою обраної вами LLM або у фоні через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

</Accordion>
<Accordion header="Масштабування з не-розробниками">

Intlayer надає self-hosted **[візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)** і **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)**, щоб перекладачі й копірайтери редагували контент у реальному часі.

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки з'явилися ці бібліотеки, прочитайте [історію i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md).

## Стратегії міграції

1. **Compat adapter (рекомендовано для наявних застосунків)**: встановіть `@intlayer/ngx-translate`. Він надає той самий API, що й `@ngx-translate/core` (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`), і віддає повідомлення зі словників Intlayer. Ваші шаблони залишаються без змін.
2. **Повна міграція**: поступово замінюйте виклики ngx-translate на `useIntlayer` з `angular-intlayer` і файли `.content.ts` поруч із компонентами.

## Зміст

<TOC/>

## Швидка міграція

<Steps>
<Step number={1} title="Швидке налаштування з `intlayer init`">

Запустіть команду `init` у корені вашого проєкту:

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

Вона знаходить `@ngx-translate/core` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптер `@intlayer/ngx-translate`
- переносить `@ngx-translate/core` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- перемикає цілі `build`, `serve` і `test` в `angular.json` на збирачі Intlayer із плагіном ngx-translate
- не чіпає ваші маршрути, провайдери та layouts

З прапорцем `--interactive` можна також додати додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно.

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки з 2 по 4 уже виконано: перевірте створені файли, а потім переходьте до кроку 5.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть пакети Intlayer та адаптер сумісності:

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

> Залиште `@ngx-translate/core` встановленим: він надає типи TypeScript. `@ngx-translate/http-loader` можна видалити.

</Step>
<Step number={3} title="Налаштування Intlayer">

Спрямуйте правило контенту на ваші наявні файли перекладів. За одного файлу на namespace (`src/i18n/en/home.json`) кожен файл стає словником:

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

> `'home.title' | translate` розв'язується в поле `title` словника `home`. Якщо ви використовуєте один файл на локаль (`src/assets/i18n/en.json`) із вкладеними ключами, натомість вкажіть ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` і `splitKeys: true`: кожен ключ верхнього рівня стає словником.

</Step>
<Step number={4} title="Налаштування плагіна ngx-translate">

Плагін запускає збірку Intlayer і перенаправляє `@ngx-translate/core` на `@intlayer/ngx-translate`, без змін у вихідних файлах.

<Tabs>

<Tab label="Збирачі Intlayer" value="intlayer-builders">

В `angular.json` перемкніть цілі `build`, `serve` і `test` на збирачі Intlayer і підключіть плагін ngx-translate через опцію `plugins`:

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

<Tab label="Кастомний збирач esbuild" value="custom-esbuild">

Уже використовуєте кастомний збирач esbuild (`@angular-builders/custom-esbuild`, Nx)? Залиште його і додайте плагін до його плагінів esbuild:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Потім вкажіть цей файл у цілі `build` в `angular.json`:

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

Збирач `angular-intlayer:unit-test` читає плагіни цілі `build`, а `ng test --watch=false` завершується після виконання тестів.

</Tab>

<Tab label="Vite (Analog)" value="vite">

Додайте плагін Vite поруч з `analog()` у `vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

Він приймає ті самі опції, що й плагін `intlayer()` з `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Видалення HTTP-завантажувача">

Залиште `provideTranslateService()`, але приберіть опцію `loader`: повідомлення беруться зі словників Intlayer.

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

> `TranslateHttpLoader` і `@ngx-translate/http-loader` можна видалити.

</Step>
</Steps>

Ваші шаблони й сервіси продовжують працювати без змін:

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

## Повна міграція

<Steps>
<Step number={6} title="Явне перейменування імпортів (необов'язково)" isOptional={true}>

esbuild-плагін уже налаштовує аліаси. Щоб зробити залежність явною:

| До                                                              | Після                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="Перенесення контенту у файли .content.ts" isOptional={true}>

Нові компоненти можуть використовувати нативний контент Intlayer поруч із наявними викликами ngx-translate. Зареєструйте `provideIntlayer()` з `angular-intlayer` поруч із `provideTranslateService()` в `app.config.ts`, потім:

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
<Step number={8} title="Увімкнення перекладу за допомогою ШІ" isOptional={true}>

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

Заповнені переклади записуються назад у ваші JSON-файли. Налаштування ШІ описано в [документації CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

</Step>
</Steps>

## Що можна видалити після міграції

| Файл / шаблон                                                     | Чому більше не потрібен                              |
| ----------------------------------------------------------------- | ---------------------------------------------------- |
| `TranslateHttpLoader` / власні завантажувачі                      | Словники компілює й завантажує Intlayer.             |
| `@ngx-translate/http-loader`                                      | Файли перекладів більше не завантажуються в runtime. |
| `provideHttpClient()` (якщо використовується лише для перекладів) | З тієї ж причини.                                    |

## Налаштування TypeScript

Додайте згенеровані типи до `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Налаштування Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Чому мій Angular-застосунок досі показує старі переклади після міграції з ngx-translate?">

Пошукайте `loader`, що залишився в `provideTranslateService()`. Залишений loader і далі запускається, а його переклади мають пріоритет над словниками Intlayer. Приберіть опцію `loader` та `TranslateHttpLoader`, щоб файли, які читає ваше правило контенту, стали єдиним джерелом.

</Question>

<Question title="Чи потрібно змінювати Angular builder під час міграції з ngx-translate?">

Зі стандартними builders `@angular/build` так: перейдіть на builders `angular-intlayer` і передайте `@intlayer/ngx-translate/esbuild` у `plugins`. Власний esbuild builder можна залишити, ви лише додаєте до нього плагін. Analog та інші налаштування на Vite натомість використовують `ngxTranslate()`.

</Question>

</FAQ>

## Go Further

- [Compat adapter для ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/ngx-translate.md)
- [Правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md)
- [Intlayer з Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_angular_21.md)
- [Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)

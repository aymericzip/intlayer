---
createdAt: 2025-04-18
updatedAt: 2026-12-23
priority: 9
title: "Angular 22 i18n - Повний посібник з перекладу вашого застосунку"
description: "Налаштування Intlayer в Angular 22 з Vite: типізований контент поруч із компонентами, зміна локалі без окремого збирання на мову та SEO."
keywords:
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Angular
  - JavaScript
slugs:
  - doc
  - environment
  - angular
applicationTemplate: https://github.com/aymericzip/intlayer-angular-22-template
applicationShowcase: https://angular-22.intlayer.org/
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Правила контенту замість `contentDir` і `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Додано локалізовані маршрути й посилання: `localeMap`, `localizeHref` і `localize`. Кастомний збирач esbuild замінено збирачами angular-intlayer"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Версію Angular builder закріплено за мажорною версією Angular"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлено використання API Solid useIntlayer для прямого доступу до властивостей"
  - version: 8.0.0
    date: 2026-01-26
    changes: "Реліз стабільної версії. Додана команда init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Початкова історія"
author: aymericzip
---

# Перекладіть ваш вебсайт Angular 22 (Vite) за допомогою Intlayer

## Зміст

<TOC/>

## Чому варто обрати Intlayer, а не альтернативи?

Чим Intlayer відрізняється від `ngx-translate` та `angular-l10n`:

<AccordionGroup>
<Accordion header="Повне кутове покриття">

Intlayer оптимізовано для ідеальної роботи з Angular, пропонуючи **вибір вмісту на рівні компонентів**, **ліниво завантажені переклади** та всі функції, необхідні для масштабування інтернаціоналізації (i18n).

</Accordion>
<Accordion header="Розмір бандлу">

Контент оголошується окремо для кожного компонента, а не в одному великому JSON-файлі на мову, а `build.purge` прибирає з production-збірок поля, які ваш код ніколи не читає.

</Accordion>
<Accordion header="Підтримуваність">

Організація вмісту за окремими областями (scoping) **полегшує технічне обслуговування** великомасштабних програм. Ви можете скопіювати або видалити окрему папку функцій без розумового навантаження перегляду всієї кодової бази вмісту. Крім того, Intlayer **повністю типізований (fully typed)**, щоб забезпечити точність вашого вмісту.

</Accordion>
<Accordion header="Агент AI">

Спільне розміщення вмісту **зменшує контекст, необхідний** для великих мовних моделей (LLM). Intlayer також постачається з набором інструментів, наприклад **CLI** для перевірки відсутніх перекладів,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** і **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**, щоб зробити роботу розробника (DX) ще зручнішою для агентів ШІ.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Автоматизація">

`intlayer fill` перекладає відсутній контент, зокрема в CI/CD, за допомогою обраної вами LLM: ви платите лише своєму провайдеру ШІ. Компілятор витягує текст із компонентів, а Intlayer Studio перекладає у фоні:

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення великих файлів JSON до компонентів може призвести до проблем з продуктивністю та реакцією. Intlayer оптимізує завантаження вмісту під час збірки (build time).

</Accordion>
<Accordion header="Співпраця з не-розробниками">

Більше ніж просто рішення i18n, Intlayer пропонує **власний [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)** і **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)**, щоб допомогти вам керувати своїм багатомовним вмістом у **реальному часі**, спрощуючи співпрацю з перекладачами, копірайтерами та іншими членами команди. Контент можна зберігати локально та/або віддалено.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Покроковий посібник із налаштування Intlayer у додатку Angular

<Tabs defaultTab="code">
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-angular-22-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Як інтернаціоналізувати ваш додаток за допомогою Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://angular-22.intlayer.org/"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-angular-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Перегляньте [Шаблон Додатку](https://github.com/aymericzip/intlayer-angular-22-template) на GitHub.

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

Вона визначає ваш фреймворк і пакетний менеджер, а потім:

- встановлює пакети Intlayer для вашого стеку
- створює файл конфігурації `intlayer.config.ts`
- додає типи Intlayer до `tsconfig.json` і `.intlayer` до `.gitignore`
- перемикає цілі `build`, `serve` і `test` в `angular.json` на збирачі Intlayer
- підключає плагіни Intlayer для лінтера та Prettier, якщо проєкт використовує ESLint, oxlint або Prettier

З прапорцем `--interactive` вона також питає, як локаль відображається у ваших URL і як ви оголошуєте контент, а потім пропонує додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки з 2 по 4 уже виконано: перевірте створені файли й додайте свої локалі до `intlayer.config.ts`, а потім переходьте до кроку 5.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть пакети за допомогою вашого пакетного менеджера:

```bash packageManager="npm"
npm install intlayer angular-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer
```

```bash packageManager="bun"
bun add intlayer angular-intlayer
```

- **intlayer**

  Основний пакет, що надає інструменти інтернаціоналізації для керування конфігурацією, перекладу, [оголошення контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md), транспіляції та [CLI-команд](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

- **angular-intlayer**
  Пакет, який інтегрує Intlayer із додатком Angular. Він надає контекстні провайдери та хуки для інтернаціоналізації Angular, а також збирачі Angular CLI, які компілюють ваш вміст.

</Step>
<Step number={3} title="Налаштування вашого проєкту">

### Архітектура

`provideIntlayer()`, зареєстрований у `src/app/app.config.ts`, дає кожному компоненту читати свій контент через сигнал `useIntlayer`. Білдери `angular-intlayer` в `angular.json` запускають Angular CLI з плагіном Intlayer, який збирає та відстежує оголошення контенту. Розміщуйте їх поруч із компонентами в `src/app/`.

```bash
.
├── src
│   ├── app
│   │   ├── app.component.html        # Root template reading the content signal
│   │   ├── app.component.ts          # Root component using useIntlayer
│   │   ├── app.config.ts             # Application config with provideIntlayer()
│   │   ├── app.content.ts            # App content declaration
│   │   └── locale-switcher.component.ts
│   └── main.ts
├── angular.json                      # angular-intlayer builders for build, serve and test
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Конфігурація

Створіть файл конфігурації для налаштування мов вашого додатка:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Інші ваші мови
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Через цей конфігураційний файл ви можете налаштувати локалізовані URL-адреси, редиректи middleware, назви файлів cookie, розташування і розширення файлів ваших декларацій контенту, вимкнути логи Intlayer в консолі та багато іншого. Повний список доступних параметрів дивіться у [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Step>
<Step number={4} title="Інтеграція Intlayer у вашу конфігурацію Angular">

<Tabs>

<Tab label="Збирачі Intlayer" value="intlayer-builders">

В `angular.json` перемкніть цілі `build`, `serve` і `test` на збирачі Intlayer:

```json5 fileName="angular.json"
{
  "projects": {
    "your-app-name": {
      "architect": {
        "build": {
          "builder": "angular-intlayer:application", // replace "@angular/build:application"
          // ...
        },
        "serve": {
          "builder": "angular-intlayer:dev-server", // replace "@angular/build:dev-server"
          // ...
        },
        "test": {
          "builder": "angular-intlayer:unit-test", // replace "@angular/build:unit-test"
        },
      },
    },
  },
}
```

Ці збирачі запускають збирачі Angular з плагіном Intlayer: оголошення вмісту збираються разом із додатком, перезбираються, поки працює `ng serve`, і доступні в `ng test`. Інші опції `angular.json` і прапорці `ng` залишаються без змін.

Щоб додати інші плагіни esbuild, перелічіть їх в опції `plugins` цілі `build` у вигляді файлів або пакетів. Кожен із них за замовчуванням експортує плагін, масив плагінів або функцію, яка їх повертає:

```json5 fileName="angular.json"
"build": {
  "builder": "angular-intlayer:application",
  "options": {
    "plugins": ["./esbuild.plugins.ts"],
    // ...
  },
},
```

> Ваш проєкт досі збирається через `@angular-devkit/build-angular`? Встановіть `@angular/build` як dev-залежність тієї ж мажорної версії, що й Angular.

</Tab>

<Tab label="Кастомний збирач esbuild" value="custom-esbuild">

Уже використовуєте кастомний збирач esbuild (`@angular-builders/custom-esbuild`, Nx)? Залиште його і додайте плагін Intlayer до його плагінів esbuild:

```typescript fileName="esbuild.plugins.ts"
import { intlayerEsbuildPlugin } from "angular-intlayer/esbuild";

export default [intlayerEsbuildPlugin()];
```

Потім вкажіть цей файл у цілі `build` в `angular.json`:

```json5 fileName="angular.json"
{
  "projects": {
    "your-app-name": {
      "architect": {
        "build": {
          "builder": "@angular-builders/custom-esbuild:application", // replace "@angular/build:application"
          "options": {
            "plugins": ["./esbuild.plugins.ts"],
            // ...
          },
        },
        "serve": {
          "builder": "@angular-builders/custom-esbuild:dev-server", // replace "@angular/build:dev-server"
          // ...
        },
        "test": {
          "builder": "angular-intlayer:unit-test", // replace "@angular/build:unit-test"
        },
      },
    },
  },
}
```

Збирач `angular-intlayer:unit-test` читає плагіни цілі `build`, а `ng test --watch=false` завершується після виконання тестів.

Опції `define` і `prebundle.exclude` не потрібні: плагін задає `process.env` і виключає пакети Intlayer з pre-bundling Vite.

Nx завантажує файли плагінів без компіляції TypeScript: назвіть файл `esbuild.plugins.mjs` і вкажіть його в `angular.json`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Оголосіть свій контент">

Створюйте та керуйте деклараціями вашого контенту для зберігання перекладів:

```tsx fileName="src/app/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    congratulations: t({
      en: "Congratulations! Your app is running. 🎉",
      fr: "Félicitations! Votre application est en cours d'exécution. 🎉",
      es: "¡Felicidades! Tu aplicación está en ejecución. 🎉",
    }),
    exploreDocs: t({
      en: "Explore the Docs",
      fr: "Explorer les Docs",
      es: "Explorar los Docs",
    }),
    learnWithTutorials: t({
      en: "Learn with Tutorials",
      fr: "Apprendre avec les Tutoriels",
      es: "Aprender con los Tutoriales",
    }),
    cliDocs: "CLI Docs",
    angularLanguageService: t({
      en: "Angular Language Service",
      fr: "Service de Langage Angular",
      es: "Servicio de Lenguaje Angular",
    }),
    angularDevTools: "Angular DevTools",
    github: "Github",
    twitter: "Twitter",
    youtube: "Youtube",
  },
} satisfies Dictionary;

export default appContent;
```

> Ваші декларації контенту можна визначати в будь-якому місці застосунку: читаються всі файли `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` проєкту. Щоб обмежити, де вони шукаються, використовуйте [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md).

> Докладніше див. у [документації з декларації контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md).

- [документації з декларації контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

</Step>
<Step number={6} title="Використання Intlayer у вашому коді">

Щоб використовувати функції інтернаціоналізації Intlayer у всьому вашому додатку Angular, вам необхідно додати Intlayer до конфігурації додатка.

```typescript fileName="src/app/app.config.ts"
import { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideIntlayer } from "angular-intlayer";
import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideIntlayer(), // Додайте провайдер Intlayer сюди
  ],
};
```

Після цього ви можете використовувати функцію `useIntlayer` всередині будь-якого компонента.

```typescript fileName="src/app/app.component.ts"
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  content = useIntlayer("app");
}
```

А у вашому шаблоні:

```html fileName="src/app/app.component.html"
<div class="content">
  <h1>{{ content().title }}</h1>
  <p>{{ content().congratulations }}</p>
</div>
```

Контент Intlayer повертається як `Signal`, тому ви отримуєте доступ до значень, викликаючи сигнал: `content().title`.

</Step>
<Step number={7} title="Зміна мови контенту" isOptional={true}>

Щоб змінити мову, викличте `setLocale` з `useLocale`: контент оновиться разом із локаллю.

Створіть компонент для перемикання між мовами:

```typescript fileName="src/app/locale-switcher.component.ts"
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { useLocale } from "angular-intlayer";

@Component({
  selector: "app-locale-switcher",
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="locale-switcher">
      <select
        [value]="locale()"
        (change)="setLocale($any($event.target).value)"
      >
        @for (loc of availableLocales; track loc) {
          <option [value]="loc">{{ loc }}</option>
        }
      </select>
    </div>
  `,
})
export class LocaleSwitcherComponent {
  localeCtx = useLocale();

  locale = this.localeCtx.locale;
  availableLocales = this.localeCtx.availableLocales;
  setLocale = this.localeCtx.setLocale;
}
```

Потім використовуйте цей компонент у `app.component.ts`:

```typescript fileName="src/app/app.component.ts"
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { useIntlayer } from "angular-intlayer";
import { LocaleSwitcherComponent } from "./locale-switcher.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, LocaleSwitcherComponent],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  content = useIntlayer("app");
}
```

</Step>
<Step number={8} title="Локалізація маршрутів і посилань" isOptional={true}>

Щоб кожна мова мала власні URL (`/about`, `/fr/about`) у режимі маршрутизації за замовчуванням (`prefix-no-default`), оголосіть маршрути для кожної мови за допомогою `localeMap`. Guard задає мову маршруту:

```typescript fileName="src/app/app.routes.ts"
import type { Routes } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { localeMap } from "intlayer";
import { AboutComponent } from "./about.component";
import { HomeComponent } from "./home.component";

const pageRoutes: Routes = [
  { path: "", component: HomeComponent },
  { path: "about", component: AboutComponent },
];

export const routes: Routes = localeMap(({ locale, urlPrefix }) => ({
  path: urlPrefix.slice(1),
  canActivate: [
    () => {
      useLocale().setLocale(locale);
      return true;
    },
  ],
  children: pageRoutes,
}));
```

Перемикач мови потім веде на локалізований URL поточної сторінки:

```typescript fileName="src/app/locale-switcher.component.ts"
import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { getLocalizedUrl, type LocalesValues } from "intlayer";

@Component({
  selector: "app-locale-switcher",
  standalone: true,
  template: `
    <select (change)="switchLocale($any($event.target).value)">
      @for (localeItem of availableLocales; track localeItem) {
        <option [value]="localeItem" [selected]="localeItem === locale()">
          {{ localeItem }}
        </option>
      }
    </select>
  `,
})
export class LocaleSwitcherComponent {
  private router = inject(Router);
  private localeContext = useLocale();

  locale = this.localeContext.locale;
  availableLocales = this.localeContext.availableLocales;

  switchLocale(locale: LocalesValues) {
    this.router.navigateByUrl(getLocalizedUrl(this.router.url, locale));
  }
}
```

`<a routerLink="/about">` веде французьких читачів на англійську сторінку. Локалізуйте посилання для поточної мови за допомогою цього pipe:

```typescript fileName="src/app/localize-href.pipe.ts"
import { Pipe, type PipeTransform } from "@angular/core";
import { useLocale } from "angular-intlayer";
import { localizeHref } from "intlayer";

@Pipe({ name: "localizeHref", standalone: true, pure: false })
export class LocalizeHrefPipe implements PipeTransform {
  private locale = useLocale().locale;

  transform(href: string): string {
    return localizeHref(href, this.locale());
  }
}
```

Додайте `RouterLink` та `LocalizeHrefPipe` до `imports` вашого компонента, потім:

```html
<a [routerLink]="'/about' | localizeHref">About</a>
```

Зовнішні посилання, відносні шляхи (`#faq`, `../`) і файли (`/logo.png`) залишаються без змін.

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

У коді локалізуйте адресу призначення так само. З функцією нижче `navigate("/about")` веде на `/fr/about`:

```typescript fileName="src/app/localized-navigate.ts"
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { localizeHref } from "intlayer";

export const injectLocalizedNavigate = () => {
  const router = inject(Router);
  const { locale } = useLocale();

  return (url: string) => router.navigateByUrl(localizeHref(url, locale()));
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Обгорніть `Router` у `localize`: `router.navigateByUrl("/about")` і `router.navigate(["/about"])` ведуть на `/fr/about`.

```typescript fileName="src/app/localized-router.ts"
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { localize } from "angular-intlayer/navigation";

export const injectLocalizedRouter = () => localize(inject(Router));
```

- Передайте `locale`, щоб перейти на іншу мову: `localize(inject(Router), { locale: "es" })`.

  </Tab>

</Tabs>

</Step>

</Steps>

### Налаштування TypeScript

Intlayer використовує розширення модулів (Module Augmentation) для використання переваг TypeScript та створення міцнішої кодової бази.

<Columns>
  <Column>

![Автодоповнення](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Помилка перекладу](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

Переконайтеся, що ваша конфігурація TypeScript містить автозгенеровані типи.

```json5 fileName="tsconfig.json"
{
  // ... Ваші наявні конфігурації TypeScript
  "include": [
    // ... Ваші наявні конфігурації TypeScript
    ".intlayer/**/*.ts", // Включити автозгенеровані типи
  ],
}
```

### Конфігурація Git

Рекомендується ігнорувати файли, згенеровані Intlayer.

Для цього ви можете додати такі інструкції у файл `.gitignore`:

```bash
# Ігнорувати файли, створені Intlayer
.intlayer
```

### Розширення для VS Code

Встановіть офіційне **Intlayer VS Code Extension**:

- [Встановіть з VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Це розширення надає:

- **Автодоповнення** для ключів перекладу.
- **Виявлення помилок у реальному часі** для відсутніх перекладів.
- **Вбудований попередній перегляд** перекладеного контенту.
- **Швидкі дії** для зручного створення та оновлення перекладів.

![F12 на useIntlayer у Home.tsx відкриває файл контенту home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Докладніше про те, як використовувати розширення, див. у [документації до розширення Intlayer для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md).

- [документації до розширення Intlayer для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

### Іти далі

Щоб піти далі, ви можете реалізувати [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) або екстерналізувати свій контент за допомогою [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

![Візуальний редактор: вибраний у додатку текст і його значення англійською, французькою та іспанською в бічній панелі](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Поширені запитання

<FAQ>

<Question title="Які є різні рішення для інтернаціоналізації додатків Angular?">

- **`@angular/localize`**, вбудований i18n: повідомлення витягуються в XLIFF, і кожна локаль компілюється в окрему збірку, тобто один артефакт розгортання на мову та жодного перемикання локалі під час виконання.
- **`ngx-translate`** та **`Transloco`**: JSON-каталоги, які завантажуються через сервіс під час виконання, з перемиканням локалі, але без типізації під час збирання.
- **`Intlayer`**: найсучасніше рішення. Контент оголошується будь-де в кодовій базі ([поруч із кожним компонентом або централізовано](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md)) і компілюється під час збирання, повністю типізований, з перемиканням локалі під час виконання, AI-перекладом, візуальним редактором та Intlayer Studio. Працює зі Standalone компонентами, Signal inputs та новим конвеєром збирання на основі Vite.

Зазвичай від `@angular/localize` відмовляються через модель «одна збірка на локаль». Intlayer залишає одну збірку та перемикає мову під час виконання. Див. [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md).

- [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md)

</Question>
<Question title="Скільки i18n додає до розміру бандла Angular?">

Білдери Angular не переписують виклики `useIntlayer` так, щоб завантажувався окремий словник на компонент і локаль, як це роблять плагіни Vite та Next.js, тому всі оголошені локалі постачаються разом із вашим контентом. Увімкніть `build.purge: true`, щоб прибрати поля, які ваш код ніколи не читає. Див. [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md), [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Чи можу я мігрувати з `ngx-translate`, `Transloco` або `@angular/localize` без переписування шаблонів?">

Здебільшого так. Скористайтеся [посібником з міграції з ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/ngx-translate.md) або [посібником з міграції з Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/transloco.md), щоб перенести вміст. Також можна мігрувати поступово: [плагін синхронізації JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) зберігає ваші наявні JSON-каталоги як джерело істини та генерує з них словники Intlayer, тож обидва шари залишаються синхронізованими, поки ви переносите шаблони один за одним.

- [посібник з міграції з ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/ngx-translate.md)
- [посібник з міграції з Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/transloco.md)
- [плагін синхронізації JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) зберігає ваші файли `/messages/{locale}/{namespace}.json` як джерело істини та генерує словники Intlayer з них в обох напрямках. [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md) робить те ж саме для gettext каталогів, а [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md) дозволяють розділити контент за мовами замість групування локалей в один файл.

- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. Запустіть `npx intlayer extract`, і Intlayer прочитає ваші файли, витягне призначені для користувача рядки і створить файл `.content` поруч із кожним компонентом, завдяки чому ви переглядаєте diff замість копіювання рядків у каталог вручну. Див. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md).

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

Для повної автоматизації [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час збирання на вихідному коді JSX, TSX, Vue та Svelte, генеруючи словники під час кожної зміни, тож немає ключів, які треба підтримувати вручну. Він працює на статичному аналізі, тому рядки, що існують лише під час виконання, йому недоступні, і йому потрібні кілька анотацій, щоб відрізняти текст для користувача від логіки застосунку.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, який його оголошує, видобування контенту з компонента та запуск build, fill, test, push і pull з палітри команд або окремої вкладки Intlayer.
- **[Сервер LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: ті самі можливості в будь-якому редакторі з підтримкою LSP: перехід до визначення, пошук усіх посилань, попередній перегляд перекладеного значення при наведенні, автодоповнення ключів і полів та попередження, коли ключ ніде не оголошений. Він також розпізнає виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`, що допомагає під час міграції.
- **[Сервер MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code і ChatGPT, тож асистент відповідає за актуальною документацією, а не навмання, і може сам запускати команди на кшталт `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані skills, такі як `intlayer-config`, `intlayer-cli` та `intlayer-content`, а також по одному на фреймворк, що навчають агента вашого налаштування маршрутизації та типів вузлів контенту.
- **[ESLint-плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: `no-raw-text` позначає захардкоджені рядки; є й інші правила для статичних ключів словників і невикористаного контенту.

</Question>
<Question title="Чи підтримує Intlayer сигнали Angular (signals) та standalone компоненти?">

Так. Вміст надається через сигнали, тому шаблон повторно рендериться при зміні локалі без перезавантаження сторінки, а провайдер реєструється як будь-який інший standalone провайдер.

</Question>
<Question title="Чи потрібна окрема збірка для кожної мови?">

Ні. Це модель `@angular/localize`. З Intlayer одна збірка обслуговує всі оголошені локалі, а активна мова визначається під час виконання з URL, cookie або заголовка `Accept-Language`.

</Question>
<Question title="Як змінити мову під час виконання?">

Це описано в кроках 7 і 8. `useLocale` надає активну локаль, оголошені локалі та сеттер, який зберігає вибір, а `getLocalizedUrl` переписує поточний шлях, щоб користувач залишався на тому ж маршруті після перемикання.

</Question>
<Question title="Як автоматично перекласти Angular-додаток за допомогою AI?">

Запустіть `npx intlayer fill`, яка заповнює відсутні переклади за допомогою обраної вами LLM, використовуючи ваш власний провайдер і ключ API. `--git-diff` обмежує запуск вмістом, зміненим у гілці. Див. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md) та [інтеграцію CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md).

- [команда fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
- [інтеграція CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md)

</Question>
<Question title="Чи підтримує Intlayer форми множини, стать та форматований текст (rich text)?">

Так: [форми множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md), [вміст залежно від статі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md), умови, [вставки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md) та [форматери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/formatters.md) для чисел, дат і валют.

- [форми множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md)
- [вміст залежно від статі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md)
- [вставки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- [форматери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/formatters.md)

</Question>
<Question title="Як виявити відсутні переклади перед релізом?">

Запустіть `npx intlayer test` у CI. Команда перериває збірку, коли в оголошеній локалі бракує вмісту. [Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md) повідомляє про ті самі помилки під час набору. Див. [тестування вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/testing.md).

- [Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [тестування вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/testing.md)

</Question>
<Question title="Як перекладачі можуть редагувати вміст без втручання в код?">

За допомогою [візуального редактора](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md), який працює на вашій власній інфраструктурі та дозволяє будь-кому редагувати текст безпосередньо в запущеному додатку, або [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), яка виносить вміст назовні, щоб його можна було змінювати без розгортання.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Question>
<Question title="Чи є Intlayer безкоштовним та відкритим кодом?">

Так, за ліцензією Apache 2.0, включно з комерційним використанням. Хмарна Studio - це необов'язковий платний сервіс, який також можна [розгорнути самостійно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [самостійне розгортання](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>

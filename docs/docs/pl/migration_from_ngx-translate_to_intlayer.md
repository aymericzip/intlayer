---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migracja z ngx-translate do Intlayer"
description: "Przenieś aplikację Angular z ngx-translate do Intlayer krok po kroku. Pipe translate, dyrektywa translate i TranslateService działają dalej dzięki compat adapterowi @intlayer/ngx-translate."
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
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Zastąpienie niestandardowego buildera esbuild builderami angular-intlayer"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migracja z ngx-translate do Intlayer

## Dlaczego warto przejść z ngx-translate na Intlayer?

<AccordionGroup>
<Accordion header="Bez loadera HTTP">

ngx-translate pobiera pliki locale w runtime przez `TranslateHttpLoader`, co opóźnia pierwszy render. Intlayer kompiluje słowniki podczas buildu, więc tłumaczenia są dostępne od razu.

</Accordion>
<Accordion header="Łatwość utrzymania">

W przypadku `useIntlayer` klucze są **typowane** względem Twoich słowników: nieprawidłowy klucz kończy się błędem podczas buildu. Pipe i serwis z compat przyjmują zwykłe klucze typu string. Treść może leżeć obok komponentów, które z niej korzystają.

</Accordion>
<Accordion header="Agent AI">

Treść obok komponentów **zmniejsza potrzebny kontekst** dla LLM. Intlayer udostępnia **CLI** do wykrywania brakujących tłumaczeń, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**, **[serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)** oraz **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**.

</Accordion>
<Accordion header="Automatyzacja">

Tłumacz brakujące komunikaty w pipeline CI/CD za pomocą wybranego LLM albo w tle przez [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md).

</Accordion>
<Accordion header="Skalowanie z osobami nietechnicznymi">

Intlayer udostępnia self-hosted **[edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)** i **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)**, dzięki którym tłumacze i copywriterzy edytują treść w czasie rzeczywistym.

</Accordion>
</AccordionGroup>

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj [historię i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md).

## Strategie migracji

1. **Compat adapter (zalecany dla istniejących aplikacji)**: zainstaluj `@intlayer/ngx-translate`. Udostępnia to samo API co `@ngx-translate/core` (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) i serwuje komunikaty ze słowników Intlayer. Twoje szablony pozostają bez zmian.
2. **Pełna migracja**: stopniowo zastępuj wywołania ngx-translate przez `useIntlayer` z `angular-intlayer` i pliki `.content.ts` obok komponentów.

## Spis treści

<TOC/>

## Szybka migracja

<Steps>
<Step number={1} title="Szybka konfiguracja z `intlayer init`">

Uruchom polecenie `init` w katalogu głównym projektu:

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

Wykrywa `@ngx-translate/core` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer i adapter `@intlayer/ngx-translate`
- przenosi `@ngx-translate/core` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- kieruje cele `build`, `serve` i `test` w `angular.json` na buildery Intlayer, z pluginem ngx-translate
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie.

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, a potem przejdź do kroku 5.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety Intlayer i adapter zgodności:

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

> Pozostaw `@ngx-translate/core` zainstalowany: dostarcza typy TypeScript. `@ngx-translate/http-loader` można usunąć.

</Step>
<Step number={3} title="Konfiguracja Intlayer">

Skieruj regułę treści na istniejące pliki tłumaczeń. Przy jednym pliku na namespace (`src/i18n/en/home.json`) każdy plik staje się słownikiem:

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

> `'home.title' | translate` jest rozwiązywane do pola `title` słownika `home`. Jeśli używasz jednego pliku na locale (`src/assets/i18n/en.json`) z zagnieżdżonymi kluczami, użyj zamiast tego ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` oraz `splitKeys: true`: każdy klucz najwyższego poziomu staje się słownikiem.

</Step>
<Step number={4} title="Konfiguracja wtyczki ngx-translate">

Plugin uruchamia build Intlayer i rozwiązuje `@ngx-translate/core` do `@intlayer/ngx-translate`, bez zmian w plikach źródłowych.

<Tabs>

<Tab label="Buildery Intlayer" value="intlayer-builders">

W `angular.json` skieruj cele `build`, `serve` i `test` na buildery Intlayer i załaduj plugin ngx-translate przez opcję `plugins`:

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

<Tab label="Niestandardowy builder esbuild" value="custom-esbuild">

Używasz już niestandardowego buildera esbuild (`@angular-builders/custom-esbuild`, Nx)? Zachowaj go i dodaj plugin do jego pluginów esbuild:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Następnie wskaż ten plik w celu `build` w `angular.json`:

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

Builder `angular-intlayer:unit-test` odczytuje wtyczki celu `build`, a `ng test --watch=false` kończy działanie po zakończeniu testów.

</Tab>

<Tab label="Vite (Analog)" value="vite">

Dodaj wtyczkę Vite obok `analog()` w `vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

Przyjmuje te same opcje co wtyczka `intlayer()` z `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Usunięcie loadera HTTP">

Zachowaj `provideTranslateService()`, ale usuń opcję `loader`: komunikaty pochodzą ze słowników Intlayer.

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

> `TranslateHttpLoader` i `@ngx-translate/http-loader` można usunąć.

</Step>
</Steps>

Twoje szablony i serwisy działają dalej bez zmian:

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

## Pełna migracja

<Steps>
<Step number={6} title="Jawna zmiana nazw importów (opcjonalnie)" isOptional={true}>

Plugin esbuild już obsługuje aliasy. Aby zależność była jawna:

| Przed                                                           | Po                                                                  |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="Przeniesienie treści do plików .content.ts" isOptional={true}>

Nowe komponenty mogą używać natywnej treści Intlayer obok istniejących wywołań ngx-translate. Zarejestruj `provideIntlayer()` z `angular-intlayer` obok `provideTranslateService()` w `app.config.ts`, a następnie:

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
<Step number={8} title="Włączenie tłumaczenia przez AI" isOptional={true}>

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

Uzupełnione tłumaczenia są zapisywane z powrotem w Twoich plikach JSON. Konfigurację AI opisuje [dokumentacja CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

</Step>
</Steps>

## Co możesz usunąć po migracji

| Plik / wzorzec                                           | Dlaczego nie jest już potrzebny             |
| -------------------------------------------------------- | ------------------------------------------- |
| `TranslateHttpLoader` / własne loadery                   | Słowniki kompiluje i ładuje Intlayer.       |
| `@ngx-translate/http-loader`                             | Brak pobierania plików tłumaczeń w runtime. |
| `provideHttpClient()` (jeśli używany tylko do tłumaczeń) | Z tego samego powodu.                       |

## Konfiguracja TypeScript

Dodaj wygenerowane typy do `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Konfiguracja Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Dlaczego aplikacja Angular po migracji z ngx-translate nadal pokazuje stare tłumaczenia?">

Poszukaj `loader` pozostawionego w `provideTranslateService()`. Zachowany loader nadal działa, a jego tłumaczenia mają pierwszeństwo przed słownikami Intlayer. Usuń opcję `loader` i `TranslateHttpLoader`, aby pliki czytane przez regułę treści stały się jedynym źródłem.

</Question>

<Question title="Czy muszę zmienić builder Angulara, aby migrować z ngx-translate?">

Przy standardowych builderach `@angular/build` tak: przejdź na buildery `angular-intlayer` i przekaż `@intlayer/ngx-translate/esbuild` w `plugins`. Własny builder esbuild może zostać, dodajesz tylko do niego plugin. Analog i inne konfiguracje Vite używają zamiast tego `ngxTranslate()`.

</Question>

</FAQ>

## Go Further

- [Compat adapter dla ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/ngx-translate.md)
- [Reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)
- [Intlayer z Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_angular_21.md)
- [Edytor wizualny Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Von ngx-translate zu Intlayer migrieren"
description: "Migriere eine Angular-App Schritt für Schritt von ngx-translate zu Intlayer. Die translate-Pipe, die translate-Direktive und TranslateService funktionieren mit dem Compat Adapter @intlayer/ngx-translate weiter."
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
    changes: "Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Benutzerdefinierten esbuild-Builder durch die angular-intlayer-Builder ersetzt"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Von ngx-translate zu Intlayer migrieren

## Warum von ngx-translate zu Intlayer migrieren?

<AccordionGroup>
<Accordion header="Kein HTTP-Loader">

ngx-translate lädt Locale-Dateien zur Laufzeit über `TranslateHttpLoader`, was das erste Rendern verzögert. Intlayer kompiliert die Dictionaries beim Build, sodass Übersetzungen sofort verfügbar sind.

</Accordion>
<Accordion header="Wartbarkeit">

Mit `useIntlayer` sind Keys gegen deine Dictionaries **typisiert**: Ein ungültiger Key schlägt beim Build fehl. Pipe und Service des Compat Adapters nehmen einfache String-Keys entgegen. Content kann neben den Komponenten liegen, die ihn nutzen.

</Accordion>
<Accordion header="KI-Agent">

Co-lokalisierter Content **reduziert den nötigen Kontext** für LLMs. Intlayer liefert eine **CLI** zum Prüfen fehlender Übersetzungen, einen **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**, einen **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)** und **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**.

</Accordion>
<Accordion header="Automatisierung">

Übersetze fehlende Nachrichten in deiner CI/CD-Pipeline mit dem LLM deiner Wahl oder im Hintergrund mit der [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md).

</Accordion>
<Accordion header="Skalieren mit Nicht-Entwicklern">

Intlayer bietet einen selbst gehosteten **[visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)** und **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)**, damit Übersetzer und Texter Inhalte in Echtzeit bearbeiten können.

</Accordion>
</AccordionGroup>

> Um zu verstehen, woher diese Bibliotheken kommen, lies [die Geschichte von JavaScript-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md).

## Migrationsstrategien

1. **Compat Adapter (empfohlen für bestehende Apps)**: Installiere `@intlayer/ngx-translate`. Er stellt dieselbe API wie `@ngx-translate/core` bereit (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) und liefert die Nachrichten aus Intlayer-Dictionaries. Deine Templates bleiben unverändert.
2. **Vollständige Migration**: Ersetze ngx-translate-Aufrufe schrittweise durch `useIntlayer` aus `angular-intlayer` und `.content.ts`-Dateien neben deinen Komponenten.

## Inhaltsverzeichnis

<TOC/>

## Schnelle Migration

<Steps>
<Step number={1} title="Schnelleinrichtung mit `intlayer init`">

Führen Sie den Befehl `init` im Stammverzeichnis Ihres Projekts aus:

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

Er erkennt `@ngx-translate/core` und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und den Adapter `@intlayer/ngx-translate`
- verschiebt `@ngx-translate/core` in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre vorhandenen Nachrichtendateien zeigt
- stellt die Targets `build`, `serve` und `test` in `angular.json` auf die Intlayer-Builder um, mit dem ngx-translate-Plugin
- lässt Ihre Routen, Provider und Layouts unverändert

Mit `--interactive` können Sie außerdem optionale Tools hinzufügen: KI-Übersetzung, GitHub-Actions-Workflows, Agent-Skills, MCP-Server, VS-Code-Erweiterung und Studio.

> KI-Agenten und CI-Jobs können keine Prompts beantworten: Führen Sie `npx intlayer init` ohne `--interactive` aus.

Der Befehl überspringt, was bereits eingerichtet ist, und kann daher gefahrlos erneut ausgeführt werden.

- [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)

Wenn Sie `init` ausgeführt haben, sind die Schritte 2 bis 4 erledigt: Prüfen Sie die generierten Dateien und fahren Sie mit Schritt 5 fort.

</Step>
<Step number={2} title="Intlayer-Pakete installieren">

Installieren Sie die Intlayer-Pakete und den Kompatibilitätsadapter:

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

> Lass `@ngx-translate/core` installiert: Es liefert die TypeScript-Typen. `@ngx-translate/http-loader` kann entfernt werden.

</Step>
<Step number={3} title="Intlayer konfigurieren">

Verweisen Sie eine Inhaltsregel auf Ihre vorhandenen Übersetzungsdateien. Bei einer Datei pro Namespace (`src/i18n/en/home.json`) wird jede Datei zu einem Wörterbuch:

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

> `'home.title' | translate` wird zum Feld `title` des Dictionarys `home` aufgelöst. Wenn du eine einzige Datei pro Locale (`src/assets/i18n/en.json`) mit verschachtelten Keys nutzt, verwende stattdessen ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` und `splitKeys: true`: Jeder Top-Level-Key wird zu einem Dictionary.

</Step>
<Step number={4} title="Das ngx-translate-Plugin einrichten">

Das Plugin führt den Intlayer-Build aus und löst `@ngx-translate/core` zu `@intlayer/ngx-translate` auf, ohne Änderungen an deinen Quelldateien.

<Tabs>

<Tab label="Intlayer-Builder" value="intlayer-builders">

Stelle in `angular.json` die Targets `build`, `serve` und `test` auf die Intlayer-Builder um und lade das ngx-translate-Plugin über die Option `plugins`:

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

<Tab label="Eigener esbuild-Builder" value="custom-esbuild">

Du nutzt bereits einen eigenen esbuild-Builder (`@angular-builders/custom-esbuild`, Nx)? Behalte ihn und füge das Plugin zu seinen esbuild-Plugins hinzu:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Trage diese Datei anschließend im `build`-Target von `angular.json` ein:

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

Der Builder `angular-intlayer:unit-test` liest die Plugins des `build`-Targets, und `ng test --watch=false` beendet sich, sobald die Tests durchgelaufen sind.

</Tab>

<Tab label="Vite (Analog)" value="vite">

Füge das Vite-Plugin neben `analog()` in `vite.config.ts` hinzu:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

Es nimmt dieselben Optionen wie das Plugin `intlayer()` von `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Den HTTP-Loader entfernen">

Behalte `provideTranslateService()`, entferne aber die Option `loader`: Die Nachrichten kommen aus Intlayer-Dictionaries.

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

> `TranslateHttpLoader` und `@ngx-translate/http-loader` können entfernt werden.

</Step>
</Steps>

Deine Templates und Services funktionieren unverändert weiter:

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

## Vollständige Migration

<Steps>
<Step number={6} title="Explizites Umbenennen der Imports (optional)" isOptional={true}>

Das esbuild-Plugin übernimmt das Aliasing bereits. Um die Abhängigkeit explizit zu machen:

| Vorher                                                          | Nachher                                                             |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="Content in .content.ts-Dateien verschieben" isOptional={true}>

Neue Komponenten können nativen Intlayer-Content nutzen, parallel zu bestehenden ngx-translate-Aufrufen. Registriere `provideIntlayer()` aus `angular-intlayer` neben `provideTranslateService()` in `app.config.ts`, dann:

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
<Step number={8} title="KI-gestützte Übersetzung aktivieren" isOptional={true}>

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

Ergänzte Übersetzungen werden in deine JSON-Dateien zurückgeschrieben. Siehe die [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) für die KI-Konfiguration.

</Step>
</Steps>

## Was du nach der Migration löschen kannst

| Datei / Muster                                              | Warum es nicht mehr benötigt wird                            |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| `TranslateHttpLoader` / eigene Loader                       | Die Dictionaries werden von Intlayer kompiliert und geladen. |
| `@ngx-translate/http-loader`                                | Kein Laden von Übersetzungsdateien zur Laufzeit mehr.        |
| `provideHttpClient()` (falls nur für Übersetzungen genutzt) | Gleicher Grund.                                              |

## TypeScript konfigurieren

Nimm die generierten Typen in deine `tsconfig.json` auf:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git-Konfiguration

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Häufig gestellte Fragen

<FAQ>

<Question title="Warum zeigt meine Angular-App nach der Migration von ngx-translate noch alte Übersetzungen an?">

Suchen Sie nach einem in `provideTranslateService()` verbliebenen `loader`. Ein beibehaltener Loader läuft weiterhin, und seine Übersetzungen haben Vorrang vor den Intlayer-Dictionaries. Entfernen Sie die Option `loader` und `TranslateHttpLoader`, damit die von Ihrer Content Rule gelesenen Dateien zur einzigen Quelle werden.

</Question>

<Question title="Muss ich meinen Angular-Builder ändern, um von ngx-translate zu migrieren?">

Mit den Standard-Buildern von `@angular/build` ja: Wechseln Sie zu den Buildern von `angular-intlayer` und übergeben Sie `@intlayer/ngx-translate/esbuild` in `plugins`. Ein eigener esbuild-Builder kann bleiben, Sie fügen nur das Plugin hinzu. Analog und andere Vite-Setups verwenden stattdessen `ngxTranslate()`.

</Question>

</FAQ>

## Go Further

- [ngx-translate Compat Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/ngx-translate.md)
- [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [Intlayer mit Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_angular_21.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

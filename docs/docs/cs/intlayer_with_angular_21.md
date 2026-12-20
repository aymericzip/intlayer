---
createdAt: 2025-04-18
updatedAt: 2026-12-20
priority: 9
title: "Angular 22 i18n - Kompletní průvodce překladem vaší aplikace"
description: "Žádný i18next. Průvodce 2026 pro vytváření vícejazyčné (i18n) aplikace Angular 22. Překládejte pomocí agentů AI a optimalizujte velikost bundlu, SEO a výkon."
keywords:
  - Internacionalizace
  - Dokumentace
  - Intlayer
  - Angular
  - JavaScript
slugs:
  - doc
  - environment
  - angular
applicationTemplate: https://github.com/aymericzip/intlayer-angular-22-template
applicationShowcase: https://intlayer-angular-22-template.vercel.app/
history:
  - version: 9.12.0
    date: 2026-12-11
    changes: "Vlastní esbuild builder nahrazen buildery angular-intlayer"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Připnutí verze Angular builderu k hlavní verzi Angularu"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualizováno použití Solid useIntlayer API pro přímý přístup k vlastnostem"
  - version: 8.0.0
    date: 2026-01-26
    changes: "Vydání stabilní verze"
  - version: 8.0.0
    date: 2025-12-30
    changes: "Přidán příkaz init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Počáteční historie"
author: aymericzip
---

# Přeložte svůj web Angular 22 (Vite) pomocí Intlayer | Internacionalizace (i18n)

## Obsah

<TOC/>

## Co je Intlayer?

**Intlayer** je inovativní open-source knihovna pro internacionalizaci (i18n), navržená ke zjednodušení podpory více jazyků v moderních webových aplikacích.

S Intlayer můžete:

- **Snadno spravovat překlady** pomocí deklarativních slovníků na úrovni komponent.
- **Dynamicky lokalizovat metadata**, cesty a obsah.
- **Zajistit podporu TypeScriptu** s automaticky generovanými typy, což zlepšuje automatické doplňování a detekci chyb.
- **Využívat pokročilé funkce**, jako je dynamická detekce a přepínání jazyků.

## Průvodce krok za krokem k nastavení Intlayer v aplikaci Angular

<Tabs defaultTab="code">
  <Tab label="Kód" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-angular-22-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Jak internacionalizovat vaši aplikaci pomocí Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://intlayer-angular-22-template.vercel.app/"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-angular-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Podívejte se na [šablonu aplikace](https://github.com/aymericzip/intlayer-angular-22-template) na GitHubu.

<Steps>
<Step number={1} title="Rychlé nastavení pomocí `intlayer init`">

Spusťte příkaz `init` v kořenovém adresáři projektu:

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

Rozpozná váš framework a správce balíčků a poté:

- nainstaluje balíčky Intlayer pro váš stack
- vytvoří konfigurační soubor `intlayer.config.ts`
- přidá typy Intlayer do `tsconfig.json` a `.intlayer` do `.gitignore`
- nasměruje cíle `build`, `serve` a `test` v `angular.json` na buildery Intlayer
- zaregistruje pluginy Intlayer pro lint a Prettier, pokud projekt používá ESLint, oxlint nebo Prettier

S přepínačem `--interactive` se také zeptá, jak se má locale zobrazovat v URL a jak deklarujete obsah, a pak nabídne volitelné nástroje: překlad pomocí AI, workflowy GitHub Actions, skills pro agenty, MCP server, rozšíření VS Code a CMS.

> AI agenti a CI joby nemohou odpovídat na dotazy v terminálu: spusťte `npx intlayer init` bez `--interactive`.

Příkaz přeskočí vše, co už je nastavené, takže ho lze bezpečně spustit znovu. Všechny volby a podpříkazy najdete v [referenci příkazu `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/cli/init.md).

- [Reference příkazu `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/cli/init.md)

Pokud jste spustili `init`, kroky 2 až 4 jsou hotové: zkontrolujte vygenerované soubory, přidejte své locale do `intlayer.config.ts` a pokračujte krokem 5.

</Step>
<Step number={2} title="Instalace balíčků Intlayer">

Nainstalujte balíčky pomocí svého správce balíčků:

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

  Základní balíček poskytující nástroje i18n pro správu konfigurace, překlady, [deklaraci obsahu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/dictionary/content_file.md), transpilaci a [příkazy CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/cli/index.md).

- **angular-intlayer**
  Balíček, který integruje Intlayer s aplikací Angular. Poskytuje poskytovatele kontextu a hooky pro internacionalizaci Angularu a buildery Angular CLI, které sestavují váš obsah.

</Step>
<Step number={3} title="Konfigurace vašeho projektu">

Vytvořte konfigurační soubor k nastavení jazyků vaší aplikace:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Vaše další jazyky
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Prostřednictvím tohoto konfiguračního souboru můžete nastavit lokalizované adresy URL, přesměrování middleware, názvy souborů cookie, umístění a rozšíření vašich deklarací obsahu, zakázat logování Intlayer v konzoli a další. Pro úplný seznam dostupných parametrů se podívejte na [dokumentaci ke konfiguraci](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/configuration.md).

- [dokumentaci ke konfiguraci](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/configuration.md)

</Step>
<Step number={4} title="Integrace Intlayer do vaší konfigurace Angular">

<Tabs>

<Tab label="Buildery Intlayer" value="intlayer-builders">

V `angular.json` nasměrujte cíle `build`, `serve` a `test` na buildery Intlayer:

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

Tyto buildery spouštějí buildery Angularu s pluginem Intlayer: deklarace obsahu se sestaví spolu s aplikací, znovu se sestavují, zatímco běží `ng serve`, a jsou k dispozici pro `ng test`. Ostatní volby `angular.json` a přepínače `ng` zůstávají stejné.

Další esbuild pluginy uveďte ve volbě `plugins` cíle `build`, jako soubory nebo balíčky. Každý z nich jako výchozí export poskytuje plugin, pole pluginů nebo funkci, která je vrací:

```json5 fileName="angular.json"
"build": {
  "builder": "angular-intlayer:application",
  "options": {
    "plugins": ["./esbuild.plugins.ts"],
    // ...
  },
},
```

> Váš projekt se stále sestavuje pomocí `@angular-devkit/build-angular`? Nainstalujte `@angular/build` jako vývojovou závislost ve stejné hlavní verzi jako Angular.

</Tab>

<Tab label="Vlastní esbuild builder" value="custom-esbuild">

Už používáte vlastní esbuild builder (`@angular-builders/custom-esbuild`, Nx)? Ponechte ho a přidejte plugin Intlayer do jeho esbuild pluginů:

```typescript fileName="esbuild.plugins.ts"
import { intlayerEsbuildPlugin } from "angular-intlayer/esbuild";

export default [intlayerEsbuildPlugin()];
```

Poté tento soubor uveďte v cíli `build` v `angular.json`:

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

Builder `angular-intlayer:unit-test` načte pluginy cíle `build` a `ng test --watch=false` po dokončení testů skončí.

Volby `define` a `prebundle.exclude` nejsou potřeba: plugin definuje `process.env` a drží balíčky Intlayer mimo pre-bundling Vite.

Nx načítá soubory pluginů bez kompilace TypeScriptu: pojmenujte soubor `esbuild.plugins.mjs` a odkažte na něj v `angular.json`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Deklarace vašeho obsahu">

Vytvářejte a spravujte své deklarace obsahu pro uložení překladů:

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
      es: "Aprender con los Tutorios",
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

> Vaše deklarace obsahu mohou být definovány kdekoli ve vaší aplikaci, pokud jsou zahrnuty do adresáře `contentDir` (ve výchozím nastavení, `./src`). A musí se shodovat s příponou souboru deklarace obsahu (ve výchozím nastavení, `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}`).

> Další podrobnosti najdete v [dokumentaci k deklaraci obsahu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/dictionary/content_file.md).

- [dokumentaci k deklaraci obsahu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/dictionary/content_file.md)

</Step>
<Step number={6} title="Využití Intlayer ve vašem kódu">

K využití funkcí internacionalizace Intlayer v celé vaší aplikaci Angular je třeba poskytnout Intlayer v konfiguraci aplikace.

```typescript fileName="src/app/app.config.ts"
import { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideIntlayer } from "angular-intlayer";
import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideIntlayer(), // Přidejte poskytovatele Intlayer zde
  ],
};
```

Následně můžete použít funkci `useIntlayer` v libovolné komponentě.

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

A ve vaší šabloně:

```html fileName="src/app/app.component.html"
<div class="content">
  <h1>{{ content().title }}</h1>
  <p>{{ content().congratulations }}</p>
</div>
```

Obsah Intlayer je vrácen jako `Signal`, takže přístup k hodnotám získáte voláním signálu: `content().title`.

</Step>
<Step number={7} title="Změna jazyka vašeho obsahu" isOptional={true}>

K přepínání jazyka obsahu můžete použít funkci `setLocale`, kterou poskytuje `useLocale`. Umožňuje vám nastavit lokalizaci aplikace a odpovídajícím způsobem aktualizovat obsah.

Vytvořte komponentu pro přepínání jazyků:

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

Tuto komponentu pak použijte v `app.component.ts`:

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

</Steps>

### Konfigurace TypeScriptu

Intlayer používá Module Augmentation, aby získal výhody TypeScriptu a vaše kódová základna byla silnější.

![Autodoplnění](https://github.com/aymericzip/intlayer/blob/main/docs/assets/autocompletion.png?raw=true)

![Chyba překladu](https://github.com/aymericzip/intlayer/blob/main/docs/assets/translation_error.webp?raw=true)

Ujistěte se, že vaše konfigurace TypeScriptu obsahuje automaticky generované typy.

```json5 fileName="tsconfig.json"
{
  // ... Vaše existující konfigurace TypeScriptu
  "include": [
    // ... Vaše existující konfigurace TypeScriptu
    ".intlayer/**/*.ts", // Zahrnout automaticky generované typy
  ],
}
```

### Konfigurace Gitu

Doporučuje se ignorovat soubory generované Intlayerem. Zabrání to jejich potvrzení (commitování) do vašeho repozitáře Git.

K tomu můžete do svého souboru `.gitignore` přidat následující instrukce:

```bash
# Ignorovat soubory generované Intlayerem
.intlayer
```

### Rozšíření VS Code

Chcete-li zlepšit vývoj s Intlayerem, můžete nainstalovat oficiální **Intlayer VS Code Extension**.

- [Nainstalovat z VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Toto rozšíření nabízí:

- **Autodoplnění** překladových klíčů.
- **Detekci chyb v reálném čase** pro chybějící překlady.
- **Náhled přímo v kódu** pro přeložený obsah.
- **Rychlé akce** k snadnému vytváření a aktualizaci překladů.

Další informace o tom, jak používat rozšíření, najdete v [dokumentaci Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/vs_code_extension.md).

- [dokumentaci Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/vs_code_extension.md)

### Další kroky

Abyste šli ještě dále, můžete implementovat [vizuální editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/intlayer_visual_editor.md) nebo externalizovat obsah s využitím [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md).

- [vizuální editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

---

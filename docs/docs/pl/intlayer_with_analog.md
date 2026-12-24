---
createdAt: 2025-04-18
updatedAt: 2026-12-23
priority: 9
title: "Analog i18n - Kompletny przewodnik po tłumaczeniu swojej aplikacji"
description: "Konfiguracja Intlayer w Analog: typowana treść per komponent, wykrywanie i zmiana locale, zlokalizowane trasy dla Angulara z Vite."
keywords:
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Analog
  - Angular
  - JavaScript
slugs:
  - doc
  - environment
  - analog
applicationTemplate: https://github.com/aymericzip/intlayer-analog-template
applicationShowcase: https://analog.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Reguły treści zamiast `contentDir` i `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualizacja użycia API useIntlayer w Solid do bezpośredniego dostępu do właściwości"
  - version: 8.0.4
    date: 2026-01-26
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Przetłumacz swoją aplikację Analog (Angular) za pomocą Intlayer

<Tabs defaultTab="code">
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-analog-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://analog.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-analog-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Spis treści

<TOC/>

## Dlaczego Interlayer zamiast alternatyw?

Co Intlayer robi inaczej niż `ngx-translate` i `angular-l10n`:

<AccordionGroup>
<Accordion header="Pełne pokrycie analogowe">

Intlayer jest zoptymalizowany do doskonałej współpracy z Analogiem, oferując **wielojęzyczny routing**, **obsługę SSR** i wszystkie funkcje potrzebne do skalowania internacjonalizacji (i18n).

</Accordion>
<Accordion header="Rozmiar bundle'a">

Treści deklaruje się osobno dla każdego komponentu, a nie w jednym dużym pliku JSON na język, a `build.purge` usuwa z buildów produkcyjnych pola, których Twój kod nigdy nie odczytuje.

</Accordion>
<Accordion header="Łatwość konserwacji">

Określanie zakresu zawartości aplikacji **ułatwia konserwację** aplikacji na dużą skalę. Możesz powielić lub usunąć pojedynczy folder funkcji bez obciążania psychicznego koniecznością przeglądania całej bazy kodu zawartości. Dodatkowo Inlayer jest **w pełni napisany**, aby zapewnić dokładność treści.

</Accordion>
<Accordion header="Agent AI">

Wspólna lokalizacja treści **zmniejsza potrzebny kontekst** dzięki modelom dużego języka (LLM). Intlayer zawiera także zestaw narzędzi, taki jak **CLI** do sprawdzania brakujących tłumaczeń**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)** i **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**, aby praca programisty (DX) była jeszcze płynniejsza dla agentów AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)

</Accordion>
<Accordion header="Automatyzacja">

`intlayer fill` tłumaczy brakującą treść, także w CI/CD, za pomocą wybranego LLM: płacisz tylko swojemu dostawcy AI. Kompilator wyciąga tekst z komponentów, a Intlayer Studio tłumaczy w tle:

- [platformę internetową](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
<Accordion header="Wydajność">

Łączenie ogromnych plików JSON z komponentami może prowadzić do problemów z wydajnością i reaktywnością. Inlayer optymalizuje ładowanie treści w czasie kompilacji.

</Accordion>
<Accordion header="Skalowanie bez użycia dewelopera">

Więcej niż tylko rozwiązanie i18n, Intlayer zapewnia **samodzielny [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)** i **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)**, który pomoże Ci zarządzać wielojęzyczną treścią w **w czasie rzeczywistym**, dzięki czemu współpraca z tłumaczami, copywriterami i innymi członkami zespołu będzie płynna. Treść może być przechowywana lokalnie i/lub zdalnie.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Przewodnik krok po kroku, jak skonfigurować Intlayer w aplikacji Analog

Zobacz [Szablon aplikacji](https://github.com/aymericzip/intlayer-analog-template) na GitHubie.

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

Wykrywa ono Twój framework i menedżer pakietów, a następnie:

- instaluje pakiety Intlayer dla Twojego stacku
- tworzy plik konfiguracyjny `intlayer.config.ts`
- dodaje typy Intlayer do `tsconfig.json` oraz `.intlayer` do `.gitignore`
- dodaje plugin `intlayer()` do `vite.config.ts`
- rejestruje pluginy Intlayer do lintera i Prettiera, jeśli projekt używa ESLint, oxlint lub Prettiera

Z flagą `--interactive` pyta też, jak locale ma wyglądać w URL i jak deklarujesz treści, a potem pozwala dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki i dodaj swoje locale w `intlayer.config.ts`, a potem przejdź do kroku 5.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety za pomocą swojego menedżera pakietów:

```bash packageManager="npm"
npm install intlayer angular-intlayer vite-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer vite-intlayer
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer vite-intlayer
```

```bash packageManager="bun"
bun add intlayer angular-intlayer vite-intlayer
```

- **intlayer**

  Główny pakiet dostarczający narzędzia i18n do zarządzania konfiguracją, tłumaczenia, [deklaracji treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md), transpilacji oraz [poleceń CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

- **angular-intlayer**
  Pakiet integrujący Intlayer z aplikacją Angular. Dostarcza dostawców kontekstu (context providers) i hooki dla internacjonalizacji Angulara.

- **vite-intlayer**
  Pakiet integrujący Intlayer z Vite. Dostarcza wtyczkę (plugin) do obsługi plików deklaracji treści i ustawia aliasy dla optymalnej wydajności.

</Step>
<Step number={3} title="Konfiguracja projektu">

### Architektura

W tej architekturze `angular-intlayer` zapewnia `provideIntlayer()`, zarejestrowane w `src/app/app.config.ts`, dzięki czemu każdy komponent i strona oparta na plikach może odczytywać swoją zawartość za pomocą sygnału `useIntlayer`. Analog bazuje na Vite, więc wtyczka `intlayer()` z `vite-intlayer` jest dodawana obok `analog()` w `vite.config.ts`, aby śledzić i przebudowywać deklaracje zawartości oraz uruchamiać proxy locale. Deklaracje zawartości są umieszczane obok komponentów i stron w `src/app/`.

```bash
.
├── src
│   ├── app
│   │   ├── pages
│   │   │   └── index.page.ts         # File-based route using useIntlayer
│   │   ├── app.config.ts             # Application config with provideIntlayer()
│   │   ├── app.content.ts            # App content declaration
│   │   └── locale-switcher.component.ts
│   └── main.ts
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts                    # analog() and intlayer() Vite plugins
```

### Konfiguracja

Utwórz plik konfiguracyjny, aby skonfigurować języki swojej aplikacji:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Twoje inne języki
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Za pomocą tego pliku konfiguracyjnego możesz ustawić zlokalizowane adresy URL, przekierowania middleware, nazwy ciasteczek, lokalizację i rozszerzenie deklaracji treści, wyłączyć logi Intlayer w konsoli i wiele więcej. Pełną listę dostępnych parametrów znajdziesz w [dokumentacji konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentacji konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Step>
<Step number={4} title="Zintegruj Intlayer w konfiguracji Vite">

Aby zintegrować Intlayer z Analog, musisz użyć wtyczki `vite-intlayer`.

Zmodyfikuj plik `vite.config.ts`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import analog from "@analogjs/platform";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  plugins: [
    analog(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
}));
```

> Wtyczka `intlayer()` konfiguruje Vite do pracy z Intlayer. Obsługuje pliki deklaracji treści i ustawia aliasy dla optymalnej wydajności.

</Step>
<Step number={5} title="Zadeklaruj swoją treść">

Twórz i zarządzaj deklaracjami treści, aby przechowywać tłumaczenia:

```tsx fileName="src/app/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
      pl: "Witaj",
    }),
    congratulations: t({
      en: "Congratulations! Your app is running. 🎉",
      fr: "Félicitations! Votre application est en cours d'exécution. 🎉",
      es: "¡Felicidades! Tu aplicación está en ejecución. 🎉",
      pl: "Gratulacje! Twoja aplikacja działa. 🎉",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> Deklaracje treści można definiować w dowolnym miejscu aplikacji: odczytywane są wszystkie pliki `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` projektu. Aby ograniczyć miejsca wyszukiwania, użyj [reguł treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md).

> Więcej szczegółów znajdziesz w [dokumentacji deklaracji treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md).

- [dokumentacji deklaracji treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)

</Step>
<Step number={6} title="Użyj Intlayer w kodzie">

Aby korzystać z funkcji internacjonalizacji Intlayer w całej aplikacji Analog, musisz dodać Intlayer do konfiguracji aplikacji.

```typescript fileName="src/app/app.config.ts"
import { ApplicationConfig } from "@angular/core";
import { provideIntlayer } from "angular-intlayer";

export const appConfig: ApplicationConfig = {
  providers: [
    provideIntlayer(), // Dodaj tutaj dostawcę Intlayer
  ],
};
```

Następnie możesz użyć funkcji `useIntlayer` w dowolnym komponencie.

```typescript fileName="src/app/pages/index.page.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  standalone: true,
  template: `
    <div class="content">
      <h1>{{ content().title }}</h1>
      <p>{{ content().congratulations }}</p>
    </div>
  `,
})
export default class HomeComponent {
  content = useIntlayer("app");
}
```

Treść Intlayer jest zwracana jako `Signal`, więc dostęp do wartości uzyskujesz wywołując sygnał: `content().title`.

</Step>
<Step number={7} title="Zmiana języka treści" isOptional={true}>

Aby zmienić język, wywołaj `setLocale` z `useLocale`: treść zaktualizuje się wraz z locale.

Utwórz komponent do przełączania języków:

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

Następnie użyj tego komponentu na swoich stronach:

```typescript fileName="src/app/pages/index.page.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";
import { LocaleSwitcherComponent } from "../locale-switcher.component";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [LocaleSwitcherComponent],
  template: `
    <app-locale-switcher></app-locale-switcher>
    <div class="content">
      <h1>{{ content().title }}</h1>
      <p>{{ content().congratulations }}</p>
    </div>
  `,
})
export default class HomeComponent {
  content = useIntlayer("app");
}
```

</Step>

</Steps>

### Konfiguracja TypeScript

Intlayer wykorzystuje rozszerzanie modułów (module augmentation), aby czerpać korzyści z TypeScript i wzmocnić bazę kodu.

<Columns>
  <Column>

![Autouzupełnianie](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Błąd tłumaczenia](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

Upewnij się, że Twoja konfiguracja TypeScript zawiera automatycznie generowane typy.

```json5 fileName="tsconfig.json"
{
  // ... Twoje istniejące konfiguracje TypeScript
  "include": [
    // ... Twoje istniejące konfiguracje TypeScript
    ".intlayer/**/*.ts", // Uwzględnij automatycznie generowane typy
  ],
}
```

### Konfiguracja Git

Zaleca się ignorowanie plików generowanych przez Intlayer.

Aby to zrobić, dodaj następujące instrukcje do pliku `.gitignore`:

```bash
#  Ignoruj pliki generowane przez Intlayer
.intlayer
```

### Rozszerzenie VS Code

Zainstaluj oficjalne **Rozszerzenie Intlayer VS Code**:

- [Zainstaluj z VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

To rozszerzenie zapewnia:

- **Autouzupełnianie** kluczy tłumaczeń.
- **Wykrywanie błędów w czasie rzeczywistym** dla brakujących tłumaczeń.
- **Podgląd inline** przetłumaczonej treści.
- **Szybkie akcje** ułatwiające tworzenie i aktualizację tłumaczeń.

![F12 na useIntlayer w Home.tsx otwiera plik treści home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Więcej szczegółów na temat korzystania z rozszerzenia znajdziesz w [dokumentacji rozszerzenia Intlayer dla VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md).

- [dokumentacji rozszerzenia Intlayer dla VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)

### Dowiedz się więcej

Aby pójść dalej, możesz zaimplementować [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) lub wyeksportować treść do zewnętrznego systemu za pomocą [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md).

![Edytor wizualny: tekst zaznaczony w aplikacji i jego wartości po angielsku, francusku i hiszpańsku w panelu bocznym](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Jakie są różne rozwiązania dostępne do internacjonalizacji aplikacji Analog?">

Analog to meta-framework dla Angulara zbudowany na bazie Vite, więc dziedziczy opcje Angulara i dodaje te z Vite:

- **`@angular/localize`**: ekstrakcja XLIFF z osobnym skompilowanym buildem dla każdego języka, co słabo pasuje do routera opartego na plikach i renderowania po stronie serwera.
- **`ngx-translate`** i **`Transloco`**: katalogi JSON w runtime przez serwis, bez integracji z routingiem ani renderowaniem po stronie serwera w Analog.
- **`Intlayer`**: najbardziej zaawansowane rozwiązanie. Treści deklarowane w dowolnym miejscu bazy kodu ([obok każdego komponentu lub centralnie](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)) i kompilowane przez wtyczkę Vite w czasie budowy, w pełni typowane, z przełączaniem języka w runtime, tłumaczeniem AI, edytorem wizualnym i Intlayer Studio.

W Analog Intlayer łączy architekturę Vite, SSR i routing oparty na systemie plików w spójną całość. Zobacz [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md).

- [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md)
- [Angular 22 i18n - Kompletny przewodnik po tłumaczeniu swojej aplikacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_angular_21.md)

</Question>
<Question title="O ile i18n zwiększa rozmiar mojego bundle'a w Analog?">

Znacznie mniej niż przy konfiguracji opartej na namespace'ach: strona nigdy nie pobiera katalogu, którego nie renderuje, a znaczniki renderowane po stronie serwera rozwiązują treść na serwerze. W czasie budowy wtyczka Vite przepisuje wywołania `useIntlayer`, tak aby importować tylko słowniki używane przez komponent, a `build.purge: true` usuwa pola, których Twój kod nigdy nie czyta. Z `importMode: 'dynamic'` każdy język jest ładowany osobno, także w [słownikach dynamicznych](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md). Zobacz [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) i [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md).

- [słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

</Question>
<Question title="Czy mogę zmigrować z `ngx-translate`, `Transloco` lub `@angular/localize` bez przepisywania moich szablonów?">

W dużej mierze tak. Postępuj zgodnie z [przewodnikiem migracji z ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/ngx-translate.md) lub [przewodnikiem migracji z Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/transloco.md), aby przenieść treść. Możesz też migrować stopniowo: [wtyczka synchronizacji JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) utrzymuje Twoje istniejące katalogi JSON jako źródło prawdy i generuje z nich słowniki Intlayer, dzięki czemu obie warstwy pozostają zsynchronizowane, gdy przenosisz szablony jeden po drugim.

- [przewodnik migracji z ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/ngx-translate.md)
- [przewodnik migracji z Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/transloco.md)
- [wtyczka synchronizacji JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. Wtyczka [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) utrzymuje Twoje pliki `/messages/{locale}/{namespace}.json` jako źródło prawdy i generuje z nich słowniki Intlayer w obu kierunkach. Wtyczka [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md) robi to samo dla katalogów gettext, a [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) pozwalają rozdzielić zawartość według języka zamiast grupować lokalizacje w jednym pliku.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md)
- [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. Uruchom `npx intlayer extract`, a Intlayer odczyta Twoje pliki źródłowe, wyodrębni ciągi widoczne dla użytkownika i utworzy plik `.content` obok każdego z nich, dzięki czemu przeglądasz diff zamiast ręcznie kopiować ciągi do katalogu pojedynczo. Zobacz [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md).

- [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

W przypadku w pełni zautomatyzowanego procesu [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo w czasie budowy dla kodu JSX, TSX, Vue i Svelte, generując słowniki przy każdej zmianie, więc nie trzeba ręcznie utrzymywać kluczy. Działa na zasadzie analizy statycznej, więc napisy istniejące tylko w runtime pozostają poza zasięgiem, i potrzebuje kilku adnotacji, aby odróżnić tekst dla użytkownika od logiki aplikacji.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

</Question>
<Question title="Jakie narzędzia dla edytora i agentów AI są dostępne?">

Pięć narzędzi, wszystkie opcjonalne:

- **[Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)**: przejście od klucza `useIntlayer` do pliku treści, który go deklaruje, wyodrębnianie treści z komponentu oraz uruchamianie build, fill, test, push i pull z palety poleceń lub dedykowanej karty Intlayer.
- **[Serwer LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**: taka sama świadomość w dowolnym edytorze obsługującym LSP, z funkcjami przejdź do definicji (go to definition), znajdź wszystkie referencje, podglądem przetłumaczonej wartości po najechaniu kursorem, autouzupełnianiem kluczy i pól oraz ostrzeżeniem, gdy klucz nie jest nigdzie zadeklarowany. Rozpoznaje również wywołania `i18next`, `react-i18next`, `next-intl` i `use-intl`, co ułatwia migrację.
- **[Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)**: udostępnia dokumentację i CLI Intlayer dla Cursor, VS Code, Claude Desktop, Claude Code i ChatGPT, dzięki czemu asystent odpowiada na podstawie aktualnej dokumentacji zamiast zgadywać i może samodzielnie wykonywać polecenia, takie jak `intlayer fill`.
- **[Umiejętności agenta (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**: wyspecjalizowane umiejętności, takie jak `intlayer-config`, `intlayer-cli` i `intlayer-content`, oraz po jednej dla każdego frameworka, które uczą agenta konfiguracji routingu i typów węzłów treści.
- **[Wtyczka ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)**: reguła `no-raw-text` oznacza zakodowane na stałe ciągi tekstowe, z dodatkowymi regułami dla statycznych kluczy słownika i nieużywanej zawartości.

</Question>
<Question title="Czy potrzebuję osobnego builda dla każdego języka?">

Nie. To model `@angular/localize`, w którym dla każdego języka kompiluje się i wdraża osobny bundle. Z Intlayer jeden build obsługuje wszystkie zadeklarowane języki. Język jest ustalany w runtime na podstawie zapisanego cookie lub locale przekazanego do `setLocale`. Na serwerze deweloperskim Vite proxy Intlayer odczytuje też URL i nagłówek `Accept-Language`.

</Question>
<Question title="Czy Intlayer obsługuje sygnały Angular (signals) i komponenty standalone?">

Tak. Treść jest udostępniana przez sygnały, więc szablon renderuje się ponownie po zmianie locale bez przeładowania strony, a provider rejestruje się jak każdy inny provider standalone.

</Question>
<Question title="Jak zmienić język w czasie działania aplikacji?">

Opisuje to krok 7. `useLocale` udostępnia aktywne locale, zadeklarowane locale oraz setter, który zapamiętuje wybór, a `getLocalizedUrl` przepisuje bieżącą ścieżkę, dzięki czemu użytkownik pozostaje na tej samej trasie po zmianie języka.

</Question>
<Question title="Czy to działa z renderowaniem po stronie serwera w Analog i z Vite?">

Tak. Wtyczka Vite `intlayer()` kompiluje Twoje treści i obserwuje je podczas developmentu. Aby pierwsza odpowiedź HTML była w odpowiednim języku, przekaż locale trasy do `setLocale` podczas renderowania po stronie serwera: każde renderowanie ma własny stan języka. Prerenderowane trasy rozwiązują treść w czasie budowy.

</Question>
<Question title="Jak automatycznie przetłumaczyć aplikację za pomocą AI?">

Uruchom `npx intlayer fill`. Uzupełnia brakujące tłumaczenia za pomocą wybranego LLM, korzystając z Twojego własnego dostawcy i klucza API, a `--git-diff` ogranicza działanie do treści zmienionej w gałęzi. Zobacz [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md) i [integrację CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md).

- [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)
- [integracja CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md)

</Question>
<Question title="Czy Intlayer obsługuje formy mnogie, płeć i sformatowany tekst (rich text)?">

Tak: [formy mnogie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md), [treść zależną od płci](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/gender.md), warunki, [wstawki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md) oraz [formatery](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/formatters.md) dla liczb, dat i walut.

- [formy mnogie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md)
- [treść zależna od płci](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/gender.md)
- [wstawki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md)
- [formatery](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/formatters.md)

</Question>
<Question title="Jak wychwycić brakujące tłumaczenia przed wdrożeniem?">

Uruchom `npx intlayer test` w CI. Polecenie przerywa build, gdy w zadeklarowanym locale brakuje treści. [Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md) zgłasza te same błędy podczas pisania. Zobacz [testowanie treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/testing.md).

- [Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [testowanie treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/testing.md)

</Question>
<Question title="Jak tłumacze mogą edytować treść bez dotykania kodu?">

Za pomocą [edytora wizualnego](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md), który działa na Twojej własnej infrastrukturze i pozwala każdemu edytować tekst bezpośrednio w działającej aplikacji, lub [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md), który wyodrębnia treść, dzięki czemu można ją zmieniać bez wdrożenia.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Question>
<Question title="Czy Intlayer jest darmowy i open source?">

Tak, na licencji Apache 2.0, łącznie z użytkiem komercyjnym. Hostowany CMS to opcjonalna płatna usługa, którą można również [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

- [hostowanie samodzielne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

</Question>

</FAQ>

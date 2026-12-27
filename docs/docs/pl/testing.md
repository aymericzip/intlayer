---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "Testowanie tłumaczeń z Intlayer"
description: "Testuj treść Intlayer: wykrywaj brakujące tłumaczenia, weryfikuj słowniki w CI i renderuj komponenty per locale w testach jednostkowych."
keywords:
  - Testowanie
  - Intlayer
  - Internacjonalizacja
  - Studio
  - System Zarządzania Treścią
  - Edytor Wizualny
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "Wyjaśnienie, że content test kończy się kodem innym niż zero, gdy brakuje wymaganych lokalizacji"
  - version: 6.0.1
    date: 2025-10-05
    changes: "Uczynienie testu asynchronicznym i dodanie opcji build"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Wprowadzenie testowania"
author: aymericzip
---

# Testowanie Twoich treści

Ten przewodnik pokazuje, jak automatycznie weryfikować kompletność słowników, wykrywać brakujące tłumaczenia przed wdrożeniem oraz testować zlokalizowany interfejs użytkownika w Twojej aplikacji.

## Co możesz testować

- **Brakujące tłumaczenia**: przerwij CI, jeśli w którymkolwiek słowniku brakuje wymaganych lokalizacji.
- **Renderowanie zlokalizowanego UI**: renderuj komponenty z określonym dostawcą lokalizacji i sprawdzaj widoczny tekst/atrybuty.
- **Audyt w czasie budowania**: uruchom `npx intlayer content test` lokalnie lub w CI; kończy się kodem innym niż zero, gdy brakuje wymaganych tłumaczeń.

## Szybki start: audyt przez CLI

Uruchom audyt z katalogu głównego projektu:

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

Przydatne flagi:

- `--env-file [ścieżka]`: załaduj zmienne środowiskowe z pliku.
- `-e, --env [nazwa]`: wybierz profil środowiska.
- `--base-dir [ścieżka]`: ustaw katalog bazowy aplikacji do rozwiązywania ścieżek.
- `--verbose`: pokaż szczegółowe logi.
- `--prefix [etykieta]`: prefiksuj linie logów.
- `--build [build]`: zbuduj słowniki przed testowaniem, aby upewnić się, że zawartość jest aktualna. True wymusi budowanie, false pominie budowanie, undefined pozwoli użyć cache budowania.

Polecenie kończy się kodem `1`, gdy brakuje dowolnej wymaganej lokalizacji (zobacz `requiredLocales` w konfiguracji), a `0` w przeciwnym razie. Możesz użyć go bezpośrednio, aby przerwać zadania CI lub hooki commitów. Test programowy poniżej jest opcjonalną alternatywą.

## Test programowy (Vitest/Jest)

Użyj API Intlayer CLI, aby sprawdzić, czy nie brakuje tłumaczeń dla wymaganych lokalizacji.

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("translations", () => {
  it("has no missing required locales", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // Przydatne, gdy test nie przejdzie lokalnie lub w CI
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Odpowiednik w Jest:

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("nie ma brakujących wymaganych lokalizacji", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    // Przydatne, gdy test nie przejdzie lokalnie lub w CI
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

Jak to działa:

- Intlayer odczytuje Twoją konfigurację (locales, requiredLocales) oraz zadeklarowane słowniki, a następnie raportuje:
  - `missingTranslations`: dla każdego klucza, które lokalizacje są brakujące i z którego pliku.
  - `missingLocales`: zbiór wszystkich brakujących lokalizacji.
  - `missingRequiredLocales`: podzbiór ograniczony do `requiredLocales` (lub wszystkich lokalizacji, jeśli `requiredLocales` nie jest ustawione).

## Testowanie lokalizowanego UI (React / Next.js)

Renderuj komponenty w ramach providera Intlayer i sprawdzaj widoczną zawartość.

Przykład React (Testing Library):

```tsx
import { IntlayerProvider } from "react-intlayer";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

test("renderuje lokalizowany tytuł w języku angielskim", () => {
  render(
    <IntlayerProvider locale="en-US">
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText("Expected English title")).toBeInTheDocument();
});
```

Przykład Next.js (App Router): użyj wrappera frameworka:

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("renders localized heading in French", () => {
  render(
    <IntlayerClientProvider locale="fr-FR">
      <MyPage />
    </IntlayerClientProvider>
  );
  expect(
    screen.getByRole("heading", { name: "Titre attendu" })
  ).toBeInTheDocument();
});
```

Wskazówki:

- Gdy potrzebujesz surowych wartości tekstowych dla atrybutów (np. `aria-label`), uzyskaj dostęp do pola `.value` zwracanego przez `useIntlayer` w React.
- Przechowuj słowniki razem z komponentami, aby ułatwić testy jednostkowe i sprzątanie.

## Continuous Integration

Uruchom audyt CLI w CI. Przerywa zadanie, gdy brakuje wymaganych tłumaczeń.

`package.json`:

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

Alternatywa: Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

Przykład GitHub Actions:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx intlayer content test
```

Opcjonalnie: uruchom audyt CLI, aby uzyskać czytelne podsumowanie wraz z testami:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

## Rozwiązywanie problemów

- Upewnij się, że Twoja konfiguracja Intlayer definiuje `locales` oraz (opcjonalnie) `requiredLocales`.
- Jeśli Twoja aplikacja korzysta z dynamicznych lub zdalnych słowników, uruchamiaj testy w środowisku, gdzie słowniki są dostępne.
- W przypadku mieszanych monorepo, użyj `--base-dir`, aby wskazać CLI właściwy katalog główny aplikacji.

## Często Zadawane Pytania

<FAQ>

<Question title="Dlaczego `intlayer content test` przechodzi, gdy brakuje części tłumaczeń?">

Polecenie kończy się błędem tylko dla locales wymienionych w `requiredLocales`. Brakujące tłumaczenie w opcjonalnym locale nie zmienia kodu wyjścia. Jeśli nie ustawisz `requiredLocales`, Intlayer wymaga każdego locale z `locales`. Dodaj język do `requiredLocales` w [konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md), gdy musi być kompletny.

</Question>

<Question title="Jak testować komponent React w kilku językach z Vitest lub Jest?">

Sparametryzuj test przez `test.each` i przekaż do `IntlayerProvider` każde locale razem z oczekiwanym tekstem:

```tsx
test.each([
  ["en", "Welcome"],
  ["fr", "Bienvenue"],
])("renders the title in %s", (locale, title) => {
  render(
    <IntlayerProvider locale={locale}>
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText(title)).toBeInTheDocument();
});
```

</Question>

<Question title="Czy przed uruchomieniem testów w CI muszę zbudować słowniki Intlayer?">

Tak, dla testów komponentów: komponenty czytają zbudowane słowniki, a świeży checkout w CI może ich nie mieć. Uruchom `npx intlayer build` przed test runnerem. Dla samego audytu `npx intlayer content test --build` najpierw przebudowuje słowniki, więc sprawdza bieżącą treść. Zobacz [polecenie build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/build.md).

</Question>

</FAQ>

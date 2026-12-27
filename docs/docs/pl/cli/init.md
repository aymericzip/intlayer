---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: konfiguracja Intlayer w projekcie"
description: "Uruchom intlayer init, aby dodać Intlayer do istniejącego projektu: polecenie wykrywa framework lub obecną bibliotekę i18n, instaluje pakiety, zapisuje konfigurację i podłącza bundler."
keywords:
  - Inicjalizacja
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci tworzy pipeline'y GitLab CI, Bitbucket Pipelines i Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Zapisywanie reguł treści zamiast `compiler.output` i pluginów sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Dodano init editor. Dodano init database. Dodano init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Opis konfiguracji frameworków, wykrywania bibliotek i18n, pytań interaktywnych i init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init rejestruje też wtyczki lint / Prettier; dodano init ai; pliki .content są ignorowane w trasach TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init tylko instaluje pakiety i konfiguruje framework; osobne polecenie dla każdego kroku; --interactive kończy się błędem bez terminala"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Dodaj podpolecenie init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Dodano opcję --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Dodano polecenie init"
author: aymericzip
---

# Inicjalizacja Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` dodaje Intlayer do istniejącego projektu. Wykrywa Twój framework, menedżer pakietów i bibliotekę i18n, której już używasz, a następnie instaluje pakiety i zapisuje konfigurację za Ciebie. Po zakończeniu przejdź do przewodnika dla swojego frameworka, aby zadeklarować treści.

Cała reszta (tłumaczenie przez AI, workflowy CI, skille dla agentów, serwer MCP, narzędzia edytora, Studio, edytor wizualny, analityka, baza danych, infrastruktura) jest opcjonalna: wybierz ją z [checklisty `--interactive`](#tryb-interaktywny) albo uruchom [osobne podpolecenie](#konfiguracja-krok-po-kroku).

## Spis treści

<TOC/>

## Co robi to polecenie

Uruchomione w katalogu głównym projektu, `intlayer init`:

1. **Instaluje pakiety** dla Twojego stacku (np. `intlayer`, `react-intlayer`, `vite-intlayer`) i aktualizuje przestarzałe pakiety Intlayer.
2. **Tworzy plik konfiguracyjny**: `intlayer.config.ts` albo `intlayer.config.mjs` w projekcie JavaScript. Istniejący plik konfiguracyjny nigdy nie jest nadpisywany.
3. **Konfiguruje TypeScript**: dodaje typy Intlayer (`.intlayer/**/*.ts`) do każdego `tsconfig.json`.
4. **Aktualizuje `.gitignore`**: dodaje generowany folder `.intlayer` do istniejącego pliku (pomiń to flagą `--no-gitignore`).
5. **Podłącza Twój framework**, zobacz [tabelę poniżej](#konfiguracja-frameworka).
6. **Rejestruje pluginy do lintowania i formatowania**: jeśli projekt używa ESLint (9+) lub oxlint albo formatuje kod Prettierem, polecenie instaluje `eslint-plugin-intlayer` / `prettier-plugin-intlayer` i dodaje je do konfiguracji. Jeśli nie może bezpiecznie edytować konfiguracji, wyświetla snippet do wklejenia.

Wygenerowana konfiguracja deklaruje tylko angielski albo locale ze znalezionych plików JSON z komunikatami. Dodaj swoje w `internationalization.locales` ([dokumentacja konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)).

### Konfiguracja frameworka

| Framework                                                                           | Co zmienia `init`                                                                                                                                                                     |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                  | Opakowuje `next.config.ts` w `withIntlayer()`, tworzy `proxy.ts` (`middleware.ts` przed Next.js 16), przenosi strony do `app/[locale]` i opakowuje główny layout w `IntlayerProvider` |
| Next.js Pages Router                                                                | Opakowuje `next.config.ts` w `withIntlayer()`                                                                                                                                         |
| TanStack Start (React)                                                              | Dodaje `intlayer()` do `vite.config.ts`, ignoruje pliki `.content` w `routes/`, przenosi trasy do `{-$locale}` i opakowuje główny dokument w `IntlayerProvider`                       |
| Aplikacje Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Dodaje plugin `intlayer()` do `vite.config.ts`, a z TanStack Router ignoruje pliki `.content` w `routes/`                                                                             |
| Nuxt                                                                                | Dodaje moduł `nuxt-intlayer` do `nuxt.config.ts`                                                                                                                                      |
| Astro                                                                               | Dodaje integrację `intlayer()` do `astro.config.mjs`                                                                                                                                  |
| React Native / Expo                                                                 | Dodaje plugin Metro od Intlayer do `metro.config.js` albo tworzy ten plik                                                                                                             |
| Express, Fastify, Hono, Elysia, NestJS (na Express)                                 | Rejestruje middleware Intlayer w pliku wejściowym serwera                                                                                                                             |

- Strony i trasy trafiają pod segment locale tylko wtedy, gdy locale jest częścią URL ([routing](#opcje) `prefix-no-default` lub `prefix-all`).
- Kod, którego nie da się bezpiecznie przekształcić, pozostaje bez zmian: polecenie wyświetla, co dodać ręcznie.
- `--no-framework-setup` pomija konfigurację projektu: plik konfiguracyjny, `tsconfig.json`, `.gitignore` i pliki frameworka.

### Migracja z innej biblioteki i18n

Jeśli projekt już używa biblioteki i18n (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` podłącza Intlayer za nią:

- instaluje odpowiedni adapter kompatybilności `@intlayer/*`
- przenosi oryginalną bibliotekę do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` ze znalezionymi locale i [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na Twoje pliki komunikatów, na przykład `{ format: 'next-intl' }`
- dodaje plugin adaptera do `vite.config.ts`, `astro.config.mjs`, `next.config.ts` lub `nuxt.config.ts`
- nie zmienia Twoich tras, providerów ani layoutów

Twoje wywołania tłumaczeń działają tak jak dotąd. Zobacz [przewodnik migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration.md) dla każdej biblioteki.

## Tryb interaktywny

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) pozwala wybrać, co skonfigurować:

1. **Checklistę kroków konfiguracji**, zaznaczonych domyślnie z wyjątkiem GitHub App, rozszerzenia Chrome, edytora wizualnego, analityki, bazy danych i infrastruktury (lint i Prettier tylko wtedy, gdy projekt już ich używa):
   - **Codebase**: pakiety, konfiguracja projektu, tłumaczenie przez AI, pipeline'y CI, GitHub App
   - **DevTools**: rozszerzenie VS Code, reguły lintera, plugin Prettier, rozszerzenie Chrome
   - **Asystent kodowania**: skille AI, serwer MCP, LSP edytora
   - **Studio**: logowanie do Studio, lokalny edytor wizualny, analityka, baza danych, repozytorium git, infrastruktura (aplikacja desktopowa lub self-hosting)
2. **Routing według locale** dla aplikacji webowych, jak z `--routing`.
3. **Sposób deklarowania treści**, jak z `--content`: układ, jego format oraz, dla katalogów JSON, składnię komunikatów.

Pytania o routing i treści są pomijane, gdy wykryta zostanie istniejąca biblioteka i18n, ponieważ zachowuje ona własny routing i katalogi.

`--interactive` wymaga terminala. Bez niego (agent AI, job CI) polecenie kończy się błędem i wyświetla listę [podpoleceń](#konfiguracja-krok-po-kroku) do uruchomienia zamiast niego.

## Opcje

- `--project-root [projectRoot]`: katalog główny projektu. Domyślnie najbliższy folder z `package.json`, zaczynając od katalogu roboczego.
- `-i, --interactive`: wybierz kroki konfiguracji z checklisty, zobacz [Tryb interaktywny](#tryb-interaktywny).
- `--routing <routing>`: jak locale pojawia się w Twoich URL:
  - `prefix-no-default` (domyślnie): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, locale pochodzi z cookie lub nagłówka
  - `search-params`: `/about?locale=fr`
  - `none`: bez proxy i bez segmentu locale, samodzielnie obsługujesz locale
- `--content <layout>`: jak deklarujesz treści:
  - `multilingual`: `{fileName}.content.{ts,json}` obok komponentu, wszystkie locale w jednym pliku (domyślne dla `ts`, reguła treści dla `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` obok komponentu (dodaje regułę treści)
  - `centralized`: jeden plik `/locales/{locale}.{json,po}` na locale (dodaje regułę treści)
  - `namespaces`: pliki `/locales/{locale}/{namespace}.{json,po}` (dodaje regułę treści)
- `--content-format <format>`: razem z `--content`. `ts` lub `json` dla `multilingual` / `per-locale`, `json` lub `po` dla `centralized` / `namespaces`. Domyślnie pierwsza wartość.
- `--message-format <format>`: z `--content centralized` lub `namespaces` w JSON. Składnia komunikatów w plikach, zapisywana w `format` reguły: `icu` (domyślnie), `i18next`, `vue-i18n` lub `intlayer`.
- `--no-gitignore`: nie dodawaj `.intlayer` do `.gitignore`.
- `--no-framework-setup`: pomiń konfigurację projektu.
- `--no-eslint`: nie włączaj reguł lintera Intlayer.
- `--no-prettier`: nie dodawaj pluginu Prettier od Intlayer.
- `--no-github-actions`: razem z `--interactive` nigdy nie generuj pipeline'ów CI, nawet jeśli są zaznaczone.

## Konfiguracja krok po kroku

Każdy krok checklisty `--interactive` ma własne podpolecenie. Nie zadają one pytań, gdy wartości są przekazane jako flagi, więc można je bezpiecznie uruchamiać z agenta AI lub joba CI (`studio` i `repository` nadal czekają na przeglądarkę).

| Polecenie                                                                      | Co konfiguruje                                                                                                                                                                                       |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Instaluje brakujące pakiety Intlayer i aktualizuje przestarzałe                                                                                                                                      |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Plik konfiguracyjny, TypeScript, `.gitignore` i [konfigurację frameworka](#konfiguracja-frameworka)                                                                                                  |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Instaluje SDK dostawcy AI, wyświetla listę jego modeli i zapisuje klucz API w `.env`                                                                                                                 |
| `intlayer init ci [--provider <provider>]`                                     | Pipeline'y `fill` i `test` dla `github`, `gitlab`, `bitbucket` lub `codeberg`. Domyślnie host Twojego remote'a `origin`                                                                              |
| `intlayer init github-app`                                                     | Otwiera stronę instalacji [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/github_app.md), która dodaje te same pipeline'y w pull requeście. Tylko dla repozytoriów GitHub |
| `intlayer init vscode-extension`                                               | Rekomenduje rozszerzenie Intlayer w `.vscode/extensions.json`                                                                                                                                        |
| `intlayer init lsp`                                                            | Serwer językowy Intlayer w `.vscode/settings.json`                                                                                                                                                   |
| `intlayer init eslint`                                                         | Reguły lintera Intlayer (ESLint / oxlint), gdy projekt już używa lintera                                                                                                                             |
| `intlayer init prettier`                                                       | Plugin Prettier od Intlayer, gdy projekt już formatuje kod Prettierem                                                                                                                                |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | Dokumentację Intlayer jako skille dla agentów AI                                                                                                                                                     |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Serwer MCP Intlayer                                                                                                                                                                                  |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Otwiera stronę rozszerzenia przeglądarki Intlayer w sklepie                                                                                                                                          |
| `intlayer init studio`                                                         | Loguje do Intlayer Studio przez przeglądarkę i zapisuje dane logowania w `.env`                                                                                                                      |
| `intlayer init editor`                                                         | Instaluje `intlayer-editor` jako zależność deweloperską i włącza edytor w konfiguracji                                                                                                               |
| `intlayer init analytics`                                                      | Instaluje `@intlayer/analytics`, aby śledzić, które treści są wyświetlane, i prowadzić na nich testy A/B                                                                                             |
| `intlayer init database`                                                       | Instaluje `@intlayer/db` i `zod`, aby przechowywać dane aplikacji w wielojęzycznych tabelach                                                                                                         |
| `intlayer init repository`                                                     | Łączy Twoje repozytorium git z projektem Studio i ustawia jego konfigurację builda, przez przeglądarkę                                                                                               |
| `intlayer init infra --mode <desktop/docker/compose>`                          | Aplikację desktopową lub stack self-hosted                                                                                                                                                           |

### Z agenta AI lub joba CI

Powłoka agenta AI nie ma terminala, więc nie może odpowiadać na pytania. Użyj domyślnego polecenia, a potem potrzebnych podpoleceń:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Bez terminala:

- `init skills` instaluje skille pasujące do Twojego stacku, chyba że ustawiono `--skills` (np. `--skills Usage Content React`).
- `init skills` i `init mcp` używają wykrytej platformy AI (Claude Code, Cursor, VS Code, Windsurf, …), chyba że ustawiono `--platform`, i kończą się błędem z listą platform, gdy żadna nie zostanie wykryta.
- `init mcp` używa transportu `stdio`, chyba że ustawiono `--transport`.
- `init infra` wymaga `--mode`, a `init extension` tylko wyświetla linki do sklepów, chyba że ustawiono `--browser`.

Serwer MCP jest zawsze konfigurowany w projekcie (dla Claude Code w `.mcp.json`).

## Przykłady

```bash
# Dodaj locale jako prefiks każdego URL
npx intlayer init --routing prefix-all

# Jeden plik .content.ts na komponent, ze wszystkimi locale
npx intlayer init --content multilingual --content-format ts

# Scentralizowane katalogi JSON w składni i18next
npx intlayer init --content centralized --message-format i18next

# Pakiet w monorepo
npx intlayer init --project-root ./apps/web

# Pozostaw .gitignore bez zmian
npx intlayer init --no-gitignore
```

### Konfiguracja infrastruktury (aplikacja desktopowa lub self-hosting)

```bash
npx intlayer init infra
```

Pyta, jak chcesz uruchamiać Intlayer, a następnie pobiera i uruchamia hostowany instalator (`https://intlayer.org/install.sh` lub `install.ps1` w Windows):

- **Aplikacja desktopowa**: instaluje natywny dashboard na Twoim komputerze, połączony z Intlayer Cloud.
- **Docker all-in-one**: dashboard + API + MongoDB + Redis + MinIO w jednym kontenerze.
- **Docker Compose**: jeden kontener na usługę, do skalowalnego self-hostingu.

Pomiń menu flagą `--mode`:

```bash
npx intlayer init infra --mode compose
```

Ustawienia instalatora opisuje [dokumentacja `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/infra.md), a to, co konfiguruje każdy tryb, [przewodnik self-hostingu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

## Przykładowy wynik

W projekcie Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Często Zadawane Pytania

<FAQ>

<Question title="Jak dodać i18n do istniejącego projektu Next.js, Vite lub Nuxt?">

Uruchom `npx intlayer init` w katalogu głównym projektu. Polecenie wykrywa framework i menedżer pakietów, instaluje pakiety, tworzy `intlayer.config.ts`, aktualizuje `tsconfig.json` i `.gitignore` oraz podłącza bundler lub moduł. Następnie dodaj języki do `internationalization.locales` i zadeklaruj treść. Kodu, którego nie da się bezpiecznie zmienić, nie rusza, a instrukcje wypisuje w konsoli.

</Question>

<Question title="Czy dwukrotne uruchomienie intlayer init jest bezpieczne?">

Tak. Polecenie jest idempotentne: drugie uruchomienie pomija to, co już skonfigurowane, i nigdy nie nadpisuje istniejącego pliku konfiguracyjnego. Aktualizuje natomiast przestarzałe pakiety Intlayer. Jeśli chcesz zainstalować pakiety bez zmian w plikach konfiguracyjnych, `tsconfig.json`, `.gitignore` i plikach frameworka, przekaż `--no-framework-setup`.

</Question>

<Question title="Dlaczego intlayer init --interactive nie działa w CI lub w agencie AI?">

Lista wyboru `--interactive` potrzebuje terminala, aby odczytać odpowiedzi, a joby CI i powłoki agentów go nie mają. Uruchom `npx intlayer init` bez tej flagi, a potem dodaj potrzebne kroki ich podpoleceniami, takimi jak `intlayer init ci` lub `intlayer init mcp --platform Claude`. O wartości przekazane jako flagi nigdy nie pytamy.

</Question>

</FAQ>

## Uwagi

- Polecenie jest idempotentne: można je bezpiecznie uruchomić ponownie, pomija to, co już jest skonfigurowane.
- Istniejący plik konfiguracyjny nigdy nie jest nadpisywany.
- Pliki `tsconfig.json` bez tablicy `include` (konfiguracje typu solution z references) są pomijane.
- Polecenie kończy się błędem, gdy w katalogu głównym projektu nie ma `package.json`.

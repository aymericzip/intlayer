---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: pobieranie i wysyłanie konfiguracji"
description: "Wyświetl rozwiązaną konfigurację za pomocą CLI Intlayer i wyślij ją do Intlayer Studio, aby panel i projekt pozostały zsynchronizowane."
keywords:
  - Konfiguracja
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Udokumentowanie `system.dir`, który zastępuje foldery `system`. Konwersja `codeDir` i `excludedPath` na pola `code` i `exclude` reguł treści w `configuration migrate`. Konwersja `content`, `compiler`, `dictionary.fill` i pluginów sync na reguły treści w `configuration migrate` oraz dodanie `configuration explain`. Dodano polecenie `configuration migrate`"
author: aymericzip
---

# Zarządzanie konfiguracją

## Pobierz konfigurację

Polecenie `configuration get` wyświetla rozwiązaną konfigurację Intlayer, w tym ustawienia lokalizacji. Użyj go, aby sprawdzić swoją konfigurację.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Alias:

- `npx intlayer config get`
- `npx intlayer conf get`

## Argumenty:

- **`--env`**: Określ środowisko (np. `development`, `production`).
- **`--env-file`**: Podaj niestandardowy plik środowiskowy do załadowania zmiennych.
- **`--base-dir`**: Określ katalog bazowy projektu.
- **`--verbose`**: Włącz szczegółowe logowanie w celu debugowania. (domyślnie true przy użyciu CLI)
- **`--no-cache`**: Wyłącz pamięć podręczną.
- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

## Prześlij konfigurację

Polecenie `configuration push` przesyła Twoją konfigurację do Intlayer Studio i edytora, a także feature flags i tabele bazy danych, jeśli istnieją. Jest wymagane, aby korzystać z zewnętrznych słowników w Intlayer Visual Editor.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Alias:

- `npx intlayer config push`
- `npx intlayer conf push`

## Argumenty:

- **`--env`**: Określ środowisko (np. `development`, `production`). Z `--env staging` konfiguracja jest zapisywana tylko w [środowisku](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging`. Domyślnie aktualizowany jest sam projekt.
- **`--env-file`**: Podaj niestandardowy plik środowiskowy do ładowania zmiennych.
- **`--base-dir`**: Określ katalog bazowy projektu.
- **`--verbose`**: Włącz szczegółowe logowanie w celu debugowania. (domyślnie true przy użyciu CLI)
- **`--no-cache`**: Wyłącz pamięć podręczną.
- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: Wypisuje zmiany w tabelach bazy danych bez ich stosowania. Konfiguracja i feature flags nie są przesyłane.
- **`--force`**: Stosuje niezgodne zmiany tabel. Rekordy niespełniające nowego schematu są oznaczane jako nieprawidłowe.

Po przesłaniu projekt jest połączony z Intlayer Studio, a Twoje zespoły mogą zarządzać jego słownikami.

## Migracja konfiguracji

Polecenie `configuration migrate` przenosi klucze v9 z pliku konfiguracyjnego na ich miejsce w v10. Edytuje plik na miejscu i zachowuje każdą wartość tak, jak została zapisana, łącznie z odwołaniami do `process.env` i komentarzami. Odczytuje pliki TypeScript, JavaScript i JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`) i migruje też pliki workspace'ów w projekcie.

Przy aktualizacji z v9 uruchom zamiast tego `npx intlayer@latest upgrade`: aktualizuje pakiety, a następnie wykonuje tę migrację.

- Migracja zmienia nazwę `cms` na `studio` i `liveSync` na `liveContent`. Jeśli istnieją obie sekcje, zostawia je bez zmian, aby można je było połączyć ręcznie.
- `build.outputFormat` trafia do `system`. `codeDir` i `excludedPath`, w `content`, `build` lub `system`, stają się polami `code` i `exclude` reguł treści: tylko katalogi kodu spoza projektu stają się regułami, pozostałe są pomijane, ponieważ projekt jest zawsze odczytywany.
- Foldery `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) stają się `system.dir`, gdy mają wspólny folder nadrzędny, i są usuwane, gdy mają wartość domyślną.
- Klucze `editor` trafiają do `auth`, `studio` i `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` i `dictionary.fill` stają się [regułami treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md). `watch` i `formatCommand` trafiają do `build`.
- Pluginy `syncJSON`, `syncPO`, `loadJSON` i `loadPO` stają się regułami treści, ich importy są usuwane, a pakiety do odinstalowania są wypisywane. `format: 'icu'` staje się `next-intl`, `react-intl` lub `lingui`, gdy zainstalowany jest tylko jeden z nich.
- To, czego nie da się przekonwertować, na przykład `contentDir` obliczany w czasie działania, pozostaje na miejscu i jest zgłaszane wraz z przyczyną.

Konfiguracja bez `content` go nie dostaje: domyślnie odczytywane są wszystkie pliki `.content.*`. Ponowne uruchomienie polecenia niczego nie zmienia.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Alias:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Argumenty:

- **`--file`**: Plik konfiguracyjny do migracji, względem katalogu bazowego, na przykład preset (domyślnie: plik konfiguracyjny projektu i jego workspace'ów).
- **`--dry-run`**: Wypisuje zmiany bez zapisywania pliku.
- **`--base-dir`**: Określ katalog bazowy projektu.

## Wyjaśnianie pliku

Polecenie `configuration explain` pokazuje, która [reguła treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) dotyczy komponentu lub pliku treści, które reguły zostały odrzucone i dlaczego oraz dokąd trafia jego treść. Reguły są wybierane według precyzji, a nie kolejności: użyj go, gdy dwie reguły się pokrywają.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Dla pliku komunikatów wypisuje jego regułę, składnię komunikatów oraz to, czy każdy klucz najwyższego poziomu jest słownikiem.

## Argumenty:

- **`<file>`**: Komponent lub plik treści, względem katalogu bazowego.
- **`--base-dir`**: Określ katalog bazowy projektu.

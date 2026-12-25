---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: logowanie do Studio"
description: Dowiedz się, jak użyć polecenia login w Intlayer CLI, aby uwierzytelnić się w Intlayer Studio i uzyskać dane dostępowe.
keywords:
  - CLI
  - Login
  - Authentication
  - Studio
  - Intlayer
  - Credentials
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Polecenie logowania Intlayer CLI

## Opis

Polecenie `login` uwierzytelnia CLI w Intlayer Studio. Otwiera domyślną przeglądarkę, w której generujesz 2-godzinny token sesji lub wybierasz klucz dostępu (Client ID i Client Secret).

## Użycie

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

lub

```bash
intlayer login [options]
```

## Opcje

### `--studio-url <url>`

Określa URL Intlayer Studio, z którym należy się połączyć w celu uwierzytelnienia.

- **Typ**: `string`
- **Domyślnie**: Wartość skonfigurowana w `studio.url` lub `https://studio.intlayer.org`
- **Przykład**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Opcje konfiguracyjne

Możesz również użyć ogólnych opcji konfiguracyjnych:

- `--env-file <path>`: Ścieżka do pliku środowiskowego
- `-e, --env <env>`: Środowisko wykonawcze
- `--base-dir <dir>`: Katalog główny projektu
- `--verbose`: Włącz szczegółowe wyjście (domyślnie: true)
- `--prefix <prefix>`: Prefiks dla logów

## Jak to działa

1. **Uruchomienie lokalnego serwera**: Polecenie uruchamia lokalny serwer HTTP na losowym porcie, aby odebrać dane dostępowe od Studio
2. **Otwieranie przeglądarki**: Polecenie automatycznie otworzy domyślną przeglądarkę do adresu logowania Studio
3. **Uwierzytelnianie**: Zaloguj się na konto Intlayer, wybierz organizację i projekt, a następnie 2-godzinny token sesji lub klucz dostępu
4. **Odbiór poświadczeń**: Serwer lokalny otrzymuje Twój wybór od Studio. Token sesji jest zapisywany w `.intlayer/tmp/cli-session.json` do czasu wygaśnięcia
5. **Instrukcje**: Przy kluczu dostępu terminal i strona w przeglądarce pokazują, co dodać do projektu

## Wyjście

Przy tokenie sesji polecenie wypisuje datę jego wygaśnięcia. Przy kluczu dostępu wyświetla:

1. **Otrzymane poświadczenia** (Client ID i Client Secret)
2. **Instrukcje dla pliku `.env`**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Instrukcje dla pliku konfiguracyjnego Intlayer**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
}
```

## Bezpieczeństwo klucza dostępu

**Klucz dostępu** to para `clientId` / `clientSecret`, której każde polecenie wymagające uwierzytelnienia (`push`, `pull`, `fill`, `configuration push`, `live`, …) używa do autentykacji. Tworzysz go lub wybierasz podczas `intlayer login`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` to poświadczenie po stronie serwera.** Przyznaje pełny dostęp do API na poziomie projektu, czytanie i pisanie słowników, projektu i organizacji. Przechowuj go w `.env` (ignorowany przez git) lub w magazynie wpisów tajnych CI, nigdy nie umieszczaj go w pliku konfiguracyjnym.

Intlayer wymusza to zamiast tylko tego dokumentować:

- `clientSecret` jest **usuwany z konfiguracji, którą bundler wstawia inline**, więc nie może dotrzeć do bundle'a przeglądarki niezależnie od używanej integracji frameworka. Jest odczytywany tylko po stronie serwera, w czasie wykonania, ze środowiska.
- `clientId` jest inny: to **publiczny** klucz projektu, bezpieczny do wysyłki i używany przez [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md#configuration) do uzyskania krótkotrwałego tokenu tylko do pozyskiwania danych.

Zakomentowanie `clientId` wystarczy, aby wyłączyć każde zachowanie wymagające uwierzytelnienia (pobieranie słowników zdalnych, dostęp do Studio, analizę) nawet gdy zmienne środowiskowe są jeszcze zdefiniowane.

W przypadku potoków CI preferuj flagę `--ci`, która wstrzykuje poświadczenia na czas pojedynczego uruchomienia zamiast ich utrwalania.

## Ręczna konfiguracja

Jeśli przeglądarka nie otworzy się automatycznie, możesz ręcznie odwiedzić URL wyświetlony w terminalu.

## Przykłady

### Logowanie z niestandardowym URL Studio

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Logowanie z określonym plikiem środowiskowym

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Logowanie w trybie verbose

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Rozwiązywanie problemów

### Przeglądarka się nie otwiera

Jeśli przeglądarka nie otworzy się automatycznie, skopiuj URL wyświetlony w terminalu i otwórz go ręcznie w przeglądarce.

### Problemy z połączeniem

Jeśli wystąpią problemy z połączeniem, sprawdź:

1. Czy adres URL Studio jest poprawny
2. Czy połączenie internetowe działa poprawnie
3. Czy żadne zapory sieciowe (firewalle) nie blokują połączenia

### Nie otrzymano poświadczeń

Jeśli poświadczenia nie zostały otrzymane:

1. Upewnij się, że zakończyłeś proces uwierzytelniania w przeglądarce
2. Sprawdź, czy lokalny port nie jest zablokowany
3. Spróbuj ponownie uruchomić polecenie

## Następne kroki

Po zakończeniu logowania:

1. Dodaj poświadczenia do pliku `.env`
2. Skonfiguruj plik `intlayer.config.*`, używając tych poświadczeń
3. Użyj poleceń CLI do zarządzania słownikami:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)

## Zobacz także

- [Dokumentacja CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Konfiguracja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

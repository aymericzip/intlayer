---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Dokumentacja pakietu @intlayer/cli"
description: Narzędzie CLI dla Intlayer, udostępniające polecenia do budowania i audytu słowników.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "Usunięto `intlayer-cli`, CLI jest dostarczane w `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Ujednolicona dokumentacja dla wszystkich eksportów"
author: aymericzip
---

# Pakiet @intlayer/cli

Pakiet `@intlayer/cli` dostarcza zestaw poleceń do zarządzania słownikami Intlayer i konfiguracją.

## Instalacja

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> Jeśli pakiet `intlayer` jest już zainstalowany, CLI jest instalowane automatycznie. Możesz pominąć ten krok.

## Eksporty

### Polecenia CLI (Funkcje)

Pakiet eksportuje funkcje, które napędzają polecenia CLI, umożliwiając wywoływanie operacji Intlayer programowo.

Import:

```tsx
import { build } from "@intlayer/cli";
```

| Funkcja                   | Opis                                                       |
| ------------------------- | ---------------------------------------------------------- |
| `build`                   | Buduje słowniki Intlayer.                                  |
| `liveSync`                | Synchronizuje słowniki w czasie rzeczywistym.              |
| `pull`                    | Pobiera słowniki z zdalnego źródła.                        |
| `push`                    | Wysyła słowniki do zdalnego źródła.                        |
| `testMissingTranslations` | Uruchamia testy na słownikach.                             |
| `fill`                    | Uzupełnia słowniki brakującymi tłumaczeniami za pomocą AI. |
| `reviewDoc`               | Przegląda dokumentację pod kątem internacjonalizacji.      |
| `translateDoc`            | Tłumaczy dokumentację z użyciem AI.                        |

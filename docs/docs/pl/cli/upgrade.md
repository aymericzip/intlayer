---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Aktualizacja pakietów Intlayer
description: Dowiedz się, jak używać polecenia upgrade w Intlayer CLI, aby zaktualizować wszystkie pakiety Intlayer w projekcie lub monorepo oraz zmigrować jego konfigurację i pliki treści.
keywords:
  - CLI
  - Upgrade
  - Aktualizacja
  - Pakiety
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Usunięcie przestarzałych pakietów Intlayer. Konwersja plików deklaracji treści do składni `$`. Migracja plików konfiguracyjnych do v10. Usunięcie pluginów sync przekonwertowanych na reguły treści. Odświeżenie zainstalowanych skilli Intlayer"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Instalacja i rejestracja wtyczek lint / Prettier, odświeżenie wpisów serwera MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Dodaj polecenie upgrade"
author: aymericzip
---

# Aktualizacja pakietów Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

Polecenie `upgrade` wypisuje pakiety Intlayer zadeklarowane w każdym `package.json` projektu, łącznie z workspace'ami monorepo, i aktualizuje je do najnowszej opublikowanej wersji: integracje z frameworkami, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` i wszystkie inne pakiety `@intlayer/*`. Następnie migruje pliki konfiguracyjne i pliki deklaracji treści oraz aktualizuje otaczające je narzędzia.

> **Aktualizujesz z v9 do v10?** Uruchom `npx intlayer@latest upgrade`. Bez `@latest` uruchamia się zainstalowane CLI v9, które nie migruje ani konfiguracji, ani plików treści. Zobacz [notatki migracyjne v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/releases/v10.md#migracja-jednym-poleceniem).

## Argumenty:

- `--project-root [projectRoot]` - Opcjonalne. Katalog główny projektu. Domyślnie polecenie rozpoczyna wyszukiwanie od najbliższego pliku `package.json` powyżej bieżącego katalogu roboczego.
- `--dry-run` - Opcjonalne. Wypisuje pakiety z ich wersją docelową, klucze konfiguracji i pliki treści do migracji oraz nieaktualne skille Intlayer, bez modyfikowania żadnego pliku.
- `--tag <tag>` - Opcjonalne. npm dist-tag, do którego ma nastąpić aktualizacja (np. `canary`). Wartość domyślna to `latest`.
- `--no-eslint` - Opcjonalne. Nie instaluje ani nie rejestruje reguł lint Intlayer.
- `--no-prettier` - Opcjonalne. Nie instaluje ani nie rejestruje wtyczki Prettier Intlayer.

## Jak to działa:

1. **Wyświetla listę pakietów Intlayer** - Skanuje każdy plik `package.json` w projekcie (pomijając `node_modules` oraz katalogi wyjściowe kompilacji) w poszukiwaniu zależności i devDependencies `intlayer`, `@intlayer/*`, `*-intlayer` oraz `intlayer-*`.
2. **Pobiera wersję docelową** - Odczytuje wersję wybranego dist-tagu (domyślnie `latest`) dla każdego pakietu z rejestru npm.
3. **Przepisuje zakresy wersji** - Aktualizuje każdy przestarzały zakres bezpośrednio w pliku, zachowując jego operator (`^`, `~` lub brak) oraz wcięcia pliku. Dist-tag (`latest`, `canary`) jest zastępowany zakresem z `^`: dla tagu npm zachowuje każdą już zainstalowaną lub zapisaną w cache wersję, więc poprzednie pakiety mogłyby zostać na Twoim CI. Pakiety, które nie są już częścią Intlayer, takie jak `@intlayer/dictionaries-entry`, `@intlayer/chokidar` czy `intlayer-cli`, są usuwane z `package.json`: `intlayer` dostarcza już to, co one zapewniały.
4. **Instaluje jednorazowo** - Uruchamia pojedynczą instalację z poziomu katalogu głównego obszaru roboczego (najbliższy katalog z plikiem blokady), używając menedżera pakietów, do którego należy plik blokady:

| Plik blokady (Lock file)           | Polecenie      |
| ---------------------------------- | -------------- |
| `bun.lock` / `bun.lockb`           | `bun install`  |
| `pnpm-lock.yaml`                   | `pnpm install` |
| `yarn.lock`                        | `yarn install` |
| `package-lock.json` lub brak pliku | `npm install`  |

Jeśli nie ma pliku blokady, przed powrotem do npm używane jest pole `packageManager` z pliku `package.json` (na przykład `"bun@1.2.0"`).

Zakresy, które nie wskazują na rejestr, takie jak `workspace:*`, `file:`, `link:`, `catalog:` lub adresy URL git, nigdy nie są modyfikowane.

5. **Pliki konfiguracyjne** - Migruje plik `intlayer.config.*` lub `.intlayerrc` projektu i każdego workspace'u do aktualnych kluczy, tak jak [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/configuration.md#migracja-konfiguracji). Gdy wszystkie pluginy `syncJSON`, `loadJSON`, `syncPO` lub `loadPO` zostaną przekonwertowane na reguły treści, `@intlayer/sync-json-plugin` lub `@intlayer/sync-po-plugin` jest usuwany z `package.json`, a instalacja uruchamia się ponownie. Pakiet zostaje, jeśli inny plik projektu nadal o nim wspomina.
6. **Deklaracje treści** - Konwertuje węzły treści każdego pliku `.json`, `.jsonc`, `.json5`, `.yaml` i `.yml` w projekcie (zarówno deklaracji `.content.*`, jak i źródeł reguł treści) z formy v9 z `nodeType` do [składni `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/releases/v10.md#wezły-tresci-uzywaja-składni-z-dolarem): `{ "nodeType": "translation", "translation": { … } }` staje się `{ "$t": { … } }`. Komentarze i kolejność kluczy są zachowywane. Plik, w którym nie da się tego zrobić, jest generowany od nowa z jego danych, z ostrzeżeniem. Obiekty z `nodeType` napisane ręcznie w pliku `.content.ts` lub `.content.js` są wypisywane z plikiem i linią, ale nie są przepisywane: zastąp je odpowiednią funkcją (`t()`, `enu()`…). Pliki, które już używają składni `$`, pozostają bez zmian.
7. **Pluginy lint i Prettier** - Gdy projekt używa ESLint / oxlint do lintowania lub Prettier do formatowania, instaluje brakujące `eslint-plugin-intlayer` / `prettier-plugin-intlayer` i je rejestruje: `...intlayer.configs.recommended` w flat config ESLint, reguły w `.oxlintrc.json` i plugin w konfiguracji Prettier (JSON, YAML, JavaScript lub TypeScript). Dla konfiguracji, której kształtu nie da się bezpiecznie edytować, wyświetla snippet do wklejenia.
8. **Serwer MCP** - Kieruje wpisy stdio Intlayer MCP w projekcie (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) na `@intlayer/mcp@<tag>`, aby `npx` uruchamiał zaktualizowany serwer zamiast kopii z cache.
9. **Skille** - Wyszukuje skille Intlayer (`intlayer-usage`, `intlayer-react`…) zainstalowane przez [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md) w folderze każdego narzędzia AI (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), łącznie z obszarami roboczymi. Pliki różniące się od bieżącej wersji, w tym referencje do dokumentacji, są nadpisywane, więc wprowadzone w nich zmiany zostają zastąpione. Żaden nowy skill nie jest dodawany, a pozostałe skille pozostają bez zmian.

## Przykłady:

### Wyświetl dostępne aktualizacje bez ich stosowania:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Zaktualizuj do wersji canary:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Przykładowe dane wyjściowe:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Uwagi:

- Uruchom polecenie z poziomu katalogu głównego repozytorium, aby zaktualizować każdy obszar roboczy. Uruchom je z poziomu danego obszaru roboczego, aby zaktualizować tylko ten obszar roboczy.
- Jeśli Twój własny kod importuje przestarzały pakiet bezpośrednio, zaktualizuj ten import: pakiet jest usuwany bez sprawdzania Twoich plików źródłowych.
- Pakiety, których wersji nie można pobrać (pakiet prywatny lub nieopublikowany), są wymieniane na liście i pozostawiane bez zmian. Jeśli nie można pobrać żadnej (tryb offline, proxy, nieznany dist-tag), polecenie zatrzymuje się przed zapisaniem jakiegokolwiek pliku.
- Skille pochodzą z wersji CLI, którą uruchamiasz. Użyj `npx intlayer@latest upgrade`, aby uzyskać najnowsze.
- Jeśli instalacja się nie powiedzie, zaktualizowane zakresy zostaną zachowane w `package.json`. Uruchom polecenie instalacji menedżera pakietów ręcznie.

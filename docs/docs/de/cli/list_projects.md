---
createdAt: 2025-12-30
updatedAt: 2026-12-25
priority: 5
title: "intlayer projects list: Intlayer-Projekte finden"
description: Erfahre, wie du alle Intlayer-Projekte in einem Verzeichnis oder Git-Repository auflistest.
keywords:
  - List
  - Projects
  - CLI
  - Intlayer
  - Git
slugs:
  - doc
  - concept
  - cli
  - list-projects
history:
  - version: 7.5.12
    date: 2026-01-06
    changes: "Absolute Ausgabeoption zum Befehl list projects hinzufügen"
author: aymericzip
---

# Intlayer-Projekte auflisten

```bash packageManager="npm"
npx intlayer projects list
```

```bash packageManager="yarn"
yarn intlayer projects list
```

```bash packageManager="pnpm"
pnpm intlayer projects list
```

```bash packageManager="bun"
bun x intlayer projects list
```

Listet jedes Verzeichnis mit einer Intlayer-Konfigurationsdatei auf, in einem Monorepo, Workspace oder Git-Repository.

## Aliase:

- `npx intlayer projects-list`
- `npx intlayer pl`

## Argumente:

- **`--base-dir [path]`**: Gibt das Basisverzeichnis an, in dem gesucht werden soll. Standard ist das aktuelle Arbeitsverzeichnis.

  > Beispiel: `npx intlayer projects list --base-dir /path/to/workspace`

- **`--git-root`**: Suche vom Git-Root-Verzeichnis aus statt vom Basisverzeichnis. Das ist nützlich, um alle Intlayer-Projekte in einem Monorepo oder Git-Repository zu finden.

  > Beispiel: `npx intlayer projects list --git-root`

- **`--json`**: Gibt die Ergebnisse als JSON statt als formatierten Text aus. Nützlich für Skripte und programmatischen Zugriff.

  > Beispiel: `npx intlayer projects list --json`

- **`--absolute`**: Gibt mit `--json` absolute statt relative Pfade aus. Nur bei `projects-list` / `pl` verfügbar.

  > Beispiel: `npx intlayer projects-list --json --absolute`

## Funktionsweise:

Der Befehl durchsucht das angegebene Verzeichnis (oder das Git-Root, wenn `--git-root` verwendet wird) nach Intlayer-Konfigurationsdateien. Es wird nach den folgenden Konfigurationsdateinamensmustern gesucht:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

Jedes Verzeichnis, das eine dieser Dateien enthält, gilt als Intlayer-Projekt und wird in der Ausgabe aufgeführt.

## Beispiele:

### Projekte im aktuellen Verzeichnis auflisten:

```bash packageManager="npm"
npx intlayer projects list
```

```bash packageManager="yarn"
yarn intlayer projects list
```

```bash packageManager="pnpm"
pnpm intlayer projects list
```

```bash packageManager="bun"
bun x intlayer projects list
```

### Projekte in einem bestimmten Verzeichnis auflisten:

```bash packageManager="npm"
npx intlayer projects list --base-dir ./packages
```

```bash packageManager="yarn"
yarn intlayer projects list --base-dir ./packages
```

```bash packageManager="pnpm"
pnpm intlayer projects list --base-dir ./packages
```

```bash packageManager="bun"
bun x intlayer projects list --base-dir ./packages
```

### Alle Projekte im Git-Repository auflisten:

```bash packageManager="npm"
npx intlayer projects list --git-root
```

```bash packageManager="yarn"
yarn intlayer projects list --git-root
```

```bash packageManager="pnpm"
pnpm intlayer projects list --git-root
```

```bash packageManager="bun"
bun x intlayer projects list --git-root
```

### Verwendung des Kurzbefehls (Alias):

```bash packageManager="npm"
npx intlayer pl --git-root
```

```bash packageManager="yarn"
yarn intlayer pl --git-root
```

```bash packageManager="pnpm"
pnpm intlayer pl --git-root
```

```bash packageManager="bun"
bun x intlayer pl --git-root
```

### Ausgabe als JSON:

```bash packageManager="npm"
npx intlayer projects list --json
```

```bash packageManager="yarn"
yarn intlayer projects list --json
```

```bash packageManager="pnpm"
pnpm intlayer projects list --json
```

```bash packageManager="bun"
bun x intlayer projects list --json
```

## Beispielausgabe:

### Formatierte Ausgabe:

```bash
$ npx intlayer projects list --git-root

Found 3 Intlayer project(s):

  - /Users/user/workspace/packages/app
  - /Users/user/workspace/packages/admin
  - /Users/user/workspace/packages/shared
```

### JSON-Ausgabe:

```bash
$ npx intlayer projects list --json

["packages/admin","packages/app","packages/shared"]
```

## Anwendungsfälle:

- **Monorepo-Management**: Entdecke alle Intlayer-Projekte in einer Monorepo-Struktur
- **Projekterkennung**: Finde alle Intlayer-aktivierten Projekte in einem Workspace
- **CI/CD**: Überprüfe Intlayer-Projekte in automatisierten Workflows
- **Dokumentation**: Dokumentation erstellen, die alle mit Intlayer verwendeten Projekte auflistet

Die Textausgabe zeigt absolute Pfade. `--json` liefert Pfade relativ zum Suchverzeichnis, außer wenn `--absolute` gesetzt ist.

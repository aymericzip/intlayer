---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Intlayer-Pakete aktualisieren
description: Erfahren Sie, wie Sie mit dem Befehl upgrade des Intlayer-CLI alle Intlayer-Pakete Ihres Projekts oder Monorepos aktualisieren und dessen Konfiguration und Content-Dateien migrieren.
keywords:
  - CLI
  - Upgrade
  - Update
  - Pakete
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
    changes: "Die veralteten Intlayer-Pakete entfernen. Die Content-Deklarationsdateien in die `$`-Syntax umwandeln. Konfigurationsdateien auf v10 migrieren. Die in Inhaltsregeln umgewandelten Sync-Plugins entfernen. Die installierten Intlayer-Skills aktualisieren"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Lint- / Prettier-Plugins installieren und registrieren, MCP-Server-Einträge aktualisieren"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Befehl upgrade hinzufügen"
author: aymericzip
---

# Intlayer-Pakete aktualisieren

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

Der Befehl `upgrade` listet die Intlayer-Pakete auf, die in jeder `package.json` Ihres Projekts deklariert sind, einschließlich Monorepo-Workspaces, und aktualisiert sie auf die neueste veröffentlichte Version: Framework-Integrationen, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` und jedes andere `@intlayer/*`-Paket. Danach migriert er Ihre Konfigurations- und Content-Deklarationsdateien und bringt das Tooling drumherum auf den neuesten Stand.

> **Upgrade von v9 auf v10?** Führen Sie `npx intlayer@latest upgrade` aus. Ohne `@latest` läuft Ihre installierte v9-CLI, und die migriert weder die Konfiguration noch die Content-Dateien. Siehe die [Migrationshinweise zu v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v10.md#mit-einem-befehl-migrieren).

## Argumente:

- `--project-root [projectRoot]` - Optional. Das Projekt-Stammverzeichnis. Standardmäßig startet der Befehl von der nächstgelegenen `package.json` oberhalb des aktuellen Arbeitsverzeichnisses.
- `--dry-run` - Optional. Listet die Pakete mit ihrer Zielversion, die zu migrierenden Konfigurationsschlüssel und Content-Dateien sowie die veralteten Intlayer-Skills auf, ohne eine Datei zu ändern.
- `--tag <tag>` - Optional. Das npm-dist-tag, auf das aktualisiert werden soll (zum Beispiel `canary`). Standardmäßig `latest`.
- `--no-eslint` - Optional. Installiert und registriert die Intlayer-Lint-Regeln nicht.
- `--no-prettier` - Optional. Installiert und registriert das Intlayer-Prettier-Plugin nicht.

## Funktionsweise:

1. **Listet die Intlayer-Pakete auf** - Durchsucht jede `package.json` des Projekts (ignoriert `node_modules` und Build-Ausgaben) nach Abhängigkeiten und Dev-Abhängigkeiten wie `intlayer`, `@intlayer/*`, `*-intlayer` und `intlayer-*`.
2. **Ruft die Zielversion ab** - Liest die Version des ausgewählten dist-tags (standardmäßig `latest`) jedes Pakets aus der npm-Registry.
3. **Schreibt die Versionsbereiche neu** - Aktualisiert jeden veralteten Bereich direkt in der Datei unter Beibehaltung des Operators (`^`, `~` oder keiner) sowie der Dateieinrückung. Ein dist-tag (`latest`, `canary`) wird durch einen Bereich mit `^` ersetzt: npm behält bei einem Tag jede bereits installierte oder zwischengespeicherte Version, sodass die alten Pakete auf Ihrer CI bestehen bleiben könnten. Pakete, die nicht mehr zu Intlayer gehören, etwa `@intlayer/dictionaries-entry`, `@intlayer/chokidar` oder `intlayer-cli`, werden aus der `package.json` entfernt: `intlayer` liefert bereits, was sie bereitgestellt haben.
4. **Einmalige Installation** - Führt eine einzelne Installation aus dem Workspace-Root aus (dem nächstgelegenen Verzeichnis mit einer Lock-Datei), unter Verwendung des Paketmanagers, dem die Lock-Datei gehört:

| Lock-Datei                     | Befehl         |
| ------------------------------ | -------------- |
| `bun.lock` / `bun.lockb`       | `bun install`  |
| `pnpm-lock.yaml`               | `pnpm install` |
| `yarn.lock`                    | `yarn install` |
| `package-lock.json` oder keine | `npm install`  |

Wenn keine Lock-Datei vorhanden ist, wird das Feld `packageManager` der `package.json` (zum Beispiel `"bun@1.2.0"`) verwendet, bevor auf npm zurückgegriffen wird.

Bereiche, die nicht auf die Registry verweisen, wie `workspace:*`, `file:`, `link:`, `catalog:` oder Git-URLs, werden niemals geändert.

5. **Konfigurationsdateien** - Migriert die Datei `intlayer.config.*` oder `.intlayerrc` des Projekts und jedes Workspaces auf die aktuellen Schlüssel, so wie [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/configuration.md#konfiguration-migrieren). Wenn dabei alle Plugins `syncJSON`, `loadJSON`, `syncPO` oder `loadPO` in Inhaltsregeln umgewandelt werden, wird `@intlayer/sync-json-plugin` oder `@intlayer/sync-po-plugin` aus der `package.json` entfernt und die Installation erneut ausgeführt. Das Paket bleibt, wenn eine andere Datei des Projekts es noch erwähnt.
6. **Content-Deklarationen** - Wandelt die Inhaltsknoten jeder `.json`-, `.jsonc`-, `.json5`-, `.yaml`- und `.yml`-Datei des Projekts (`.content.*`-Deklarationen ebenso wie Quellen der Inhaltsregeln) von der v9-Form mit `nodeType` in die [`$`-Syntax](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v10.md#inhaltsknoten-verwenden-die-dollar-syntax) um: Aus `{ "nodeType": "translation", "translation": { … } }` wird `{ "$t": { … } }`. Kommentare und Schlüsselreihenfolge bleiben erhalten. Eine Datei, bei der das nicht möglich ist, wird aus ihren Daten neu ausgegeben, mit einer Warnung. Von Hand mit `nodeType` geschriebene Objekte in einer `.content.ts`- oder `.content.js`-Datei werden mit Datei und Zeile aufgelistet, aber nicht umgeschrieben: Ersetzen Sie sie durch die passende Funktion (`t()`, `enu()`…). Dateien, die bereits die `$`-Syntax verwenden, bleiben unverändert.
7. **Lint- und Prettier-Plugins** - Wenn das Projekt ESLint / oxlint zum Linten oder Prettier zum Formatieren nutzt, installiert der Befehl `eslint-plugin-intlayer` / `prettier-plugin-intlayer`, falls sie fehlen, und registriert sie: `...intlayer.configs.recommended` in der ESLint Flat Config, die Regeln in `.oxlintrc.json` und das Plugin in der Prettier-Konfiguration (JSON, YAML, JavaScript oder TypeScript). Lässt sich die Form einer Konfiguration nicht sicher bearbeiten, zeigt der Befehl stattdessen das Snippet zum Einfügen.
8. **MCP-Server** - Verweist die stdio-Einträge von Intlayer MCP im Projekt (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) auf `@intlayer/mcp@<tag>`, damit `npx` den aktualisierten Server statt einer gecachten Kopie startet.
9. **Skills** - Sucht die Intlayer-Skills (`intlayer-usage`, `intlayer-react`…), die von [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md) installiert wurden, im Ordner jedes KI-Tools (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), Workspaces eingeschlossen. Dateien, die von der aktuellen Version abweichen, einschließlich der Dokumentationsreferenzen, werden neu geschrieben; Ihre Änderungen daran werden also ersetzt. Es wird kein neuer Skill hinzugefügt, und Ihre anderen Skills bleiben unverändert.

## Beispiele:

### Verfügbare Upgrades auflisten, ohne sie anzuwenden:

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

### Auf das Canary-Release aktualisieren:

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

## Beispielausgabe:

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

## Hinweise:

- Führen Sie den Befehl im Stammverzeichnis Ihres Repositorys aus, um alle Workspaces zu aktualisieren. Führen Sie ihn in einem Workspace aus, um nur diesen Workspace zu aktualisieren.
- Wenn Ihr eigener Code ein veraltetes Paket direkt importiert, passen Sie diesen Import an: Das Paket wird entfernt, ohne Ihre Quelldateien zu prüfen.
- Pakete, deren Version nicht abgerufen werden kann (privates oder unveröffentlichtes Paket), werden aufgelistet und unverändert gelassen. Kann keine abgerufen werden (offline, Proxy, unbekanntes dist-tag), bricht der Befehl ab, bevor er eine Datei schreibt.
- Die Skills stammen aus der Version der CLI, die Sie ausführen. Verwenden Sie `npx intlayer@latest upgrade`, um die neuesten zu erhalten.
- Schlägt die Installation fehl, bleiben die aktualisierten Bereiche in `package.json` erhalten. Führen Sie den Installationsbefehl Ihres Paketmanagers manuell aus.

---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: Konfiguration lesen und pushen"
description: "Geben Sie mit der Intlayer CLI Ihre aufgelöste Konfiguration aus und pushen Sie sie ins Intlayer Studio, damit Dashboard und Projekt synchron bleiben."
keywords:
  - Konfiguration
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
    changes: "`system.dir` dokumentieren, das die `system`-Ordner ersetzt. `codeDir` und `excludedPath` in `configuration migrate` in `code` und `exclude` der Inhaltsregeln umwandeln. `content`, `compiler`, `dictionary.fill` und die Sync-Plugins in `configuration migrate` in Inhaltsregeln umwandeln und `configuration explain` hinzufügen. Befehl `configuration migrate` hinzugefügt"
author: aymericzip
---

# Konfiguration verwalten

## Konfiguration abrufen

Der Befehl `configuration get` gibt Ihre aufgelöste Intlayer-Konfiguration aus, einschließlich der Locale-Einstellungen. Damit prüfen Sie Ihre Einrichtung.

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

## Aliase:

- `npx intlayer config get`
- `npx intlayer conf get`

## Argumente:

- **`--env`**: Gibt die Umgebung an (z.B. `development`, `production`).
- **`--env-file`**: Gibt eine benutzerdefinierte Umgebungsdatei an, aus der Variablen geladen werden.
- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an.
- **`--verbose`**: Aktiviert ausführliche Protokollierung zur Fehlerbehebung. (Standardmäßig über CLI auf true gesetzt)
- **`--no-cache`**: Deaktiviert den Cache.
- **`--ci`**: Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.

## Konfiguration hochladen

Der Befehl `configuration push` lädt Ihre Konfiguration in Intlayer Studio und den Editor hoch, außerdem Ihre Feature Flags und Datenbanktabellen, falls vorhanden. Er ist nötig, um entfernte Wörterbücher im Intlayer Visual Editor zu nutzen.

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

## Aliase:

- `npx intlayer config push`
- `npx intlayer conf push`

## Argumente:

- **`--env`**: Gibt die Umgebung an (z.B. `development`, `production`). Mit `--env staging` wird die Konfiguration nur in der [Umgebung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging` gespeichert. Standardmäßig wird das Projekt selbst aktualisiert.
- **`--env-file`**: Gibt eine benutzerdefinierte Umgebungsdatei an, aus der Variablen geladen werden.
- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an.
- **`--verbose`**: Aktiviert ausführliche Protokollierung zur Fehlerbehebung. (Standardmäßig über CLI auf true gesetzt)
- **`--no-cache`**: Deaktiviert den Cache.
- **`--ci`**: Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.
- **`--dry-run`**: Meldet die Änderungen an den Datenbanktabellen, ohne sie anzuwenden. Konfiguration und Feature Flags werden nicht hochgeladen.
- **`--force`**: Wendet inkompatible Tabellenänderungen an. Datensätze, die das neue Schema nicht erfüllen, werden als ungültig markiert.

Nach dem Hochladen ist Ihr Projekt mit Intlayer Studio verbunden und Ihre Teams können seine Wörterbücher verwalten.

## Konfiguration migrieren

Der Befehl `configuration migrate` verschiebt die v9-Schlüssel Ihrer Konfigurationsdatei an ihren Platz in v10. Er bearbeitet die Datei direkt und behält jeden Wert wie geschrieben, einschließlich `process.env`-Referenzen und Kommentaren. Er liest TypeScript-, JavaScript- und JSON-Dateien (`.json`, `.jsonc`, `.json5`, `.intlayerrc`) und migriert auch die der Workspaces unterhalb des Projekts.

Führen Sie von v9 aus stattdessen `npx intlayer@latest upgrade` aus: Der Befehl aktualisiert die Pakete und führt danach diese Migration aus.

- Die Migration benennt `cms` in `studio` und `liveSync` in `liveContent` um. Existieren beide Abschnitte, lässt sie diese zum manuellen Zusammenführen unverändert.
- `build.outputFormat` wandert nach `system`. `codeDir` und `excludedPath`, in `content`, `build` oder `system`, werden zu `code` und `exclude` der Inhaltsregeln: Nur die Code-Verzeichnisse außerhalb des Projekts werden zu Regeln, die anderen entfallen, da das Projekt immer gelesen wird.
- Die `system`-Ordner (`dictionariesDir`, `mainDir`, `cacheDir`…) werden zu `system.dir`, wenn sie denselben übergeordneten Ordner haben, und entfallen, wenn sie ihren Standardwert behalten.
- Die Schlüssel von `editor` wandern nach `auth`, `studio` und `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` und `dictionary.fill` werden zu [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md). `watch` und `formatCommand` wandern nach `build`.
- Die Plugins `syncJSON`, `syncPO`, `loadJSON` und `loadPO` werden zu Inhaltsregeln, ihre Imports werden entfernt und die zu deinstallierenden Pakete aufgelistet. `format: 'icu'` wird zu `next-intl`, `react-intl` oder `lingui`, wenn nur eines davon installiert ist.
- Was sich nicht umwandeln lässt, etwa ein zur Laufzeit berechnetes `contentDir`, bleibt stehen und wird mit Begründung gemeldet.

Eine Konfiguration ohne `content` erhält keines: Jede `.content.*`-Datei wird standardmäßig gelesen. Den Befehl erneut auszuführen ändert nichts.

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

## Aliase:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Argumente:

- **`--file`**: Zu migrierende Konfigurationsdatei, relativ zum Basisverzeichnis, zum Beispiel ein Preset (Standard: die Konfigurationsdatei des Projekts und die seiner Workspaces).
- **`--dry-run`**: Listet die Änderungen auf, ohne die Datei zu schreiben.
- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an.

## Eine Datei erklären

Der Befehl `configuration explain` zeigt, welche [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) für eine Komponente oder eine Inhaltsdatei gilt, welche Regeln warum verworfen wurden und wohin der Inhalt geht. Regeln werden nach Genauigkeit gewählt, nicht nach Reihenfolge: Verwenden Sie den Befehl, wenn sich zwei Regeln überschneiden.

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

Bei einer Nachrichtendatei zeigt er ihre Regel, ihre Nachrichtensyntax und ob jeder Schlüssel der obersten Ebene ein Wörterbuch ist.

## Argumente:

- **`<file>`**: Komponente oder Inhaltsdatei, relativ zum Basisverzeichnis.
- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an.

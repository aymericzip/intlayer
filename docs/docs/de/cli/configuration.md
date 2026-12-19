---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: Konfiguration lesen und pushen"
description: "Geben Sie mit der Intlayer CLI Ihre aufgelöste Konfiguration aus und pushen Sie sie ins Intlayer CMS, damit Dashboard und Projekt synchron bleiben."
keywords:
  - Konfiguration
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Befehl `configuration migrate` hinzugefügt"
author: aymericzip
---

# Konfiguration verwalten

## Konfiguration abrufen

Der Befehl `configuration get` ruft die aktuelle Konfiguration für Intlayer ab, insbesondere die Locale-Einstellungen. Dies ist nützlich, um Ihre Einrichtung zu überprüfen.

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

Der Befehl `configuration push` lädt Ihre Konfiguration in das Intlayer CMS und den Editor hoch. Dieser Schritt ist notwendig, um die Verwendung entfernter Wörterbücher im Intlayer Visual Editor zu ermöglichen.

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

- **`--env`**: Gibt die Umgebung an (z.B. `development`, `production`).
- **`--env-file`**: Gibt eine benutzerdefinierte Umgebungsdatei an, aus der Variablen geladen werden.
- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an.
- **`--verbose`**: Aktiviert ausführliche Protokollierung zur Fehlerbehebung. (Standardmäßig über CLI auf true gesetzt)
- **`--no-cache`**: Deaktiviert den Cache.
- **`--ci`**: Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.

Durch das Hochladen der Konfiguration ist Ihr Projekt vollständig in das Intlayer CMS integriert, was eine nahtlose Verwaltung von Wörterbüchern über Teams hinweg ermöglicht.

## Konfiguration migrieren

Der Befehl `configuration migrate` verschiebt die v9-Schlüssel Ihrer Konfigurationsdatei an ihren Platz in v10: `editor` nach `auth`, `cms` und `liveSync`. Er bearbeitet die Datei direkt und behält jeden Wert so bei, wie er geschrieben ist, einschließlich `process.env`-Referenzen. `npx intlayer upgrade` führt ihn für Sie aus.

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

- **`--file`**: Zu migrierende Konfigurationsdatei, relativ zum Basisverzeichnis, etwa ein Preset (Standard: `intlayer.config.*`).
- **`--dry-run`**: Listet die zu verschiebenden Schlüssel auf, ohne die Datei zu schreiben.
- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an.

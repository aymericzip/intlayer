---
createdAt: 2024-08-11
updatedAt: 2026-12-21
priority: 5
title: "intlayer pull: Wörterbücher aus Studio laden"
description: "Laden Sie die im visuellen Editor oder in Intlayer Studio bearbeiteten Wörterbücher in Ihr Projekt, damit Remote-Änderungen im Code landen."
keywords:
  - Herunterladen
  - Wörterbücher
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - pull
author: aymericzip
---

# Entfernte Wörterbücher herunterladen

```bash packageManager="npm"
npx intlayer pull
```

```bash packageManager="yarn"
yarn intlayer pull
```

```bash packageManager="pnpm"
pnpm intlayer pull
```

```bash packageManager="bun"
bun x intlayer pull
```

Wenn der [Intlayer Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) installiert ist, können Sie Wörterbücher auch direkt aus dem Editor herunterladen. Auf diese Weise können Sie den Inhalt Ihrer Wörterbücher für die Anforderungen Ihrer Anwendung überschreiben.

- [Intlayer Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

## Aliase:

- `npx intlayer dictionaries pull`
- `npx intlayer dictionary pull`
- `npx intlayer dic pull`

## Argumente:

**Wörterbuch-Optionen:**

- **`-d, --dictionaries`**: IDs der Wörterbücher, die heruntergeladen werden sollen. Wenn nicht angegeben, werden alle Wörterbücher heruntergeladen.

  > Beispiel: `npx intlayer dictionary pull -d my-dictionary-id my-other-dictionary-id`

- **`--dictionary`**: IDs der Wörterbücher, die heruntergeladen werden sollen (Alias für --dictionaries).

  > Beispiel: `npx intlayer dictionary pull --dictionary my-dictionary-id my-other-dictionary-id`

**Konfigurationsoptionen:**

- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an. Um die Intlayer-Konfiguration zu finden, sucht der Befehl im Basisverzeichnis nach der Datei `intlayer.config.{ts,js,json,cjs,mjs}`.

  > Beispiel: `npx intlayer dictionary push --env-file .env.production.local`

- **`--no-cache`**: Deaktiviert den Cache.

  > Beispiel: `npx intlayer build --no-cache`

- **`--ci`**: Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.

  > Beispiel: `npx intlayer pull --ci`

**Umgebungsvariablen-Optionen:**

- **`--env`**: Gibt die Umgebung an (z. B. `development`, `production`).
- **`--env-file`**: Gibt eine benutzerdefinierte Umgebungsdatei an, aus der Variablen geladen werden.
- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an. Um die Intlayer-Konfiguration zu finden, sucht der Befehl im Basisverzeichnis nach der Datei `intlayer.config.{ts,js,json,cjs,mjs}`.

  > Beispiel: `npx intlayer dictionary push --env-file .env.production.local`

  > Beispiel: `npx intlayer dictionary push --env production`

**Ausgabeoptionen:**

- **`--new-dictionaries-path`** : Pfad zum Verzeichnis, in dem die neuen Wörterbücher gespeichert werden. Wenn nicht angegeben, werden die neuen Wörterbücher im Verzeichnis `./intlayer-dictionaries` des Projekts gespeichert. Wenn in Ihrem Wörterbuchinhalt ein `filePath`-Feld angegeben ist, wird dieses Argument von den Wörterbüchern nicht berücksichtigt und sie werden im angegebenen `filePath`-Verzeichnis gespeichert.

**Protokollierungsoptionen:**

- **`--verbose`**: Aktiviert ausführliche Protokollierung zur Fehlerbehebung. (Standardmäßig über CLI auf true gesetzt)

## Beispiel:

```bash packageManager="npm"
npx intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="yarn"
yarn intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="pnpm"
pnpm intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="bun"
bun x intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: Markdown-Doku übersetzen"
description: Erfahren Sie, wie Sie Dokumentationsdateien automatisch mit KI-Übersetzungsdiensten übersetzen können.
keywords:
  - Übersetzen
  - Dokument
  - Dokumentation
  - KI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Dokument übersetzen

Der Befehl `doc translate` übersetzt Dokumentationsdateien automatisch von einer Basissprache in Zielsprachen mithilfe von KI-Übersetzungsdiensten.

## Wichtige Punkte:

- Teilt große Markdown-Dateien in Chunks auf, die in das Kontextfenster des KI-Modells passen.
- Wiederholt einen Chunk, wenn das Ausgabeformat falsch ist.
- Sendet Ihren Anwendungskontext und die umliegenden Chunks mit, um die Genauigkeit zu verbessern.
- Überschreibt vorhandene Übersetzungen. Mit `--skip-if-exists` bleiben sie erhalten.
- Verarbeitet Dateien, Chunks und Locales parallel über eine Warteschlange.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` und `--locales` sind erforderlich. Die folgenden Beispiele lassen sie weg, um jeweils eine Option zu zeigen.

## Argumente:

**Optionen für die Dateiliste:**

- **`--doc-pattern [docPattern...]`**: Glob-Muster, um Dokumentationsdateien zum Übersetzen auszuwählen.

  > Beispiel: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Glob-Muster, die von der Übersetzung ausgeschlossen werden sollen.

  > Beispiel: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Überspringe die Datei, wenn sie vor dem angegebenen Zeitpunkt geändert wurde.
  - Absolute Zeit, z. B. "2025-12-05" (String oder Date)
  - Relative Zeit in ms, z. B. `1 * 60 * 60 * 1000` (1 Stunde)
  - Liest die Änderungszeit der übersetzten Datei mit `fs.stat`, daher können Git oder andere Tools, die Dateien ändern, sie beeinflussen.

  > Beispiel: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Überspringe die Datei, wenn sie innerhalb des angegebenen Zeitraums geändert wurde.
  - Absolute Zeit, z. B. "2025-12-05" (String oder Date)
  - Relative Zeit in ms, z. B. `1 * 60 * 60 * 1000` (1 Stunde)
  - Liest die Änderungszeit der übersetzten Datei mit `fs.stat`, daher können Git oder andere Tools, die Dateien ändern, sie beeinflussen.

  > Beispiel: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Überspringe die Datei, wenn sie bereits existiert.

  > Beispiel: `npx intlayer doc translate --skip-if-exists`

**Optionen für die Ausgabe der Einträge:**

- **`--locales [locales...]`**: Ziel-Lokalisierungen, in die die Dokumentation übersetzt werden soll.

  > Beispiel: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: Quell-Lokalisierung, aus der übersetzt werden soll.

  > Beispiel: `npx intlayer doc translate --base-locale en`

**Optionen zur Dateiverarbeitung:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Anzahl der gleichzeitig übersetzten Chunks, über alle Dateien und Locales hinweg. Standard: 20.

  > Beispiel: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**KI-Optionen:**

- **`--model [model]`**: Das für die Übersetzung zu verwendende KI-Modell (z. B. `gpt-3.5-turbo`).
- **`--provider [provider]`**: Der für die Übersetzung zu verwendende KI-Anbieter.
- **`--temperature [temperature]`**: Temperatureinstellung für das KI-Modell.
- **`--api-key [apiKey]`**: Eigener API-Schlüssel für den KI-Dienst.
- **`--application-context [applicationContext]`**: Zusätzlicher Kontext für die KI-Übersetzung.
- **`--data-serialization [dataSerialization]`**: Das Datenserialisierungsformat für die KI-Funktionen von Intlayer. Optionen: `json` (Standard, zuverlässig), `toon` (weniger Token, weniger konsistent).
- **`--custom-prompt [prompt]`**: Passt den Basis-Prompt für die Übersetzung an. In den meisten Fällen ist `--custom-instructions` vorzuziehen.

  > Beispiel: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Meine Anwendung ist ein Katzenladen"`

**Optionen für Umgebungsvariablen:**

- **`--env`**: Geben Sie die Umgebung an (z. B. `development`, `production`).
- **`--env-file [envFile]`**: Geben Sie eine benutzerdefinierte Umgebungsdatei an, aus der Variablen geladen werden.
- **`--base-dir`**: Geben Sie das Basisverzeichnis für das Projekt an.
- **`--no-cache`**: Deaktivieren Sie den Cache.

  > Beispiel: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.

  > Beispiel: `npx intlayer doc translate --ci`

**Protokollierungsoptionen:**

- **`--verbose`**: Aktiviert ausführliche Protokollierung zur Fehlerbehebung. (Standardmäßig über CLI auf true gesetzt)

  > Beispiel: `npx intlayer doc translate --verbose`

**Optionen für benutzerdefinierte Anweisungen:**

- **`--custom-instructions [customInstructions]`**: Anweisungen, die dem Prompt hinzugefügt werden, z. B. Regeln zur Formatierung oder URL-Übersetzung.

  > Beispiel: `npx intlayer doc translate --custom-instructions "URLs nicht übersetzen und das Markdown-Format beibehalten"`

  > Beispiel: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Git-Optionen:**

- **`--git-diff`**: Nur auf Dateien anwenden, die sich zwischen der Basis (Standard `origin/main`) und dem aktuellen Branch (Standard `HEAD`) geändert haben.
- **`--git-diff-base`**: Basis-Referenz für den Git-Diff angeben (Standard `origin/main`).
- **`--git-diff-current`**: Aktuelle Referenz für den Git-Diff angeben (Standard: `HEAD`).
- **`--uncommitted`**: Uncommittete Änderungen einbeziehen.
- **`--unpushed`**: Nicht gepushte Änderungen einbeziehen.
- **`--untracked`**: Nicht verfolgte Dateien einbeziehen.

  > Beispiel: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Beispiel: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> Der Pfad der Ausgabedatei wird durch Ersetzen dieser Muster gebildet:
>
> - `/{{baseLocale}}/` durch `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` durch `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` durch `_{{locale}}.`
> - `{{baseLocale}}_` durch `{{locale}}_`
> - `.{{baseLocale}}.` durch `.{{locale}}.`
>
> Wenn kein Muster passt, wird `.{{locale}}` vor der Dateiendung eingefügt: `./my/file.md` wird für Französisch zu `./my/file.fr.md`.

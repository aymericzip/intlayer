---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: übersetzte Doku prüfen"
description: Erfahren Sie, wie Sie Dokumentationsdateien auf Qualität, Konsistenz und Vollständigkeit in verschiedenen Sprachversionen überprüfen.
keywords:
  - Überprüfung
  - Dokument
  - Dokumentation
  - KI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Flag `--ci` hinzugefügt"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Option --log hinzufügen"
author: aymericzip
---

# Dokument überprüfen

Der Befehl `doc review` analysiert Dokumentationsdateien auf Qualität, Konsistenz und Vollständigkeit in verschiedenen Sprachversionen.

## Wichtige Punkte:

- Teilt große Markdown-Dateien in Chunks auf, die in das Kontextfenster des KI-Modells passen.
- Überspringt Chunks, die bereits übersetzt und unverändert sind.
- Verarbeitet Dateien und Locales parallel über eine Warteschlange.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` und `--locales` sind erforderlich. Die folgenden Beispiele lassen sie weg, um jeweils eine Option zu zeigen.

Verwenden Sie den Befehl, um zu prüfen, ob bereits übersetzte Dateien korrekt sind. In den meisten Fällen:

- Verwenden Sie `doc translate`, wenn die übersetzte Datei noch nicht existiert.
- Verwenden Sie `doc review`, wenn sie bereits existiert.

> Eine ganze Datei zu prüfen verbraucht mehr Eingabetoken als sie zu übersetzen, aber `doc review` überspringt die unveränderten Teile.

## Argumente:

**Optionen für die Dateiliste:**

- **`--doc-pattern [docPattern...]`**: Glob-Muster der zu prüfenden Dateien.

  > Beispiel: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Glob-Muster der auszuschließenden Dateien.

  > Beispiel: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Überspringe die Datei, wenn sie vor dem angegebenen Zeitpunkt geändert wurde.
  - Absolute Zeit wie "2025-12-05" (String oder Date)
  - Relative Zeit in ms wie `1 * 60 * 60 * 1000` (1 Stunde)
  - Liest die Aktualisierungszeit der Datei mit `fs.stat`, daher können Git oder andere Tools, die Dateien ändern, sie beeinflussen.

  > Beispiel: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Überspringe die Datei, wenn sie innerhalb des angegebenen Zeitraums geändert wurde.
  - Absolute Zeit wie "2025-12-05" (String oder Date)
  - Relative Zeit in ms wie `1 * 60 * 60 * 1000` (1 Stunde)
  - Liest die Aktualisierungszeit der Datei mit `fs.stat`, daher können Git oder andere Tools, die Dateien ändern, sie beeinflussen.

  > Beispiel: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Überspringe die Datei, wenn sie bereits existiert.

  > Beispiel: `npx intlayer doc review --skip-if-exists`

**Überprüfungsmodus-Optionen:**

- **`--mode [mode]`**: Wie die Überprüfung läuft. Standard ist `apply`.

  - `apply`: abweichende Blöcke mit KI übersetzen und die Dateien schreiben.
  - `report`: kein KI-Aufruf. Protokolliert die Blöcke, die Aufmerksamkeit erfordern (Zeilennummern und Inhalt, Basis- und Ziel-Locales), damit ein anderer Agent die Übersetzungen schreiben kann.
  - `synthesis`: kein KI-Aufruf und keine Ausgabe pro Block. Protokolliert nur die abschließende Zusammenfassung.

  > Beispiel: `npx intlayer doc review --mode report`

  > Beispiel: `npx intlayer doc review --mode synthesis`

Jeder Modus endet mit einer Zusammenfassung: die Dokumente, die mit ihrem Basisdokument abgestimmt sind, und die mit noch zu bearbeitenden Blöcken.

**Optionen für die Ausgabe der Einträge:**

- **`--locales [locales...]`**: Zu prüfende Ziel-Locales.

  > Beispiel: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Quell-Lokalisierung (Basisdokument), mit der verglichen werden soll.

  > Beispiel: `npx intlayer doc review --base-locale en`

**Optionen zur Dateiverarbeitung:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Anzahl der gleichzeitig laufenden Überprüfungen (eine Datei in einer Locale). Standard: 3, maximal: 10.

  > Beispiel: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**KI-Optionen:**

- **`--model [model]`**: KI-Modell (z. B. `gpt-3.5-turbo`).
- **`--provider [provider]`**: KI-Anbieter.
- **`--temperature [temperature]`**: Temperatur des KI-Modells.
- **`--api-key [apiKey]`**: Eigener API-Schlüssel für den KI-Dienst.
- **`--application-context [applicationContext]`**: Zusätzlicher Kontext für die KI.
- **`--data-serialization [dataSerialization]`**: Datenformat der KI-Funktionen: `json` (Standard, zuverlässig), `toon` (weniger Token, weniger konsistent).
- **`--custom-prompt [prompt]`**: Passt den Basis-Prompt der Überprüfung an. In den meisten Fällen ist `--custom-instructions` vorzuziehen.

  > Beispiel: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Meine Anwendung ist ein Katzenladen"`

**Optionen für Umgebungsvariablen:**

- **`--env`**: Geben Sie die Umgebung an (z. B. `development`, `production`).
- **`--env-file [envFile]`**: Geben Sie eine benutzerdefinierte Umgebungsdatei an, aus der Variablen geladen werden.
- **`--base-dir`**: Geben Sie das Basisverzeichnis für das Projekt an.
- **`--no-cache`**: Deaktivieren Sie den Cache.

  > Beispiel: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.

  > Beispiel: `npx intlayer doc review --ci`

**Protokollierungsoptionen:**

- **`--verbose`**: Aktiviert ausführliche Protokollierung zur Fehlerbehebung. (Standardmäßig über CLI auf true gesetzt)

  > Beispiel: `npx intlayer doc review --verbose`

**Optionen für benutzerdefinierte Anweisungen:**

- **`--custom-instructions [customInstructions]`**: Anweisungen, die dem Prompt hinzugefügt werden, etwa Regeln zur Formatierung oder URL-Übersetzung.

  > Beispiel: `npx intlayer doc review --custom-instructions "URLs nicht übersetzen und das Markdown-Format beibehalten"`

  > Beispiel: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Git-Optionen:**

- **`--git-diff`**: Nur auf Dateien ausführen, die zwischen Basis (Standard `origin/main`) und aktuellem Branch (Standard `HEAD`) geändert wurden.
- **`--git-diff-base`**: Basis-Referenz für den Git-Diff angeben (Standard `origin/main`).
- **`--git-diff-current`**: Aktuelle Referenz für den Git-Diff angeben (Standard: `HEAD`).
- **`--uncommitted`**: Uncommittete Änderungen einbeziehen.
- **`--unpushed`**: Nicht gepushte Änderungen einbeziehen.
- **`--untracked`**: Nicht verfolgte Dateien einbeziehen.

  > Beispiel: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Beispiel: `npx intlayer doc review --uncommitted --unpushed --untracked`

> Der Ausgabepfad wird durch Ersetzen dieser Muster gebildet:
>
> - `/{{baseLocale}}/` durch `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` durch `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` durch `_{{locale}}.`
> - `{{baseLocale}}_` durch `{{locale}}_`
> - `.{{baseLocale}}.` durch `.{{locale}}.`
>
> Passt kein Muster, wird `.{{locale}}` vor der Dateiendung eingefügt: `./my/file.md` wird für Französisch zu `./my/file.fr.md`.

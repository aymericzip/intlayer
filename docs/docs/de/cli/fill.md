---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: Wörterbücher mit KI übersetzen"
description: "Fehlende Übersetzungen ergänzen, bestehende prüfen und Ihre Intlayer-Wörterbücher per KI über die CLI übersetzen, lokal oder in CI."
keywords:
  - Füllen
  - Prüfen
  - Übersetzen
  - Wörterbücher
  - CLI
  - Intlayer
  - KI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Wörterbücher füllen / prüfen / übersetzen

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` prüft Ihre Content-Deklarationsdateien auf fehlende Übersetzungen, strukturelle Inkonsistenzen und Typabweichungen und schreibt dann die Aktualisierungen, die Ihre Wörterbücher konsistent und vollständig halten.

<iframe title="Deine i18n-JSON-Dateien, von KI geprüft und ergänzt" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Wichtige Punkte:

- Teilt große JSON-Dateien in Chunks auf, um innerhalb der Kontextfenster-Limits des AI-Modells zu bleiben.
- Wiederholt die Übersetzung, wenn das Ausgabeformat falsch ist.
- Berücksichtigt anwendungs- und dateispezifische Kontexte für verbesserte Übersetzungsgenauigkeit.
- Sendet bei vom Compiler extrahierten Inhalten die Quellkomponente zusammen mit den Strings, damit jeder String im Wissen um seine Anzeigestelle übersetzt wird (Button, Überschrift, Placeholder…).
- Überschreibt im Modus `complete` nie bestehende Übersetzungen.
- Verarbeitet Dateien, Chunks und Locales parallel mit einem Queue-System, um die Geschwindigkeit zu erhöhen.

## Aliase:

- `fill` hat keinen Alias: `intlayer dictionary` (`dictionaries`, `dic`) bündelt nur `build`, `watch`, `pull` und `push`.

## Beispiele für die Ausgabe:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Argumente:

**Optionen für die Dateiliste:**

- **`-f, --file [files...]`**: Eine Liste spezifischer Content-Deklarationsdateien, die geprüft werden sollen. Wenn nicht angegeben, werden alle entdeckten `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` basierend auf Ihrer Konfigurationsdatei geprüft.

  > Beispiel: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Filtert Wörterbücher basierend auf Schlüsseln. Wenn nicht angegeben, werden alle Wörterbücher geprüft.

  > Beispiel: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Filtert Wörterbücher basierend auf Schlüsseln (Alias für --keys).

  > Beispiel: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Schließt Wörterbücher basierend auf Schlüsseln aus. Wenn nicht angegeben, werden alle Wörterbücher geprüft.

  > Beispiel: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Filtert Wörterbücher basierend auf Schlüsseln heraus (Alias für --excluded-keys).

  > Beispiel: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Filtert Wörterbücher nach Dateipfad. Pfade werden exakt und relativ zum Basisverzeichnis verglichen: Glob-Muster werden nicht expandiert.

  > Beispiel: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Optionen für die Ausgabe von Einträgen:**

- **`--source-locale [sourceLocale]`**: Die Quell-Locale, von der übersetzt werden soll. Wenn nicht angegeben, wird die Standard-Locale aus Ihrer Konfiguration verwendet.

- **`--output-locales [outputLocales...]`**: Ziel-Locale(n), in die übersetzt werden soll. Wenn nicht angegeben, werden alle Locale aus Ihrer Konfiguration verwendet, außer der Quell-Locale.

- **`--mode [mode]`**: Übersetzungsmodus: `complete`, `review`. Standard ist `complete`. `complete` füllt alle fehlenden Inhalte aus, `review` füllt fehlende Inhalte aus und überprüft vorhandene Schlüssel.

**Git-Optionen:**

- **`--git-diff`**: Nur auf Wörterbüchern ausführen, die Änderungen vom Basis-Branch (Standard `origin/main`) zum aktuellen Branch (Standard: `HEAD`) enthalten.
- **`--git-diff-base`**: Gibt die Basis-Referenz für den Git-Diff an (Standard `origin/main`).
- **`--git-diff-current`**: Gibt die aktuelle Referenz für den Git-Diff an (Standard: `HEAD`).
- **`--uncommitted`**: Uncommittete Änderungen einschließen.
- **`--unpushed`**: Nicht gepushte Änderungen einschließen.
- **`--untracked`**: Nicht verfolgte Dateien einschließen.

  > Beispiel: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Beispiel: `npx intlayer fill --uncommitted --unpushed --untracked`

**KI-Optionen:**

- **`--model [model]`**: Das für die Übersetzung zu verwendende KI-Modell (Standard: `claude-haiku-5-5`). Wird nur mit Ihrem eigenen API-Schlüssel oder mit `ollama` / `lmstudio` angewendet.
- **`--provider [provider]`**: Der KI-Anbieter, der für die Übersetzung verwendet wird. Standard ist `ai.provider` aus Ihrer Konfiguration, sonst `anthropic`.
- **`--temperature [temperature]`**: Temperatureinstellung für das KI-Modell.
- **`--api-key [apiKey]`**: Geben Sie Ihren eigenen API-Schlüssel für den KI-Dienst an.
- **`--custom-prompt [prompt]`**: Geben Sie eine benutzerdefinierte Eingabeaufforderung für Ihre Übersetzungsanweisungen an.
- **`--application-context [applicationContext]`**: Geben Sie zusätzlichen Kontext für die KI-Übersetzung an.
- **`--data-serialization [dataSerialization]`**: Das Datenserialisierungsformat für die KI-Funktionen von Intlayer. Optionen: `json` (Standard, zuverlässig), `toon` (weniger Token, weniger konsistent).

  > Beispiel: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Meine Anwendung ist ein Katzenladen"`

**Optionen für Umgebungsvariablen:**

- **`-e, --env`**: Gibt die Umgebung an (z.B. `development`, `production`).
- **`--env-file [envFile]`**: Gibt eine benutzerdefinierte Umgebungsdatei an, aus der Variablen geladen werden.

  > Beispiel: `npx intlayer fill --env-file .env.production.local`

  > Beispiel: `npx intlayer fill --env production`

**Konfigurationsoptionen:**

- **`--base-dir`**: Gibt das Basisverzeichnis für das Projekt an.

  > Beispiel: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Deaktiviert den Cache.

  > Beispiel: `npx intlayer fill --no-cache`

- **`--ci`**: Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.

  > Beispiel: `npx intlayer fill --ci`

**Vorbereitungsoptionen:**

- **`--build`**: Erzwingt den Build der Wörterbücher vor dem Füllen, `--build false` überspringt ihn. Ohne die Option wird der Build-Cache verwendet.

- **`--skip-metadata`**: Überspringt das Ausfüllen fehlender Metadaten (Beschreibung, Titel, Tags) für Wörterbücher.

- **`--no-component-context`**: Sendet die Quellkomponente von Compiler-extrahierten Wörterbüchern nicht an die AI. Standardmäßig wird der Code der Komponente (gekürzt auf 30.000 Zeichen) als Kontext an die Übersetzungsanfrage angehängt.

**Protokollierungsoptionen:**

- **`--verbose`**: Aktiviert ausführliche Protokollierung zur Fehlerbehebung. (Standardmäßig true bei Verwendung der CLI)

## Mit Claude Code, Codex oder OpenCode übersetzen

Wenn Sie bereits bei einem Coding-Agent angemeldet sind, kann `intlayer fill` damit übersetzen. Ein API-Key ist nicht nötig:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Um ihn als Standard zu verwenden, setzen Sie den Provider in Ihrer Konfiguration:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Installieren Sie die CLI des Agents und melden Sie sich an. Installieren Sie dann `@intlayer/ai` in Ihrem Projekt.
- Intlayer startet die CLI auf Ihrem Rechner und liest nie deren Zugangsdaten. Die Nutzung zählt zu Ihrem eigenen Account und dessen Limits.
- `claude-code` verwendet standardmäßig das Modell `haiku`, `codex` und `opencode` wählen ihr eigenes. Ändern Sie es mit `--model`.
- Wenn `ANTHROPIC_API_KEY` in Ihrer Umgebung gesetzt ist, verwendet Claude Code diesen Key statt Ihres Abonnements.
- Diese Provider funktionieren nur in der CLI, nicht in Studio. `--temperature` hat bei ihnen keine Wirkung.

## Beispiel:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Dieser Befehl übersetzt Inhalte von Englisch nach Französisch und Spanisch für alle Inhaltsdeklarationsdateien im Verzeichnis `src/home/` unter Verwendung des Claude Haiku 5.5 Modells.

## Häufig gestellte Fragen

<FAQ>

<Question title="Brauche ich einen Intlayer-Account, um mit intlayer fill zu übersetzen?">

Nein. Mit Ihrem eigenen AI-Provider-Key (`--api-key` oder `ai.apiKey` in der Konfiguration) und dem installierten Package `@intlayer/ai` läuft die Übersetzung auf Ihrem Rechner, und Sie bezahlen Ihren Provider. Ollama braucht keinen Key. Ohne lokalen Key läuft der Befehl über das Intlayer-Backend, was Studio-Zugangsdaten erfordert (`npx intlayer login`).

</Question>

<Question title="Welche AI-Provider unterstützt intlayer fill?">

Anthropic ist der Standard. Sie können `ai.provider` oder `--provider` auch auf OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI oder unter anderem ein lokales Modell mit Ollama setzen. Die [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md) listet alle akzeptierten Werte auf. Das Modell wählen Sie mit `ai.model` oder `--model`.

</Question>

<Question title="Wie übersetze ich nur die in einem Pull Request geänderten Inhalte?">

Führen Sie `fill` mit `--git-diff` aus. Das beschränkt den Lauf auf Dictionaries mit Änderungen zwischen einer Basis-Referenz und der aktuellen, standardmäßig `origin/main` und `HEAD`:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

Holen Sie in der CI genügend Git-Historie, damit der Basis-Branch verfügbar ist.

</Question>

</FAQ>

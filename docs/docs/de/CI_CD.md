---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Intlayer CI/CD-Integration für Übersetzungen"
description: Erfahren Sie, wie Sie Intlayer in Ihre CI/CD-Pipeline für automatisiertes Content-Management und Deployment integrieren.
keywords:
  - CI/CD
  - Kontinuierliche Integration
  - Kontinuierliche Bereitstellung
  - Automatisierung
  - Internationalisierung
  - Dokumentation
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisieren"
author: aymericzip
---

# Automatische Generierung von Übersetzungen in einer CI/CD-Pipeline

Intlayer ermöglicht die automatische Generierung von Übersetzungen für Ihre Content-Deklarationsdateien. Es gibt verschiedene Möglichkeiten, dies je nach Ihrem Workflow zu realisieren.

## Inhaltsverzeichnis

<TOC/>

## Verwendung von Studio

Mit Intlayer können Sie einen Workflow verwenden, bei dem nur eine einzige Locale lokal deklariert wird, während alle Übersetzungen remote über Studio verwaltet werden. Dies ermöglicht es, Inhalte und Übersetzungen vollständig von der Codebasis zu trennen, bietet mehr Flexibilität für Content-Editoren und ermöglicht ein Hot Content Reloading (kein erneutes Bauen der Anwendung erforderlich, um Änderungen anzuwenden).

<StudioView page="translate" />

### Beispielkonfiguration

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Optionale Locales werden remote verwaltet
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Studio-Zugangsdaten, falls Sie Studio nutzen
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Sorgt für eine konsistente Übersetzungsgenerierung
  },
};

export default config;
```

Um mehr über Studio zu erfahren, lesen Sie die [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

## Verwendung von Husky

Sie können die Übersetzungserstellung in Ihren lokalen Git-Workflow mit [Husky](https://typicode.github.io/husky/) integrieren.

### Beispielkonfiguration

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Optionale Locales werden remote verwaltet
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Sorgt für eine konsistente Übersetzungsgenerierung
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Stellt sicher, dass die Wörterbücher aktuell sind
npx intlayer fill --unpushed --mode complete    # Füllt nur fehlende Inhalte, bestehende werden nicht aktualisiert
```

> Für weitere Informationen zu den Intlayer CLI-Befehlen und deren Verwendung siehe die [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md).

- [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)

> Wenn Sie mehrere Apps in Ihrem Repository haben, die separate Intlayer-Instanzen verwenden, können Sie das Argument `--base-dir` wie folgt verwenden:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## In Ihrer CI-Pipeline

`intlayer init ci` schreibt zwei Jobs, die bei jedem Pull oder Merge Request laufen:

- **fill** übersetzt den fehlenden Inhalt des Pull Requests mit KI und committet ihn auf den Branch.
- **test** schlägt fehl, wenn für erforderliche Locales Übersetzungen fehlen.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

Auf GitHub kann auch die [Intlayer GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/github_app.md) diese Dateien in einem Pull Request vorschlagen.

Der Anbieter wird aus Ihrem `origin`-Remote abgeleitet. Legen Sie ihn mit `--provider <github|gitlab|bitbucket|codeberg>` fest.

| Anbieter                        | Dateien                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions                  | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, auch selbst gehostet | `.gitlab/intlayer.gitlab-ci.yml`, eingebunden über `.gitlab-ci.yml`            |
| Bitbucket Pipelines             | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)      | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Eine vorhandene `.gitlab-ci.yml` oder `bitbucket-pipelines.yml` wird nie geändert: Der Befehl gibt die hinzuzufügenden Zeilen aus.

### Der Pipeline Zugriff auf KI geben

Fügen Sie den Secrets oder Variablen Ihres Repositorys eine dieser Optionen hinzu:

- `AI_API_KEY`: Ihr eigener Schlüssel eines KI-Anbieters. `AI_PROVIDER` und `AI_MODEL` wählen das Modell.
- `INTLAYER_CLIENT_ID` und `INTLAYER_CLIENT_SECRET`: Ihr [Studio-Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md). Bei GitHub und Codeberg kommentieren Sie zusätzlich diese Zeilen im Workflow ein.

Wo Sie sie hinzufügen:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Lassen Sie „Protect variable“ deaktiviert.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### GitLab die Übersetzungen pushen lassen

Der GitLab-Job braucht das Recht zu pushen. Erlauben Sie entweder Git-Push-Anfragen unter Settings → CI/CD → Job token permissions, oder fügen Sie eine Variable `INTLAYER_GIT_TOKEN` mit einem Project Access Token mit dem Scope `write_repository` hinzu.

### Komponentencode als Kontext

Der Job läuft in einem Checkout Ihres Codes, daher sendet `intlayer fill` wie lokal den Quellcode der vom [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) extrahierten Komponenten an die KI. Das Bearbeiten einer Komponente genügt, um ihr Wörterbuch auszuwählen. Mit `--no-component-context` schalten Sie das ab.

> In einem Monorepo führt `--ci` jeden Befehl in allen Intlayer-Projekten des Repositorys aus.

> `--git-diff` wählt nur den seit dem Ziel-Branch geänderten Inhalt aus, festgelegt mit `--git-diff-base` (Standard `origin/main`).

- [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Warum ist der Intlayer-Test-Check immer noch rot, obwohl der Fill-Job die Übersetzungen committet hat?">

Bei GitHub Actions starten die Workflows für Fill und Test gemeinsam beim Pull Request, der Test-Job prüft also den Commit, der vor den Übersetzungen existierte. Die Commit-Nachricht des Bots enthält `[skip ci]`, es startet also kein neuer Run. Starten Sie den Test-Job neu, sobald Fill gepusht hat, oder pushen Sie einen weiteren Commit auf den Branch.

</Question>

<Question title="Warum läuft der Intlayer-Fill-Workflow nicht bei Pull Requests aus Forks?">

Der generierte GitHub-Workflow überspringt Forks absichtlich: Ein Pull Request aus einem Fork hat keinen Zugriff auf die Secrets Ihres Repositorys und kann keinen Push vom Job empfangen. Der Test-Workflow braucht keinen AI-Key. Um die Inhalte eines Contributors zu übersetzen, führen Sie `intlayer fill` selbst auf einem Branch des Haupt-Repositorys aus.

</Question>

<Question title="Übersetzt der CI-Job bei jedem Pull Request das gesamte Projekt?">

Nein. Der generierte Befehl ist `intlayer fill --git-diff --mode complete`, verglichen mit dem Ziel-Branch. Er wählt die vom Pull Request geänderten Inhalte aus und ergänzt fehlende Übersetzungen, ohne vorhandene neu zu schreiben. Die weiteren Filter finden Sie beim [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md).

</Question>

</FAQ>

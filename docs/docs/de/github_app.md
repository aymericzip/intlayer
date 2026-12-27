---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "Intlayer GitHub App: Übersetzungen in Pull Requests automatisieren"
description: "Installieren Sie die Intlayer GitHub App, um fehlende Inhalte in Ihren Pull Requests zu übersetzen, erforderliche Locales zu prüfen und Änderungen aus Intlayer Studio in Ihr Repository zu committen."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Automatische Übersetzung
  - CI/CD
  - Intlayer
  - Lokalisierung
  - Entwicklerwerkzeuge
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Erste Version"
author: aymericzip
---

# GitHub App: Übersetzungen in Ihren Pull Requests automatisieren

Die [Intlayer GitHub App](https://github.com/apps/intlayer-i18n) verbindet Ihr Repository mit Intlayer. Nach der Installation:

- öffnet sie einen Pull Request mit den Workflows, die Ihre Inhalte übersetzen und prüfen,
- ermöglicht sie [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md), in die von Ihnen gewählten Repositories zu committen, unabhängig vom GitHub-Konto eines Teammitglieds.

Der Build Ihres Codes läuft in Ihren eigenen GitHub Actions, nicht auf den Servern von Intlayer.

## Die App einrichten

<Steps>

<Step number={1} title="Repository vorbereiten">

Ihr Standard-Branch braucht eine `intlayer.config`-Datei. Falls Sie noch keine haben, führen Sie aus:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Sie können die App auch zuerst installieren: Sie öffnet ihren Pull Request, sobald die Datei auf dem Standard-Branch ankommt.

</Step>

<Step number={2} title="App installieren">

Die App wird über ihre Seite auf GitHub installiert. Diese Seite ist nicht das Quellcode-Repository von Intlayer, und weder auf Ihrem Computer noch in Ihren Abhängigkeiten wird etwas hinzugefügt.

1. Öffnen Sie die [Seite der Intlayer-App](https://github.com/apps/intlayer-i18n) und klicken Sie auf **Install**.
2. Wählen Sie Ihr Konto oder Ihre Organisation.
3. Wählen Sie **Only select repositories** und dann die Repositories, die Intlayer verwenden.
4. Klicken Sie auf **Install**.

GitHub gibt der App nur Zugriff auf diese Repositories. Die App öffnet dann in jedem Repository mit einer `intlayer.config`-Datei einen Pull Request.

In einer Organisation muss eventuell ein Owner die Installation genehmigen.

</Step>

<Step number={3} title="KI-Schlüssel hinzufügen">

Der Übersetzungs-Workflow braucht Zugriff auf eine KI. Öffnen Sie in Ihrem Repository **Settings → Secrets and variables → Actions** und fügen Sie eines davon hinzu:

- `AI_API_KEY`: der Schlüssel Ihres KI-Anbieters. Standard ist OpenAI. Für einen anderen Anbieter ändern Sie `AI_PROVIDER` und `AI_MODEL` in `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: Ihr [Studio-Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md). Entfernen Sie außerdem die Kommentarzeichen vor den passenden Zeilen in `intlayer-fill.yml`.

Ohne Schlüssel wird der Übersetzungsschritt übersprungen und der Workflow bleibt grün.

</Step>

<Step number={4} title="Pull Request mergen">

Die App öffnet einen Pull Request mit dem Namen **ci: add Intlayer workflows**. Prüfen und mergen Sie ihn. Er fügt hinzu:

| Datei                                 | Bei jedem Pull Request                                                                                                                                   |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Übersetzt die fehlenden Inhalte und committet sie auf den Branch                                                                                         |
| `.github/workflows/intlayer-test.yml` | Schlägt fehl, wenn in einer [erforderlichen Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md) Übersetzungen fehlen |

Die Befehle passen zu Ihrem Paketmanager und gegebenenfalls zu Ihrem Monorepo. Bereits vorhandene Dateien werden nicht geändert.

</Step>

<Step number={5} title="Repository mit Studio verbinden" isOptional={true}>

Mit diesem Schritt kann Studio seine Änderungen in Ihr Repository committen oder Ihre Pipeline starten, wenn sich Inhalte ändern.

1. Öffnen Sie [/projects#repository](https://studio.intlayer.org/projects#repository) und klicken Sie auf **GitHub**.
2. Wählen Sie das Repository. Ihr GitHub-Konto braucht Schreibzugriff darauf.
3. Aktivieren Sie die gewünschten Optionen, zum Beispiel **Studio-Änderungen in das Repository committen**.

<StudioView page="projects#repository" highlight="provider" />

War das Repository schon vor der Installation der App verbunden, trennen Sie es und verbinden Sie es erneut. Studio verwendet dann die App statt Ihres GitHub-Kontos.

</Step>

</Steps>

## Funktion prüfen

Öffnen Sie einen Pull Request, der einen Text nur in Ihrer Standardsprache hinzufügt. **Intlayer Fill** committet die fehlenden Übersetzungen auf den Branch.

## Berechtigungen

| Berechtigung      | Zugriff             | Verwendung                                                                                               |
| ----------------- | ------------------- | -------------------------------------------------------------------------------------------------------- |
| **Contents**      | Lesen und Schreiben | Ihre Konfiguration finden und die Inhalte committen                                                      |
| **Pull requests** | Lesen und Schreiben | Den Pull Request zur Einrichtung öffnen und Studio-Änderungen vorschlagen, wenn ein Branch geschützt ist |
| **Workflows**     | Lesen und Schreiben | Die Workflow-Dateien hinzufügen                                                                          |
| **Metadata**      | Nur Lesen           | Von GitHub für jede App vorgeschrieben                                                                   |

Um die ausgewählten Repositories zu ändern oder die App zu deinstallieren, öffnen Sie auf GitHub **Settings → Applications → Installed GitHub Apps**. Für eine Organisation öffnen Sie dort **Settings → GitHub Apps**.

## Häufig gestellte Fragen

<FAQ>

<Question title="Warum hat die App keinen Pull Request geöffnet?">

Die App tut nichts, wenn:

- der Standard-Branch keine `intlayer.config`-Datei hat,
- beide Workflow-Dateien bereits vorhanden sind,
- sie diesen Pull Request schon einmal geöffnet hat, auch wenn Sie ihn geschlossen haben.

Im letzten Fall fügen Sie die Workflows selbst mit `npx intlayer init ci` hinzu.

</Question>

<Question title="Brauche ich die App, um Intlayer in GitHub Actions zu verwenden?">

Nein. `npx intlayer init ci` schreibt dieselben Workflows. Siehe [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md).

</Question>

<Question title="Funktioniert sie mit GitLab, Bitbucket oder Codeberg?">

Die App gibt es nur für GitHub. Für die anderen Anbieter verwenden Sie `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Warum wartet mein Pull Request nach den Übersetzungen auf seine Checks?">

Der Commit von **Intlayer Fill** startet Ihre Workflows nicht erneut. Wenn Ihr Branch Checks verlangt, pushen Sie einen weiteren Commit in den Pull Request, um sie auszuführen.

</Question>

</FAQ>

## Verwandte Dokumentation

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md)
- [Studio-Projekte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md)
- [Übersetzungen mit der CLI ergänzen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)

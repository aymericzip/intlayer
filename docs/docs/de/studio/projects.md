---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer-Studio-Projekte verwalten: Umgebungen, Git und Einstellungen"
description: "Erstellen Sie ein Intlayer-Studio-Projekt, ändern Sie Sprachen und Anwendungs-URL, fügen Sie Umgebungen hinzu, verbinden Sie ein Git-Repository, richten Sie KI ein und löschen Sie das Projekt."
keywords:
  - Projekt
  - Umgebungen
  - Git-Repository
  - Konfiguration
  - Webhooks
  - Auto-Fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Projekte in Intlayer Studio verwalten

Ein Projekt enthält die Inhalte, Zugriffsschlüssel und Konfiguration einer Anwendung.

Ein Projekt pro Anwendung hält Analytics, Feature-Flags und Zugriffsschlüssel getrennt. Projekte können [Wörterbücher teilen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#projectids-string).

**Wo:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). Die Seite zeigt die Einstellungen des ausgewählten Projekts mit ihren Bereichen in der Seitenleiste oder die Projektliste, wenn keines ausgewählt ist. Klicken Sie in der Seitenleiste auf **Zurück zu allen Projekten**, um zur Liste zurückzukehren.

## Inhaltsverzeichnis

<TOC/>

## Ein Projekt finden

Durchsuchen Sie die Liste nach Namen und klicken Sie dann auf ein Projekt, um es zu öffnen. Um von einer anderen Seite aus zu wechseln, öffnen Sie das Projektmenü in der oberen Leiste.

Das Logo neben einem Namen ist das Framework des Projekts. Bei TanStack Start ist es die UI-Bibliothek: React oder Solid. Studio erkennt es und erstellt den Screenshot des Projekts, wenn die Anwendungs-URL gesetzt oder geändert wird. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/configuration.md) liest es stattdessen aus Ihrer `package.json`. Bis dahin zeigt Studio den ersten Buchstaben des Namens.

## Ein Projekt erstellen

Klicken Sie in der Liste auf **Projekt erstellen** oder öffnen Sie das Projektmenü in der oberen Leiste und klicken Sie auf **Neues Projekt erstellen**. Dann entweder:

- **Ein Git-Repository importieren**: Studio findet Ihre `intlayer.config` und erstellt daraus das Projekt.
- **Mit einem leeren Projekt starten**: Geben Sie einen Namen ein.

Ein Name im Repository-Stil wird zu einem lesbaren: `intlayer-vite-react-template` erzeugt **Intlayer Vite React Template**. Um das Projekt umzubenennen, öffnen Sie [/projects#general](https://studio.intlayer.org/projects#general).

Die Anzahl der Projekte hängt von Ihrem [Tarif](https://studio.intlayer.org/pricing) ab. [Erstellen Sie als Nächstes einen Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md), um Ihre Anwendung zu verbinden.

## Die Konfiguration ändern

**Wo:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Dieser Bereich enthält die Sprachen, Anwendungs-URLs und KI-Einstellungen des Projekts. Um sie zu aktualisieren:

- Pushen Sie sie aus Ihrem Code mit [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/configuration.md).
- Verwenden Sie als Projekt-Admin die Schaltflächen des Bereichs: **Konfiguration bearbeiten**, **Konfigurationsdatei hochladen** oder **Aus Repository importieren**. Sie erscheinen, sobald das Projekt eine Konfiguration hat.

<StudioView page="projects#configuration" highlight="locales" />

Der [visuelle Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/content.md#inhalte-auf-ihrer-website-bearbeiten) benötigt die Anwendungs-URL.

## Umgebungen verwenden

**Wo:** [/projects#general](https://studio.intlayer.org/projects#general), unter **Umgebungen**

Jede Umgebung hat ihre eigenen Inhalte. `production` existiert immer und kann nicht gelöscht werden. Nur Projekt-Admins können eine Umgebung erstellen, migrieren oder löschen.

- **Erstellen**: Klicken Sie auf **Umgebung hinzufügen**, geben Sie einen Namen wie `staging` ein und klicken Sie dann auf **Erstellen**.
- **Wechseln**: Wählen Sie sie in der Liste aus oder nutzen Sie das Umgebungsmenü in der oberen Leiste.
- **URL festlegen**: Klicken Sie auf das Stiftsymbol und geben Sie ein, wo die App läuft, zum Beispiel `https://my-app-staging.vercel.app`. Analytics, der visuelle Editor und die Browser-Anfragen mit dem öffentlichen Schlüssel funktionieren dann auf dieser Domain. Ohne URL verwendet die Umgebung die des Projekts.
- **Inhalte kopieren**: Klicken Sie auf **Migrieren**, wählen Sie Quelle und Ziel und dann, was kopiert werden soll. **Nur fehlende auffüllen** behält die vorhandenen Inhalte des Ziels, **Alles überschreiben** ersetzt sie.
- **Löschen**: Klicken Sie auf das Papierkorbsymbol und halten Sie dann die Schaltfläche zur Bestätigung gedrückt. Inhalte und Einstellungen der Umgebung gehen verloren.

In der CLI lädt `--env staging` die Datei `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` speichert die Konfiguration in der Umgebung, einschließlich `auth.applicationURL`. Die Einstellungen des Projekts ändern sich nicht.

<StudioView page="projects#general" highlight="environments" />

## KI und Auto-Fill einrichten

**Wo:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **OpenRouter verwenden**: Führen Sie die KI-Funktionen mit Ihrem eigenen OpenRouter-Schlüssel und -Modell aus. Sie verbrauchen dann nicht mehr die KI-Credits Ihres Tarifs.
- **Automatisch beim Push ausfüllen**: Übersetzt fehlende Inhalte automatisch, wenn sich ein Wörterbuch ändert.

<StudioView page="projects#ai" highlight="auto-fill" />

Siehe [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/autoFill.md), um aus Ihrer Codebase heraus zu übersetzen.

## Ein Git-Repository verbinden

**Wo:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio unterstützt GitHub, GitLab (auch self-hosted), Bitbucket, Codeberg und Gitee. Klicken Sie auf einen Anbieter: Ist Ihr Konto noch nicht verbunden, öffnet sich sofort dessen Autorisierungsseite. Wählen Sie dann das Repository aus. Enthält es eine einzige Intlayer-Konfigurationsdatei, verwendet Studio diese ohne Nachfrage.

Nach dem Verbinden schlägt ein Dialog vor, einen [Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md) zu erstellen, falls das Projekt keinen hat.

Sie können außerdem:

- **Den Branch ändern**: Bearbeiten Sie **Branch** im verbundenen Repository und klicken Sie auf **Speichern**. Der Branch muss die Konfigurationsdatei enthalten.
- **Studio-Änderungen in das Repository committen**: Wird in Studio ein Wörterbuch mit dem Speicherort `hybrid` bearbeitet, wird seine `.content`-Datei aktualisiert und committet.
- **Komponentencode als Übersetzungskontext verwenden**: Wenn Studio ein vom [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) extrahiertes Wörterbuch übersetzt, erhält die KI den Quellcode der Komponente aus dem Repository und weiß so, wo jeder Text angezeigt wird. CSS-Klassen werden entfernt und erkannte Secrets geschwärzt. Standardmäßig aktiviert.
- **CI konfigurieren**: Prüfen Sie, ob das Repository einen CI-Workflow hat, und fügen Sie einen hinzu, der Ihre Anwendung baut, wenn sich Inhalte ändern.
- **Webhook hinzufügen**: Rufen Sie Vercel, Netlify oder Ihre eigene Pipeline auf, wenn sich Inhalte ändern.

<StudioView page="projects#repository" highlight="provider" />

Siehe [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md).

## Die Nutzung eines Projekts verfolgen

**Wo:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **KI-Nutzung**: Credits, Tokens und Anfragen der letzten 7, 30 oder 90 Tage, Tag für Tag. Aufrufe mit Ihrem eigenen KI-Schlüssel zählen bei den Tokens, nicht bei den Credits.
- **Funktionen**, **Modelle** und **Zugriffsschlüssel** schlüsseln diese Nutzung auf. Mitglieder sehen nur die Zugriffsschlüssel, die sie selbst erstellt haben.
- **Mitglieder** zeigt die Nutzung jedes Mitglieds, nur für Admins.
- **Speicher**: Größe der Datenbanktabellen und Assets des Projekts sowie das, was im Tarif der Organisation noch übrig ist. Eine selbst gehostete Instanz hat kein Speicherlimit, daher ist der Punkt ausgeblendet.

Organisations-Admins können von **Projekt** zu **Organisation** umschalten, um alle Projekte zusammen zu sehen.

<StudioView page="projects#usage" />

## Ein Projekt löschen

> [!WARNING]
> Das lässt sich nicht rückgängig machen. Alles im Projekt wird in jeder Umgebung gelöscht: Wörterbücher, Tags, Assets und ihre Dateien, Datenbanktabellen, Feature-Flags, Experimente, Analytics, Zugriffsschlüssel und Einstellungen.

Nur Projekt-Admins sehen diesen Bereich.

1. Öffnen Sie [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) und klicken Sie auf **Projekt löschen**.
2. Prüfen Sie die Liste dessen, was mit dem Projekt gelöscht wird.
3. Geben Sie den Projektnamen ein, oder kopieren Sie ihn mit der Schaltfläche und fügen Sie ihn ein.
4. Halten Sie **Löschen** zur Bestätigung gedrückt.

Ein mit anderen Projekten geteiltes Wörterbuch bleibt erhalten. Es wird nur aus diesem Projekt entfernt. Die Konten der Projektmitglieder bleiben ebenfalls erhalten.

<StudioView page="projects#danger-zone" highlight="delete" />

## Nützliche Links

- [Wo Sie alles in Studio finden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/navigation.md)
- [Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md)
- [Mitglieder und Rollen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md)
- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

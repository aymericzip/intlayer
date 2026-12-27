---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Inhalte in Intlayer Studio verwalten: Wörterbücher und Übersetzungen"
description: "Erstellen, bearbeiten, übersetzen, zusammenführen und löschen Sie Wörterbücher in Intlayer Studio, bearbeiten Sie Inhalte auf Ihrer Website und organisieren Sie sie mit Tags, Sammlungen und Varianten."
keywords:
  - Wörterbücher
  - Übersetzungen
  - Content Management
  - Visueller Editor
  - Tags
  - Sammlungen
  - Varianten
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Inhalte in Intlayer Studio verwalten

Inhalte liegen in Wörterbüchern. Bearbeiten Sie sie aus einer Liste, übersetzen Sie sie nebeneinander oder bearbeiten Sie sie direkt auf Ihrer Website.

| Seite                                                 | Verwenden Sie sie, um                                        |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| [/](https://studio.intlayer.org)                      | den Übersetzungsfortschritt und Fehlendes zu sehen           |
| [/dictionary](https://studio.intlayer.org/dictionary) | Wörterbücher zu finden, erstellen, bearbeiten und zu löschen |
| [/translate](https://studio.intlayer.org/translate)   | mehrere Wörterbücher auf einer Seite zu übersetzen           |
| [/editor](https://studio.intlayer.org/editor)         | Inhalte auf Ihrer laufenden Website zu bearbeiten            |

Alle vier verwenden die in der oberen Leiste ausgewählte Umgebung. Prüfen Sie diese vor dem Bearbeiten.

> Projektmitglieder können Wörterbücher erstellen und bearbeiten, aber nur Admins können sie löschen. Prüfer bearbeiten Übersetzungen, nicht die Ausgangssprache. Siehe [Mitglieder und Rollen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md#projektrollen).

## Inhaltsverzeichnis

<TOC/>

## Wörterbücher hinzufügen

- **Aus Ihrem Code**: Führen Sie [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/push.md) aus.
- **Aus Studio**: Öffnen Sie [/dictionary](https://studio.intlayer.org/dictionary), klicken Sie auf **Erstellen** und geben Sie einen Schlüssel ein. Ihre Anwendung liest das Wörterbuch über diesen Schlüssel.

<StudioView page="dictionary" highlight="create" />

## Ein Wörterbuch bearbeiten

Klicken Sie in [der Liste](https://studio.intlayer.org/dictionary) auf ein Wörterbuch oder öffnen Sie `/dictionary/<dictionary-key>`. Die Seite hat diese Tabs:

- **Inhalt**: die Felder und ihre Übersetzungen.
- **Details**: Titel, Beschreibung, Tags, Speicherort und Typ.
- **Metadaten**: zusätzliche Daten wie ein Slug oder ein Datum.

Bearbeiten Sie die Felder und klicken Sie dann auf **Änderungen speichern**. Fahren Sie mit der Maus über die Schaltfläche, um jede Änderung vor dem Speichern zu prüfen. **Änderungen verwerfen** kehrt zur gespeicherten Version zurück.

Ihre Website zeigt den neuen Inhalt beim nächsten Build oder sofort mit [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md).

## Inhalte übersetzen

- **Ein Wörterbuch**: Filtern Sie im Tab **Inhalt** nach **Fehlend** und tippen Sie dann die Übersetzungen ein oder füllen Sie mit den KI-Schaltflächen eine Zeile oder Spalte aus. Prüfen Sie die KI-Werte vor dem Speichern.
- **Mehrere Wörterbücher**: Öffnen Sie [/translate](https://studio.intlayer.org/translate), bearbeiten Sie sie und klicken Sie dann auf **Alles speichern**.
- **Automatisch**: Aktivieren Sie [Auto-Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md#ki-und-auto-fill-einrichten). Die Schaltfläche **Übersetzungsstatus** erscheint dann in der oberen Leiste und zeigt laufende Jobs an.

KI-Übersetzung verbraucht die [KI-Credits](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/organization.md#ki-credits-und-speicher-verfolgen) Ihrer Organisation, sofern das Projekt keinen eigenen KI-Schlüssel hat.

<StudioView page="translate" />

## Inhalte auf Ihrer Website bearbeiten

Öffnen Sie [/editor](https://studio.intlayer.org/editor). Studio zeigt Ihre Anwendung an: Drücken Sie lange auf einen Text oder klicken Sie ihn mit `Ctrl`/`⌘` an, um sein Wörterbuch zu bearbeiten.

Die Seite benötigt die Anwendungs-URL in der [Projektkonfiguration](https://studio.intlayer.org/projects#configuration) und das Package `@intlayer/editor` in Ihrer Anwendung. Siehe die [Einrichtungsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md#editor--und-analytics-pakete-installieren).

<StudioView page="editor" />

## Wörterbücher löschen

- **Eines**: Öffnen Sie es und klicken Sie auf **Wörterbuch löschen**, dann halten Sie die Schaltfläche zur Bestätigung gedrückt.
- **Mehrere**: Markieren Sie sie in [der Liste](https://studio.intlayer.org/dictionary), klicken Sie auf **Löschen** und halten Sie dann die Schaltfläche zur Bestätigung gedrückt.

Das Löschen eines Wörterbuchs in Studio löscht nicht die `.content`-Datei in Ihrem Code.

## Duplikate zusammenführen

Wenn zwei Wörterbücher denselben Schlüssel haben, erscheint über [der Liste](https://studio.intlayer.org/dictionary) eine Schaltfläche **Zusammenführen**. Wählen Sie, welches behalten werden soll: Seine Werte haben Vorrang, das andere wird gelöscht.

## Mit Tags, Sammlungen und Varianten organisieren

| Seite                                                 | Verwenden Sie sie, um                                                                                                                                                               |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Wörterbücher zu gruppieren und der KI Anweisungen zu geben, etwa einen Tonfall oder ein Glossar                                                                                     |
| [/collection](https://studio.intlayer.org/collection) | Listen von Elementen mit gemeinsamem Schlüssel zu verwalten. Siehe [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | mehrere Versionen desselben Inhalts zu verwalten. Siehe [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md)                  |

Diese Seiten können in der Seitenleiste ausgeblendet sein. Siehe [Einen ausgeblendeten Bereich anzeigen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/navigation.md#einen-ausgeblendeten-bereich-anzeigen).

## Bilder hochladen

Öffnen Sie [/assets](https://studio.intlayer.org/assets), klicken Sie auf **Bild hochladen** und dann auf **URL kopieren**, um das Bild in Ihren Inhalten zu verwenden.

Nutzen Sie die Suchleiste, um ein Bild nach Namen zu finden, und den **Anzeigemodus**, um zwischen Raster und Liste zu wechseln.

### Pro Sprache ein anderes Bild anzeigen

In einem mehrsprachigen Projekt öffnet sich nach jedem Upload **Sprachen**. Bei einem vorhandenen Bild klicken Sie auf das Symbol **Sprachen** auf seiner Karte. Klicken Sie neben einer Sprache auf **Bild hinzufügen**, um deren Bild festzulegen.

Klicken Sie bei einem Bild auf **Größer anzeigen**, um seine Versionen zu durchsuchen: zuerst das Standardbild, dann jede Sprache, die Sie dort ersetzen oder entfernen können.

Die URL, die Sie in Ihren Inhalten verwenden, ändert sich nicht. Das Bild wird in dieser Reihenfolge ausgewählt:

1. Der Search Param `locale`: `https://…/image.png?locale=fr`
2. Das Cookie `INTLAYER_LOCALE` des Besuchers
3. Das Standardbild

`fr-CA` verwendet das Bild von `fr`, wenn es keines hat. Wurde die URL bereits verwendet, bevor Sie eine Sprache hinzugefügt haben, können Caches bis zu einer Stunde lang das vorherige Bild ausliefern.

> Ein Browser sendet das Cookie nur an die Domain, für die es gesetzt wurde. Wenn Ihre Website und die Intlayer API auf verschiedenen Domains liegen (bei der gehosteten Version immer der Fall), hängen Sie `?locale=` an die URL an.

## Häufig gestellte Fragen

<FAQ>

<Question title="Warum ist mein Wörterbuch nicht in der Liste?">

Prüfen Sie das Projekt und die Umgebung in der oberen Leiste und dann die Filter der Liste. Existiert das Wörterbuch nur in Ihrem Code, pushen Sie es zuerst.

</Question>
<Question title="Warum kann ich ein Wörterbuch nicht bearbeiten oder speichern?">

Das Erstellen und Bearbeiten von Wörterbüchern erfordert die Rolle **Administrator** oder **Mitglied** im Projekt. Prüfer können nur Übersetzungen bearbeiten, nicht die Ausgangssprache, und ein auf bestimmte Sprachen beschränktes Mitglied bearbeitet nur diese. Einige Felder sind zudem schreibgeschützt, weil sie aus Ihrem Code stammen.

</Question>
<Question title="Soll ich ein Wörterbuch oder eine Datenbanktabelle verwenden?">

Verwenden Sie Wörterbücher für die Texte Ihrer Oberfläche und [Tabellen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md#dictionary-oder-tabelle?) für Ihre Daten, etwa Produkte oder Artikel.

</Question>

</FAQ>

## Nützliche Links

- [Wo Sie alles in Studio finden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/navigation.md)
- [Intlayer Studio einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Feature Flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md)

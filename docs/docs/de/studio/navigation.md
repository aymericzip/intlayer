---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Intlayer-Studio-Navigation: Wo Sie jede Seite und Einstellung finden"
description: "Finden Sie für jede Aufgabe die richtige URL in Intlayer Studio: Zugriffsschlüssel erstellen, Mitglieder hinzufügen, Wörterbücher verwalten, Umgebung wechseln, Tarif ändern oder Konto löschen."
keywords:
  - Intlayer Studio
  - Navigation
  - Dashboard
  - Zugriffsschlüssel
  - Mitglieder
  - Wörterbücher
  - Kontoeinstellungen
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Intlayer-Studio-Navigation

Die direkte URL für jede Aufgabe in [Intlayer Studio](https://studio.intlayer.org).

Self-hosted? Ersetzen Sie `https://studio.intlayer.org` durch Ihre URL. Die Pfade sind dieselben.

## Inhaltsverzeichnis

<TOC/>

## Bevor Sie beginnen: Organisation, Projekt, Umgebung

Studio hat drei Ebenen:

- Eine **Organisation** enthält die Mitglieder, den Tarif und die Projekte.
- Ein **Projekt** enthält die Inhalte, die Zugriffsschlüssel und die Konfiguration einer Anwendung.
- Eine **Umgebung** (`production`, `staging`…) hat ihre eigene Version der Inhalte eines Projekts.

Studio-URLs enthalten nicht den Projektnamen. **Jede Seite zeigt die in der oberen Leiste ausgewählte Organisation, das Projekt und die Umgebung an**: Öffnet ein Link die falschen Inhalte, prüfen Sie diese zuerst.

<StudioView page="overview" highlight="projects" />

## Eine Seite nach Aufgabe finden

### Konto

| Ich möchte…                            | Gehe zu                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| Mich anmelden                          | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| Ein Konto erstellen                    | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| Ein vergessenes Passwort zurücksetzen  | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| Name, Avatar oder Passwort ändern      | [/profile](https://studio.intlayer.org/profile)                                 |
| 2FA aktivieren oder Passkey hinzufügen | [/profile](https://studio.intlayer.org/profile)                                 |
| GitHub, GitLab oder Google verbinden   | [/profile](https://studio.intlayer.org/profile), **Verbundene Konten**          |
| Mein Konto löschen                     | [/profile](https://studio.intlayer.org/profile), **Konto löschen** ganz unten   |

Siehe [Ihr Konto verwalten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/account.md).

### Projekt

| Ich möchte…                                              | Gehe zu                                                                       |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Ein Projekt erstellen, öffnen oder umbenennen            | [/projects](https://studio.intlayer.org/projects)                             |
| Einen Zugriffsschlüssel erstellen, erneuern oder löschen | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Ein Mitglied zum Projekt hinzufügen, Zugriff beschränken | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Sprachen oder Anwendungs-URL ändern                      | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Eine Umgebung erstellen, migrieren oder löschen          | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Eigenen KI-Schlüssel verwenden, Auto-Fill aktivieren     | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Git-Repository, CI oder Webhooks verbinden               | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| KI-Nutzung pro Tag und Speicher ansehen                  | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Ein Projekt löschen                                      | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Siehe [Projekte verwalten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md) und [Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md).

### Organisation

| Ich möchte…                                    | Gehe zu                                                                           |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| Die Organisation umbenennen                    | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Mitglied einladen oder entfernen, Rolle ändern | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Tarif ändern, Rechnungen ansehen               | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| KI-Credits und Speicher ansehen                | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| SSO einrichten                                 | [/organization#security](https://studio.intlayer.org/organization#security)       |
| E-Mails über meinen eigenen Anbieter senden    | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Die Organisation löschen                       | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Siehe [Mitglieder und Rollen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md) und [Ihre Organisation verwalten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/organization.md).

### Inhalt

| Ich möchte…                                             | Gehe zu                                                             |
| ------------------------------------------------------- | ------------------------------------------------------------------- |
| Den Übersetzungsfortschritt sehen                       | [/](https://studio.intlayer.org), die Seite **Übersicht**           |
| Ein Wörterbuch erstellen, bearbeiten oder löschen       | [/dictionary](https://studio.intlayer.org/dictionary)               |
| Ein einzelnes Wörterbuch öffnen                         | `/dictionary/<dictionary-key>`                                      |
| Mehrere Wörterbücher nebeneinander übersetzen           | [/translate](https://studio.intlayer.org/translate)                 |
| Inhalte direkt auf meiner Website bearbeiten            | [/editor](https://studio.intlayer.org/editor)                       |
| Sammlungen verwalten                                    | [/collection](https://studio.intlayer.org/collection)               |
| Varianten verwalten                                     | [/variants](https://studio.intlayer.org/variants)                   |
| Der KI mit Tags Anweisungen geben                       | [/tags](https://studio.intlayer.org/tags)                           |
| Das Glossar festlegen, dem die KI folgt                 | [/glossary](https://studio.intlayer.org/glossary)                   |
| Bilder hochladen                                        | [/assets](https://studio.intlayer.org/assets)                       |
| Tabellen und Datensätze durchsuchen                     | [/database](https://studio.intlayer.org/database)                   |
| Datensätze importieren oder exportieren                 | `/database/<table>`                                                 |
| Jede andere Liste als JSON importieren oder exportieren | **JSON importieren** und **JSON exportieren** in ihrer Symbolleiste |
| Das Schema einer Tabelle lesen                          | `/database/<table>/schema`                                          |
| Eine Tabelle leeren oder löschen                        | `/database/<table>/settings`                                        |

Siehe [Inhalte verwalten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/content.md) und [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md).

### Release und Messung

| Ich möchte…                                 | Gehe zu                                                                     | Anleitung                                                                                                                  |
| ------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Ein Feature-Flag schalten                   | [/flags](https://studio.intlayer.org/flags)                                 | [Feature Flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md)                            |
| Einen A/B-Test ansehen oder starten         | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md)                                 |
| Einen A/B-Test erstellen                    | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md)                                 |
| Besucher, Seiten und Sprachen ansehen       | [/analytics](https://studio.intlayer.org/analytics)                         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md)                                    |
| Die mit `track()` gesendeten Ziele ansehen  | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md)                                    |
| Einen Conversion-Funnel erstellen           | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md#funnels)                            |
| Die Analytics-Daten löschen                 | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md#daten-loschen)                      |
| Die Ergebnisse eines A/B-Tests zurücksetzen | `/experiments/<experiment-key>/setup`                                       | [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md#ein-laufendes-experiment-andern) |
| Meine Website auf i18n-SEO-Probleme scannen | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                            |
| Mein GitHub-Repository online bearbeiten    | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                            |

## In der Oberfläche navigieren

### Obere Leiste

- **Menüs für Organisation, Projekt und Umgebung**: Wechseln Sie zwischen ihnen oder erstellen Sie eine Organisation oder ein Projekt. Das Umgebungsmenü öffnet sich nur, wenn das Projekt mehrere Umgebungen hat.
- **Anwendungsmenü**: erscheint, wenn `auth.applicationURL` mehrere URLs enthält. Es wählt die URL, die der visuelle Editor, der Scanner und der Link zur Website öffnen. Analytics behält einen eigenen Domainfilter.
- **Suche** (`Ctrl + K` oder `⌘ K`): öffnet jede Seite, jedes Wörterbuch, jede Datenbanktabelle oder jeden Tag und wechselt das Theme.
- **Nutzungsring**: verbleibende KI-Credits und Speicher.
- **KI-Assistent**: beantwortet Fragen zu Ihrem Projekt und kann Änderungen vornehmen, die Sie zuerst genehmigen.

Klicken Sie auf das Infosymbol neben dem Titel einer Seite (**Über diese Seite**), um zu sehen, wofür sie dient, und ihre Anleitung zu öffnen.

Sprache und Theme von Studio finden Sie am unteren Seitenrand.

<StudioView page="assistant" />

### Seitenleiste

Die Seitenleiste gruppiert Seiten in **Inhalt**, **Entwicklung**, **Einblicke** und **Einstellungen**.

- Klicken Sie auf **Zurück zu allen Projekten**, um das aktuelle Projekt zu verlassen und die Liste zu sehen. Von dort zeigt **Zurück zu allen Organisationen** Ihre Organisationen.
- Klicken Sie unten auf Ihre E-Mail, um Ihr Profil zu öffnen, ein weiteres Konto hinzuzufügen oder sich abzumelden.
- Fahren Sie mit der Maus über eine Wörterbuch-, Tag-, Tabellen- oder Editor-Seite und öffnen Sie **Weitere Aktionen**, um sie anzuheften oder umzubenennen. Ziehen Sie Einträge, um sie neu anzuordnen.
- Öffnen Sie ein Wörterbuch, einen Tag, eine Tabelle oder einen Datensatz und klicken Sie auf das Pin-Symbol (**An die Seitenleiste anheften**), um den Eintrag in der Seitenleiste zu behalten.
- Drücken Sie `Alt + ←`, um die Seitenleiste einzuklappen.

<StudioView page="dictionary" />

### Einen ausgeblendeten Bereich anzeigen

Standardmäßig ausgeblendet:

| Bereich                                        | So wird er angezeigt                                                                                                                                                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Datenbank, Varianten, Feature-Flags, A/B-Tests | Werden angezeigt, sobald Ihre gepushte Konfiguration sie deklariert. Um sie früher anzuzeigen, klicken Sie auf das Einstellungssymbol (**Sichtbare Bereiche**).                                        |
| Sammlungen, Tags                               | Werden angezeigt, sobald ein Wörterbuch sie verwendet. Um sie früher anzuzeigen, verwenden Sie **Sichtbare Bereiche**.                                                                                 |
| Glossar                                        | Anfangs immer ausgeblendet. Um es anzuzeigen, verwenden Sie **Sichtbare Bereiche**.                                                                                                                    |
| Editor                                         | Wird angezeigt, sobald `editor.enabled` in Ihrer gepushten Konfiguration `true` ist. Um ihn früher anzuzeigen, verwenden Sie **Sichtbare Bereiche**.                                                   |
| IDE                                            | Wird angezeigt, sobald in [/projects#repository](https://studio.intlayer.org/projects#repository) ein GitHub-Repository verbunden ist. Um sie früher anzuzeigen, verwenden Sie **Sichtbare Bereiche**. |
| Ressourcen                                     | Wird angezeigt, sobald das Projekt ein Asset hat. Um das erste hochzuladen, verwenden Sie **Sichtbare Bereiche**.                                                                                      |
| Scanner                                        | Wird angezeigt, sobald die Anwendungs-URL des Projekts öffentlich ist. Eine `localhost`-URL kann nicht gescannt werden.                                                                                |
| Analyse                                        | Wird angezeigt, sobald `@intlayer/analytics` in Ihrer gepushten Konfiguration aktiviert ist oder Besuche erfasst werden. Um sie früher anzuzeigen, verwenden Sie **Sichtbare Bereiche**.               |

**Wörterbücher** und **Übersetzen** werden standardmäßig angezeigt. Um einen der Bereiche auszublenden, deaktivieren Sie ihn unter **Sichtbare Bereiche**.

Führen Sie `npx intlayer config push` aus, um diese Standardwerte aus Ihrer `intlayer.config.ts` zu aktualisieren. Sie können weiterhin jeden Bereich unter **Sichtbare Bereiche** aktivieren oder deaktivieren: Ihr Browser merkt sich Ihre Auswahl, bis ein Push die Standardwerte ändert.

Auch Ihre Rolle kann einen Bereich ausblenden: Datenbank, Feature-Flags und A/B-Tests erfordern die entsprechende Leseberechtigung.

## Häufig gestellte Fragen

<FAQ>

<Question title="Warum öffnet /projects die Einstellungen eines Projekts statt der Liste?">

Ein Projekt ist ausgewählt. Klicken Sie oben in der Seitenleiste auf **Zurück zu allen Projekten**, um die Liste zu sehen.

</Question>
<Question title="Warum lande ich auf der Projekt- oder Organisationsseite, wenn ich einen Link öffne?">

Die Seite benötigt ein Projekt, und keines ist ausgewählt. Wählen Sie eine Organisation, dann ein Projekt und öffnen Sie den Link erneut.

</Question>
<Question title="Warum ist eine Schaltfläche deaktiviert oder ein Bereich nicht vorhanden?">

Ihre Rolle erlaubt die Aktion nicht. Das Löschen eines Projekts wird beispielsweise nur Projekt-Admins angezeigt. Siehe [Mitglieder und Rollen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md).

</Question>

</FAQ>

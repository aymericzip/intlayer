---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "Was ist ein Translation-Management-System (TMS)? Leitfaden 2027"
description: "Was ein Translation-Management-System macht, wie TMS abrechnen, welche TMS Open Source sind und wann ein Entwicklerteam, das mit KI übersetzt, ohne auskommt."
keywords:
  - translation management system
  - übersetzungsmanagementsystem
  - TMS
  - was ist ein TMS
  - open source translation management system
  - kostenloses TMS
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# Was ist ein Translation-Management-System, und brauchen Sie noch eines?

Ein Translation-Management-System (TMS) ist eine Software, die den Text eines Produkts in allen Sprachen speichert, ihn an Übersetzer oder maschinelle Übersetzung schickt und die übersetzten Dateien an das Produkt zurückliefert. Es sitzt zwischen dem Code, in dem die Strings verwendet werden, und den Menschen, die sie übersetzen.

Zwanzig Jahre lang war diese Zwischenschicht nötig: Übersetzer konnten nicht in einem Git-Repository arbeiten, und Übersetzung war langsam und teuer genug, um einen eigenen Workflow zu rechtfertigen. Große Sprachmodelle haben Übersetzung inzwischen schnell und billig gemacht, und damit fällt ein großer Teil des Grundes für diesen Workflow weg. Im Folgenden: was ein TMS heute leistet, wie es abgerechnet wird, welche TMS Open Source sind und wann ein Entwicklerteam darauf verzichten kann.

## Inhaltsverzeichnis

<TOC/>

## Was ein TMS macht

Die meisten TMS decken dieselben Aufgaben ab:

- Sync mit dem Code: Eine CLI oder Git-Integration schiebt Quell-Strings auf die Plattform und holt Übersetzungen als Dateien oder Pull Requests zurück.
- Ein Editor für Übersetzer: ein String nach dem anderen, mit Quelltext, Kommentaren, Screenshots oder einer Live-Vorschau der Seite.
- Translation Memory und Glossar: Bereits übersetzte Sätze werden wiederverwendet, vereinbarte Begriffe werden durchgesetzt.
- Maschinelle und KI-Übersetzung: ein erster Entwurf von DeepL, Google oder einem großen Sprachmodell.
- Workflow: Sprachen zuweisen, prüfen, freigeben, Fortschritt pro Locale verfolgen.
- Qualitätsprüfungen: fehlende Platzhalter, Längenbegrenzungen, uneinheitliche Begriffe.
- Auslieferung: Dateien im Repo oder Over-the-Air-Updates über ein CDN für Mobile-Apps.

## Wie TMS abrechnen

Drei Zähler, oft kombiniert:

| Zähler          | Was gezählt wird                                                    | Beispiel                                                                   |
| :-------------- | :------------------------------------------------------------------ | :------------------------------------------------------------------------- |
| Hosted Words    | Quellwörter mal Zielsprachen, solange sie gespeichert sind          | Crowdin: 500 Wörter in 10 Sprachen verbrauchen 5.000 Hosted Words          |
| Processed Words | Jedes erstellte oder geänderte Wort, durch Menschen, Import oder KI | Lokalise: Ein KI-Durchlauf über geänderten Text zählt erneut               |
| Seats           | Personen mit Zugang, teils nach Rolle                               | Seats für Entwickler, Übersetzer und Reviewer zu unterschiedlichen Preisen |

Zusätzlich zur Plattform verkaufen manche Anbieter menschliche Übersetzung pro Wort. Phrase nennt professionelle Übersetzung ab 0,06 US$ pro Wort.

Um Preise zu vergleichen, rechnen Sie sie auf Ihr eigenes Wachstum hoch: Hosted Words steigen mit jeder neuen Locale, Processed Words mit jeder Änderung (auch durch KI) und Seats mit dem Team.

## Die TMS-Landschaft

Preise von der Preisseite des jeweiligen Anbieters am 10. Dezember 2026.

| TMS      | Lizenz                                    | Self-Hosting           | Abrechnungsgrundlage                                 |
| :------- | :---------------------------------------- | :--------------------- | :--------------------------------------------------- |
| Crowdin  | Proprietär                                | Nein                   | Hosted Words, Pro ab 75 $/Monat (jährlich)           |
| Lokalise | Proprietär                                | Nein                   | Processed Words, ab 149 $/Monat                      |
| Phrase   | Proprietär                                | Nein                   | Plattformpläne, plus Übersetzung pro Wort            |
| Locize   | Proprietär, vom i18next-Team              | Nein                   | Wörter und Sprachen, Free-Plan, dann ab 7 $/Monat    |
| Tolgee   | Open Core: Apache-2.0 plus eine EE-Lizenz | Ja                     | Cloud ab 59 €/Monat (jährlich), EE-Lizenzschlüssel   |
| Weblate  | GPL-3.0                                   | Ja                     | Kostenlos selbst gehostet, kostenpflichtiges Hosting |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Ja, ohne Nutzungslimit | Kostenlos selbst gehostet, Cloud-Pläne               |

Mehrere TMS-Anbieter finanzieren auch i18n-Bibliotheken. Die README von i18next stellt Locize als offiziellen Dienst seiner Macher vor. Crowdin hat `next-intl`, Lingui und `vue-i18n` gesponsert. Paraglide ist im November 2026 zu General Translation gewechselt. Eine Bibliothek, die von einer Plattform mit Wortabrechnung finanziert wird, hat wenig Grund, Übersetzung in Ihrem Repo kostenlos zu machen.

## Open-Source-TMS

Wenn Ihnen die Plattform selbst gehören muss, schauen Sie sich diese drei an:

- Weblate ist vollständig quelloffen unter der GPL und liest die meisten Dateiformate. Es kommt einem klassischen gehosteten TMS als Open-Source-Lösung am nächsten, Translation Memory inklusive.
- Tolgee ist Open Core. Der Großteil des Codes steht unter Apache-2.0, aber die offiziellen Binaries enthalten Enterprise-Module unter einer eigenen Lizenz, die per Schlüssel freigeschaltet werden.
- Intlayer steht durchgehend unter MIT (Studio: Apache 2.0 + Commons Clause): Bibliothek, CLI, Visual Editor, CMS-Backend und Dashboard. Im selbst gehosteten Modus hat das Backend kein Limit bei Seats, Wörtern oder Projekten, und die KI läuft über Ihren eigenen Anbieter. Es zielt nur auf JavaScript-Frameworks und hat kein Translation Memory.

- [Self-Hosting-Anleitung für Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

## Brauchen Sie noch ein TMS?

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Ein TMS setzt einen zentralen Katalog pro Locale voraus, der außerhalb des Codes von Menschen bearbeitet wird, die kein Git nutzen. Wenn das zutrifft, ist es das richtige Werkzeug.

Sie brauchen wahrscheinlich eines, wenn:

- Übersetzer oder Agenturen den Großteil der Arbeit machen und Translation Memory sowie Glossare brauchen;
- das Produkt mehrere Plattformen umfasst: Web, natives iOS und Android, Backend-E-Mails, Dokumente;
- eine Rechts- oder Markenprüfung jeden String vor dem Release freigeben muss.

Sie können wahrscheinlich darauf verzichten, wenn:

- Entwickler die Texte schreiben und Übersetzungen in Pull Requests prüfen;
- ein KI-Modell den ersten Entwurf jeder Locale liefert;
- die App mit einem einzigen JavaScript-Framework gebaut ist.

Im zweiten Fall wandern die Aufgaben des TMS ins Repo. Die Inhalte liegen neben der Komponente, die CLI füllt fehlende Locales mit Ihrem eigenen KI-Key, die CI schlägt bei einer fehlenden Übersetzung fehl, und ein Visual Editor oder CMS deckt die Menschen ab, die keinen Code schreiben. Auf diesem Ablauf baut das [Intlayer-TMS](https://intlayer.org/tms) auf.

- [Intlayer-TMS](https://intlayer.org/tms)
- [Übersetzungen in CI/CD automatisieren](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_in_ci_cd_pipelines.md)
- [i18n pro Komponente oder zentral](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Was ist der Unterschied zwischen einem TMS und einem CAT-Tool?">

Ein CAT-Tool (computergestützte Übersetzung) ist der Editor, in dem ein Übersetzer arbeitet, mit Translation Memory und Terminologievorschlägen. Ein TMS verwaltet den gesamten Ablauf darum herum: Projekte, Dateien, Personen, Fristen und Auslieferung. Die meisten modernen TMS enthalten einen CAT-Editor.

</Question>

<Question title="Was ist der Unterschied zwischen einem TMS und einem CMS?">

Ein CMS verwaltet Inhalte: Seiten, Artikel, Produktdaten, meist zuerst in einer Sprache. Ein TMS verwaltet die Übersetzung von Inhalten, die woanders liegen. Headless-CMS mit eingebauter Lokalisierung, etwa das Intlayer Studio, verwischen die Grenze für App-Inhalte.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Question>

<Question title="Gibt es ein kostenloses Translation-Management-System?">

Weblate und Intlayer sind selbst gehostet kostenlos und ohne Nutzungslimit. Die selbst gehostete Version von Tolgee ist für den Apache-2.0-Teil kostenlos. Crowdin ist für öffentliche Open-Source-Projekte kostenlos, und mehrere gehostete TMS haben einen kleinen Free-Plan.

</Question>

<Question title="Welches TMS eignet sich am besten für Entwickler?">

Das hängt davon ab, wer übersetzt. Wenn es Übersetzer sind, wählen Sie das TMS mit der besten Git-Integration für Ihren Stack und einem Zähler, der zu Ihrem Release-Tempo passt. Wenn Entwickler und KI übersetzen, entfällt mit einer Bibliothek mit KI-Übersetzung in der CLI der Sync-Schritt komplett. Die [Seiten zu Alternativen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/crowdin.md) vergleichen die wichtigsten Optionen.

- [Seiten zu Alternativen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Weiterführende Links

- [Crowdin-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/crowdin.md)
- [Lokalise-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/Lokalise.md)
- [Phrase-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/phrase.md)
- [Software-Lokalisierungstools für JavaScript-Apps](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/software_localization_tools.md)
- [Was ist Internationalisierung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/what_is_internationalization.md)

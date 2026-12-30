---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "Open-Source-Alternative zu Lokalise für JavaScript-Apps"
description: "Lokalise rechnet jetzt nach verarbeiteten Wörtern ab, KI inklusive. Intlayer ist eine Open-Source-Alternative für JS-Apps: selbst gehostet, eigene KI-Keys, typisierte Inhalte."
keywords:
  - lokalise alternative
  - lokalise konkurrenten
  - lokalise preise
  - open source lokalise alternative
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Erste Version
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Eine Open-Source-Alternative zu Lokalise für JavaScript-Apps

Lokalise hat sich als das Translation-Management-System (TMS) einen Namen gemacht, das Entwickler gern benutzt haben: ein aufgeräumter Editor, eine solide API, ein Figma-Plugin, Over-the-Air-Updates für Mobile-Apps. Für ein Produktteam, das Web, iOS und Android aus einem Satz Keys ausliefert, leistet es das nach wie vor gut.

Lokalise rechnet jetzt nach Processed Words ab, und KI-Übersetzung zählt mit. Wenn die KI den Großteil Ihrer Übersetzungen liefert, zahlen Sie den Wortpreis Ihres Plans für Arbeit, die beim Modellanbieter viel weniger kostet.

## Inhaltsverzeichnis

<TOC/>

## Kurze Antwort

Bleiben Sie bei Lokalise, wenn:

- Sie native iOS- und Android-Apps ausliefern und auf Over-the-Air-Updates für Strings angewiesen sind;
- Designer Texte in Figma bearbeiten, bevor Entwickler Code schreiben;
- Sie eine gehostete Plattform ohne eigene Infrastruktur wollen.

Schauen Sie sich Intlayer an, wenn:

- Ihr Produkt eine Web-App auf React, Next.js, Vue, Nuxt, Svelte, Angular oder einem anderen JavaScript-Framework ist;
- die KI den Großteil der Übersetzung erledigt und Sie im Grunde das Kontingent an Processed Words bezahlen;
- Sie typisierte Inhalte in der Codebase wollen oder selbst hosten müssen.

## Wie Lokalise heute abrechnet

Die Pläne von Lokalise basieren auf Processed Words, nicht auf Keys oder Seats. Laut Help Center zählt ein Wort, sobald ein Vorgang Inhalt in der Basissprache oder einer Zielsprache erstellt oder aktualisiert, ob von Hand, per Import, per KI oder per maschineller Übersetzung. Ein gelöschter Key, der erneut importiert wird, zählt noch einmal.

Pläne laut Preisseite von Lokalise am 10. Dezember 2026:

| Plan       | Preis         |
| :--------- | :------------ |
| Explorer   | 149 $/Monat   |
| Growth     | 379 $/Monat   |
| Advanced   | 1.049 $/Monat |
| Enterprise | auf Anfrage   |

Für ein Team, das zuerst mit KI übersetzt, zählt jede Änderung am Quelltext, die einen neuen KI-Durchlauf auslöst, die Wörter erneut, und der Preis der KI-Übersetzung richtet sich nach dem Plan statt nach den tatsächlichen Kosten des Modells.

## Derselbe Ablauf mit Intlayer

<iframe title="Visual Editor + CMS für Ihre Web-App: Intlayer erklärt" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer hält den Ablauf in Ihrem Repo und Ihrer CI:

- Jede Komponente hat eine `.content.ts`- oder JSON-Datei mit allen Locales. Die Typen werden generiert: `tsc` findet einen fehlenden Key, der Build eine fehlende Locale.
- `npx intlayer fill` schickt nur neue oder geänderte Felder an Ihren Anbieter (OpenAI, Anthropic, Mistral, Gemini) oder an ein lokales Modell über Ollama oder LM Studio. Eine Journal-Datei hält fest, was schon übersetzt ist, sodass unveränderter Text nie zweimal gesendet wird.
- Nicht-Entwickler bearbeiten Texte im Visual Editor, der über Ihrer App läuft und Änderungen in die Content-Dateien zurückschreibt. Das CMS übernimmt Inhalte, die sich ohne Deploy ändern müssen.
- Sie können die Intlayer-Cloud nutzen oder CMS und Editor mit Docker selbst hosten. Die selbst gehostete Version steht unter Apache-2.0 + Commons Clause, ohne Limit bei Seats, Wörtern oder Projekten.
- `intlayer scan` prüft eine deployte Seite auf `hreflang`, Canonical-Links, `<html lang>` und Inhalte anderer Locales, die ins JavaScript-Bundle gelangen. Ein TMS prüft das nicht.

- [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)
- [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Self-Hosting-Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)
- [scan-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/scan.md)

## Im Vergleich

|                     | Lokalise                                      | Intlayer                                      |
| :------------------ | :-------------------------------------------- | :-------------------------------------------- |
| Lizenz              | Proprietär                                    | MIT (Studio: Apache 2.0 + Commons Clause)     |
| Hosting             | Lokalise-Cloud                                | Kostenlos selbst gehostet oder Intlayer-Cloud |
| Abrechnung          | Processed Words, je nach Plan                 | Kostenlos selbst gehostet, Ihre Modellkosten  |
| KI-Übersetzung      | Integriert, zählt als Processed Words         | Ihr eigener Key oder ein lokales Modell       |
| Source of Truth     | Lokalise-Projekt, mit dem Repo synchronisiert | Das Repo, optional das CMS                    |
| Typsicherheit       | Hängt von Ihrer i18n-Bibliothek ab            | Aus den Inhalten generiert                    |
| Design-Tools        | Figma-Plugin                                  | Keine                                         |
| Mobile              | iOS- und Android-SDKs, Over-the-Air           | Nur React Native und Expo                     |
| Plattformen         | Alle                                          | Nur JavaScript-Frameworks                     |
| i18n- und SEO-Audit | Nein                                          | `intlayer scan`, Chrome-Erweiterung           |

## Wo Intlayer an Grenzen stößt

- Es deckt nur JavaScript-Frameworks ab: kein natives iOS oder Android, kein PHP, Ruby, Python, Java oder .NET.
- Es gibt keine Integration mit Design-Tools. In Figma geschriebene Texte müssen von Hand übertragen werden.
- Es gibt kein Translation Memory und keine Glossarverwaltung. Terminologie und Tonalität kommen in den Prompt `applicationContext`.
- Self-Hosting kostet Betriebsaufwand. Wer gar nichts betreiben will, nimmt die Cloud-Version oder bleibt bei einem gehosteten TMS.

## Häufig gestellte Fragen

<FAQ>

<Question title="Open-Source-i18n-Bibliothek oder TMS: Was passt besser zu einem von Entwicklern geführten Team?">

Wenn Entwickler die Texte schreiben und prüfen, gewinnt meist eine Bibliothek mit KI-Übersetzung in der CLI: eine Source of Truth, kein Sync und Typen auf jedem Key. Ein TMS lohnt sich, wenn Nicht-Entwickler den Großteil der Inhalte übersetzen oder das Produkt Plattformen umfasst, die die Bibliothek nicht abdeckt.

</Question>

<Question title="Welche sind die wichtigsten Konkurrenten von Lokalise?">

Gehostete TMS: Crowdin, Phrase, Transifex, Smartling. Open Source: Weblate unter der GPL und Tolgee, das Open Core ist. Für JavaScript-Apps, die mit KI übersetzen, ersetzt Intlayer das TMS durch eine Bibliothek, eine CLI und ein selbst hostbares CMS.

</Question>

<Question title="Welche Übersetzungsplattform passt zu einem Start-up ohne Ops-Aufwand?">

Eine gehostete. Bei Intlayer heißt das die Cloud-Version oder nur die CLI: `fill` und `test` laufen ohne Server in Ihrer bestehenden CI. Self-Hosting ist kostenlos, macht Sie aber für Backups und Upgrades verantwortlich.

</Question>

<Question title="Kann ich von Lokalise wechseln, ohne meine Komponenten umzuschreiben?">

Ja. Laden Sie Ihre Dateien aus Lokalise herunter und nutzen Sie dann den Compat-Adapter Ihrer Bibliothek (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) oder das JSON-Sync-Plugin. Ihre Komponenten behalten ihre aktuelle API.

- [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)
- [Sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)

</Question>

</FAQ>

## Weiterführende Links

- [Crowdin-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/crowdin.md)
- [Phrase-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/phrase.md)
- [Übersetzungen in CI/CD automatisieren](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_in_ci_cd_pipelines.md)
- [Fehlende Übersetzungen erkennen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md)

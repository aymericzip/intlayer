---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Open-Source-Alternative zu Phrase Strings für JS-Apps"
description: "Phrase Strings und Intlayer im Vergleich für JavaScript-Apps: Preismodell, Entwickler-Workflow, KI-Übersetzung mit eigenen Keys, Self-Hosting und Grenzen."
keywords:
  - phrase alternative
  - phrase strings alternative
  - memsource alternative
  - phrase tms
  - open source tms
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Erste Version
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# Eine Open-Source-Alternative zu Phrase Strings für JavaScript-Apps

Phrase sind zwei Produkte unter einer Marke. Memsource, ein Translation-Management-System (TMS) für Dokumente, kaufte im Januar 2021 Phrase, ein key-basiertes Tool für Software-Strings. Im September 2022 wurden die Marken zusammengelegt: Aus Memsource wurde Phrase TMS, aus dem ursprünglichen Produkt Phrase Strings.

Diese Geschichte erklärt, für wen Phrase gebaut ist: Lokalisierungsteams, die Übersetzung als eigene Abteilung betreiben, mit Agenturen, Translation Memories, Qualitätsbewertung und Workflows über Dokumente, Apps und Marketing-Inhalte hinweg. Viele Teams sehen ganz anders aus: Ein paar Entwickler liefern eine JavaScript-App aus und übersetzen das meiste davon mit KI.

## Inhaltsverzeichnis

<TOC/>

## Kurze Antwort

Bleiben Sie bei Phrase, wenn:

- ein Lokalisierungsteam Agenturen und freiberufliche Übersetzer steuert, mit Translation Memory und Qualitätsbewertung;
- Sie neben Ihrer App auch Dokumente, InDesign-Dateien oder Untertitel übersetzen;
- Ihr Einkauf einen Enterprise-Anbieter mit SSO, Audit-Logs und Supportvertrag verlangt.

Schauen Sie sich Intlayer an, wenn:

- die Entwickler für die Übersetzungen verantwortlich sind und es keine Lokalisierungsabteilung auszustatten gibt;
- Ihre App auf React, Next.js, Vue, Nuxt, Svelte, Angular oder einem anderen JavaScript-Framework läuft;
- Sie KI-Übersetzung über Ihren Modellanbieter abrechnen und alles selbst hosten können wollen.

## Womit Phrase Geld verdient

Phrase verkauft seine Pläne in drei Linien: Unternehmen, Entwickler und Designer sowie Freelancer und LSPs. Auf der Preisseite gibt es außerdem professionelle Übersetzung über die Plattform, ab 0,06 US$ pro Wort (geprüft am 10. Dezember 2026).

Das ist ein legitimes Geschäft, und die Plattform ist darum herum gebaut: KI-Entwürfe, Qualitätsbewertungen, die Segmente für eine menschliche Prüfung markieren, und Dienstleister einen Klick entfernt. Wenn Ihre App nur KI-Übersetzungen braucht, die der Entwickler des Features prüft, bezahlen Sie für eine Pipeline, die Sie nicht nutzen.

## Der Entwickler-Workflow im Vergleich

Bei Phrase Strings hält der Code die Keys und die Plattform den Text. Ein typischer Ablauf:

1. Ein Entwickler fügt Keys in eine JSON- oder YAML-Datei ein und pusht sie mit der Phrase-CLI oder dem GitHub-Sync.
2. Übersetzer oder die KI füllen die anderen Locales in Phrase.
3. Der Entwickler holt die Übersetzungen vor dem Release zurück.

Bei Intlayer bleibt der Ablauf im Repo:

1. Ein Entwickler schreibt die Komponente und ihre `.content.ts`-Datei oder lässt `npx intlayer extract` die Strings aus der Komponente ziehen.
2. `npx intlayer fill` übersetzt die fehlenden Locales mit Ihrem eigenen KI-Key.
3. `npx intlayer test` lässt die CI fehlschlagen, wenn noch eine Locale fehlt.

<iframe title="So automatisieren Sie Ihre next-intl JSON-Übersetzungen mit Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Ohne Sync-Schritt gibt es keinen Konflikt zwischen Repo und Plattform und kein Release, das an einem vergessenen Pull hängt. Nicht-Entwickler bekommen trotzdem eine Oberfläche: Der Visual Editor bearbeitet die laufende App und schreibt in die Content-Dateien zurück, und das CMS bearbeitet Inhalte, die sich ohne Deploy ändern.

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)
- [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)
- [test-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/test.md)
- [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

## Im Vergleich

|                         | Phrase Strings                                   | Intlayer                                      |
| :---------------------- | :----------------------------------------------- | :-------------------------------------------- |
| Gebaut für              | Lokalisierungsteams, Agenturen, Konzerne         | Entwickler, die JavaScript-Apps ausliefern    |
| Lizenz                  | Proprietär                                       | MIT (Studio: Apache 2.0 + Commons Clause)     |
| Hosting                 | Phrase-Cloud                                     | Kostenlos selbst gehostet oder Intlayer-Cloud |
| KI-Übersetzung          | Integriert, über die Phrase-Pläne                | Ihr eigener Key oder ein lokales Modell       |
| Menschliche Übersetzung | Auf der Plattform verkauft, ab 0,06 US$ pro Wort | Ihre eigenen Reviewer                         |
| Translation Memory, QA  | Ja                                               | Nein                                          |
| Source of Truth         | Phrase-Projekt, mit dem Repo synchronisiert      | Das Repo, optional das CMS                    |
| Typsicherheit           | Hängt von Ihrer i18n-Bibliothek ab               | Aus den Inhalten generiert                    |
| KI-Agenten              | MCP-Server                                       | MCP-Server, Agent Skills, LSP                 |
| Dokumente               | Ja, über Phrase TMS                              | Nur Markdown (`intlayer doc translate`)       |
| Plattformen             | Alle                                             | Nur JavaScript-Frameworks                     |
| i18n- und SEO-Audit     | Nein                                             | `intlayer scan`, Chrome-Erweiterung           |

## Wo Intlayer an Grenzen stößt

- Es hat keines der Werkzeuge, auf die ein Lokalisierungsteam angewiesen ist: kein Translation Memory, keine Glossarverwaltung, keine Qualitätsbewertung und keine Dienstleisterverwaltung. Terminologie und Tonalität kommen in den Prompt `applicationContext`.
- Markdown ist das einzige Dokumentformat. Word, InDesign und Untertitel werden nicht unterstützt.
- Es deckt nur JavaScript-Frameworks ab: kein PHP, Ruby, Python, Java, .NET, natives iOS oder natives Android. React Native und Expo werden unterstützt.
- Wenn Sie selbst hosten, liegen Backups, Upgrades und die Modellkosten bei Ihnen.

## Was „kostenlos" abdeckt

Intlayer steht durchgehend unter MIT (Studio: Apache 2.0 + Commons Clause): die Bibliothek, die CLI, der Visual Editor, das CMS-Backend und das Dashboard. Im selbst gehosteten Modus schaltet das Backend die Abrechnung komplett ab: keine Begrenzung bei Seats, Projekten oder Speicher, und die KI läuft mit der Konfiguration Ihres eigenen Anbieters. Die gehostete Intlayer-Cloud hat kostenpflichtige Pläne für Teams, die keine Server betreiben möchten.

Zwei Dinge bezahlen Sie trotzdem: den Rechner, auf dem es läuft, und die Tokens, die Ihr Modell verbraucht.

- [Self-Hosting-Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Sind Phrase und Memsource dasselbe?">

Memsource kaufte Phrase im Januar 2021, und die beiden Marken wurden im September 2022 zusammengelegt. Aus Memsource TMS wurde Phrase TMS, aus dem ursprünglichen Phrase-Produkt Phrase Strings.

</Question>

<Question title="Gibt es eine Open-Source-Alternative zu Phrase?">

Für JavaScript-Apps ersetzt Intlayer Phrase Strings und lässt sich unter Apache-2.0 + Commons Clause selbst hosten. Für Dokumentübersetzung und klassische TMS-Workflows ist Weblate vollständig quelloffen unter der GPL. Tolgee ist Open Core: Der Großteil des Codes steht unter Apache-2.0, und Enterprise-Funktionen brauchen einen Lizenzschlüssel.

</Question>

<Question title="Lässt sich Intlayer in einen bestehenden Stack integrieren?">

Ja, wenn der Stack JavaScript ist. Compat-Adapter behalten die APIs von `next-intl`, `vue-i18n`, `react-i18next`, `react-intl` und Lingui bei, und die Sync-Plugins lassen Ihre JSON- oder PO-Dateien, wie sie sind.

- [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>

<Question title="Kann ich Phrase und Intlayer zusammen nutzen?">

Ja. Intlayer kann seine Inhalte in JSON- oder PO-Dateien schreiben, die Phrase Strings importiert. Sie können Phrase für Marketing-Dokumente behalten und die Entwickler die App mit Intlayer betreuen lassen.

</Question>

</FAQ>

## Weiterführende Links

- [Crowdin-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/crowdin.md)
- [Lokalise-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/Lokalise.md)
- [Übersetzungen in CI/CD automatisieren](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

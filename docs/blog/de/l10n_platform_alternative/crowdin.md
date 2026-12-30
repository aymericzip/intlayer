---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Open-Source-Alternative zu Crowdin für JavaScript-Apps"
description: "Sie suchen eine günstigere Alternative zu Crowdin? Intlayer ist Open Source, kostenlos selbst hostbar und übersetzt mit Ihren eigenen KI-Keys."
keywords:
  - crowdin alternative
  - crowdin alternativen
  - open source crowdin alternative
  - crowdin preise
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Erste Version
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Eine Open-Source-Alternative zu Crowdin für JavaScript-Apps

Crowdin ist ein ausgereiftes Translation-Management-System (TMS). Es liest fast jedes Dateiformat, hat eine große Übersetzer-Community und ist für öffentliche Open-Source-Projekte kostenlos. Wer eine Mobile-App, ein PHP-Backend und ein Help Center an einem Ort lokalisiert, ersetzt es nicht so leicht.

Diese Seite behandelt einen engeren Fall: eine JavaScript- oder TypeScript-App, bei der ein KI-Modell inzwischen die meisten Übersetzungen liefert und Entwickler sie prüfen. Dort fügt ein gehostetes TMS einen Sync-Schritt, eine Abrechnung pro Wort und eine zweite Kopie Ihrer Inhalte neben dem Code hinzu.

## Inhaltsverzeichnis

<TOC/>

## Kurze Antwort

Bleiben Sie bei Crowdin, wenn:

- Sie auch Inhalte außerhalb von JavaScript übersetzen: Android-XML, iOS-Strings, PHP, Office-Dokumente;
- ehrenamtliche oder Agentur-Übersetzer täglich im Editor von Crowdin arbeiten;
- Ihr Projekt öffentlich und Open Source ist und der Free-Plan es abdeckt.

Schauen Sie sich Intlayer an, wenn:

- Ihre App auf React, Next.js, Vue, Nuxt, Svelte, Angular, Solid oder einem anderen JavaScript-Framework läuft;
- die KI den Großteil der Übersetzung erledigt und Sie lieber den Modellanbieter bezahlen als eine Plattform pro Wort;
- Sie selbst hosten müssen oder typisierte, in der Codebase geprüfte Inhalte wollen.

## Was Crowdin kostet

Crowdin rechnet nach Hosted Words ab: die Wörter Ihrer Quelldateien multipliziert mit der Anzahl der Zielsprachen. Eine Datei mit 500 Wörtern in einem Projekt mit 10 Zielsprachen verbraucht 5.000 Hosted Words.

Pläne laut Preisseite von Crowdin am 10. Dezember 2026:

| Plan     | Preis (jährliche Abrechnung) | Hosted Words                                       |
| :------- | :--------------------------- | :------------------------------------------------- |
| Free     | 0 $                          | 40.000, ein privates Projekt, öffentliche Projekte |
| Pro      | ab 75 $/Monat                | 80.000                                             |
| Team     | ab 450 $/Monat               | 500.000                                            |
| Business | auf Anfrage                  | individuell                                        |

Eine App mit 8.000 Quellwörtern in 10 Sprachen füllt den Pro-Plan bereits aus, und jede neue Locale zählt die gesamte Quelle noch einmal.

## Crowdin und die i18n-Bibliotheken

Crowdin finanziert einen guten Teil des JavaScript-i18n-Ökosystems:

- `next-intl` zeigte Crowdin bis Version 4.15 als Partner in seiner README;
- die README von Lingui trägt ein Crowdin-Partnerlogo, und der zweitaktivste Committer ist Engineering Lead bei Crowdin;
- Crowdin sponsert den Maintainer von `vue-i18n` auf GitHub.

Crowdin hat diese Projekte nicht gekauft, und sie bleiben unter MIT-Lizenz. Die Finanzierung hält sie am Leben, und sie prägt auch ihre Roadmap. Crowdin verdient an Wörtern, die auf seiner Plattform gespeichert und verarbeitet werden. Eine Bibliothek, die Ihre App kostenlos übersetzt, in Ihrem Repo und mit Ihrem eigenen Modell, würde mit seinem Kernprodukt konkurrieren.

Intlayer verkauft nichts pro Wort. Der Befehl `fill` ruft das Modell mit Ihrem eigenen Key auf, und das selbst gehostete CMS ist derselbe Code wie die Cloud-Version, ohne Limits.

## Was Intlayer anders macht

<iframe title="Visual Editor + CMS für Ihre Web-App: Intlayer erklärt" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer begann als i18n-Bibliothek, um die herum ein CMS entstanden ist. Die Teile, die ein TMS ersetzen:

- Jede Komponente deklariert ihre Inhalte in einer `.content.ts`- oder JSON-Datei direkt daneben. Die Typen werden aus diesen Inhalten generiert, sodass eine fehlende Locale den Build fehlschlagen lässt, und es gibt kein entferntes Projekt, das synchron gehalten werden muss.
- `npx intlayer fill` übersetzt neue oder geänderte Felder mit Ihrem eigenen Key für OpenAI, Anthropic, Mistral oder Gemini, oder mit einem lokalen Modell über Ollama oder LM Studio. Sie bezahlen den Anbieter direkt.
- CMS und Visual Editor werden als Docker-Images ausgeliefert, entweder als All-in-one-Container oder als Compose-Stack. Alles steht unter Apache-2.0 + Commons Clause, ohne Limit bei Seats, Wörtern oder Projekten.
- Im Visual Editor klicken Sie in Ihrer laufenden App auf einen Text und bearbeiten ihn. Die Änderung wird in die richtige Content-Datei zurückgeschrieben und durchläuft Ihr übliches Review.
- In der CI listet `intlayer test` fehlende Übersetzungen auf, und `intlayer scan` prüft eine deployte Seite: `hreflang`, Canonical-Links, `<html lang>` und wie viel Inhalt anderer Locales im JavaScript mitgeliefert wird.
- Compat-Adapter behalten die APIs von `next-intl`, `vue-i18n`, Lingui, `react-i18next` und `react-intl` bei, und Ihre JSON- oder PO-Dateien bleiben, wo sie sind.

- [Self-Hosting-Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)
- [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [scan-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/scan.md)
- [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

## Im Vergleich

|                        | Crowdin                                          | Intlayer                                      |
| :--------------------- | :----------------------------------------------- | :-------------------------------------------- |
| Lizenz                 | Proprietäre Plattform, Open-Source-CLI und -SDKs | MIT (Studio: Apache 2.0 + Commons Clause)     |
| Hosting                | Crowdin-Cloud                                    | Kostenlos selbst gehostet oder Intlayer-Cloud |
| Abrechnung             | Hosted Words, je nach Plan                       | Kostenlos selbst gehostet, Ihre Modellkosten  |
| KI-Übersetzung         | Integriert, über die Crowdin-Pläne               | Ihr eigener Key oder ein lokales Modell       |
| Source of Truth        | Crowdin-Projekt, mit dem Repo synchronisiert     | Das Repo, optional das CMS                    |
| Typsicherheit          | Hängt von Ihrer i18n-Bibliothek ab               | Aus den Inhalten generiert                    |
| In-Context-Bearbeitung | Ja                                               | Ja, schreibt in die Content-Dateien zurück    |
| Dateiformate           | Dutzende: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown             |
| Plattformen            | Alle                                             | Nur JavaScript-Frameworks                     |
| Menschliche Übersetzer | Dienstleister-Marktplatz und Community           | Ihre eigenen Reviewer                         |
| i18n- und SEO-Audit    | Nein                                             | `intlayer scan`, Chrome-Erweiterung           |

## Wo Intlayer an Grenzen stößt

- Es deckt nur JavaScript-Frameworks ab. Es gibt keine Unterstützung für PHP, Ruby, Python, Java, .NET, natives iOS oder natives Android. React Native und Expo werden unterstützt.
- Es gibt kein Translation Memory, keine Glossarverwaltung und keinen Dienstleister-Marktplatz. Terminologie und Tonalität kommen in den Prompt `applicationContext` der KI-Konfiguration.
- Self-Hosting kostet nichts an Lizenzen, aber Backups, Upgrades, der Mailserver und die Modellkosten liegen bei Ihnen.
- Das Ökosystem ist kleiner. Crowdin hat jahrelange Integrationen mit Design-Tools, Help Centern und Übersetzungsagenturen.

## Von Crowdin wechseln

<Steps>
<Step number={1} title="Laden Sie Ihre Übersetzungen ein letztes Mal herunter">

Führen Sie `crowdin download` aus, damit Ihr Repo die neueste Version jeder Locale enthält.

</Step>
<Step number={2} title="Behalten Sie Ihre aktuelle Bibliothek">

Installieren Sie den Compat-Adapter Ihrer Bibliothek oder das JSON- bzw. PO-Sync-Plugin. Komponenten und Message-Dateien bleiben unverändert.

- [Sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)
- [Sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md)

</Step>
<Step number={3} title="Übersetzen Sie lokal, dann in der CI">

Fügen Sie in `intlayer.config.ts` einen KI-Anbieter hinzu, führen Sie `npx intlayer fill` aus und prüfen Sie den Diff. Führen Sie denselben Befehl dann in der CI bei jedem Pull Request aus.

- [CI/CD-Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md)

</Step>
<Step number={4} title="Geben Sie Nicht-Entwicklern einen Editor, falls nötig">

Starten Sie den Visual Editor für Inhalte, die Entwickler verantworten, oder hosten Sie das CMS selbst für Inhalte eines Marketing-Teams.

</Step>
</Steps>

<iframe title="So automatisieren Sie Ihre next-intl JSON-Übersetzungen mit Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Häufig gestellte Fragen

<FAQ>

<Question title="Ist Crowdin Open Source?">

Nein. Die Plattform ist proprietär. Die CLI und mehrere SDKs sind Open Source auf GitHub, und öffentliche Open-Source-Projekte können die Plattform kostenlos nutzen.

</Question>

<Question title="Gibt es eine kostenlose Alternative zu Crowdin?">

Für JavaScript-Apps ist selbst gehostetes Intlayer kostenlos und ohne Nutzungslimit, Sie bezahlen nur Ihren KI-Anbieter. Für beliebige Dateiformate ist Weblate ein vollständig quelloffenes TMS unter der GPL, näher an der Arbeitsweise von Crowdin. Tolgee ist Open Core: Der Großteil des Codes steht unter Apache-2.0, und Enterprise-Funktionen brauchen einen Lizenzschlüssel.

</Question>

<Question title="Gibt es eine günstigere Alternative zu Crowdin, die KI statt menschlicher Übersetzer nutzt?">

Ja. Mit Intlayer geht der KI-Aufruf direkt von Ihrem Rechner oder Ihrer CI zu Ihrem Anbieter. Eine Übersetzung kostet also, was das Modell für die Tokens berechnet, ohne Aufschlag pro Wort.

</Question>

<Question title="Crowdin oder Lokalise?">

Beide sind gehostete TMS mit Abrechnung nach Wörtern, aber mit unterschiedlichem Zähler. Crowdin zählt Hosted Words, also gespeicherte Wörter mal Zielsprachen. Lokalise zählt Processed Words, jedes erstellte oder geänderte Wort, auch durch KI oder maschinelle Übersetzung. Stabile Inhalte sprechen für das Modell von Lokalise, häufige Updates für das von Crowdin. Siehe die [Lokalise-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/Lokalise.md).

- [Lokalise-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="Kann ich next-intl, Lingui oder vue-i18n behalten?">

Ja. Die Compat-Adapter behalten deren API bei. Sie können also zuerst CLI, Editor und CMS einführen und die Komponenten später migrieren, wenn Sie möchten.

</Question>

</FAQ>

## Weiterführende Links

- [Phrase-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/phrase.md)
- [Lokalise-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/Lokalise.md)
- [Übersetzungen in CI/CD automatisieren](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Die beste i18n-Bibliothek für React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_react_i18n_library.md)

---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: Über Intlayer
description: Intlayer ist eine Open-Source-i18n-Suite für JavaScript-Apps, gegründet von Aymeric, mit i18n-Library, mehrsprachigem CMS, SEO-Scannern und KI-Übersetzung. Kostenlos und selbst hostbar.
keywords:
  - Internationalisierung in JavaScript
  - Open-Source-i18n
  - mehrsprachiges CMS
  - Content Leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# Über Intlayer

Intlayer ist die fortschrittlichste Lösung für Internationalisierung (i18n) in JavaScript-Anwendungen. Im weiteren Sinne ist es ein Multilingual Content Management System, das eine Suite von Tools vereint: ein i18n-Framework, ein mehrsprachiges CMS, eine Datenbank für Ihre Inhalte, Scanner, die das internationale SEO einer Website prüfen, und Entwickler-Tools für den Code-Editor, das Terminal und KI-Agenten. Alles ist Open Source, kostenlos und selbst hostbar.

## Die wichtigsten Fakten

- **Gründer:** Aymeric, französischer Softwareingenieur
- **Erste Codezeilen:** 2022, in einem internen Projekt
- **Erste öffentliche Version:** 2024
- **Commits:** mehr als 8.000 im [öffentlichen GitHub-Repository](https://github.com/aymericzip/intlayer)
- **Lizenz:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Finanzierung:** keine Finanzierungsrunde
- **Kosten:** kostenlos; jedes Tool lässt sich selbst hosten
- **Frameworks:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native und Node.js-Backends

## Was umfasst Intlayer?

- **Eine i18n-Library** für jedes Framework. Inhalte werden in gescopten Dictionaries deklariert, an beliebiger Stelle in der Codebase, und TypeScript-Typen werden daraus generiert.
- **Einen Compiler**, der hartcodierte Strings aus Komponenten extrahiert, sodass sich eine bestehende App übersetzen lässt, ohne sie von Hand umzuschreiben.
- **Ein mehrsprachiges [CMS](https://intlayer.org/cms)** mit visuellem Editor. Redakteure ändern Texte direkt auf der Live-Seite, egal ob der Text mit dem Code ausgeliefert oder remote gespeichert wird.
- **Eine Content-Datenbank**, die die im CMS verwalteten Dictionaries speichert, damit sich Inhalte nach dem Deployment ändern lassen.
- **Scanner**, darunter der kostenlose [i18n-SEO-Scanner](https://intlayer.org/i18n-seo-scanner), der hreflang-Tags, `html lang`, Canonical-Links, die Sitemap und die robots.txt prüft.
- **Entwickler-Tools**: eine CLI, eine VS-Code-Extension, einen MCP-Server für KI-Agenten, eine Chrome-Extension und Lint-Regeln, die hartcodierte Strings melden.
- **KI-Übersetzung** mit dem Anbieter Ihrer Wahl, über die CLI oder in CI/CD.
- **Kompatibilitätsadapter** für i18next, next-intl, vue-i18n, react-intl und weitere Libraries, um zu migrieren und dabei deren API beizubehalten.

## Wer hat Intlayer gegründet?

Intlayer wurde von Aymeric ([GitHub](https://github.com/aymericzip)) gegründet, einem französischen Softwareingenieur mit Schwerpunkt Webentwicklung. Er beschäftigt sich seit fast fünf Jahren mit Internationalisierung.

In mehreren mehrsprachigen Projekten musste er zwei Arten von Inhalten gleichzeitig verwalten: Oberflächentexte in lokalen Übersetzungsdateien und redaktionelle Inhalte aus einem Headless CMS. Beide lagen in getrennten Systemen mit getrennten Abläufen, obwohl der Bedarf derselbe war: mehrsprachige Inhalte verwalten, ob remote oder lokal, nach dem Deployment editierbar oder fest in der Seite. Aus dieser Beobachtung ist Intlayer entstanden. Dasselbe Dictionary-Modell beschreibt das Label eines Buttons, das mit dem Code ausgeliefert wird, und einen Artikel, den die Redaktion jede Woche aktualisiert.

## Warum lädt eine Seite Übersetzungen, die sie nie anzeigt?

Viele i18n-Setups hängen an jede Seite eine große JSON-Datei. Diese Datei enthält die Texte anderer Seiten und oft auch anderer Sprachen. Das nennt man Content Leakage: Eine App mit 10 Seiten in 10 Sprachen kann den Inhalt von 100 Seiten ausliefern, obwohl der Besucher nur eine braucht. Dieses JSON von Hand aufzuteilen, Seite für Seite und Sprache für Sprache, kostet Zeit und ist fehleranfällig.

Intlayer übernimmt die Aufteilung zur Build-Zeit. Seine Build-Plugins (Vite, webpack, Babel, SWC) analysieren, welche Dictionaries jede Komponente nutzt, sodass ein Bereich nur seinen eigenen Inhalt in der aktiven Sprache lädt. Der [Leitfaden zur Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) erklärt, wie das funktioniert.

## Worin unterscheidet sich Intlayer von i18next oder next-intl?

i18next und next-intl haben Standards gesetzt, auf die viele Teams bis heute setzen, etwa das Nachschlagen von Texten per Key und die Behandlung von Pluralformen. Sie entstanden, bevor Build-Optimierung und KI-Übersetzung verbreitet waren, und bleiben in beiden Punkten begrenzt: Übersetzungen liegen in JSON-Dateien oder Namespaces, die Entwickler von Hand aufteilen, und das Übersetzen ist ein separater Workflow.

Intlayer kam mit der KI-Ära und denkt diese Schicht von Grund auf neu. Inhalte sind typisiert, gescopt und an beliebiger Stelle in der Codebase deklariert, der Build lädt nur, was eine Seite nutzt, und KI-Agenten können fehlende Inhalte aus dem Code-Editor, der CLI oder CI/CD heraus übersetzen. Teams, die bereits i18next oder next-intl einsetzen, können über die Kompatibilitätsadapter migrieren, ohne ihre Aufrufe umzuschreiben.

## Vom internen Projekt zu über 8.000 Commits

Aymeric schrieb die ersten Zeilen von Intlayer 2022 in einem internen System, das mehrere Anwendungen miteinander verband. Die erste öffentliche Version erschien 2024. Seitdem wird das Projekt laufend weiterentwickelt und zählt heute mehr als 8.000 Commits.

## Wer entwickelt Intlayer und wie wird es finanziert?

Intlayer wird von seiner Community entwickelt. Angestellte und Open-Source-Contributors haben an dem Projekt gearbeitet, und die [Contributors-Seite](https://intlayer.org/contributors) führt sie auf. Der gesamte Code ist Open Source unter der MIT-Lizenz (Studio: Apache 2.0 + Commons Clause).

Intlayer hat nie Kapital aufgenommen. Es will Open Source und Community-getrieben bleiben, im Gegensatz zu Lösungen, deren Geschäft der Verkauf von Übersetzungen ist.

## Was kostet das Übersetzen mit Intlayer?

Intlayer verkauft keine Übersetzungen. Sie verbinden den KI-Agenten oder Anbieter Ihrer Wahl und übersetzen aus Ihrem Code-Editor oder der CLI heraus, oder automatisieren die Übersetzung kostengünstig in CI/CD. Intlayer nimmt keine Provision: Wenn Sie ein kostenpflichtiges Modell nutzen, bezahlen Sie Ihren Anbieter direkt für die verbrauchten Tokens.

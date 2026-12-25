---
createdAt: 2026-09-22
updatedAt: 2026-12-24
priority: 6
title: Chrome- & Firefox-Erweiterung, i18n & SEO Scanner
description: Untersuchen Sie das i18n-Setup einer beliebigen Website mit der Intlayer Chrome-Erweiterung. Erkennen Sie Framework, i18n-Bibliothek, Locales, Hreflang- und SEO-Tags und führen Sie ein vollständiges i18n-SEO-Audit durch.
keywords:
  - Chrome-Erweiterung
  - i18n Scanner
  - hreflang Checker
  - Mehrsprachiges SEO
  - Intlayer
  - Lokalisierung
  - Entwicklungstools
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Analytics einer Website prüfen, mit einem selbst gehosteten Studio verbinden, Live-Server testen"
  - version: 9.5.13
    date: 2026-09-30
    changes: "WebMCP-Unterstützung für KI-Agenten im Browser hinzugefügt"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Historie initialisiert"
author: aymericzip
---

# Chrome- & Firefox-Erweiterung: i18n & SEO Scanner

## Übersicht

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) ist die offizielle Chrome-Erweiterung für **Intlayer**. Öffnen Sie sie auf einer beliebigen Website, um zu sehen, wie die Website Internationalisierung handhabt: welches Framework und welche i18n-Bibliothek verwendet wird, welche Locales bereitgestellt werden und ob die mehrsprachigen SEO-Tags korrekt eingerichtet sind.

Sie funktioniert auf jeder Website, unabhängig davon, ob sie Intlayer verwendet oder nicht.

![Intlayer Chrome-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Link zur Chrome-Erweiterung](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Link zum Firefox-Add-on](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Funktionen

- **Technologieerkennung**: identifiziert das Framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) und die i18n-Bibliothek (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Jede Erkennung zeigt die Hinweise an, die sie ausgelöst haben, wie z. B. eine globale Variable, ein Cookie oder einen DOM-Marker.
- **Locales**: listet die im `lang`-Attribut gefundenen Locales, Hreflang- und `og:locale`-Tags, den URL-Locale-Präfix sowie Locale-Cookies oder Storage-Einträge auf.
- **SEO-i18n-Tags**: prüft `html lang`, `html dir`, den kanonischen Link, Hreflang-Tags, `x-default`, `og:locale` und das Verhältnis lokalisierter interner Links.
- **Navigation zwischen Locales**: wechselt die aktuelle Seite mit einem Klick zu einer ihrer lokalisierten Versionen, basierend auf ihren hreflang-Tags.
- **Suche in der Sitemap**: durchsucht alle in der Sitemap der Website aufgeführten Seiten und öffnet sie im aktuellen Tab.
- **Vollständiges Audit**: führt dasselbe Audit wie der [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) aus und zeigt eine Live-Bewertung an.
- **Analytics-Prüfung**: prüft auf einer mit Intlayer erstellten Website, ob ihre Analytics in deinem Studio-Projekt ankommen.
- **Live-Server-Test**: zeigt auf einer mit Intlayer erstellten Website die Feature Flags, die ihr Live-Server sendet, und jede Änderung aus Studio, sobald sie ankommt.
- **Tools für KI-Agenten (WebMCP)**: lässt einen im Browser laufenden KI-Agenten die aktuelle Website für Sie untersuchen, durchsuchen und auditieren.

## Installation

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Installieren Sie [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) aus dem Chrome Web Store und pinnen Sie die Erweiterung an Ihre Symbolleiste.

Die Erweiterung funktioniert in Chrome und in jedem auf Chromium basierenden Browser, der Chrome Web Store-Erweiterungen unterstützt (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Installieren Sie [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) über Firefox Add-ons und pinnen Sie die Erweiterung anschließend an Ihre Symbolleiste.

  </Tab>
</Tabs>

## Verwendung

### Eine Seite analysieren

1. Öffnen Sie die Website, die Sie untersuchen möchten.
2. Klicken Sie auf das **Intlayer i18n Scanner**-Symbol in der Symbolleiste.
3. Das Popup zeigt die Abschnitte **Erkannte Technologien**, **Locales** und **SEO-i18n-Tags** für die aktuelle Seite.

Die Erkennung läuft lokal in Ihrem Browser und nur auf dem aktuellen Tab.

### Zwischen Locales navigieren

![Navigation der Intlayer Chrome-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

Der Abschnitt **Navigieren** listet die **Lokalisierten Versionen** der aktuellen Seite auf, ausgelesen aus ihren hreflang-Tags. Klicken Sie auf eine Locale, um diese Version im aktuellen Tab zu öffnen.

Unter **Sitemap-Seiten** durchsuchen Sie die URLs der Sitemap der Website und öffnen ein Ergebnis per Klick.

### Ein vollständiges Audit durchführen

![Intlayer Chrome-Erweiterung Audit-Score](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

Scrollen Sie zum Abschnitt **Vollständiges Audit** und klicken Sie auf **Vollständiges i18n-Audit ausführen**. Die Ergebnisse werden gestreamt, sobald jede Prüfung abgeschlossen ist, gruppiert nach:

- **Seite**: `html lang`- und `dir`-Attribute, aktuelles Locale, Hreflang-Tags, `x-default`, kanonischer Link, lokalisierte interne Links, Sprachauswahl, Flaggen-Icons und ungenutzte Locale-Inhalte im JavaScript-Bundle.
- **Robots.txt**: Vorhandensein und ob Locale-Pfade crawlbar bleiben.
- **Sitemap**: Vorhandensein, alle aufgelisteten Locales, alternative Links und `x-default`.
- **Domain**: Anzahl der auf der gesamten Website entdeckten Locales.

Jede Prüfung wird als bestanden, Warnung oder fehlgeschlagen markiert, und die Punktzahl fasst den gesamten i18n-SEO-Zustand der Seite zusammen.

### Die Analytics deiner Website prüfen

1. Öffne deine Website. Wird Intlayer erkannt, erscheint bei den erkannten Technologien eine Zeile **Analytics**.
2. Klicke auf **Bei Studio anmelden**, falls du abgemeldet bist, und kehre zum Panel zurück.
3. Klicke auf **Analytics prüfen**. Die Prüfung kann bis zu einer Minute dauern.

Intlayer sucht unter deinen Projekten das, dessen `auth.applicationURL` die Website abdeckt, und besucht diese URL von seinem Server aus, um den verwendeten Zugriffsschlüssel zu ermitteln. Das Panel zeigt, wann Studio den letzten Seitenaufruf erhalten hat, oder was zu korrigieren ist. Der Besuch zählt nicht in deinen Statistiken.

### Den Live-Server testen

Klicke in der Zeile **Live-Inhalte**, die bei erkanntem Intlayer erscheint, auf **Live-Server testen**. Eine Anmeldung ist nicht nötig. Das Panel listet die Feature Flags auf, die die Website von [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) erhält. Ändere ein Flag oder einen Inhalt in Studio: Der Name erscheint im Panel, sobald die Änderung die Website erreicht. Schlägt der Test fehl, zeigt das Panel, ob der Live-Server fehlt oder sein Event-Stream blockiert ist, etwa durch einen Proxy, der Antworten puffert.

### Mit einem selbst gehosteten Studio verbinden

Öffne das Kontomenü, klappe **Studio-Instanz** auf, gib `STUDIO_URL` und `BACKEND_URL` deiner [selbst gehosteten Instanz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) ein und klicke auf **Verbinden**. Der Browser fragt nach dem Zugriff auf den API-Host. Konto und Analytics-Prüfung nutzen dann deine Instanz; vollständige Audits laufen weiterhin über `back.intlayer.org`.

### Mit einem KI-Agenten verwenden (WebMCP)

Die Erweiterung unterstützt [WebMCP](https://webmachinelearning.github.io/webmcp/), den Browser-Standard, mit dem Websites und Erweiterungen Tools für im Browser laufende KI-Agenten bereitstellen. Solange das Popup geöffnet ist, kann ein Agent die Erweiterung genauso nutzen wie Sie, zum Beispiel um:

- zu erklären, wie die aktuelle Website die Internationalisierung umsetzt und welcher Intlayer-Migrationsleitfaden zu ihrer i18n-Bibliothek passt.
- die Website zu durchsuchen: zu einer lokalisierten Version der Seite wechseln oder eine in der Sitemap aufgeführte Seite finden und öffnen.
- ein vollständiges Audit auszuführen, die fehlgeschlagenen Prüfungen zusammenzufassen und Korrekturen vorzuschlagen.
- Fragen zu Intlayer anhand der Dokumentation zu beantworten.

## Datenschutz und Berechtigungen

Die Erweiterung fordert minimale Berechtigungen an:

- **activeTab** und **scripting**: Der Detektor läuft nur auf dem Tab, den Sie gerade betrachten, und nur, wenn Sie das Popup öffnen.
- **back.intlayer.org**: erhält die URL der untersuchten Seite mit den erkannten Technologien, die zu scannende URL bei einem vollständigen Audit und den Origin der Website bei der Analytics-Prüfung. Außerdem wird deine Studio-Sitzung gelesen. Eine selbst gehostete Instanz ersetzt ihn für die Sitzung und die Analytics-Prüfung.
- **mcp.intlayer.org**: wird nur kontaktiert, wenn ein WebMCP-Browser-Agent verfügbar ist, um die Dokumentations-Tools von Intlayer zu laden.

Es wird kein Browserverlauf erfasst und nichts läuft im Hintergrund.

## FAQ

<FAQ>

<Question title="Muss die Website Intlayer verwenden?">

Nein. Die Erweiterung untersucht jede Website, unabhängig davon, welches Framework oder welche i18n-Bibliothek verwendet wird.

</Question>
<Question title="Warum wird eine Technologie nicht erkannt?">

Die Erkennung basiert auf dem, was die Seite im Browser offenlegt: globale Variablen, Cookies, Meta-Tags und DOM-Marker. Einige Produktions-Builds entfernen diese Marker, sodass eine Bibliothek verwendet werden kann, ohne eine sichtbare Spur zu hinterlassen.

</Question>
<Question title="Wie behebe ich die vom Audit gefundenen Probleme?">

Die meisten Prüfungen entsprechen einer Routing- oder Metadaten-Einstellung. Mit Intlayer werden hreflang, kanonischer Link, `x-default`, lokalisierte Links, sitemap und robots.txt aus Ihrer [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md) generiert. Weitere Informationen finden Sie im Integrationsleitfaden für Ihr Framework, z. B. [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nuxt.md) oder [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_tanstack.md).

- [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Verwandte Tools

- [VS Code Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)

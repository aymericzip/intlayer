---
createdAt: 2026-09-22
updatedAt: 2026-12-27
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
    changes: "Die Intlayer-Funktionen einer Website testen (Analytics, Live-Inhalte, Feature-Flags, A/B-Tests, Datenbank), ihre Feature-Flags ändern, mit einem selbst gehosteten Studio verbinden"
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

![Intlayer Chrome-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Link zur Chrome-Erweiterung](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Link zum Firefox-Add-on](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Funktionen

- **Technologieerkennung**: identifiziert das Framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) und die i18n-Bibliothek (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Jede Erkennung zeigt die Hinweise an, die sie ausgelöst haben, wie z. B. eine globale Variable, ein Cookie oder einen DOM-Marker.
- **Locales**: listet die im `lang`-Attribut gefundenen Locales, Hreflang- und `og:locale`-Tags, den URL-Locale-Präfix sowie Locale-Cookies oder Storage-Einträge auf.
- **SEO-i18n-Tags**: prüft `html lang`, `html dir`, den kanonischen Link, Hreflang-Tags, `x-default`, `og:locale` und das Verhältnis lokalisierter interner Links.
- **Navigation zwischen Locales**: wechselt die aktuelle Seite mit einem Klick zu einer ihrer lokalisierten Versionen, basierend auf ihren hreflang-Tags.
- **Suche in der Sitemap**: durchsucht alle in der Sitemap der Website aufgeführten Seiten und öffnet sie im aktuellen Tab.
- **Vollständiges Audit**: führt dasselbe Audit wie der [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) aus und zeigt eine Live-Bewertung an.
- **Intlayer-Funktionen**: testet auf deiner mit Intlayer erstellten Website Analytics und Live-Inhalte, ändert ihre Feature-Flags, zeigt ihre A/B-Tests in der Vorschau und listet ihre Datenbanktabellen auf.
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

![Navigation der Intlayer Chrome-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

Der Abschnitt **Navigieren** listet die **Lokalisierten Versionen** der aktuellen Seite auf, ausgelesen aus ihren hreflang-Tags. Klicken Sie auf eine Locale, um diese Version im aktuellen Tab zu öffnen.

Unter **Sitemap-Seiten** durchsuchen Sie die URLs der Sitemap der Website und öffnen ein Ergebnis per Klick.

### Ein vollständiges Audit durchführen

![Intlayer Chrome-Erweiterung Audit-Score](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Scrollen Sie zum Abschnitt **Vollständiges Audit** und klicken Sie auf **Vollständiges i18n-Audit ausführen**. Die Ergebnisse werden gestreamt, sobald jede Prüfung abgeschlossen ist, gruppiert nach:

- **Seite**: `html lang`- und `dir`-Attribute, aktuelles Locale, Hreflang-Tags, `x-default`, kanonischer Link, lokalisierte interne Links, Sprachauswahl, Flaggen-Icons und ungenutzte Locale-Inhalte im JavaScript-Bundle.
- **Robots.txt**: Vorhandensein und ob Locale-Pfade crawlbar bleiben.
- **Sitemap**: Vorhandensein, alle aufgelisteten Locales, alternative Links und `x-default`.
- **Domain**: Anzahl der auf der gesamten Website entdeckten Locales.

Jede Prüfung wird als bestanden, Warnung oder fehlgeschlagen markiert, und die Punktzahl fasst den gesamten i18n-SEO-Zustand der Seite zusammen.

### Die Intlayer-Funktionen deiner Website testen

Wird Intlayer auf der Seite erkannt, erscheint unter den erkannten Technologien ein Abschnitt **Intlayer-Funktionen**.

1. Klicke auf **Intlayer-Funktionen testen**, dann auf **In Studio anmelden**, falls du abgemeldet bist. Bei einem selbst gehosteten Studio [lege zuerst seine Adresse fest](#mit-einem-selbst-gehosteten-studio-verbinden).
2. Kehre zum Panel zurück. Es sucht deine Projekte, deren `auth.applicationURL` die Website abdeckt, und listet die Funktionen auf, die deren Konfiguration verwendet.
3. Wähle bei mehreren das Projekt und die Umgebung und teste dann jede Funktion.

**Ungenutzte Funktionen anzeigen** listet die übrigen mit einem Link zu ihrer Dokumentation auf. Steht dort eine Funktion, die du verwendest, führe erneut `npx intlayer config push` aus: Die Erweiterung liest die in Studio gespeicherte Konfiguration.

#### Analytics

Klicke auf **Analytics prüfen**. Der Intlayer-Server besucht deine `auth.applicationURL`, um zu sehen, ob das SDK vorhanden ist und welchen Zugriffsschlüssel es verwendet. Die Prüfung kann bis zu einer Minute dauern, und der Besuch wird nicht in deinen Statistiken gezählt. Das Panel zeigt, wann Studio zuletzt einen Seitenaufruf erhalten hat oder was zu beheben ist. Siehe [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md#prufen,-ob-alles-funktioniert).

#### Live-Inhalte

Klicke auf **Live-Inhalte**. Studio sendet einen Test an deinen [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md)-Server, und das Panel zeigt, ob jede Verbindung funktioniert: von Studio zu `intlayer live`, zwischen `intlayer live` und deinem Webserver, dann bis zur Seite. Es funktioniert im Proxy-Modus und auf eigenem Port.

Danach listet das Panel die Feature-Flags auf, die die Website empfängt. Ändere ein Flag oder einen Inhalt in Studio: Sein Name erscheint, sobald die Änderung die Website erreicht.

#### Feature-Flags

Klicke auf **Testen**, um die [Flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md) der Umgebung aufzulisten, und ändere dann ihren Wert wie in Studio. Eine Änderung gilt für alle Besucher der Umgebung und verlangt in Produktion eine Bestätigung. Ein Flag mit Regeln zeigt vor seinem Wert, wie viele gelten. Deine Rolle im Projekt muss das Schreiben von Flags erlauben, sonst ist die Liste schreibgeschützt.

#### A/B-Tests

Klicke auf **Testen**, um die [Experimente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md) und ihre Varianten aufzulisten, und dann auf eine Variante, um sie im aktuellen Tab zu sehen. Nur dieser Tab ändert sich, und diese Besuche zählen nicht in den Ergebnissen. **Vorschau beenden** kehrt zu deiner zugewiesenen Variante zurück.

#### Datenbank

Klicke auf **Testen**, um die Tabellen von [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md) aufzulisten, mit ihrer Anzahl an Datensätzen und ob Besucher sie lesen können.

### Mit einem selbst gehosteten Studio verbinden

Öffne das Kontomenü, klappe **Studio-Instanz** auf, gib `STUDIO_URL` und `BACKEND_URL` deiner [selbst gehosteten Instanz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) ein und klicke auf **Verbinden**. Der Browser fragt nach dem Zugriff auf den API-Host. Konto und Intlayer-Funktionen verwenden dann deine Instanz; vollständige Audits laufen weiterhin auf `back.intlayer.org`.

### Mit einem KI-Agenten verwenden (WebMCP)

Die Erweiterung unterstützt [WebMCP](https://webmachinelearning.github.io/webmcp/), den Browser-Standard, mit dem Websites und Erweiterungen Tools für im Browser laufende KI-Agenten bereitstellen. Solange das Popup geöffnet ist, kann ein Agent die Erweiterung genauso nutzen wie Sie, zum Beispiel um:

- zu erklären, wie die aktuelle Website die Internationalisierung umsetzt und welcher Intlayer-Migrationsleitfaden zu ihrer i18n-Bibliothek passt.
- die Website zu durchsuchen: zu einer lokalisierten Version der Seite wechseln oder eine in der Sitemap aufgeführte Seite finden und öffnen.
- ein vollständiges Audit auszuführen, die fehlgeschlagenen Prüfungen zusammenzufassen und Korrekturen vorzuschlagen.
- Fragen zu Intlayer anhand der Dokumentation zu beantworten.

## Datenschutz und Berechtigungen

Die Erweiterung fordert minimale Berechtigungen an:

- **activeTab** und **scripting**: Der Detektor läuft nur auf dem Tab, den Sie gerade betrachten, und nur, wenn Sie das Popup öffnen.
- **back.intlayer.org**: erhält die URL der untersuchten Seite mit den erkannten Technologien, die zu scannende URL bei einem vollständigen Audit und den Origin der Website, wenn du ihre Intlayer-Funktionen testest. Außerdem wird deine Studio-Sitzung gelesen und auf deine Anforderung ein Feature-Flag geändert. Eine selbst gehostete Instanz ersetzt ihn für die Sitzung und die Intlayer-Funktionen.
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

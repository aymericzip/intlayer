---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Beste i18n-Lösung für Vue im Jahr 2027 – Benchmark-Bericht
description: Vergleichen Sie Vue-Internationalisierungsbibliotheken (i18n) wie vue-i18n, fluent-vue, Tolgee und Intlayer. Detaillierter Leistungsbericht zu Bundle-Größe, Leakage und Reaktivität.
keywords:
  - benchmark
  - i18n
  - intl
  - vue
  - leistung
  - intlayer
slugs:
  - doc
  - benchmark
  - vue
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-vue-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Benchmark-Ergebnisse aktualisiert"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Benchmark-Ergebnisse aktualisiert und Tolgee hinzugefügt"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Benchmark-Ergebnisse aktualisiert"
  - version: 8.9.8
    date: 2026-05-18
    changes: "GitHub-Sterne-Vergleich hinzufügen"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Benchmark-Initialisierung"
---

# Vue i18n-Bibliotheken - Benchmark-Bericht 2027

Ich habe dieselbe Vue-App (10 Seiten, 10 Sprachen) mit jeder i18n-Bibliothek gebaut und gemessen, was der Browser herunterlädt.

## Inhaltsverzeichnis

<Toc/>

## Interaktiver Benchmark

<I18nBenchmark framework="vite-vue" vertical/>

## Ergebnisreferenz:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Vollständige Benchmark-Daten anzeigen](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md)
- [Vollständiges Benchmark-Repository ansehen](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Einleitung

Internationalisierungslösungen gehören zu den schwersten Abhängigkeiten in einer Vue-App. Das Hauptrisiko besteht darin, unnötige Inhalte zu versenden: Übersetzungen für andere Seiten und andere Sprachen im Bundle einer einzigen Route.

Wenn Ihre App wächst, kann dieses Problem die an den Client gesendeten JavaScript-Mengen schnell explodieren lassen und die Navigation verlangsamen.

In der Praxis kann eine internationalisierte Seite bei am wenigsten optimierten Implementierungen am Ende mehrmals schwerer sein als die Version ohne i18n.

Die andere Auswirkung betrifft die Entwicklererfahrung (DX): Wie Sie Inhalte deklarieren, Typen, Namespace-Organisation, dynamisches Laden und Reaktivität bei Sprachwechseln.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): Die kleinste Bibliothek im Dezember-Bericht (5.3 KB gzip), mit nativem Scoping und dynamischem Laden.
- **Tolgee**: Effektives dynamisches Laden ohne Locale-Lecks im dynamischen Modus, aber schwerer (~2.6× Intlayer) und ohne integrierte Typsicherheit zur Kompilierzeit.
- **vue-i18n**: Der Industriestandard mit einem reichen Ökosystem, kann aber in großen Anwendungen deutlich schwerer und schwieriger für Code-Splitting zu optimieren sein.
- **fluent-vue**: Innovative Nachrichtenorganisation, aber es mangelt an Typsicherheit und es erweist sich als extrem schwere Lösung.

## Testen Sie Ihre App

Der kostenlose [i18n-SEO-Scanner](https://intlayer.org/i18n-seo-scanner) prüft Ihre eigenen Seiten auf diese Probleme.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Das Problem

Zwei Hebel sind wesentlich, um die Kosten einer mehrsprachigen App zu begrenzen:

- Inhalte nach Seite / Namespace aufteilen, damit Sie keine ganzen Wörterbücher laden, wenn Sie sie nicht benötigen.
- Das richtige Gebietsschema (Locale) dynamisch laden, nur wenn es benötigt wird.

Verständnis der technischen Einschränkungen dieser Ansätze:

**Dynamisches Laden**

Ohne dynamisches Laden halten die meisten Lösungen Nachrichten ab dem ersten Rendern im Speicher, was für Apps mit vielen Routen und Locales einen erheblichen Overhead bedeutet.

Mit dynamischem Laden akzeptieren Sie einen Kompromiss: weniger initiales JS, aber manchmal eine zusätzliche Anfrage beim Sprachwechsel.

**Inhaltsaufteilung (Splitting)**

Syntaxen, die um `const { t } = useI18n()` + `t('a.b.c')` herum aufgebaut sind, sind sehr bequem, fördern aber oft das Beibehalten großer JSON-Objekte zur Laufzeit. Dieses Modell erschwert Tree-Shaking, es sei denn, die Bibliothek bietet eine echte Aufteilungsstrategie pro Seite.

## Methodik

Für diesen Benchmark haben wir die folgenden Bibliotheken verglichen:

- `Base App` (Keine i18n-Bibliothek)
- [`vue-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/vue-intlayer/exports.md) (v9.5.10)
- [`@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/vue-i18n.md) (v9.5.10)
- [`vue-i18n`](https://github.com/intlify/vue-i18n) (v11.4.0)
- [`fluent-vue`](https://github.com/fluent-vue/fluent-vue) (v3.8.2)
- [`@tolgee/vue`](https://github.com/tolgee/tolgee-js) (v7.2.0)

Das sind die Versionen, die ich bewertet habe. Der Bericht vom Dezember hat neuere gemessen.

Das Framework ist `Vue` mit einer mehrsprachigen App aus **10 Seiten** und **10 Sprachen**.

Wir haben **vier Ladestrategien** verglichen:

| Strategie             | Ohne Namespaces (global)                   | Mit Namespaces (scoped)                                               |
| :-------------------- | :----------------------------------------- | :-------------------------------------------------------------------- |
| **Statisches Laden**  | **Static**: Alles beim Start im Speicher.  | **Scoped static**: Nach Namespace getrennt; alles beim Start geladen. |
| **Dynamisches Laden** | **Dynamic**: Laden nach Bedarf pro Locale. | **Scoped dynamic**: Granulares Laden pro Namespace und Locale.        |

## Zusammenfassung der Strategien

- **Static**: Einfach; keine Netzwerklatenz nach dem ersten Laden. Nachteil: große Bundle-Größe.
- **Dynamic**: Reduziert das Anfangsgewicht (Lazy-Loading). Ideal, wenn Sie viele Locales haben.
- **Scoped static**: Hält den Code organisiert (logische Trennung) ohne komplexe zusätzliche Netzwerkanfragen.
- **Scoped dynamic**: Bester Ansatz für _Code-Splitting_ und Leistung. Minimiert den Speicherverbrauch, indem nur das geladen wird, was die aktuelle Ansicht und die aktive Locale benötigen.

### Was ich gemessen habe:

Jede Seite wurde in einem echten Browser geöffnet, die Größen sind gzip-komprimiert.

- **Größe der Internationalisierungsbibliothek**: Nach dem Bundling, Tree-Shaking und der Minifizierung ist die Größe der i18n-Bibliothek die Größe des Codes für Provider + Composables in einer leeren Komponente. Das Laden von Übersetzungsdateien ist nicht enthalten.

- **JavaScript pro Seite**: Wie viel Skript der Browser für diesen Besuch bei jeder Benchmark-Route abruft, gemittelt über die Seiten im Test (und über die Locales).

- **Leakage aus anderen Locales**: Dies betrifft den Inhalt derselben Seite, aber in einer anderen Sprache, der versehentlich in die geprüfte Seite geladen würde. Dieser Inhalt ist unnötig und sollte vermieden werden (z. B. Inhalt der Seite `/fr/about` im Bundle der Seite `/en/about`).

- **Leakage von anderen Routen**: Dieselbe Idee für **andere Bildschirme** in der App: ob deren Texte mitgeliefert werden, wenn Sie nur eine Seite geöffnet haben (z. B. Inhalt der Seite `/en/about` im Bundle der Seite `/en/contact`). Eine hohe Punktzahl deutet auf schwaches Splitting oder zu breite Bundles hin.

- **Durchschnittliche Komponenten-Bundle-Größe**: Gängige UI-Elemente werden **einzeln** gemessen, anstatt sich in einer riesigen App-Zahl zu verstecken. Es zeigt, ob die Internationalisierung alltägliche Komponenten heimlich aufbläht. Wenn Ihre Komponente beispielsweise neu gerendert wird, lädt sie all diese Daten aus dem Speicher. Das Anhängen eines riesigen JSON an eine beliebige Komponente ist wie das Anschließen eines großen Speichers ungenutzter Daten, der die Leistung Ihrer Komponenten verlangsamt.

- **Reaktionsfähigkeit bei Sprachwechseln**: Ich wechsle die Sprache über das eigene Steuerelement der App und messe die Zeit, bis die Seite eindeutig umgeschaltet hat – was ein Besucher bemerken würde.

- **Rendering-Arbeit nach einem Sprachwechsel**: Ein detaillierterer Check: Wie viel Aufwand das Interface betrieben hat, um für die neue Sprache neu zu zeichnen, sobald der Wechsel läuft. Nützlich, wenn die „gefühlte“ Zeit und die Framework-Kosten auseinanderklaffen.

- **Erste Seitenladezeit**: Von der Navigation bis zum Zeitpunkt, an dem der Browser die Seite für die von mir getesteten Szenarien als vollständig geladen betrachtet. Gut zum Vergleich von Kaltstarts.

- **Hydrierungszeit (Hydration)**: Die Zeit, die der Client benötigt, um Server-HTML in ein interaktives Interface zu verwandeln. Ein Bindestrich in den Tabellen bedeutet, dass diese Implementierung in diesem Benchmark keine zuverlässigen Hydrierungsdaten geliefert hat.

## GitHub-Sterne

GitHub-Sterne sind ein starker Indikator für die Popularität eines Projekts, das Vertrauen der Community und die langfristige Relevanz. Sie sind zwar kein direktes Maß für die technische Qualität, spiegeln jedoch wider, wie viele Entwickler das Projekt nützlich finden, seinen Fortschritt verfolgen und es wahrscheinlich übernehmen werden.

<GithubStars repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

## Commit-Aktivität

Sterne zeigen Popularität. Commits zeigen, wie viel Arbeit in einem Projekt steckt. Zum Zeitpunkt des Schreibens zählt Intlayer rund 8.700 Commits, mehr als die meisten hier verglichenen Bibliotheken und etwa 5-mal so viele wie `next-intl` oder `next-i18next`.

<GithubCommits repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer ist ein Monorepo: Die Zahl umfasst jedes Framework-Paket, die CLI und die Dokumentation. Commits sind ein Signal für Aktivität, nicht für Qualität.

## npm-Downloads

<NpmDownloads packages="vue-i18n,fluent-vue,@tolgee/vue,vue-intlayer" period="last-6-months" />

Downloads belohnen die ältesten Lösungen, nicht die besten. Eine vor Jahren veröffentlichte Bibliothek wird weiterhin von jedem Projekt installiert, das sie damals gewählt hat, von jedem CI-Lauf und von jedem Paket, das davon abhängt. Die Zahl misst Trägheit mehr als eine bewusste Wahl.

KI-Assistenten verstärken diesen Effekt. `next-intl`, `i18next` und `vue-i18n` sind im Code, mit dem sie trainiert wurden, allgegenwärtig, also schlagen sie diese standardmäßig vor, ohne Alternativen zu vergleichen. Jeder Vorschlag erzeugt Downloads, die den nächsten Vorschlag verstärken. Vergleichen Sie anhand des Benchmarks, nicht anhand der Downloadzahlen.

## Ergebnisse im Detail

### 1 - Zu vermeidende Lösungen

> Im Vue-Ökosystem gibt es keine eindeutig zu vermeidenden Lösungen.

### 2 - Akzeptable Lösungen

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/vue@7.2.0`):

`Tolgee` adressiert viele der zuvor genannten Probleme und bietet dynamisches Laden, das Locale-Leaks erfolgreich eliminiert (wodurch das Seiten-JS auf ~60,8 KB sinkt; Seiten-Leaks bleiben bei 90 %). Es bietet jedoch standardmäßig keine integrierte Typsicherheit zur Kompilierzeit für Schlüssel, was das Erkennen fehlender Schlüssel erschwert. Zudem ist die Bibliothek relativ schwer (~13,7 KB, was etwa 2.6× `vue-intlayer` entspricht).

</Tab>
<Tab label="vue-i18n" value="vue-i18n">

**(vue-i18n)** (`vue-i18n@11.4.0`):

- **vue-i18n** ist unbestritten die am häufigsten verwendete i18n-Bibliothek für Vue, sie hat viele Funktionen und ein riesiges Ökosystem. Aber unter der Haube ist die Lösung ziemlich schwer. Selbst wenn vue-i18n Lazy-Loading für Nachrichten integriert, fehlt eine Scoping-Funktion. Bei einer klassischen Vue-SPA-App gibt es kein Problem, aber für eine Nuxt-App, die @nuxt/i18n verwendet, führt dies dazu, dass die Nachrichten aller Seiten in einer einzigen enthalten sind. Für eine große Nuxt-App mit mehr als 10 Seiten kann dies wirklich problematisch werden.

Das Paket ist sehr schwer (~27.3 KB, was etwa das 5.2-fache von `vue-intlayer` ist).

</Tab>
<Tab label="fluent-vue" value="fluent-vue">

**(fluent-vue)** (`fluent-vue@3.8.2`):

- **fluent-vue** bietet einen Innovationsversuch durch das .ftl-Format. Die Nachrichtenorganisation ist großartig und der Einstieg einfacher. In der Praxis erhöht jedoch der Mangel an Typsicherheit das Fehlerrisiko und das Debuggen kann schnell zeitaufwendig werden. Darüber hinaus lädt diese Lösung die Nachrichten über ein Vite-Plugin, das das Laden aller Inhalte in allen Sprachen in jede Seite erzwingt. Zusätzlich ist dies eine extrem schwere Lösung (~29.5 KB, was etwa das 5.6-fache von `vue-intlayer` ist).

</Tab>
</Tabs>

### 3 - Empfehlungen

<Tabs>

<Tab label="vue-intlayer" value="vue-intlayer">

**(Intlayer)** (`vue-intlayer@9.5.10`):

Ich werde `vue-intlayer` aus Gründen der Objektivität nicht persönlich beurteilen, da es meine eigene Lösung ist.

</Tab>
</Tabs>

## Häufig gestellte Fragen

<FAQ>

<Question title="Was ist die beste i18n-Bibliothek für Vue 3?">

`vue-i18n` ist die meistgenutzte Option, mit vielen Features und großem Ökosystem, seine Bibliothek wiegt in diesem Benchmark aber etwa 27,3 KB. `vue-intlayer` ist die leichteste mit etwa 5,3 KB, mit Inhalten pro Komponente und eingebautem dynamischem Laden. Tolgee mit etwa 13,7 KB eignet sich für Teams, die eine Übersetzungsplattform wollen. Hinweis: Ich bin der Autor von Intlayer.

</Question>

<Question title="Wie reduziere ich die Bundle-Größe von vue-i18n?">

Laden Sie Nachrichten per Lazy Loading pro Locale, damit Besucher nicht jede Sprache herunterladen. `vue-i18n` ordnet Nachrichten nicht den Komponenten zu, die Aufteilung nach Seite liegt also bei Ihnen, besonders in Nuxt, wo Seitennachrichten in einer einzigen Datei landen können. Um die `vue-i18n`-API beizubehalten und auf Intlayer-Dictionaries umzusteigen, nutzen Sie den [Adapter `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/vue-i18n.md).

</Question>

<Question title="Entfernt Lazy Loading von Übersetzungen in Vue alle ungenutzten Inhalte?">

Nein. Jeweils nur eine Locale zu laden entfernt die anderen Sprachen, die Datei kann aber weiterhin den Text jeder Seite enthalten. In diesem Benchmark beseitigt das dynamische Laden von Tolgee das Locale Leakage und senkt das JavaScript der Seite auf etwa 60,8 KB, dennoch bleiben 90 % Page Leakage. Um beides zu entfernen, müssen die Inhalte nach Seite oder Komponente aufgeteilt und nach Locale geladen werden.

</Question>

</FAQ>

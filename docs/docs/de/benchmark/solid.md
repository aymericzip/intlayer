---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Beste i18n-Lösung für Solid im Jahr 2027 – Benchmark-Bericht
description: Vergleichen Sie Solid-Internationalisierungsbibliotheken (i18n) wie solid-primitives, solid-i18next, Tolgee und Intlayer. Detaillierter Leistungsbericht zu Bundle-Größe, Leakage und Reaktivität.
keywords:
  - benchmark
  - i18n
  - intl
  - solid
  - leistung
  - intlayer
slugs:
  - doc
  - benchmark
  - solid
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-solid-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Benchmark-Ergebnisse aktualisiert"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Benchmark-Ergebnisse aktualisiert"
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

# Solid i18n-Bibliotheken - Benchmark-Bericht 2027

Ich habe dieselbe Solid-App (10 Seiten, 10 Sprachen) mit jeder i18n-Bibliothek gebaut und gemessen, was der Browser herunterlädt.

## Inhaltsverzeichnis

<Toc/>

## Interaktiver Benchmark

<I18nBenchmark framework="vite-solid" vertical/>

## Ergebnisreferenz:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Vollständige Benchmark-Daten anzeigen](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md)
- [Vollständiges Benchmark-Repository ansehen](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Einleitung

Internationalisierungslösungen gehören zu den schwersten Abhängigkeiten in einer Solid-App. Das Hauptrisiko besteht darin, unnötige Inhalte zu versenden: Übersetzungen für andere Seiten und andere Sprachen im Bundle einer einzigen Route.

Wenn Ihre App wächst, kann dieses Problem die an den Client gesendeten JavaScript-Mengen schnell explodieren lassen und die Navigation verlangsamen.

In der Praxis kann eine internationalisierte Seite bei am wenigsten optimierten Implementierungen am Ende mehrmals schwerer sein als die Version ohne i18n.

Die andere Auswirkung betrifft die Entwicklererfahrung (DX): Wie Sie Inhalte deklarieren, Typen, Namespace-Organisation, dynamisches Laden und Reaktivität bei Sprachwechseln.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## TL;DR

- **Intlayer**: Empfohlene Wahl für professionelle Solid-Anwendungen, die erweiterte Funktionen und Optimierung benötigen (v9.5.10).
- **@solid-primitives/i18n**: Exzellente leichtgewichtige Alternative für einfache Projekte, obwohl es an erweiterten Funktionen wie Lazy-Loading mangelt.
- **solid-i18next**: Standardmäßige, aber schwere Option (~3,9x Intlayer) mit den gleichen Nachteilen wie React i18next.
- **Tolgee**: Funktionsreiche Übersetzungsplattform, aber recht schwer (~12.6 KB, ca. 2.8× Intlayer), bietet keine nativen Solid-Primitive (basiert auf @tolgee/web) und weist in statischen Setups erhebliche Bundle-Lecks zwischen Seiten auf (90% Seiten-Leak).
- **Paraglide**: Innovativer Ansatz, aber komplexe DX und Tree-Shaking-Probleme in einigen Setups.

![Pro Seite geladenes JavaScript mit 5 Solid-i18n-Bibliotheken, statisch und scoped dynamic: von 30,4 KB mit solid-intlayer bis 96,5 KB mit solid-i18next, gegenüber 21,2 KB ohne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_solid.svg?raw=true)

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

Syntaxen, die um `t('a.b.c')` herum aufgebaut sind, sind sehr bequem, fördern aber oft das Beibehalten großer JSON-Objekte zur Laufzeit. Dieses Modell erschwert Tree-Shaking, es sei denn, die Bibliothek bietet eine echte Aufteilungsstrategie pro Seite.

## Methodik

Für diesen Benchmark haben wir die folgenden Bibliotheken verglichen:

- `Base App` (Keine i18n-Bibliothek)
- [`solid-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/solid-intlayer/exports.md) (v9.5.10)
- [`@solid-primitives/i18n`](https://github.com/solidjs-community/solid-primitives/tree/main/packages/i18n) (v2.2.1)
- [`i18next`](https://github.com/i18next/i18next) (v26.0.8) + [`@mbarzda/solid-i18next`](https://github.com/mbarzda/solid-i18next) (v1.4.1)
- [`@tolgee/web`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

Das sind die Versionen, die ich bewertet habe. Der Bericht vom Dezember hat neuere gemessen. Die folgenden Größen stammen aus diesem Bericht.

Das Framework ist `Solid` mit einer mehrsprachigen App aus **10 Seiten** und **10 Sprachen**.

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

- **Internationalization-Bibliotheksgröße**: Nach dem Bundling, Tree-Shaking und Minifizierung ist die Größe der i18n-Bibliothek die Größe der Provider + Hooks/Primitives-Code in einer leeren Komponente. Sie beinhaltet nicht das Laden von Übersetzungsdateien.

- **JavaScript pro Seite**: Für jede Benchmark-Route, wie viel Skript der Browser bei diesem Besuch abruft, gemittelt über die Seiten in der Suite (und über Sprachen, wenn der Bericht sie zusammenfasst).

- **Leakage von anderen Sprachen**: Es ist der Inhalt derselben Seite, aber in einer anderen Sprache, die versehentlich auf der überprüften Seite geladen würde. Dieser Inhalt ist unnötig und sollte vermieden werden. (z. B. Inhalt der Seite `/fr/about` im Bundle `/en/about`)

- **Leakage von anderen Routes**: Die gleiche Idee für **andere Bildschirme** in der App: ob ihr Text mitlädt, wenn Sie nur eine Seite öffnen. (z. B. Inhalt der Seite `/en/about` im Bundle `/en/contact`). Eine hohe Punktzahl deutet auf schwache Aufteilung oder zu breite Bundles hin.

- **Durchschnittliche Komponenten-Bundle-Größe**: Häufige UI-Elemente werden **einzeln** gemessen, anstatt sich in einer großen App-Nummer zu verstecken. Es zeigt, ob die Internationalisierung alltägliche Komponenten stillschweigend aufbläht. Wenn beispielsweise Ihre Komponente neu gerendert wird, lädt sie alle diese Daten aus dem Speicher. Das Anhängen eines großen JSON an eine Komponente ist wie das Verbinden mit einem großen Speicher von ungenutzten Daten, die die Leistung Ihrer Komponenten verlangsamen.

- **Responsivität beim Sprachenwechsel**: Ich wechsle die Sprache mit dem eigenen Steuerelement der App und messe, wie lange es dauert, bis die Seite deutlich gewechselt hat, was ein Besucher bemerken würde, nicht ein Lab-Micro-Schritt.

- **Rendering-Arbeit nach einem Sprachenwechsel**: Eine engere Nachverfolgung: wie viel Aufwand die Schnittstelle brauchte, um für die neue Sprache neu zu zeichnen, sobald der Wechsel im Fluss ist. Nützlich, wenn sich die „gefühlte" Zeit und die Framework-Kosten unterscheiden.

- **Anfängliche Seitenladezeit**: Von der Navigation bis der Browser die Seite für die getesteten Szenarien als vollständig geladen betrachtet. Gut für den Vergleich von Cold Starts.

- **Hydration-Zeit**: Wenn die App es offenlegt, wie lange der Client damit verbringt, Server-HTML in etwas umzuwandeln, das Sie tatsächlich anklicken können. Ein Bindestrich in den Tabellen bedeutet, dass diese Implementierung in diesem Benchmark keine zuverlässige Hydration-Zahl lieferte.

## GitHub-Sterne

GitHub-Sterne sind ein starker Indikator für die Popularität eines Projekts, das Vertrauen der Community und die langfristige Relevanz. Sie sind zwar kein direktes Maß für die technische Qualität, spiegeln jedoch wider, wie viele Entwickler das Projekt nützlich finden, seinen Fortschritt verfolgen und es wahrscheinlich übernehmen werden.

<GithubStars repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## Commit-Aktivität

Sterne zeigen Popularität. Commits zeigen, wie viel Arbeit in einem Projekt steckt. Zum Zeitpunkt des Schreibens zählt Intlayer rund 8.700 Commits, mehr als die meisten hier verglichenen Bibliotheken und etwa 5-mal so viele wie `next-intl` oder `next-i18next`.

<GithubCommits repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer ist ein Monorepo: Die Zahl umfasst jedes Framework-Paket, die CLI und die Dokumentation. Commits sind ein Signal für Aktivität, nicht für Qualität.

## npm-Downloads

<NpmDownloads packages="@solid-primitives/i18n,@mbarzda/solid-i18next,@inlang/paraglide-js,@tolgee/web,solid-intlayer" period="last-6-months" />

Downloads belohnen die ältesten Lösungen, nicht die besten. Eine vor Jahren veröffentlichte Bibliothek wird weiterhin von jedem Projekt installiert, das sie damals gewählt hat, von jedem CI-Lauf und von jedem Paket, das davon abhängt. Die Zahl misst Trägheit mehr als eine bewusste Wahl.

KI-Assistenten verstärken diesen Effekt. `next-intl`, `i18next` und `vue-i18n` sind im Code, mit dem sie trainiert wurden, allgegenwärtig, also schlagen sie diese standardmäßig vor, ohne Alternativen zu vergleichen. Jeder Vorschlag erzeugt Downloads, die den nächsten Vorschlag verstärken. Vergleichen Sie anhand des Benchmarks, nicht anhand der Downloadzahlen.

## Ergebnisse im Detail

### 1 - Zu vermeidende Lösungen

> Im Solid-Ökosystem gibt es keine eindeutig zu vermeidenden Lösungen.

### 2 - Akzeptable Lösungen

<Tabs>

<Tab label="solid-i18next" value="solid-i18next">

**(solid-i18next)** (`i18next@26.0.8`):

`solid-i18next` ist wahrscheinlich die beliebteste Option, da sie eine der ersten war, die die i18n-Anforderungen von JavaScript-Apps erfüllte. Sie verfügt außerdem über ein breites Set an Community-Plugins für spezifische Probleme.

Das Paket ist schwer (~17,5 KB, was etwa das 3,9-fache von `solid-intlayer` ist).

Trotzdem teilt es die gleichen großen Nachteile wie Stacks, die auf `t('a.b.c')` aufbauen: Optimierungen sind möglich, aber sehr zeitaufwendig, und große Projekte riskieren schlechte Praktiken (Namespaces + dynamisches Laden + Typen).

</Tab>
<Tab label="@solid-primitives/i18n" value="@solid-primitives/i18n">

**(@solid-primitives/i18n)** (`@solid-primitives/i18n@2.2.1`):

Solid Primitive ist extrem leicht und effizient. Ich empfehle diese Lösung für leichte Projekte, aber es kann schnell an Funktionen für professionelle Lösungen fehlen, einschließlich Cookie-Management, Proxy-Redirection, Formatierer usw.
Es fehlen auch Lazy-Loading und Scoping-Namespaces für die Optimierung der Seitengröße.

Im Dezember-Bericht wiegen seine Seiten dennoch 80,8 KB, mit 90 % Seiten-Leakage.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/web@7.2.0`):

`Tolgee` bietet eine funktionsreiche Internationalisierungsplattform mit In-Context-Bearbeitungsfunktionen.

Unter Solid gibt es derzeit keinen offiziellen nativen Adapter (wie `@tolgee/solid`), sodass Entwickler die Integration über `@tolgee/web` mit benutzerdefinierten Signalen vornehmen müssen.

Das Paket ist relativ schwer (~12.6 KB, was etwa 2.8× `solid-intlayer` entspricht).

Ohne einen granularen Aufteilungsmechanismus pro Seite in Solid werden in statischen Setups alle Übersetzungen direkt beim Start in den Speicher geladen. Dies führt zu starkem Bundle-Leakage (50.0% Locale-Leakage, 90.0% Seiten-Leakage) und durchschnittlichen Seiten-Bundle-Größen von ~92.3 KB (im Vergleich zu ~36.4 KB bei Intlayer).

Die Reaktivität beim Sprachwechsel ist sehr schnell (0.6 ms), passend zur feingranularen Reaktivität von Solid, obwohl der Hydration-Overhead etwas höher ist (~5.6 ms gegenüber ~3.4 ms bei Intlayer).

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` bietet einen innovativen, gut durchdachten Ansatz. Dennoch funktionierte in diesem Benchmark das von der Firma beworbene Tree-Shaking für meine Implementierung nicht. Der Workflow und die DX sind ebenfalls komplexer als bei anderen Optionen.
Persönlich gefällt mir nicht, dass JS-Dateien vor jedem Push neu generiert werden müssen, was ein ständiges Risiko für Merge-Konflikte bei PRs darstellt.
Schließlich verwendet Paraglide im Vergleich zu anderen Lösungen keinen Store (z. B. Solid Signal), um das aktuelle Gebietsschema zum Rendern des Inhalts abzurufen. Für jeden geparsten Knoten wird das Gebietsschema aus dem localStorage / Cookie usw. angefordert. Dies führt zur Ausführung unnötiger Logik, die sich auf die Reaktivität der Komponenten auswirkt.

</Tab>
</Tabs>

### 3 - Empfehlungen

<Tabs>

<Tab label="solid-intlayer" value="solid-intlayer">

**(Intlayer)** (`solid-intlayer@9.5.10`):

Ich werde `solid-intlayer` aus Gründen der Objektivität nicht persönlich beurteilen, da es meine eigene Lösung ist.

</Tab>
</Tabs>

### Persönliche Anmerkung

Diese Anmerkung ist persönlich und beeinflusst die Benchmark-Ergebnisse nicht. Dennoch sieht man in der i18n-Welt oft einen Konsens um ein Muster wie `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` für übersetzte Inhalte.

In Solid-Apps ist das Injizieren einer Funktion als `JSX.Element` meiner Meinung nach ein Anti-Pattern. Es fügt außerdem vermeidbare Komplexität und JavaScript-Ausführungs-Overhead hinzu (auch wenn dieser kaum merklich ist).

## Häufig gestellte Fragen

<FAQ>

<Question title="Was ist die beste i18n-Bibliothek für SolidJS?">

Im Report vom Dezember 2026 wiegen die Seiten bei nach Seite und Sprache aufgeteilten Inhalten 30,4 KB mit `solid-intlayer`, 38,1 KB mit Tolgee, 40,3 KB mit `solid-i18next` und 41,1 KB mit Paraglide, gegenüber 21,2 KB ohne i18n. `@solid-primitives/i18n` bleibt bei 80,8 KB, da es die Inhalte nicht aufteilt. `solid-intlayer` ist meine eigene Bibliothek.

</Question>

<Question title="Reicht @solid-primitives/i18n für eine SolidJS-App in Produktion?">

Es reicht für ein kleines Projekt, das Translation-Lookups mit einer sehr leichten Bibliothek braucht. Größere Apps benötigen oft Cookie-Verwaltung, Proxy-Redirects, Formatter, Lazy Loading und Namespace-Scoping, die Sie selbst bauen müssen. Im Report vom Dezember 2026 wiegen seine Seiten 80,8 KB bei 90 % Page Leakage, die Inhalte anderer Seiten wachsen also mit Ihrer App mit.

</Question>

<Question title="Warum enthalten meine SolidJS-Seiten Übersetzungen anderer Seiten?">

Ein gemeinsames Messages-Objekt hält jeden Key im Speicher, und Lookups wie `t('a.b.c')` erschweren es dem Bundler, ungenutzte zu entfernen. Teilen Sie die Inhalte nach Seite oder Komponente auf und laden Sie nur die aktuelle Locale. Mit `solid-intlayer` werden Inhalte pro Komponente deklariert, und `dictionary.importMode: 'dynamic'` lädt sie nach Locale. Siehe [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md).

</Question>

</FAQ>

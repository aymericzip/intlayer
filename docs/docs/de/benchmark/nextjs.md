---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: Beste i18n-Lösung für Next.js im Jahr 2027 - Benchmark-Bericht
description: Vergleichen Sie Next.js Internationalisierungs-Software (i18n) wie next-intl, next-i18next und Intlayer. Detaillierter Performance-Bericht zu Bundle-Größe, Leakage und Reaktivität.
keywords:
  - Benchmark
  - i18n
  - intl
  - nextjs
  - Performance
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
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
  - version: 8.7.5
    date: 2026-01-06
    changes: "Benchmark initialisiert"
---

# Next.js i18n-Bibliotheken - Benchmark-Bericht 2027

Ich habe dieselbe Next.js-App (10 Seiten, 10 Sprachen) mit jeder i18n-Bibliothek gebaut und gemessen, was der Browser herunterlädt.

## TL;DR

- **Leichteste Seiten**: `next-intlayer` und `next-translate` fügen der App ohne i18n 1 bis 2 KB hinzu.
- **Am angesagtesten**: `next-intl`. Die Bibliothek ist schwer (~2,6× so groß wie `next-intlayer`) und in einer großen App aufwendig zu optimieren.
- **Beliebt, mit vielen Plugins**: `next-i18next`. Auch diese Bibliothek ist schwer (~4,1× `next-intlayer`).
- **Zu vermeiden**: `gt-next` und `lingo.dev`, wegen schwerwiegender Performance-Probleme, Vendor-Lock-in und Bugs, die den Build abbrechen lassen.

![Pro Seite heruntergeladenes JavaScript mit 13 i18n-Setups für Next.js, static und scoped dynamic: von 145,2 KB mit next-intlayer bis 281,4 KB mit tolgee, gegenüber 144,3 KB ohne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Inhaltsverzeichnis

<Toc/>

## Interaktiver Benchmark

<I18nBenchmark framework="nextjs" vertical/>

Zahlen aus dem Bericht vom 5. Dezember 2026: [vollständige Daten](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [Quellcode](https://github.com/intlayer-org/benchmark-i18n).

## Warum i18n Seiten schwerer macht

Eine Seite braucht nur ihren eigenen Text, in der Sprache des Besuchers. Zwei weitere Arten von Text landen oft in ihrem Bundle:

- **Andere Sprachen**: der Inhalt von `/fr/about`, wenn Sie `/en/about` öffnen.
- **Andere Seiten**: der Inhalt von `/en/contact`, wenn Sie `/en/about` öffnen.

Im schlimmsten Fall wird die Seite fast 2× so groß. Wie viel Inhalt mitgeladen wird, hängt von der Ladestrategie ab:

| Strategie          | Heruntergeladener Inhalt         | Kompromiss                                                  |
| :----------------- | :------------------------------- | :---------------------------------------------------------- |
| **Static**         | Alle Seiten, alle Sprachen       | Einfach, kein zusätzlicher Request, größtes Bundle          |
| **Dynamic**        | Alle Seiten, aktuelle Sprache    | Ein zusätzlicher Request, gut bei vielen Sprachen           |
| **Scoped static**  | Aktuelle Seite, alle Sprachen    | Inhalt nach Namespace aufgeteilt, kein zusätzlicher Request |
| **Scoped dynamic** | Aktuelle Seite, aktuelle Sprache | Kleinster Download, ein zusätzlicher Request                |

![Theoretisches Content-Leakage bei 10 Seiten in 10 Sprachen: 30 KB, wenn der Inhalt scoped und dynamisch ist, 300 KB mit nur einem von beiden, 3000 KB ohne beides](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Nach Sprache aufteilen

Next.js behandelt `locale` beim Build nicht als Konstante, auch nicht mit `[locale]/page.tsx` und `generateStaticParams`. Webpack und Turbopack können daher alle Sprachen in jede Seite packen. Ein dynamischer Import verhindert das:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js erzeugt dann eine JS-Datei pro Sprache, die der Browser mit einem zusätzlichen HTTP-Request lädt. Auch `Tolgee` (`fetch()` auf JSON-Dateien in `/public`) und `next-translate` (`getStaticProps`) kosten einen zusätzlichen Request.

### Nach Seite aufteilen

Bei `t('my-object.my-key')` braucht die Bibliothek meist das gesamte JSON, um den Key zu finden. Ungenutzter Inhalt wird also mit ausgeliefert. Die Bibliotheken lösen das auf drei Arten:

| Ansatz                                                                                | Bibliotheken                                                                  |
| :------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------- |
| Sie deklarieren die Namespaces, die jede Seite lädt                                   | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Jeder Key wird vor dem Build zu einer Funktion, ungenutzte kann der Bundler entfernen | `Paraglide`                                                                   |
| Der Build ersetzt `useIntlayer('my-key')` durch den Inhalt                            | `Intlayer`                                                                    |

## Die Bibliotheken im Einzelnen

Das sind meine Meinungen nach der Integration jeder Bibliothek, in der Version aus der Überschrift. Die Größen stammen aus dem neuesten Bericht.

### Zu vermeidende Lösungen

Beide verbinden Vendor-Lock-in mit einer verschmutzten Codebase. Trotz vieler Stunden habe ich sie weder mit Next.js noch mit TanStack Start zum Laufen gebracht.

#### gt-next (11.1.24)

- Fügt einer Seite von 144 KB rund 55 KB hinzu.
- `Quota Exceeded, please upgrade your plan` gleich beim allerersten Build.
- Übersetzungen werden nicht gerendert: `Error: <T> used on the client-side outside of <GTProvider>`, was nach einem Bug in der Bibliothek aussieht.
- Die App brach mit `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` ab. Der Maintainer hat das innerhalb von 24 Stunden nach [meiner Meldung](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) behoben.
- Blockiert das statische Rendering von Next.js-Seiten.

#### @lingo.dev/compiler (0.4.12)

- Ist das KI-Kontingent überschritten, blockiert das den Build. Ohne zu zahlen, können Sie also nicht in Produktion gehen.
- Der Compiler hat fast 40 % des Inhalts übersehen. Ich musste jedes `.map` in flache Komponentenblöcke umschreiben.
- Die CLI ist fehlerhaft und hat die Config-Datei früher grundlos zurückgesetzt.
- Neuer Inhalt löschte beim Build die generierten JSON-Dateien: Eine Handvoll neuer Keys konnte über 300 vorhandene vernichten.

### Experimentelle Lösungen

#### wuchale (0.26.6)

Die Idee ist interessant, aber noch nicht praxistauglich. Ich hatte Probleme mit der Reaktivität und musste ein Rerendering des Providers erzwingen. Die Dokumentation ist ziemlich unklar, was den Einstieg erschwert.

#### @inlang/paraglide-js (2.15.1)

Der Ansatz ist innovativ und gut durchdacht, aber das beworbene Tree-Shaking funktionierte in meinen Setups mit Next.js und TanStack Start nicht. Der Workflow ist außerdem komplexer als bei den anderen Optionen, und das Tool wirkt eher auf Vite als auf Next.js ausgerichtet.

- Alle Sprachen bleiben im Bundle, Lazy Loading ist nicht möglich. Die Seiten wachsen also mit jeder weiteren Sprache.
- Es gibt keinen Store (etwa einen React Context) für die aktuelle Locale. Jeder Node liest sie aus dem Cookie oder localStorage, unnötige Arbeit, die der Reaktivität der Komponenten schadet.
- Mir missfällt, dass die JS-Dateien vor jedem Push neu generiert werden müssen: Das ist ein ständiges Risiko für Merge-Konflikte.

Die Bibliotheksgröße liegt nahe null, weil der Code in Ihrer Codebase generiert wird, nur mit der tatsächlich genutzten Logik. Intlayer erreicht ein ähnliches Ergebnis mit Umgebungsvariablen, die beim Build injiziert werden. Beide sind am Ende 2,6- bis 9-mal leichter als `next-intl` und `next-i18next`. Siehe [Ist Intlayer leichter als Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/is_intlayer_lighter_than_paraglide.md)

### Akzeptable Lösungen

#### @tolgee/react (7.2.0)

Löst viele der oben genannten Probleme, war für mich aber schwieriger einzuführen als ähnliche Tools. Es gibt keine Type Safety: Ich musste die Funktionen wrappen, um fehlende Keys zu erkennen. Die Bibliothek ist relativ schwer (14,3 KB, ~2,8× `next-intlayer`).

#### next-intl (4.14.2)

Die angesagteste Option und die, die KI-Agenten am stärksten pushen, meiner Meinung nach zu Unrecht. Der Einstieg ist leicht, Leakage zu begrenzen aber komplex: Dynamisches Laden, Namespaces und TypeScript-Typen zu kombinieren, bremst die Entwicklung stark. `NextIntlClientProvider` und `useTranslations` wiegen 13,2 KB (~2,6× `next-intlayer`).

Früher blockierte sie das statische Rendering. Der Helper `setRequestLocale()` scheint das für zentrale Dateien wie `en.json` zu beheben, aber das statische Rendering bricht weiterhin, sobald der Inhalt in Namespaces wie `en/shared.json` aufgeteilt ist.

#### next-i18next (16.3.0)

Wahrscheinlich die beliebteste Option, weil sie eine der ersten war, mit vielen Community-Plugins. Sie hat dieselben großen Nachteile wie `next-intl`, und `I18nProvider` mit `useTranslation` wiegt 21,3 KB (~4,1× `next-intlayer`). Sie nutzt ein eigenes Nachrichtenformat, während `next-intl` ICU MessageFormat verwendet.

#### next-international (1.3.1)

Unterscheidet sich kaum von `next-intl` oder `next-i18next`. Die Funktion `scopedT()` für die Übersetzungen eines Namespace hat praktisch keinen Einfluss auf die Bundle-Größe.

#### @lingui/core (6.6.0)

Wird oft gelobt. Den Workflow `lingui extract` / `lingui compile` fand ich komplexer als die Alternativen, ohne klaren Vorteil. Die uneinheitlichen Syntaxen (`t()`, `t''`, `i18n.t()`, `<Trans>`) verwirren außerdem KIs.

### Empfehlungen

#### next-translate (3.2.0)

Meine Hauptempfehlung, wenn Sie eine API im `t()`-Stil mögen, und eine der leichtesten Bibliotheken (3,2 KB). `next-translate-plugin` lädt die Namespaces über `getStaticProps`. Sie pro Seite in der Config zu deklarieren, ist leichter zu warten als bei `next-intl` oder `next-i18next`.

In Version `3.1.2` funktionierte das statische Rendering nicht: Next.js fiel auf dynamisches Rendering zurück.

#### next-intlayer (9.5.10)

Das ist meine eigene Lösung, daher bewerte ich sie nicht.

### Persönliche Anmerkung zu t()

Die meisten i18n-Bibliotheken setzen auf `const t = useTranslation('xx')` und `<>{t('xx.xx')}</>`. In React eine Funktion als `ReactNode` zu injizieren, ist meiner Ansicht nach ein Anti-Pattern. Es bringt vermeidbare Komplexität und etwas JavaScript-Ausführung mit sich, auch wenn das kaum spürbar ist.

## Beliebtheit und Aktivität

### GitHub-Stars

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commits

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer ist ein Monorepo: Die Zahl umfasst die Packages aller Frameworks, die CLI und die Doku.

### npm-Downloads

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Downloads begünstigen die ältesten Bibliotheken: Jedes Projekt, das sie vor Jahren gewählt hat, und jeder CI-Lauf installiert sie weiterhin. KI-Assistenten verstärken das: Sie schlagen standardmäßig `next-intl` oder `i18next` vor, weil sie diese im Training am häufigsten gesehen haben. Vergleichen Sie lieber anhand des Benchmarks als anhand der Downloads.

## Methodik

Die App läuft mit Next.js `16.5.0` und dem App Router. Jede Seite wurde in einem echten Browser geöffnet, die Größen sind gzip-komprimiert. Die Bibliotheksgröße sind die Kosten für Provider und Hooks in einer leeren Komponente, noch ohne Übersetzungen.

Für diesen Benchmark haben wir die folgenden Bibliotheken verglichen:

- `Base App` (Ohne i18n-Bibliothek)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Das sind die Versionen, die ich bewertet habe. Der Bericht vom Dezember hat neuere gemessen.

`wuchale` wird oben bewertet, hat im Bericht aber keine Zahlen für Next.js. Fehlt eine Hydration-Zeit, hat die Bibliothek keinen verlässlichen Wert geliefert.

## Testen Sie Ihre App

Der kostenlose [i18n-SEO-Scanner](https://intlayer.org/i18n-seo-scanner) prüft Ihre eigenen Seiten auf diese Probleme.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Weitere Benchmarks: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md). Woher diese Bibliotheken kommen, lesen Sie in [der Geschichte der JavaScript-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md).

---
createdAt: 2026-12-03
updatedAt: 2026-12-22
priority: 8
title: "Ladeoptimierung - Dynamische Übersetzungen ohne Wartezeit anzeigen"
description: "So lädt Intlayer dynamische Wörterbücher frühzeitig, damit Texte beim ersten Laden, bei der Navigation und beim Locale-Wechsel ohne Lade-Fallback erscheinen."
keywords:
  - Ladeoptimierung
  - Dynamische Wörterbücher
  - Suspense
  - Hydration
  - Preload
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Seiten mit Svelte, Lit, Vanilla und Solid warten vor der Hydration auf ihre Wörterbücher; Collections und Varianten werden vorgeladen"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Vom Server angekündigtes Chunk-Preloading für TanStack Start, React Router, Nuxt und SolidStart hinzugefügt"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Neues Dokument: Chunk-Gruppierung, frühes Preloading, Warten bei Navigation und Server-Client-Übertragung in Next.js"
author: aymericzip
---

# Ladeoptimierung: dynamische Übersetzungen ohne Wartezeit anzeigen

Die [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) bestimmt, **was** Nutzer herunterladen: nur den Inhalt der aktuellen Seite im aktuellen Locale. Die Ladeoptimierung bestimmt, **wann** dieser Inhalt ankommt, damit die Seite nie darauf warten muss.

- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)

**Du musst nichts konfigurieren.** Alles hier Beschriebene gilt automatisch für Produktionsbuilds. Dein `useIntlayer`-Aufruf und dessen Import bleiben gleich. Du musst keine benötigten Wörterbücher pro Seite auflisten.

## Inhaltsverzeichnis

<TOC />

## Warum das Laden im dynamischen Modus wichtig ist

Bei `importMode: 'static'` (Standard) liegt der Komponenteninhalt direkt im JavaScript-Chunk. Beim Rendern ist der Text bereits vorhanden.

Bei `importMode: 'dynamic'` wird jedes Wörterbuch in einen kleinen JSON-Chunk pro Locale aufgeteilt. Wer die Seite auf Englisch liest, lädt keine französischen Inhalte. Dafür muss der Chunk vor der Textanzeige heruntergeladen werden.

Ohne Optimierung beginnt der Download erst beim Rendern der Komponente. Die Seite durchläuft dann diese Schritte:

<Steps spacing="sm">
<Step number={1}>

Das JavaScript der Route wird geladen und ausgeführt.

</Step>
<Step number={2}>

Die Komponente rendert und fordert ihr Wörterbuch an.

</Step>
<Step number={3}>

Das Wörterbuch fehlt noch. Die Komponente pausiert, ein Lade-Fallback (oder nichts) erscheint.

</Step>
<Step number={4}>

Das Wörterbuch kommt an und die Komponente rendert erneut, diesmal mit Text.

</Step>
</Steps>

Schritt 3 ist sichtbar. Mit React 19 kostet er mindestens **300 ms**: Sobald ein Suspense-Fallback erscheint, verzögert React die Inhaltsanzeige um 300 ms gegen Flackern, selbst wenn das Wörterbuch schon nach 10 ms ankommt.

Diese Wartezeit kann in drei Situationen auftreten:

| Zeitpunkt                          | Ohne Ladeoptimierung                                                                                                                                           |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Erstes Laden (SSR + Hydration)** | Der Text steht bereits im Server-HTML, aber der Browser entdeckt die Wörterbücher erst, wenn sein JavaScript läuft, und wartet dann vor der Hydration auf sie. |
| **Client-Navigation**              | Nach einem Klick rendert die neue Seite vor dem Eintreffen ihrer Wörterbücher und zeigt einen Fallback.                                                        |
| **Locale-Wechsel**                 | Vor dem Textwechsel müssen die Wörterbücher des neuen Locale geladen werden.                                                                                   |

Die Ladeoptimierung beseitigt die ersten beiden Wartezeiten und hält die dritte möglichst kurz.

## Was Intlayer macht

Unabhängig vom Framework gelten drei Prinzipien:

1. **Früh herunterladen**, sobald der Code geladen wird, der ein Wörterbuch braucht, statt erst beim Rendern.
2. **Vor der Seitenanzeige auf Inhalte warten**, damit die Seite immer mit Text rendert.
3. **Nutzen, was der Server weiß**: Er hat die Seite gerendert und kann daher die gelesenen Wörterbücher mitsenden (Next.js) oder dem Browser mitteilen, welche er sofort herunterladen soll (Vite-Server-Frameworks).

Ausgangspunkt sind die generierten Dateien jedes dynamischen Wörterbuchs: eine JSON-Datei pro Locale und eine Einstiegsdatei mit den zugehörigen Loadern.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

Beim Build wird dein `useIntlayer`-Aufruf auf diese Einstiegsdatei umgeschrieben:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

Das Framework entscheidet dann, wann die Loader laufen und die Seite rendert. Hier unterscheiden sich die Ansätze.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (Single-Page-Apps)

Gilt für React-, Vue-, Svelte-, Solid-, Preact-, Lit- und Vanilla-Apps mit Vite.

**1. Eine Anfrage pro Seitenabschnitt.** Beim Build bündelt Intlayer die Wörterbücher jeder verzögert geladenen Seite in einem Chunk pro Locale. Gemeinsam genutzte Wörterbücher liegen im Hauptchunk oder in einem nur von diesen Seiten geteilten Chunk. Keine Seite lädt Inhalte einer anderen.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. Der Download startet mit dem Seitencode.** Jeder Wörterbucheintrag lädt das Locale des Besuchers, sobald er ausgewertet wird:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. Der Router wartet auf Inhalte.** Intlayer umschließt die `import()`-Aufrufe deiner App: Beim Laden einer Seite werden auch ihre Wörterbücher geladen. Die Promise wird erst erfüllt, wenn sie im Speicher liegen:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

Wörterbuch-Chunks und Seitencode werden gleichzeitig angefordert. Die Seite rendert, sobald beides vorliegt, ohne Fallback. Lädt der Router Seiten beim Hover vor, gilt das auch für deren Wörterbücher.

**4. Die erste Seite lädt aus dem HTML vor.** Intlayer ergänzt `index.html` um ein kleines Script, das das Locale erkennt und die Wörterbücher der ersten Seite parallel zum Haupt-JavaScript vorlädt:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, Vanilla und Solid warten vor dem ersten Rendern.** React, Preact und Vue behalten den Text des Servers auf dem Bildschirm, während ein Wörterbuch lädt. Die anderen Frameworks würden ihn leeren. Deine Hauptdatei wartet deshalb auf die Wörterbücher der ersten Seite, die das HTML bereits angefordert hat:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

Dieses Warten nutzt ein Top-Level-`await`, das Vites Standardwert für `build.target` unterstützt. Mit einem älteren Target (zum Beispiel `es2020`) rendert die Seite sofort und füllt ihren Text, sobald die Wörterbücher ankommen.

**6. Auch Collections und Varianten werden vorgeladen.** Jeder Eintrag hat seinen eigenen Chunk. In Apps mit Svelte, Lit, Vanilla und Solid lädt Intlayer die Einträge vor, die dein Code nennt, etwa `useIntlayer("hero", { variant: "promo" })`. Ist der Selektor erst zur Laufzeit bekannt, etwa `() => ({ variant })`, lädt es vor:

- die Variante `default`, falls es sie gibt;
- sonst alle Varianten, höchstens fünf;
- nichts bei einem Collection-Element, damit ein einzelnes Element nie die ganze Collection herunterlädt.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start basiert auf Vite und erhält dieselben Optimierungen wie im Tab **Vite**: Gruppierung, Downloads mit dem Seitencode und `import()`-Aufrufe, die auf Wörterbücher warten.

TanStack Router teilt jede Route in einen eigenen Chunk und lädt ihn per `import()`. Intlayer umschließt diesen Aufruf, sodass die Route erst nach dem Laden ihrer Wörterbücher bereitsteht:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**Client-Navigation.** Mit `defaultPreload: "intent"` lädt ein Hover über einem Link den Routencode und die Wörterbücher vor. Beim Klick erscheint die Seite sofort.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**Erstes Laden.** Der Server rendert die Seite mit Text und kündigt im `<head>` die von der Seite gelesenen Wörterbuch-Chunks im Locale des Besuchers an:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

Der Browser lädt sie parallel zum Routencode herunter, statt sie erst beim Ausführen dieses Codes zu entdecken. Wenn die Hydration die Wörterbücher liest, sind sie bereits da: kein zusätzlicher Roundtrip, kein Fallback. Das Browser-Bundle erhält dadurch kein zusätzliches JavaScript, nur das HTML enthält ein Tag pro Chunk.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Diese Frameworks basieren auf Vite und erhalten daher dieselben Build-Optimierungen wie im Tab **Vite**: Gruppierung und einen Download, der startet, sobald der Seitencode lädt.

**Erstes Laden.** Wie bei TanStack Start kündigt der Server die von der Seite gelesenen Wörterbuch-Chunks im Locale des Besuchers an, über den Head-Mechanismus des jeweiligen Frameworks:

| Framework        | Kanal                                                         |
| :--------------- | :------------------------------------------------------------ |
| **React Router** | `preloadModule` von React 19, in den `<head>` gehoben         |
| **Nuxt**         | Head-Manager von Nuxt, mit deiner `cdnURL` oder `app.baseURL` |
| **SolidStart**   | Server-Assets von Solid, in den `<head>` eingefügt            |

Der Browser lädt die Chunks zusammen mit dem JavaScript der Seite, sodass die Hydration nicht auf sie wartet.

**Client-Navigation.** Nuxt und SolidStart laden jede Seite mit einem `import()`, das Intlayer umschließt: Die Seite rendert, sobald ihre Wörterbücher da sind. React Router lädt Routenmodule über seine eigene Runtime: Die Wörterbücher werden erst angefragt, wenn das Routenmodul ausgeführt wird, was der Navigation einen Roundtrip hinzufügt. React Router zeigt währenddessen weiter die vorherige Seite an, daher erscheint kein Fallback.

> Astro baut den Server vor dem Client, daher kennt der Server die Namen der Client-Chunks nicht: Seine Seiten hydrieren wie bisher und laden die Wörterbücher, sobald der Code der Island läuft. SvelteKit hat noch keine serverseitige Ankündigung, aber seine Seiten warten vor der Hydration auf ihre Wörterbücher: Das kostet einen zusätzlichen Roundtrip, und der Text bleibt sichtbar.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` richtet alles ein. An Komponenten oder Layouts musst du nichts ergänzen.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. Client-Navigation.** Nur im Browser-Bundle lässt Intlayer jeden Wörterbucheintrag vor Abschluss des Ladens auf das aktuelle Locale warten:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js wartet vor der Anzeige auf die Module der nächsten Seite, auch beim Prefetching. Die Seite rendert mit Text, ohne Fallback. Mit `<Link>`-Prefetching werden die Wörterbücher schon vor dem Klick geladen.

**2. Erstes Laden (Server-Client-Übertragung).** Für das HTML liest der Server die Wörterbücher deiner Client-Komponenten. Intlayer sendet sie im HTML-Stream mit, damit der Browser sie nicht erneut laden muss:

1. Beim Server-Rendering erfasst Intlayer jedes von einer Client-Komponente gelesene dynamische Wörterbuch im aktuellen Locale.
2. Ein kleines Inline-Script enthält diese Daten vor dem zugehörigen Markup.
3. Im Browser lesen Komponenten ihre Inhalte daraus. Die Hydration startet ohne Wörterbuchanfragen.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

Das Script enthält nur tatsächlich gelesene Inhalte im aktuellen Locale. Wörterbücher von Server-Komponenten fehlen, da deren Text bereits im HTML steht. Du sparst Anfragen, keine Bytes.

> Bei Next.js 14 und 15 benötigen diese Optimierungen webpack. Ab Next.js 16 unterstützt Turbopack die von Intlayer benötigten browserspezifischen Regeln.

 </Tab>
</Tabs>

## Unterstützung nach Framework

| Framework                                                  | Gruppierung | Früher Download | Navigation ohne Fallback | Erstes Laden ohne Warten |
| :--------------------------------------------------------- | :---------: | :-------------: | :----------------------: | :----------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, Vanilla) |     ✅      |       ✅        |            ✅            |            ➖            |
| **TanStack Start**                                         |     ✅      |       ✅        |            ✅            |    ✅ (Chunk-Preload)    |
| **React Router**                                           |     ✅      |       ✅        |    ✅ (+1 Roundtrip)     |    ✅ (Chunk-Preload)    |
| **Nuxt**                                                   |     ✅      |       ✅        |            ✅            |    ✅ (Chunk-Preload)    |
| **SolidStart**                                             |     ✅      |       ✅        |            ✅            |    ✅ (Chunk-Preload)    |
| **Astro**                                                  |     ✅      |       ✅        |            ➖            |            ❌            |
| **Next.js 16** (Turbopack und webpack)                     |     ➖      |       ✅        |            ✅            |   ✅ (Inhalt im HTML)    |
| **Next.js 14 und 15** (webpack)                            |     ➖      |       ✅        |            ✅            |   ✅ (Inhalt im HTML)    |
| **Next.js 14 und 15** (Turbopack)                          |     ➖      |       ❌        |            ❌            |            ❌            |

- ➖: nicht anwendbar. Vite-SPAs haben kein Server-Rendering, Astro-Sites navigieren zwischen vollständigen Seiten, und Next.js gruppiert Chunks selbst.
- SvelteKit erhält die Build-Optimierungen aus dem Tab **Vite**, und seine Seiten hydrieren, sobald ihre Wörterbücher im Speicher liegen. Wie lange das dauert, wurde noch nicht gemessen.
- **Chunk-Preload**: Der Server kündigt die Wörterbuch-Chunks der Seite an, die der Browser mit dem JavaScript der Seite herunterlädt. **Inhalt im HTML**: Der Server sendet den Inhalt selbst, der Browser stellt also gar keine Anfrage.

## Messergebnisse

Gemessen in Produktionsbuilds mit 50 ms Netzwerklatenz:

| Szenario                              | Vorher                          | Nachher                    |
| :------------------------------------ | :------------------------------ | :------------------------- |
| Next.js 16, Client-Navigation         | 307 ms, mit Fallback            | 4 bis 10 ms, ohne Fallback |
| Next.js 16, Hydration einer SSR-Seite | ~345 ms, mit Wörterbuchanfragen | ~262 ms, ohne Anfrage      |
| Vite-SPA, Client-Navigation           | 361 ms, mit Fallback            | 58 ms, ohne Fallback       |
| TanStack Start, Hydration             | 210 ms                          | 168 ms (statisch: 170 ms)  |
| React Router, Hydration               | 181 ms                          | 137 ms (statisch: 135 ms)  |
| Nuxt, Hydration                       | 241 ms                          | 185 ms (statisch: 184 ms)  |
| SolidStart, Hydration                 | 192 ms                          | 133 ms (statisch: 128 ms)  |

Die Hydration der Vite-Server-Frameworks wurde über HTTP/2 gemessen. Der Laufzeitaufwand beträgt im dynamischen Modus etwa **100 bis 170 Bytes** JavaScript pro Seite und im statischen Modus **null**. Das Chunk-Preloading der Vite-Server-Frameworks fügt kein JavaScript hinzu, nur ein `<link>`-Tag pro Chunk im HTML.

## Locale-Wechsel

Beim Locale-Wechsel lädt Intlayer die Wörterbücher des neuen Locale für die aktuelle Seite mit einer Anfrage pro Abschnitt und aktualisiert den Text.

Andere Locales werden nicht vorab geladen. Die meisten Besucher wechseln nie die Sprache. Alle Locales vorzuladen würde den Hauptvorteil des dynamischen Modus aufheben: nur das Locale des Besuchers herunterzuladen.

Bei Next.js bleibt der für das vorherige Locale übertragene Inhalt im HTML, wird nach dem Wechsel aber nie angezeigt. Jedes übertragene Wörterbuch wird unter Schlüssel **und** Locale gespeichert (`about-page.fr`, `about-page.es`). Eine spanisch rendernde Komponente liest nur spanische Inhalte.

## Bewährte Vorgehensweisen

- **Inhalte nach Seitenabschnitt statt nach Kleinstkomponente gruppieren.** Ein Wörterbuch pro Abschnitt (Header, Preistabelle, FAQ) hält Anfragen gering und Chunks sinnvoll. Mehrere `.content`-Dateien mit gleichem Schlüssel werden zusammengeführt.
- **Kleine, überall sichtbare Inhalte statisch halten.** Navigation und Footer profitieren wenig vom dynamischen Modus. Nutze dort `importMode: 'static'` und `'dynamic'` für lange Seiten und Apps mit vielen Locales.
- **Den Router vorladen lassen.** Prefetching bei Hover oder Sichtbarkeit lädt auch die Wörterbücher, damit der Klick sofort rendert.
- **Den Netzwerk-Tab prüfen.** In Produktion sollten Wörterbuch-Chunks bei Navigation zusammen mit dem Seitencode laden. Eine serverseitig gerenderte Next.js-Seite sollte ohne Wörterbuchanfrage hydrieren, und eine TanStack-Start-, React-Router-, Nuxt- oder SolidStart-Seite sollte ihre Wörterbuch-Chunks als `<link rel="modulepreload">` in ihrem HTML auflisten.
- **Über HTTP/2 ausliefern.** Über HTTP/1.1 öffnen Browser sechs Verbindungen pro Host. Eine Seite, die bereits sechs Scripts vorlädt (bei Nuxt häufig), verzögert die siebte Anfrage, egal welche, um einen Roundtrip.

## FAQ

<FAQ>

<Question title="Muss ich Code oder Konfiguration ändern?">

Nein. Rufe `useIntlayer` weiter aus demselben Package auf. Bei Next.js reicht es, die Konfiguration mit `withIntlayer` zu umschließen: Es richtet alles hier Beschriebene ein.

</Question>
<Question title="Gilt das auch in der Entwicklung?">

Nein. Diese Optimierungen gelten für Produktionsbuilds. In der Entwicklung werden Wörterbücher bei Bedarf geladen, damit Rebuilds schnell bleiben.

</Question>
<Question title="Vergrößert die Server-Client-Übertragung mein HTML?">

Etwas, aber nur um Inhalte, die der Browser ohnehin laden würde. Enthalten sind ausschließlich dynamische Wörterbücher, die Client-Komponenten beim Server-Rendering im aktuellen Locale lesen. Wörterbücher von Next.js-Server-Komponenten fehlen: Ihr Text steht bereits im HTML.

</Question>
<Question title="Warum fragt meine Nuxt- oder TanStack-Start-Seite beim ersten Laden noch ihre Wörterbücher an?">

Weil der Server sie ankündigt, statt ihren Inhalt zu senden: Der Browser lädt sie herunter, aber gleichzeitig mit dem JavaScript der Seite, sodass die Hydration nicht auf sie wartet. Den Inhalt im HTML zu senden (wie bei Next.js) würde voraussetzen, dass der Server genau den Chunk vorliegen hat, den der Browser liest, während Vite-Server-Builds stattdessen das vollständige Wörterbuch lesen.

</Question>
<Question title="Ist das dasselbe wie `getStaticProps`?">

Vom Prinzip her ja: Der Server gibt verwendete Daten an den Browser weiter, damit dieser sie nicht erneut abruft. Du musst dafür nichts schreiben. Intlayer erkennt die beim Rendern gelesenen Wörterbücher und sendet genau diese.

</Question>
<Question title="Hilft das im statischen Modus?">

Im statischen Modus liegt der Inhalt bereits im JavaScript jeder Komponente, ohne Wartezeit. Die Ladeoptimierung lässt den dynamischen Modus auf dem Bildschirm genauso wirken und bewahrt seine kleineren Downloads.

</Question>

</FAQ>

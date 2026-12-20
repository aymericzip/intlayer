---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: "getIntlayer-Funktionsdokumentation | intlayer"
description: "Nutzen Sie getIntlayer, um Wörterbuchinhalte für eine Locale überall zu lesen, synchron oder mit await, um nur eine einzelne Locale bei Bedarf zu laden."
keywords:
  - getIntlayer
  - dictionary
  - content
  - selector
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayer
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Das Ergebnis kann mit await abgewartet werden, um eine einzelne Locale bei Bedarf zu laden, und ersetzt getIntlayerAsync"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Ohne Locale wird die Locale der Anfrage oder die gespeicherte Locale vor der Standard-Locale aufgelöst"
  - version: 9.4.0
    date: 2026-08-23
    changes: "Erste Dokumentation"
author: aymericzip
---

# Dokumentation: `getIntlayer` Funktion in `intlayer`

## Beschreibung

Die Funktion `getIntlayer` wählt ein Wörterbuch nach seinem Schlüssel aus und gibt seinen Inhalt interpretiert für ein bestimmtes Gebietsschema zurück. Sie ist das Framework-agnostische Äquivalent des Hooks `useIntlayer`: derselbe Inhalt, dieselben Selektoren, aber überall dort einsetzbar, wo ein React Context nicht verfügbar ist, Node-Skripte, Server-Funktionen, Route Loader, Metadata-Builder, Express/Fastify-Handler, Tests.

Sie liest die von Intlayer in `.intlayer/` generierten Wörterbücher, sodass das Argument `key` typisiert und automatisch aus deinen eigenen Content-Deklarationen vervollständigt wird, und das zurückgegebene Objekt ist vollständig typisiert bis auf jedes Blatt.

**Hauptfunktionen:**

- Typisierte Wörterbuch-Schlüssel und typisierter zurückgegebener Inhalt
- Interpretiert jeden Content-Knoten (`t()`, `enu()`, `cond()`, `insert()`, `nest()`, `md()`, `html()`, `file()`, `gender()`)
- Akzeptiert ein Gebietsschema oder ein Selector-Objekt (Collections, Varianten)
- Synchron lesbar, oder mit await, um eine einzelne Locale bei Bedarf zu laden
- Ergebnisse werden pro `key + locale + selector` im Speicher gespeichert
- Fällt in der Entwicklung auf einen sicheren Proxy zurück, wenn ein Wörterbuch fehlt, anstatt zu crashen

## Funktionssignatur

```typescript
getIntlayer(
  key: DictionaryKeys,                        // Erforderlich
  localeOrSelector?: LocalesValues | DictionarySelector, // Optional
  plugins?: Plugins[]                         // Optional
): AwaitableContent<DeepTransformContent<...>>
```

## Parameter

- `key: DictionaryKeys`
  - **Beschreibung**: Der Schlüssel des zu lesenden Wörterbuchs, wie in deinen Content-Dateien deklariert.
  - **Typ**: `DictionaryKeys`, eine Vereinigung aller deklarierten Wörterbuchschlüssel.
  - **Erforderlich**: Ja

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Beschreibung**: Das Locale zur Interpretation des Inhalts oder ein Selector-Objekt für [dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md).
    - `'fr'`: ein Locale
    - `{ item: 2 }`: ein [collection](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/collections.md) Element (omit `item` um alle Elemente als Array zu erhalten)
    - `{ variant: 'black-friday' }`: eine benannte [variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md) (omit für die `default`)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: eine strukturierte Variante
    - Jeder Selector kann ein Locale enthalten: `{ item: 2, locale: 'fr' }`
  - **Typ**: `LocalesValues | DictionarySelector`
  - **Erforderlich**: Nein (optional). Wenn weggelassen, siehe [Ohne Locale](#ohne-locale).

- `plugins: Plugins[]`
  - **Beschreibung**: Custom Node Transformer, die die Basis-Interpreter-Plugins ersetzen. Nur für fortgeschrittene Verwendung; omit it to keep the default behaviour.
  - **Typ**: `Plugins[]`
  - **Erforderlich**: Nein (optional)

### Rückgabewert

- **Typ**: Der interpretierte Inhalt des Wörterbuchs, typisiert aus Ihrer Deklaration.
- **Beschreibung**: Ein Objekt, das das `content`-Feld Ihres Wörterbuchs widerspiegelt, wobei jeder Intlayer-Knoten auf seinen Endwert für das angeforderte Locale aufgelöst wurde. Es kann auch mit `await` abgewartet werden und liefert dann das einfache Inhaltsobjekt, siehe [Inhalt mit await laden](#inhalt-mit-await-laden).

## Beispielverwendung

### Grundlegende Verwendung

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      de: "Hallo",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "de"); // "Hallo"
```

### Ohne Locale

Wird keine Locale übergeben, greift `getIntlayer` nicht sofort auf die Standard-Locale zurück. Sie löst der Reihe nach auf:

1. **Die Locale der aktuellen Anfrage**, auf dem Server, wenn eine Intlayer-Integration sie verarbeitet: die Middlewares `express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `adonis-intlayer` und `elysia-intlayer`, die Middlewares `remix-intlayer` und `astro-intlayer` sowie `IntlayerProvider` / `setLocale` in React Server Components. Jede Anfrage wird aus ihren eigenen Cookies und Headern aufgelöst, gleichzeitige Nutzer teilen sich also nie eine Locale.
2. **Die im Browser gespeicherte Locale** (Cookie, `localStorage`, `sessionStorage`), die ein Sprachumschalter speichert.
3. **Die `defaultLocale`** aus deiner [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // Locale der Anfrage, sonst gespeicherte Locale, sonst Standard-Locale
```

Dieselbe Auflösung gilt für `getDictionary`, für die von den [Build-Plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) umgeschriebenen Aufrufe sowie für `useIntlayer` / `useDictionaryDynamic`, wenn sie außerhalb eines Providers gerendert werden. Eine explizit übergebene Locale hat immer Vorrang.

- [Build-Plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)

> `getIntlayer` ist nicht reaktiv: Rufe sie nach einem Locale-Wechsel erneut auf, um die neue Locale zu lesen. Auf einer serverseitig gerenderten Seite rendert ein Aufruf außerhalb jedes Providers auf dem Server die Standard-Locale und im Browser die gespeicherte Locale, was zu einem Hydration-Mismatch führen kann. Binde in diesem Fall den Provider deines Frameworks ein oder übergib die Locale.

### Inhalt mit await laden

Das Ergebnis von `getIntlayer` kann mit `await` abgewartet werden.

```ts
const content = getIntlayer("my-key", "fr"); // Liest den Inhalt auf Französisch, mit allen Locales im von der Seite geladenen Chunk

const content = await getIntlayer("my-key", "fr"); // Liest den Inhalt auf Französisch per dynamischem Import, sodass im Chunk nur die benötigte Locale geladen wird
```

- **Nur die angeforderte Locale wird geladen.** Für Wörterbücher im [Import-Modus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md#import-modus) `dynamic` oder `fetch` schreiben die [Build-Plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) `await getIntlayer(...)`, `getIntlayer(...).then(...)` und `Promise.all([getIntlayer(...), ...])` so um, dass der Chunk des Wörterbuchs für diese Locale geladen wird, statt alle Locales zu bundeln. Andere Aufrufe und `static`-Wörterbücher lesen weiterhin das gebündelte Wörterbuch.

- [Import-Modus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md#import-modus)
- [Build-Plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)

> Verwenden Sie es dort, wo Inhalte außerhalb des Renderings gelesen werden: Metadaten-Builder, `head` von Routen, Loaders, Server-Funktionen.

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

Lesen Sie mehrere Wörterbücher parallel mit `Promise.all`, statt jedes einzeln nacheinander abzuwarten:

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> `await` liefert ein einfaches Inhaltsobjekt. Der ohne `await` zurückgegebene Wert bleibt synchron lesbar, bestehender Code bleibt also unverändert.
>
> Um das Ergebnis zu casten, casten Sie den abgewarteten Wert (`(await getIntlayer('doc-data', locale)) as Section`) oder innerhalb von `Promise.all` zu `PromiseLike<Section>`.

### Innerhalb eines Server-Handlers

```typescript fileName="src/routes/greeting.ts" codeFormat="typescript"
import { getIntlayer, getLocale } from "intlayer";

export const greetingHandler = async (request: Request) => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name) ?? undefined,
  });

  const { title } = getIntlayer("app", locale);

  return Response.json({ title });
};
```

### Mit einem Selector (Collections und Varianten)

```typescript
import { getIntlayer } from "intlayer";

// Ein einzelnes Collection-Element
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// Alle Elemente der Collection als sortiertes Array
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// Eine benannte Variante
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## Verhaltenshinweise

### Caching

Ergebnisse werden in einem Cache auf Modulebene zwischengespeichert, dessen Schlüssel `key + locale + selector` ist. Das wiederholte Aufrufen von `getIntlayer("app", "fr")` interpretiert das Dictionary einmal und gibt danach immer dasselbe Objekt zurück.

### Fehlende Wörterbücher

Beim Anfordern eines Schlüssels, der kein generiertes Wörterbuch hat, protokolliert die Entwicklung eine Warnung einmal und gibt einen sicheren Fallback-Proxy zurück: Das Lesen von `content.title` ergibt die Zeichenkette `"app.title"` anstatt einen Fehler auszulösen. Dies hält eine Seite nutzbar, während die fehlende Deklaration behoben wird. Führen Sie den Intlayer-Build (oder den Dev-Server) aus, damit das Wörterbuch generiert wird.

### Bundle-Größe

Synchron gelesen, liest `getIntlayer` das zusammengeführte Wörterbuch, das **jedes** Locale enthält. In Client-Bundles schreiben die [Build-Plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) den Aufruf um, sodass nur der erforderliche Inhalt ausgeliefert wird. Um ein einzelnes Locale bei Bedarf zu laden, [warten Sie den Aufruf mit await ab](#inhalt-mit-await-laden).

- [Build-Plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)

## Verwandte Funktionen

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useIntlayer.md)

## TypeScript

```typescript
function getIntlayer<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;

/** Synchron lesbar und mit await zum selben Inhalt auflösbar */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```

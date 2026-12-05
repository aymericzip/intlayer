---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: "getIntlayerAsync-Funktionsdokumentation | intlayer"
description: "Nutzen Sie getIntlayerAsync, um Wörterbuchinhalte für eine einzelne Locale zu laden und zu lesen, ohne die anderen Sprachen zu bündeln."
keywords:
  - getIntlayerAsync
  - dictionary
  - dynamic import
  - metadata
  - bundle optimization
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
  - getIntlayerAsync
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Veraltet: stattdessen await getIntlayer verwenden"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Ohne Locale wird auf die Locale der Anfrage gewartet (Next.js-Header und -Cookies)"
  - version: 9.4.0
    date: 2026-08-23
    changes: "Erste Dokumentation"
author: aymericzip
---

# Dokumentation: `getIntlayerAsync` Funktion in `intlayer`

> **Veraltet seit v9.11.** [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md#inhalt-mit-await-laden) kann jetzt mit `await` abgewartet werden und lädt eine einzelne Locale auf dieselbe Weise. Ersetzen Sie `await getIntlayerAsync("app", locale)` durch `await getIntlayer("app", locale)`. `getIntlayerAsync` funktioniert weiterhin.

## Beschreibung

Die Funktion `getIntlayerAsync` wählt ein Dictionary nach seinem Schlüssel aus und löst seinen Inhalt für ein bestimmtes Locale auf, **wobei nur dieses Locale geladen wird**.

Es ist das asynchrone Gegenstück zu [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md), gedacht für Stellen, an denen ein Dictionary außerhalb des Rendering gelesen wird, Route `head` / Metadata Builder, Loader, Server Functions.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md)

Während `getIntlayer` das zusammengeführte Dictionary mit jedem Locale einzieht, schreiben die [Build Plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) (`@intlayer/babel`, `@intlayer/swc`) diesen Aufruf in `getDictionaryAsync(loaderMap, key, locale)` um und verweisen auf die Locale-spezifischen Chunks in `.intlayer/dynamic_dictionaries/`. Das Bundle enthält daher nur noch das tatsächlich angeforderte Locale.

- [Build Plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)

Ohne diese Plugins, ein nicht optimierter Build, wird der Aufruf stattdessen durch die synchrone Dictionary Registry aufgelöst: derselbe Inhalt, aber ohne die Locale-spezifische Aufteilung.

**Wichtigste Funktionen:**

- Gleiche typisierte Schlüssel, Selektoren und zurückgegebener Inhalt wie `getIntlayer`
- Lädt in optimierten Builds nur den angeforderten Locale-Chunk
- Gleichzeitige Aufrufe für denselben Chunk teilen sich einen einzelnen Load
- Sicher zu verwenden in `async` Metadata Buildern, Loadern und Server Functions

## Funktionssignatur

```typescript
getIntlayerAsync(
  key: DictionaryKeys,                        // Erforderlich
  localeOrSelector?: LocalesValues | DictionarySelector, // Optional
  plugins?: Plugins[]                         // Optional
): Promise<DeepTransformContent<...>>
```

## Parameter

- `key: DictionaryKeys`
  - **Beschreibung**: Der Schlüssel des zu lesenden Wörterbuchs, wie in deinen Content-Dateien deklariert.
  - **Typ**: `DictionaryKeys`, eine Union aller deklarierten Wörterbuchschlüssel.
  - **Erforderlich**: Ja

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Beschreibung**: Die Locale zur Interpretation des Inhalts oder ein Selector-Objekt für [dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md).
    - `'fr'`: eine Locale
    - `{ item: 2 }`: ein [collection](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/collections.md)-Element (omit `item` um jedes Element als Array zu erhalten)
    - `{ variant: 'black-friday' }`: eine benannte [variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md) (omit für die `default`)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: eine strukturierte Variante
    - Jeder Selector kann eine Locale tragen: `{ item: 2, locale: 'fr' }`
  - **Typ**: `LocalesValues | DictionarySelector`
  - **Erforderlich**: Nein (optional). Wenn weggelassen, wird sie wie bei [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md) aufgelöst (Locale der Anfrage, dann gespeicherte Locale, dann `defaultLocale`). Da sie asynchron ist, kann sie außerdem auf die Locale der Anfrage warten, wenn diese nur asynchron lesbar ist: In Next.js Server Components, `generateMetadata` und Route Handlern liest sie die `headers()` und `cookies()` der Anfrage, wie `getLocale()` aus `next-intlayer/server`. Dieses Lesen schaltet die Route auf dynamisches Rendering um und findet daher nur statt, wenn `IntlayerProvider` die Locale nicht bereits bereitgestellt hat.

- `plugins: Plugins[]`
  - **Beschreibung**: Benutzerdefinierte Node-Transformer, die die Standard-Interpreter-Plugins ersetzen. Nur für fortgeschrittene Verwendung.
  - **Typ**: `Plugins[]`
  - **Erforderlich**: Nein (Optional)

### Rückgabewert

- **Typ**: `Promise<Content>`, ein Promise, das sich zum interpretierten Inhalt des Wörterbuchs auflöst, typisiert aus Ihrer Deklaration.

## Beispielverwendung

### Grundlegende Verwendung

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayerAsync } from "intlayer";

const { title } = await getIntlayerAsync("app", "fr"); // "Bonjour"
```

## `getIntlayer` vs `getIntlayerAsync`

|                    | [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md) | `getIntlayerAsync`                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Returns            | Der Inhalt                                                                                                      | Ein Promise des Inhalts                                    |
| Dictionary loaded  | Das zusammengeführte Wörterbuch (alle Locales)                                                                  | Das Chunk der angeforderten Locale nur                     |
| Best suited for    | Rendering, synchrone Code-Pfade                                                                                 | Metadaten, Loader, Server-Funktionen                       |
| Requires a plugin? | Nein                                                                                                            | Nein, die Per-Locale-Aufteilung benötigt die Build-Plugins |

Beide akzeptieren die gleichen Argumente und geben den gleichen Inhalt zurück: Der Wechsel von einem zum anderen ändert nur **wann** und **wie viel** geladen wird.

## Verwandte Funktionen

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md)
- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getDictionaryAsync.md)
- [`getLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getLocale.md)

## TypeScript

```typescript
function getIntlayerAsync<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): Promise<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;
```

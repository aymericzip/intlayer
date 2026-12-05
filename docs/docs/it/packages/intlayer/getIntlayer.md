---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: Documentazione della funzione getIntlayer | intlayer
description: "Usa getIntlayer per leggere il contenuto di un dizionario per una locale ovunque, in modo sincrono o con await per caricare una sola locale su richiesta."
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
    changes: "Il risultato può essere atteso con await per caricare una sola locale su richiesta, in sostituzione di getIntlayerAsync"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Senza locale, risolve la locale della richiesta o la locale salvata prima della locale predefinita"
  - version: 9.4.0
    date: 2026-08-23
    changes: "Documentazione iniziale"
author: aymericzip
---

# Documentazione: Funzione `getIntlayer` in `intlayer`

## Descrizione

La funzione `getIntlayer` seleziona un dizionario dalla sua chiave e restituisce il suo contenuto interpretato per una determinata locale. È l'equivalente indipendente dal framework dell'hook `useIntlayer`: stesso contenuto, stessi selettori, ma utilizzabile ovunque un contesto React non sia disponibile, script Node, funzioni server, route loader, generatori di metadati, handler Express/Fastify, test.

Legge i dizionari generati da Intlayer in `.intlayer/`, quindi l'argomento `key` è tipizzato e autocompleto dalle tue dichiarazioni di contenuto, e l'oggetto restituito è completamente tipizzato fino a ogni foglia.

**Caratteristiche principali:**

- Chiavi di dizionario tipizzate e contenuto restituito tipizzato
- Interpreta ogni nodo di contenuto (`t()`, `enu()`, `cond()`, `insert()`, `nest()`, `md()`, `html()`, `file()`, `gender()`)
- Accetta una locale o un oggetto selettore (collezioni, varianti)
- Lettura sincrona, oppure con await per caricare una sola locale su richiesta
- I risultati sono memorizzati nella cache per `key + locale + selector`
- Ricade su un proxy sicuro in sviluppo quando un dizionario è mancante, invece di bloccarsi

## Firma della Funzione

```typescript
getIntlayer(
  key: DictionaryKeys,                        // Obbligatorio
  localeOrSelector?: LocalesValues | DictionarySelector, // Opzionale
  plugins?: Plugins[]                         // Opzionale
): AwaitableContent<DeepTransformContent<...>>
```

## Parametri

- `key: DictionaryKeys`
  - **Descrizione**: La chiave del dizionario da leggere, come dichiarato nei tuoi file di contenuto.
  - **Tipo**: `DictionaryKeys`, un'unione di ogni chiave di dizionario dichiarata.
  - **Obbligatorio**: Sì

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Descrizione**: La locale per interpretare il contenuto con, o un oggetto selettore per [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md).
    - `'fr'`: una locale
    - `{ item: 2 }`: un elemento [collection](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md) (ometti `item` per ottenere ogni elemento come array)
    - `{ variant: 'black-friday' }`: un [variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md) denominato (ometti per quello `default`)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: un variant strutturato
    - Qualsiasi selettore può portare una locale: `{ item: 2, locale: 'fr' }`
  - **Tipo**: `LocalesValues | DictionarySelector`
  - **Obbligatorio**: No (opzionale). Se omessa, vedi [Senza una locale](#senza-una-locale).

- `plugins: Plugins[]`
  - **Descrizione**: Custom node transformers che sostituiscono i plugin dell'interprete base. Solo uso avanzato; omettilo per mantenere il comportamento predefinito.
  - **Tipo**: `Plugins[]`
  - **Obbligatorio**: No (opzionale)

### Restituzioni

- **Tipo**: Il contenuto interpretato del dizionario, tipizzato dalla tua dichiarazione.
- **Descrizione**: Un oggetto che rispecchia il campo `content` del tuo dizionario, dove ogni nodo Intlayer è stato risolto al suo valore finale per la locale richiesta. Può anche essere atteso con `await`, che restituisce l'oggetto di contenuto semplice, vedi [Attendere il contenuto con await](#attendere-il-contenuto-con-await).

## Esempio di utilizzo

### Utilizzo di Base

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      it: "Ciao",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "it"); // "Ciao"
```

### Senza una locale

Quando non viene passata alcuna locale, `getIntlayer` non ricade subito sulla locale predefinita. Risolve, in ordine:

1. **La locale della richiesta corrente**, sul server, quando un'integrazione Intlayer la gestisce: i middleware `express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `adonis-intlayer` ed `elysia-intlayer`, i middleware `remix-intlayer` e `astro-intlayer`, e `IntlayerProvider` / `setLocale` nei React Server Components. Ogni richiesta viene risolta dai propri cookie e header, quindi utenti simultanei non condividono mai la locale.
2. **La locale salvata nel browser** (cookie, `localStorage`, `sessionStorage`), quella che un selettore di lingua rende persistente.
3. **La `defaultLocale`** dichiarata nella tua [configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

- [configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // Locale della richiesta, altrimenti quella salvata, altrimenti quella predefinita
```

La stessa risoluzione si applica a `getDictionary`, alle chiamate riscritte dai [plugin di build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) e a `useIntlayer` / `useDictionaryDynamic` renderizzati fuori da un provider. Una locale passata esplicitamente ha sempre la precedenza.

- [plugin di build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)

> `getIntlayer` non è reattiva: dopo un cambio di locale, richiamala per leggere la nuova locale. In una pagina renderizzata sul server, una chiamata fatta fuori da qualsiasi provider renderizza la locale predefinita sul server e quella salvata nel browser, il che può causare un hydration mismatch. In quel caso, monta il provider del tuo framework o passa la locale.

### Attendere il contenuto con await

Il risultato di `getIntlayer` può essere atteso con `await`.

```ts
const content = getIntlayer("my-key", "fr"); // Recupera il contenuto in francese, con tutte le locale incluse nel chunk caricato dalla pagina

const content = await getIntlayer("my-key", "fr"); // Recupera il contenuto in francese tramite un import dinamico, per caricare solo la locale necessaria nel chunk
```

- **Viene caricata solo la locale richiesta.** Per i dizionari in [modalità di importazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md#modalita-di-importazione) `dynamic` o `fetch`, i [plugin di build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) riscrivono `await getIntlayer(...)`, `getIntlayer(...).then(...)` e `Promise.all([getIntlayer(...), ...])` per caricare il chunk del dizionario relativo a quella locale invece di includere tutte le locale nel bundle. Le altre chiamate, e i dizionari `static`, continuano a leggere il dizionario incluso nel bundle.

- [modalità di importazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md#modalita-di-importazione)
- [plugin di build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)

> Usalo dove il contenuto viene letto al di fuori del rendering: generatori di metadata, `head` delle route, loader, funzioni server.

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

Leggi più dizionari in parallelo con `Promise.all`, invece di attenderli uno alla volta:

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> L'`await` restituisce un oggetto di contenuto semplice. Il valore restituito senza `await` resta leggibile in modo sincrono, quindi il codice esistente non cambia.
>
> Per fare il cast del risultato, fai il cast del valore atteso (`(await getIntlayer('doc-data', locale)) as Section`), oppure fai il cast a `PromiseLike<Section>` dentro `Promise.all`.

### All'interno di un server handler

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

### Con un selettore (collezioni e varianti)

```typescript
import { getIntlayer } from "intlayer";

// Un singolo elemento della collezione
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// Ogni elemento della collezione, come un array ordinato
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// Una variante denominata
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## Note sul comportamento

### Caching

I risultati sono memoizzati in una cache a livello di modulo con chiave `key + locale + selector`. Chiamare `getIntlayer("app", "fr")` ripetutamente interpreta il dizionario una sola volta e restituisce lo stesso oggetto in seguito.

### Dizionari mancanti

Durante lo sviluppo, richiedere una chiave che non ha un dizionario generato registra un avviso una volta e restituisce un proxy di fallback sicuro: leggere `content.title` produce la stringa `"app.title"` invece di generare un errore. Questo mantiene una pagina utilizzabile mentre la dichiarazione mancante viene corretta. Eseguire il build di Intlayer (o il server di sviluppo) affinché il dizionario sia generato.

### Dimensione del bundle

In lettura sincrona, `getIntlayer` legge il dizionario unito, che contiene **ogni** locale. Nei bundle client, i [plugin di build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) riscrivono la chiamata in modo che solo il contenuto richiesto venga spedito. Per caricare una sola locale su richiesta, [attendi la chiamata con await](#attendere-il-contenuto-con-await).

- [plugin di build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)

## Funzioni Correlate

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useIntlayer.md)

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

/** Leggibile in modo sincrono, e con await restituisce lo stesso contenuto */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```

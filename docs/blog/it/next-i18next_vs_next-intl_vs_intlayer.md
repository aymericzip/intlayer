---
createdAt: 2025-08-23
updatedAt: 2026-12-10
priority: 9
title: "next-intl vs next-i18next vs Intlayer (confronto 2026)"
description: "next-intl, next-i18next 16 e Intlayer sull'App Router di Next.js 16: Server Components, proxy.ts, dimensione del bundle, leak di contenuti e chiavi tipizzate."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - internazionalizzazione
  - blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: quale libreria i18n per Next.js nel 2026?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Tutte e tre le librerie traducono un'app Next.js 16 con App Router, Server Components e `proxy.ts` compresi. Si differenziano per dove vivono i contenuti, per quanta parte di essi arriva al browser e per quanto lavoro di tipizzazione e suddivisione devi configurare da solo.

Per una configurazione completa, segui il [tutorial next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_using_next-intl.md) o il [tutorial next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_using_next-i18next.md).

- [Tutorial next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_using_next-intl.md)
- [Tutorial next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_using_next-i18next.md)

<TOC/>

## In breve

- **Usi già next-i18next o i18next**: resta su next-i18next. La versione 16 supporta l'App Router (`getT()` nei Server Components, `useT()` nei Client Components, `createProxy()` per `proxy.ts`) insieme a tutto l'ecosistema di plugin di i18next.
- **Nuova app con App Router, opzione più documentata**: next-intl. Il suo `useTranslations` funziona nei Client Components e nei Server Components non async, e legge nativamente i messaggi ICU.
- **Molte pagine e locale, e ti interessa cosa scarica ogni pagina**: Intlayer. Nel benchmark Next.js, solo `next-intlayer` e i suoi due adapter di compatibilità hanno mantenuto ogni pagina a 0% di contenuti di altre pagine e 0% di altre locale senza dividere i messaggi a mano. Con i messaggi caricati nel layout, next-intl e next-i18next hanno inviato circa il 90% di contenuti che appartengono ad altre pagine.
- **Chiavi tipizzate che non devi mantenere**: Intlayer genera i suoi tipi a partire dai file di contenuto. next-intl (tramite `AppConfig`) e i18next (tramite `CustomTypeOptions`) tipizzano le chiavi a partire da una dichiarazione che devi tenere sincronizzata.
- **Traduzioni consegnate come JSON ICU da un TMS o da un'agenzia**: next-intl. next-i18next ha bisogno del plugin `i18next-icu`. Intlayer legge ICU con `format: "icu"`, ma i suoi file per componente richiedono del tooling prima che un traduttore possa ricevere un unico catalogo.

I limiti di Intlayer: richiede un plugin di build, il suo ecosistema è più piccolo e i contenuti distribuiti tra i componenti sono più difficili da consegnare a un TMS. I suoi adapter di compatibilità mantengono l'API di next-intl o di next-i18next, quindi una migrazione non parte da una riscrittura (vedi le FAQ).

## Confronto delle funzionalità

| Funzionalità                         | `next-intl`                                           | `next-i18next` 16               | Intlayer (`next-intlayer`)                                 |
| :----------------------------------- | :---------------------------------------------------- | :------------------------------ | :--------------------------------------------------------- |
| Dove vivono i contenuti              | Un JSON per locale                                    | JSON per locale e per namespace | `.content.ts` (o JSON, Markdown) accanto ai componenti     |
| Server Components                    | `useTranslations` (sync), `getTranslations` (async)   | `getT()` (con await)            | `useIntlayer` (sync)                                       |
| Client Components                    | `useTranslations`                                     | `useT()`                        | `useIntlayer`, stesso import che sul server                |
| Routing per locale in `proxy.ts`     | `createMiddleware(routing)`                           | `createProxy(config)`           | `intlayerProxy`                                            |
| Caricamento dei contenuti per pagina | Manuale: passa un sottoinsieme dei messaggi per route | Manuale: namespace per pagina   | Automatico, fatto dal plugin di build                      |
| Chiavi tipizzate                     | Opzionali (`AppConfig`)                               | Opzionali (`CustomTypeOptions`) | Generate di default                                        |
| Traduzioni mancanti                  | Fallback a runtime                                    | Fallback a runtime              | Avvisi in fase di build, `npx intlayer content test` in CI |
| Messaggi ICU                         | Nativi                                                | Plugin `i18next-icu`            | `format: "icu"`                                            |
| Rich text                            | `t.rich`                                              | `<Trans>`                       | JSX, Markdown e HTML nei contenuti                         |
| hreflang / sitemap                   | Header `Link` alternate, sitemap a mano               | A mano                          | Helper `getMultilingualUrls`                               |
| Traduzione con IA                    | Non integrata                                         | Non integrata                   | `intlayer fill` con la tua API key                         |
| Editing visuale                      | Tramite un TMS esterno                                | Tramite un TMS esterno          | Editor visuale locale, CMS opzionale                       |
| Ecosistema                           | Ampio                                                 | Il più ampio (i18next)          | Più piccolo                                                |

## Dimensione del bundle e leak di contenuti

Il [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md) costruisce la stessa app App Router con 10 pagine e 10 locale con ogni libreria e misura cosa scarica una pagina. Versioni usate in questa esecuzione: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Dati chiave (gzip):

| Configurazione                    | Dimensione libreria | JS medio per pagina | Leak altre locale | Leak altre pagine | Media per componente |
| :-------------------------------- | ------------------: | ------------------: | ----------------: | ----------------: | -------------------: |
| Base (senza i18n)                 |                   - |            141.0 KB |              0.0% |              0.0% |               0.9 KB |
| `next-intl` (static)              |             14.7 KB |            153.6 KB |              4.2% |             89.8% |              21.8 KB |
| `next-intl` (dynamic)             |             14.7 KB |            153.6 KB |              9.7% |             89.9% |              21.8 KB |
| `@intlayer/next-intl` (compat)    |              8.0 KB |            148.7 KB |              0.0% |              0.0% |               8.1 KB |
| `next-i18next` (static)           |             19.7 KB |            218.5 KB |              0.0% |             89.8% |              78.5 KB |
| `next-i18next` (dynamic)          |             19.7 KB |            169.5 KB |             50.0% |             89.8% |              26.1 KB |
| `@intlayer/next-i18next` (compat) |              9.4 KB |            150.7 KB |              0.0% |              0.0% |               9.7 KB |
| `next-intlayer` (Intlayer nativo) |              5.5 KB |            141.3 KB |              0.0% |              0.0% |               6.9 KB |

"Leak altre pagine" è la quota di contenuti tradotti presenti in una pagina che appartiene ad altre route. "Leak altre locale" è la quota scritta in altre lingue. In un'app con 10 pagine e 10 locale, inviare tutto significa che una visita scarica fino a 100 volte i contenuti che mostra.

![Leak teorico di contenuti per architettura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl e next-i18next**: con i messaggi caricati nel layout, circa il 90% dei contenuti che riceve una pagina appartiene ad altre pagine. Limitare i contenuti per route lo elimina (`pick` prima di `NextIntlClientProvider`, namespace in next-i18next), ma niente lo impone. Un componente condiviso che legge una chiave `common` rende `common` una dipendenza di ogni route.
- **next-i18next con caricamento dinamico** ha comunque inviato il 50% di contenuti di altre locale in questa esecuzione. Nel layout, chiama `getResources(i18n, namespaces, languages)` con argomenti espliciti: senza di essi, tutte le lingue vengono serializzate nell'HTML.
- **Intlayer** risolve i contenuti per componente in fase di build, quindi una pagina contiene solo i propri contenuti nella propria locale. Il costo è il plugin di build (`@intlayer/swc` o `@intlayer/babel`) e `importMode: "dynamic"` nella configurazione.

I risultati grezzi sono nel [repository del benchmark](https://github.com/intlayer-org/benchmark-i18n).

## Server Components e proxy.ts

Tutte e tre le librerie supportano nativamente i Server Components dell'App Router. Si differenziano per la forma dell'API:

- **next-intl**: `useTranslations` funziona nei Server Components non async. `getTranslations` copre quelli async e `generateMetadata`.
- **next-i18next 16**: `getT()` di `next-i18next/server` si usa con await nei Server Components, e `useT()` di `next-i18next/client` serve i Client Components. Un componente condiviso tra i due alberi deve sceglierne uno.
- **Intlayer**: `useIntlayer` è sincrono sul server. Dalla 9.4, lo stesso import da `next-intlayer` funziona nei componenti server e client.

Lo stesso componente server in ciascuna libreria:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ it: "Contatore", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 ha rinominato `middleware.ts` in `proxy.ts`. Rilevamento della locale e redirect in ciascuna libreria:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Le locale e la modalità di routing si impostano in `intlayer.config.ts`.

  </Tab>
</Tabs>

## Organizzazione dei contenuti e workflow con un TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

I cataloghi centralizzati (next-intl, next-i18next) sono facili da esportare verso un TMS come Crowdin, Phrase o Lokalise, e le integrazioni esistono già. Il costo emerge man mano che l'app cresce: un unico file condiviso per locale, chiavi che nessuno osa cancellare e una suddivisione per route mantenuta a mano.

Intlayer mette ogni dizionario accanto al suo componente, quindi i contenuti si spostano e vengono cancellati insieme al codice. Il compromesso riguarda il TMS: uno strumento che si aspetta un unico JSON piatto per locale richiede un passaggio di export. Intlayer copre da sé questo workflow con `intlayer fill` (traduzione con IA con la tua chiave), un editor visuale e una CLI che segnala le traduzioni mancanti in CI.

## Popolarità e attività

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer è un monorepo, quindi il suo numero di commit include tutti i package dei framework, la CLI e la documentazione. Va letto come un segnale di attività, non di qualità.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

I download favoriscono le librerie uscite per prime: ogni progetto che le ha scelte anni fa le installa ancora a ogni esecuzione della CI. Gli assistenti IA contribuiscono, perché suggeriscono le librerie che hanno visto più spesso durante l'addestramento.

## Conclusione

Le tre librerie coprono l'App Router. next-i18next mantiene l'ecosistema i18next e le abitudini del team che ne derivano. next-intl resta la scelta ben documentata più semplice quando l'app è piccola o media e i cataloghi sono centralizzati. Intlayer si occupa da solo della suddivisione per pagina, dei tipi delle chiavi e dei controlli sulle traduzioni mancanti, al prezzo di un plugin di build e di un ecosistema più giovane.

## Domande frequenti

<FAQ>

<Question title="next-intl o i18next per l'App Router di Next.js?">

Funzionano entrambi. next-intl è stato progettato per l'App Router: una sola configurazione della richiesta, `useTranslations` da entrambi i lati e messaggi ICU. i18next, tramite next-i18next 16, porta un ecosistema di plugin più ampio e la stessa API di `react-i18next`. Sceglilo se il tuo team o le tue altre app usano già i18next.

</Question>

<Question title="next-i18next supporta i Server Components?">

Sì, nativamente dalla versione 16. Usa `getT()` di `next-i18next/server` nei Server Components, `useT()` e `I18nProvider` di `next-i18next/client` nei Client Components, e `createProxy()` di `next-i18next/proxy` per il routing. L'API del Pages Router è stata spostata in `next-i18next/pages`. Le guide scritte prima della versione 16 collegano a mano `i18next` e `react-i18next`, cosa che non serve più.

</Question>

<Question title="Quale ha il bundle più piccolo?">

Nel benchmark qui sopra, il runtime i18n pesava 5.5 KB per `next-intlayer`, 14.7 KB per next-intl e 19.7 KB per next-i18next (gzip). Nel migliore dei casi, le pagine pesavano in media 141.3 KB, 153.6 KB e 169.5 KB, contro 141.0 KB senza i18n. La limitazione dei contenuti conta più della dimensione del runtime: guarda le colonne dei leak.

</Question>

<Question title="Posso migrare da next-intl o next-i18next senza riscrivere i componenti?">

In gran parte sì. `@intlayer/next-intl` mantiene `useTranslations` e `getTranslations`, e `@intlayer/next-i18next` mantiene `getT`, `useT` e `createProxy`. Entrambi leggono i tuoi messaggi esistenti, e nel benchmark entrambi hanno raggiunto lo 0% di leak con un runtime più piccolo della libreria originale.

- [Adapter di compatibilità `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md)
- [Adapter di compatibilità `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-i18next.md)

</Question>

<Question title="Quali librerie supportano il proxy.ts di Next.js 16?">

Tutte e tre. Il `createMiddleware` di next-intl si esporta da `proxy.ts` così com'è. next-i18next 16 fornisce `createProxy` e mantiene `createMiddleware` per Next.js 15 e versioni precedenti. Intlayer esporta `intlayerProxy`.

</Question>

</FAQ>

## Per approfondire

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Panoramica dei benchmark i18n, tutti i framework](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)
- [Configurare Intlayer in Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18next_vs_intlayer.md)
- [Come scegliere una libreria i18n per React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_react_i18n_library.md)
- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: Migliore soluzione i18n per Next.js nel 2027 - Rapporto Benchmark
description: Confronta le librerie di internazionalizzazione (i18n) per Next.js come next-intl, next-i18next e Intlayer. Rapporto dettagliato sulle prestazioni relative a dimensioni del bundle, leakage e reattività.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - prestazioni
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
    changes: "Aggiornamento dei risultati del benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Aggiornamento dei risultati del benchmark"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Aggiornamento dei risultati del benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Aggiungi comparazione delle stelle di GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Inizializzazione benchmark"
---

# Librerie i18n per Next.js - Rapporto Benchmark 2027

Ho creato la stessa app Next.js (10 pagine, 10 lingue) con ogni libreria i18n e ho misurato cosa scarica il browser.

## TL;DR

- **Pagine più leggere**: `next-intlayer` e `next-translate` aggiungono da 1 a 2 KB all'app senza i18n.
- **La più di tendenza**: `next-intl`. È pesante (~2.6× la dimensione di `next-intlayer`) e complessa da ottimizzare in un'app grande.
- **Popolare, con molti plugin**: `next-i18next`. Anche questa libreria è pesante (~4.1× `next-intlayer`).
- **Da evitare**: `gt-next` e `lingo.dev`, per gravi problemi di prestazioni, vendor lock-in e bug che rompono la build.

![JavaScript scaricato per pagina con 13 setup i18n per Next.js, static e scoped dynamic: da 145.2 KB con next-intlayer a 281.4 KB con tolgee, contro 144.3 KB senza i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Sommario

<Toc/>

## Benchmark interattivo

<I18nBenchmark framework="nextjs" vertical/>

Dati del rapporto del 5 dicembre 2026: [dati completi](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [codice sorgente](https://github.com/intlayer-org/benchmark-i18n).

## Perché l'i18n appesantisce le pagine

Una pagina ha bisogno solo del proprio testo, nella lingua del visitatore. Altri due tipi di testo finiscono spesso nel suo bundle:

- **Altre lingue**: il contenuto di `/fr/about` quando apri `/en/about`.
- **Altre pagine**: il contenuto di `/en/contact` quando apri `/en/about`.

Nel peggiore dei casi, la pagina diventa quasi 2× più grande. La quantità di contenuto superfluo dipende dalla strategia di caricamento:

| Strategia          | Contenuto scaricato              | Compromesso                                             |
| :----------------- | :------------------------------- | :------------------------------------------------------ |
| **Static**         | Tutte le pagine, tutte le lingue | Semplice, nessuna richiesta extra, bundle più grande    |
| **Dynamic**        | Tutte le pagine, lingua corrente | Una richiesta extra, adatto a molte lingue              |
| **Scoped static**  | Pagina corrente, tutte le lingue | Contenuto diviso per namespace, nessuna richiesta extra |
| **Scoped dynamic** | Pagina corrente, lingua corrente | Download più piccolo, una richiesta extra               |

![Leakage teorico dei contenuti per 10 pagine in 10 lingue: 30 KB quando il contenuto è scoped e dinamico, 300 KB con solo uno dei due, 3000 KB con nessuno](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Dividere per lingua

Next.js non tratta `locale` come una costante durante la build, nemmeno con `[locale]/page.tsx` e `generateStaticParams`. Webpack e Turbopack possono quindi inserire tutte le lingue in ogni pagina. Un import dinamico lo evita:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js genera allora un file JS per lingua, che il browser scarica con una richiesta HTTP extra. Anche `Tolgee` (`fetch()` su file JSON in `/public`) e `next-translate` (`getStaticProps`) costano una richiesta in più.

### Dividere per pagina

Con `t('my-object.my-key')`, la libreria di solito ha bisogno dell'intero JSON per trovare la chiave, quindi viene spedito anche contenuto inutilizzato. Le librerie risolvono il problema in tre modi:

| Approccio                                                                                             | Librerie                                                                      |
| :---------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Dichiari i namespace che ogni pagina carica                                                           | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Ogni chiave diventa una funzione prima della build, così il bundler può eliminare quelle inutilizzate | `Paraglide`                                                                   |
| La build sostituisce `useIntlayer('my-key')` con il suo contenuto                                     | `Intlayer`                                                                    |

## Recensioni delle librerie

Queste sono le mie opinioni dopo aver integrato ogni libreria, nella versione indicata nel titolo. Le dimensioni vengono dall'ultimo rapporto.

### Soluzioni da evitare

Entrambe uniscono il vendor lock-in all'inquinamento della tua codebase. Dopo molte ore, non sono mai riuscito a farle funzionare su Next.js o TanStack Start.

#### gt-next (11.1.24)

- Aggiunge circa 55 KB a una pagina di 144 KB.
- `Quota Exceeded, please upgrade your plan` già alla primissima build.
- Le traduzioni non vengono renderizzate: `Error: <T> used on the client-side outside of <GTProvider>`, che sembra un bug della libreria.
- L'app si rompeva con `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Il maintainer ha corretto il problema entro 24 ore dalla [mia segnalazione](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Blocca il rendering statico delle pagine Next.js.

#### @lingo.dev/compiler (0.4.12)

- Superare la quota AI blocca la build, quindi non puoi andare in produzione senza pagare.
- Il compilatore saltava quasi il 40% del contenuto. Ho dovuto riscrivere ogni `.map` in blocchi di componenti piatti.
- La CLI è piena di bug e resettava il file di configurazione senza motivo.
- Aggiungere contenuto cancellava i file JSON generati durante la build: una manciata di nuove chiavi poteva eliminarne oltre 300 esistenti.

### Soluzioni sperimentali

#### wuchale (0.26.6)

L'idea è interessante ma non ancora praticabile. Ho avuto problemi di reattività e ho dovuto forzare il rerender del provider. La documentazione è piuttosto poco chiara, il che rende più difficile iniziare.

#### @inlang/paraglide-js (2.15.1)

L'approccio è innovativo e ben pensato, ma il tree-shaking pubblicizzato non ha funzionato nei miei setup Next.js e TanStack Start. Anche il workflow è più complesso rispetto alle altre opzioni, e lo strumento sembra più orientato a Vite che a Next.js.

- Tutte le lingue restano nel bundle, senza modo di caricarle in lazy loading, quindi le pagine crescono a ogni lingua aggiunta.
- Non c'è uno store (come un contesto React) per il locale corrente. Ogni nodo lo legge dal cookie o dal localStorage, un lavoro inutile che danneggia la reattività dei componenti.
- Non mi piace dover rigenerare i file JS prima di ogni push: è un rischio costante di conflitti di merge.

La dimensione della sua libreria è vicina allo zero perché il codice viene generato nella tua codebase, con la sola logica che usi. Intlayer ottiene un risultato simile con variabili d'ambiente iniettate durante la build. Entrambe risultano da 2.6 a 9 volte più leggere di `next-intl` e `next-i18next`. Leggi [Intlayer è più leggero di Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/is_intlayer_lighter_than_paraglide.md)

### Soluzioni accettabili

#### @tolgee/react (7.2.0)

Risolve molti dei problemi visti sopra, ma l'ho trovata più difficile da adottare rispetto a strumenti simili. Non c'è type safety: ho dovuto creare dei wrapper per rilevare le chiavi mancanti. La libreria è relativamente pesante (14.3 KB, ~2.8× `next-intlayer`).

#### next-intl (4.14.2)

L'opzione più di tendenza e quella che gli agenti AI spingono di più, a mio parere a torto. Iniziare è facile, ma limitare il leakage è complesso: combinare caricamento dinamico, namespace e tipi TypeScript rallenta molto lo sviluppo. `NextIntlClientProvider` e `useTranslations` pesano 13.2 KB (~2.6× `next-intlayer`).

In passato bloccava il rendering statico. L'helper `setRequestLocale()` sembra risolvere il problema per file centralizzati come `en.json`, ma il rendering statico si rompe ancora quando il contenuto è diviso in namespace come `en/shared.json`.

#### next-i18next (16.3.0)

Probabilmente l'opzione più popolare, perché è stata tra le prime, con molti plugin della community. Ha gli stessi svantaggi principali di `next-intl`, e `I18nProvider` con `useTranslation` pesa 21.3 KB (~4.1× `next-intlayer`). Usa un proprio formato dei messaggi, mentre `next-intl` usa ICU MessageFormat.

#### next-international (1.3.1)

Non è molto diversa da `next-intl` o `next-i18next`. La sua funzione `scopedT()`, per le traduzioni di un namespace, non ha praticamente alcun impatto sulla dimensione del bundle.

#### @lingui/core (6.6.0)

È spesso elogiata. Ho trovato il workflow `lingui extract` / `lingui compile` più complesso delle alternative, senza un chiaro vantaggio. Anche le sue sintassi incoerenti (`t()`, `t''`, `i18n.t()`, `<Trans>`) confondono le AI.

### Raccomandazioni

#### next-translate (3.2.0)

La mia raccomandazione principale se ti piace un'API in stile `t()`, e una delle librerie più leggere (3.2 KB). `next-translate-plugin` carica i namespace tramite `getStaticProps`. Dichiararli per pagina nella configurazione è più facile da mantenere rispetto a `next-intl` o `next-i18next`.

Nella versione `3.1.2` il rendering statico non funzionava: Next.js ripiegava sul rendering dinamico.

#### next-intlayer (9.5.10)

È la mia soluzione, quindi non la recensisco.

### Nota personale su t()

La maggior parte delle librerie i18n concorda su `const t = useTranslation('xx')` e `<>{t('xx.xx')}</>`. In React, iniettare una funzione come `ReactNode` è, a mio avviso, un anti-pattern. Aggiunge una complessità evitabile e un po' di esecuzione JavaScript, anche se appena percettibile.

## Popolarità e attività

### Stelle GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commit

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer è un monorepo: il suo conteggio include i package di tutti i framework, la CLI e la documentazione.

### Download npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

I download favoriscono le librerie più vecchie, ancora installate da ogni progetto che le ha scelte anni fa e da ogni esecuzione di CI. Gli assistenti AI amplificano l'effetto: suggeriscono `next-intl` o `i18next` di default perché sono quelle che hanno visto di più durante l'addestramento. Confronta sul benchmark e non sui download.

## Metodologia

L'app usa Next.js `16.5.0` con l'App Router. Ogni pagina è stata aperta in un browser reale e le dimensioni sono in gzip. La dimensione della libreria è il costo del provider e degli hook in un componente vuoto, prima di qualsiasi traduzione.

Per questo benchmark, abbiamo confrontato le seguenti librerie:

- `Base App` (Nessuna libreria i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-i18next.md) (v9.5.10)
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

Sono le versioni che ho recensito. Il rapporto di dicembre ne ha misurate di più recenti.

`wuchale` è recensita sopra ma non ha dati per Next.js nel rapporto. Se manca il tempo di hydration, la libreria non ha fornito un valore affidabile.

## Testa la tua app

Lo [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito controlla questi problemi sulle tue pagine.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Altri benchmark: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/svelte.md). Per scoprire da dove vengono queste librerie, leggi [la storia dell'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md).

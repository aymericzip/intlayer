---
createdAt: 2026-04-20
updatedAt: 2026-12-26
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

## Sommario

<Toc/>

## Benchmark Interattivo

<I18nBenchmark framework="nextjs" vertical/>

## Riferimento risultati:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Visualizza i dati completi del benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 dicembre 2026)
- [Vedi il repository completo del benchmark](https://github.com/intlayer-org/benchmark-i18n)

## Introduzione

Le librerie di internazionalizzazione hanno un impatto pesante sulla tua applicazione. Il rischio principale è caricare contenuti per ogni pagina e ogni lingua quando l'utente visita solo una pagina.

Ad esempio, nei casi peggiori, una volta internazionalizzata, la tua pagina può finire per essere quasi 2 volte più grande.

Un altro impatto delle librerie i18n è il rallentamento dello sviluppo. Trasformare i componenti in contenuti multilingue in diverse lingue richiede tempo.

Poiché il problema è difficile, esistono molte soluzioni, alcune focalizzate sulla DX (Developer Experience), altre sulle prestazioni o sulla scalabilità, e così via. Intlayer cerca di ottimizzare tutte queste dimensioni.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## TL;DR

- **Pagine più leggere**: `next-intlayer` e `next-translate` aggiungono da 1 a 2 KB all'app senza i18n.
- **La più di tendenza**: `next-intl`. È pesante (~2.6× la dimensione di `next-intlayer`) e complessa da ottimizzare in un'app grande.
- **Popolare, con molti plugin**: `next-i18next`. Anche questa libreria è pesante (~4.1× `next-intlayer`).
- **Da evitare**: `gt-next` e `lingo.dev`, per gravi problemi di prestazioni, vendor lock-in e bug che rompono la build.

![JavaScript scaricato per pagina con 13 setup i18n per Next.js, static e scoped dynamic: da 145.2 KB con next-intlayer a 281.4 KB con tolgee, contro 144.3 KB senza i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Testa la tua app

Lo [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito controlla questi problemi sulle tue pagine.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Il problema

Esistono due modi principali per limitare l'impatto di un'app multilingue sul bundle:

- Dividere i JSON (o contenuti) tra file / variabili / namespace in modo che il bundler possa scartare (tree-shake) i contenuti inutilizzati per una data pagina
- Caricare dinamicamente i contenuti della pagina solo nella lingua dell'utente

Limitazioni tecniche di questi approcci:

**Caricamento dinamico**

Next.js non tratta `locale` come una costante durante la build, nemmeno con `[locale]/page.tsx` e `generateStaticParams`. Webpack e Turbopack possono quindi inserire tutte le lingue in ogni pagina. Il modo principale per limitarlo è un import dinamico (es. `import(`./locales/${locale}.json`)`).

Next.js genera allora un file JS per lingua, che il browser scarica con una richiesta HTTP extra.

> Anche `Tolgee` (`fetch()` su file JSON in `/public`) e `next-translate` (`getStaticProps`) costano una richiesta in più.

**Suddivisione dei contenuti (Content splitting)**

Con `t('my-object.my-key')`, la libreria di solito ha bisogno dell'intero JSON per trovare la chiave, quindi viene spedito anche contenuto inutilizzato.

Per mitigare questo, alcune librerie chiedono di dichiarare per pagina quali namespace caricare - es. `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

Al contrario, `Paraglide` aggiunge un passaggio extra prima della build per trasformare i JSON in simboli piatti come `const en_my_var = () => 'my value'`. In teoria questo abilita il tree-shaking dei contenuti inutilizzati nella pagina. Come vedremo, questo metodo presenta comunque dei compromessi.

Infine, `Intlayer` applica un'ottimizzazione build-time in modo che `useIntlayer('my-key')` venga sostituito direttamente con il contenuto corrispondente.

## Metodologia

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

L'app usa Next.js `16.5.0` con l'App Router.

Ho costruito un'app multilingue con **10 pagine** e **10 lingue**.

Ho confrontato **quattro strategie di caricamento**:

| Strategia                | Senza namespace (globale)                      | Con namespace (scoped)                                             |
| :----------------------- | :--------------------------------------------- | :----------------------------------------------------------------- |
| **Caricamento statico**  | **Static**: Tutto in memoria all'avvio.        | **Scoped static**: Diviso per namespace; tutto caricato all'avvio. |
| **Caricamento dinamico** | **Dynamic**: Caricamento on-demand per lingua. | **Scoped dynamic**: Caricamento granulare per namespace e lingua.  |

![Leakage teorico dei contenuti per 10 pagine in 10 lingue: 30 KB quando il contenuto è scoped e dinamico, 300 KB con solo uno dei due, 3000 KB con nessuno](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Sintesi delle strategie

- **Static**: Semplice; nessuna latenza di rete dopo il caricamento iniziale. Svantaggio: grandi dimensioni del bundle.
- **Dynamic**: Riduce il peso iniziale (lazy-loading). Ideale quando si hanno molte localizzazioni.
- **Scoped static**: Mantiene il codice organizzato (separazione logica) senza requisiti di rete complessi.
- **Scoped dynamic**: Il miglior approccio per il _code splitting_ e le prestazioni. Riduce al minimo la memoria caricando solo ciò di cui la vista corrente e la lingua attiva hanno bisogno.

### Cosa ho misurato:

Ogni pagina è stata aperta in un browser reale e le dimensioni sono in gzip.

- **Dimensioni della libreria di internazionalizzazione**: Dopo bundling, tree-shaking e minificazione, la dimensione della libreria i18n è la dimensione dei provider (es. `NextIntlClientProvider`) + il codice degli hook (es. `useTranslations`) in un componente vuoto. Non include il caricamento dei file di traduzione.
- **JavaScript per pagina**: Per ogni percorso del benchmark, quanto script il browser scarica per quella visita, mediato su tutte le pagine della suite (e su tutte le lingue dove il rapporto le raggruppa).
- **Leakage da altre lingue**: È il contenuto della stessa pagina ma in un'altra lingua che verrebbe caricato per errore nella pagina esaminata. Questo contenuto è superfluo e dovrebbe essere evitato (es. contenuto della pagina `/fr/about` nel bundle della pagina `/en/about`).
- **Leakage da altri percorsi**: La stessa idea per le **altre schermate** nell'app: se i loro testi sono inclusi nel bundle quando hai aperto solo una pagina (es. contenuto della pagina `/en/about` nel bundle della pagina `/en/contact`). Un punteggio elevato suggerisce uno splitting debole o bundle eccessivamente ampi.
- **Dimensione media del bundle per componente**: I pezzi comuni della UI vengono misurati **uno alla volta** invece di nascondersi all'interno di un unico numero gigante dell'app. Mostra se l'internazionalizzazione gonfia silenziosamente i componenti quotidiani. Ad esempio, se il tuo componente esegue un re-rendering, caricherà tutti quei dati dalla memoria.
- **Reattività al cambio di lingua**: Cambio la lingua usando il controllo dell'app e cronometro quanto tempo ci vuole finché la pagina non è chiaramente cambiata - ciò che un visitatore noterebbe, non un micro-passaggio di laboratorio.
- **Lavoro di rendering dopo un cambio di lingua**: Un approfondimento: quanto sforzo ha impiegato l'interfaccia per ridisegnarsi per la nuova lingua una volta avviato il cambio. Utile quando il tempo "percepito" e il costo del framework divergono.
- **Tempo di caricamento iniziale della pagina**: Dalla navigazione fino a quando il browser considera la pagina completamente caricata per gli scenari che ho testato.
- **Tempo di idratazione (Hydration)**: Quando l'app lo espone, quanto tempo impiega il client per trasformare l'HTML del server in qualcosa su cui si può effettivamente cliccare. Un trattino nelle tabelle significa che quell'implementazione non ha fornito un dato di idratazione affidabile in questo benchmark.

## Stelle di GitHub

Le stelle di GitHub sono un forte indicatore della popolarità di un progetto, della fiducia della comunità e della pertinenza a lungo termine. Sebbene non siano una misura diretta della qualità tecnica, riflettono quanti sviluppatori trovano il progetto utile, ne seguono i progressi e sono propensi ad adottarlo.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Attività dei commit

Le stelle indicano la popolarità. I commit indicano quanto lavoro viene investito in un progetto. Al momento della scrittura, Intlayer conta circa 8.700 commit, più della maggior parte delle librerie confrontate qui e circa 5 volte più di `next-intl` o `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer è un monorepo, quindi il totale include ogni pacchetto framework, la CLI e la documentazione. Leggi i commit come un segnale di attività, non di qualità.

## Download npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

I download favoriscono le librerie più vecchie, ancora installate da ogni progetto che le ha scelte anni fa e da ogni esecuzione di CI.

Gli assistenti AI amplificano l'effetto: suggeriscono `next-intl` o `i18next` di default perché sono quelle che hanno visto di più durante l'addestramento. Confronta sul benchmark e non sui download.

## Risultati nel dettaglio

### 1 - Soluzioni da evitare

Alcune soluzioni, come `gt-next` o `lingo.dev`, sono chiaramente da evitare. Combinano il vendor lock-in con l'inquinamento della base di codice. Nonostante molte ore trascorse cercando di implementarle, non sono mai riuscito a farle funzionare, né su TanStack Start né su Next.js.

Problemi riscontrati:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- Aggiunge circa 55 KB a una pagina di 144 KB.
- `Quota Exceeded, please upgrade your plan` al primissimo build con General Translation.
- Le traduzioni non vengono renderizzate: `Error: <T> used on the client-side outside of <GTProvider>`, che sembra un bug della libreria.
- L'app si rompeva con `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Il maintainer ha corretto il problema entro 24 ore dalla [mia segnalazione](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Blocca il rendering statico delle pagine Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- Superare la quota AI blocca la build, quindi non puoi andare in produzione senza pagare.
- Il compilatore saltava quasi il 40% del contenuto. Ho dovuto riscrivere ogni `.map` in blocchi di componenti piatti.
- La CLI è piena di bug e resettava il file di configurazione senza motivo.
- Aggiungere contenuto cancellava i file JSON generati durante la build: una manciata di nuove chiavi poteva eliminarne oltre 300 esistenti.

</Tab>
</Tabs>

### 2 - Soluzioni sperimentali

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

L'idea è interessante ma non ancora praticabile. Ho avuto problemi di reattività e ho dovuto forzare il rerender del provider. La documentazione è piuttosto poco chiara, il che rende più difficile iniziare. Il report non contiene dati Next.js per questa libreria.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

L'approccio è innovativo e ben pensato, ma il tree-shaking pubblicizzato non ha funzionato nei miei setup Next.js e TanStack Start. Anche il workflow è più complesso rispetto alle altre opzioni, e lo strumento sembra più orientato a Vite che a Next.js.

Non mi piace dover rigenerare i file JS prima di ogni push: è un rischio costante di conflitti di merge.

Tutte le lingue restano nel bundle, senza modo di caricarle in lazy loading, quindi le pagine crescono a ogni lingua aggiunta.

Non c'è uno store (come un contesto React) per il locale corrente. Ogni nodo lo legge dal cookie o dal localStorage, un lavoro inutile che danneggia la reattività dei componenti.

> La dimensione della sua libreria è vicina allo zero perché il codice viene generato nella tua codebase, con la sola logica che usi. Intlayer ottiene un risultato simile con variabili d'ambiente iniettate durante la build. Entrambe risultano da 2.6 a 9 volte più leggere di `next-intl` e `next-i18next`.

</Tab>
</Tabs>

### 3 - Soluzioni accettabili

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

Risolve molti dei problemi visti sopra, ma l'ho trovata più difficile da adottare rispetto a strumenti simili. Non c'è type safety: ho dovuto creare dei wrapper per rilevare le chiavi mancanti. La libreria è relativamente pesante (14.3 KB, ~2.8× `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

L'opzione più di tendenza e quella che gli agenti AI spingono di più, a mio parere a torto. Iniziare è facile, ma limitare il leakage è complesso: combinare caricamento dinamico, namespace e tipi TypeScript rallenta molto lo sviluppo. `NextIntlClientProvider` e `useTranslations` pesano 13.2 KB (~2.6× `next-intlayer`). In passato bloccava il rendering statico. L'helper `setRequestLocale()` sembra risolvere il problema per file centralizzati come `en.json`, ma il rendering statico si rompe ancora quando il contenuto è diviso in namespace come `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

Probabilmente l'opzione più popolare, perché è stata tra le prime, con molti plugin della community. Ha gli stessi svantaggi principali di `next-intl`, e `I18nProvider` con `useTranslation` pesa 21.3 KB (~4.1× `next-intlayer`).

I formati dei messaggi differiscono inoltre: `next-intl` usa ICU MessageFormat, mentre `i18next` usa il proprio formato.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

Non è molto diversa da `next-intl` o `next-i18next`. La sua funzione `scopedT()`, per le traduzioni di un namespace, non ha praticamente alcun impatto sulla dimensione del bundle.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

È spesso elogiata. Ho trovato il workflow `lingui extract` / `lingui compile` più complesso delle alternative, senza un chiaro vantaggio. Anche le sue sintassi incoerenti (`t()`, `t''`, `i18n.t()`, `<Trans>`) confondono le AI.

</Tab>
</Tabs>

### 4 - Raccomandazioni

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

La mia raccomandazione principale se ti piace un'API in stile `t()`, e una delle librerie più leggere (3.2 KB). `next-translate-plugin` carica i namespace tramite `getStaticProps`. Dichiararli per pagina nella configurazione è più facile da mantenere rispetto a `next-intl` o `next-i18next`. Nella versione `3.1.2` il rendering statico non funzionava: Next.js ripiegava sul rendering dinamico.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

È la mia soluzione, quindi non la recensisco.

</Tab>
</Tabs>

### Nota personale

Questa nota è personale e non influisce sui risultati del benchmark. La maggior parte delle librerie i18n concorda su `const t = useTranslation('xx')` e `<>{t('xx.xx')}</>`.

In React, iniettare una funzione come `ReactNode` è, a mio avviso, un anti-pattern. Aggiunge una complessità evitabile e un po' di esecuzione JavaScript, anche se appena percettibile.

## Domande frequenti

<FAQ>

<Question title="Qual è la migliore libreria i18n per Next.js App Router?">

Dipende da cosa vuoi ottimizzare. Nel report di dicembre 2026, `next-intlayer` e `next-translate` producono le pagine più leggere, aggiungendo da 1 a 2 KB alla stessa app senza i18n. `next-translate` è una buona scelta per un'API in stile `t()`. `next-intl` e `next-i18next` sono popolari, ma le loro librerie sono circa 2,6 e 4,1 volte più pesanti di `next-intlayer`. Nota: sono l'autore di Intlayer.

</Question>

<Question title="Qual è la differenza tra next-intl e next-i18next?">

Entrambe espongono una funzione `t()` e si basano su namespace che dichiari per pagina per limitare il contenuto inutilizzato. Le differenze principali sono il formato dei messaggi e il peso: `next-intl` usa ICU MessageFormat, mentre `next-i18next` usa il formato i18next. Provider e hook pesano 13,2 KB per `next-intl` e 21,3 KB per `next-i18next` in questo benchmark.

</Question>

<Question title="Perché la mia pagina Next.js carica le traduzioni di tutte le lingue?">

Next.js non tratta `locale` come una costante di build time, nemmeno con `[locale]/page.tsx` e `generateStaticParams`, quindi Webpack o Turbopack possono includere tutte le lingue in ogni pagina. Carica i messaggi con un import dinamico della locale corrente, al costo di una richiesta in più. Con Intlayer, imposta `dictionary.importMode` su `'dynamic'` e installa `@intlayer/swc`. Vedi [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md).

</Question>

</FAQ>

---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Migliore soluzione i18n per Solid nel 2027 - Rapporto Benchmark
description: Confronta le librerie di internazionalizzazione (i18n) per Solid come solid-primitives, solid-i18next, Tolgee e Intlayer. Rapporto dettagliato sulle prestazioni in termini di dimensioni del bundle, leak e reattività.
keywords:
  - benchmark
  - i18n
  - intl
  - solid
  - prestazioni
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
  - version: 8.7.12
    date: 2026-01-06
    changes: "Inizializzazione del benchmark"
---

# Librerie i18n per Solid - Rapporto Benchmark 2027

Ho creato la stessa app Solid (10 pagine, 10 lingue) con ogni libreria i18n e ho misurato cosa scarica il browser.

## Sommario

<Toc/>

## Benchmark Interattivo

<I18nBenchmark framework="vite-solid" vertical/>

## Riferimento dei risultati:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Visualizza i dati completi del benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md)
- [Vedi il repository completo del benchmark](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Introduzione

Le soluzioni di internazionalizzazione sono tra le dipendenze più pesanti in un'app Solid. Il rischio principale è l'invio di contenuti non necessari: traduzioni per altre pagine e altre lingue nel bundle di una singola rotta.

Man mano che l'app cresce, questo problema può far esplodere rapidamente il JavaScript inviato al client e rallentare la navigazione.

In pratica, per le implementazioni meno ottimizzate, una pagina internazionalizzata può finire per essere diverse volte più pesante della versione senza i18n.

L'autre impatto riguarda l'esperienza dello sviluppatore (DX): come si dichiara il contenuto, i tipi, l'organizzazione dei namespace, il caricamento dinamico e la reattività al cambio di lingua.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## TL;DR

- **Intlayer**: Scelta consigliata per applicazioni Solid professionali che necessitano di funzionalità avanzate e ottimizzazione (v9.5.10).
- **@solid-primitives/i18n**: Eccellente alternativa leggera per progetti semplici, sebbene manchi di funzionalità avanzate come il lazy loading.
- **solid-i18next**: Opzione standard ma pesante (~3.9× Intlayer) con gli stessi svantaggi di React i18next.
- **Tolgee**: Piattaforma di traduzione ricca di funzionalità, ma piuttosto pesante (~12.6kb, circa 2.8× Intlayer), priva di primitive Solid native (si affida a @tolgee/web) e con notevole dispersione tra pagine nelle configurazioni statiche (90% di dispersione tra pagine).
- **Paraglide**: Approccio innovativo ma DX complessa e problemi di tree-shaking in alcune configurazioni.

![JavaScript scaricato per pagina con 5 librerie i18n per Solid, statico e scoped dynamic: da 30.4 KB con solid-intlayer a 96.5 KB con solid-i18next, contro 21.2 KB senza i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_solid.svg?raw=true)

## Testa la tua app

Lo [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito controlla questi problemi sulle tue pagine.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Il problema

Due leve sono essenziali per limitare il costo di un'app multilingue:

- Dividere il contenuto per pagina / namespace per non caricare interi dizionari quando non servono.
- Caricare la lingua corretta in modo dinamico, solo quando necessario.

Comprendere i limiti tecnici di questi approcci:

**Caricamento dinamico**

Senza caricamento dinamico, la maggior parte delle soluzioni mantiene i messaggi in memoria fin dal primo render, aggiungendo un overhead significativo per le app con molte rotte e lingue.

Con il caricamento dinamico, si accetta un compromesso: meno JS iniziale, ma a volte una richiesta extra quando si cambia lingua.

**Divisione dei contenuti (Splitting)**

Le sintassi costruite attorno a `t('a.b.c')` sono molto comode ma spesso incoraggiano a mantenere grandi oggetti JSON a runtime. Questo modello rende difficile il tree-shaking a meno che la libreria non offra una reale strategia di divisione per pagina.

## Metodologia

Per questo benchmark, abbiamo confrontato le seguenti librerie:

- `Base App` (Nessuna libreria i18n)
- [`solid-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/solid-intlayer/exports.md) (v9.5.10)
- [`@solid-primitives/i18n`](https://github.com/solidjs-community/solid-primitives/tree/main/packages/i18n) (v2.2.1)
- [`i18next`](https://github.com/i18next/i18next) (v26.0.8) + [`@mbarzda/solid-i18next`](https://github.com/mbarzda/solid-i18next) (v1.4.1)
- [`@tolgee/web`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

Sono le versioni che ho recensito. Il rapporto di dicembre ne ha misurate di più recenti. Le dimensioni qui sotto provengono da quel report.

Il framework è `Solid` con un'app multilingue di **10 pagine** e **10 lingue**.

Abbiamo confrontato **quattro strategie di caricamento**:

| Strategia                | Senza namespace (globale)                      | Con namespace (scoped)                                             |
| :----------------------- | :--------------------------------------------- | :----------------------------------------------------------------- |
| **Caricamento statico**  | **Static**: Tutto in memoria all'avvio.        | **Scoped static**: Diviso per namespace; tutto caricato all'avvio. |
| **Caricamento dinamico** | **Dynamic**: Caricamento on-demand per lingua. | **Scoped dynamic**: Caricamento granulare per namespace e lingua.  |

## Riepilogo delle strategie

- **Static**: Semplice; nessuna latenza di rete dopo il caricamento iniziale. Svantaggio: grandi dimensioni del bundle.
- **Dynamic**: Riduce il peso iniziale (lazy-loading). Ideale quando si hanno molte lingue.
- **Scoped static**: Mantiene il codice organizzato (separazione logica) senza complesse richieste di rete extra.
- **Scoped dynamic**: Il miglior approccio per il _code splitting_ e le prestazioni. Minimizza la memoria caricando solo ciò di cui la vista corrente e la lingua attiva hanno bisogno.

### Ciò che ho misurato:

Ogni pagina è stata aperta in un browser reale e le dimensioni sono in gzip.

- **Internationalization library size**: Dopo il bundling, tree-shaking e minification, la dimensione della libreria i18n è la dimensione dei provider + codice hooks/primitives in un componente vuoto. Non include il caricamento dei file di traduzione.

- **JavaScript per page**: Per ogni rotta di benchmark, quanti script il browser scarica per quella visita, mediati tra le pagine della suite (e tra le lingue dove il rapporto le raggruppa).

- **Leakage from other locales**: È il contenuto della stessa pagina ma in un'altra lingua che verrebbe caricato per errore nella pagina sottoposta a audit. Questo contenuto è inutile e dovrebbe essere evitato. (ad es. contenuto della pagina `/fr/about` nel bundle della pagina `/en/about`)

- **Leakage from other routes**: La stessa idea per **altri schermi** nell'app: se la loro copia si carica insieme quando hai aperto solo una pagina. (ad es. contenuto della pagina `/en/about` nel bundle della pagina `/en/contact`). Un punteggio elevato suggerisce uno splitting debole o bundle troppo ampi.

- **Average component bundle size**: I pezzi UI comuni sono misurati **uno alla volta** invece di nascondersi in un numero gigante dell'app. Mostra se l'internazionalizzazione aumenta silenziosamente i componenti quotidiani. Ad esempio, se il tuo componente viene ripetuto, caricherà tutti i dati dalla memoria. Allegare un giant JSON a qualsiasi componente è come collegare un grande archivio di dati non utilizzati che rallenterà le prestazioni dei tuoi componenti.

- **Language switch responsiveness**: Cambio la lingua usando il controllo dell'app e cronometro quanto tempo ci vuole prima che la pagina sia chiaramente cambiata, quello che un visitatore noterebbe, non un micro-step di laboratorio.

- **Rendering work after a language change**: Un follow-up più mirato: quanto sforzo ha richiesto all'interfaccia di ridipingere per la nuova lingua una volta che lo switch è in volo. Utile quando il tempo "percepito" e il costo del framework divergono.

- **Initial page load time**: Dalla navigazione al browser che considera la pagina completamente caricata per gli scenari che ho testato. Buono per confrontare i cold start.

- **Hydration time**: Quando l'app lo espone, quanto tempo il client spende a trasformare l'HTML del server in qualcosa su cui puoi effettivamente fare clic. Un trattino nelle tabelle significa che quella implementazione non ha fornito una figura di hydration affidabile in questo benchmark.

## Stelle di GitHub

Le stelle di GitHub sono un forte indicatore della popolarità di un progetto, della fiducia della comunità e della pertinenza a lungo termine. Sebbene non siano una misura diretta della qualità tecnica, riflettono quanti sviluppatori trovano il progetto utile, ne seguono i progressi e sono propensi ad adottarlo.

<GithubStars repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## Attività dei commit

Le stelle indicano la popolarità. I commit indicano quanto lavoro viene investito in un progetto. Al momento della scrittura, Intlayer conta circa 8.700 commit, più della maggior parte delle librerie confrontate qui e circa 5 volte più di `next-intl` o `next-i18next`.

<GithubCommits repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer è un monorepo, quindi il totale include ogni pacchetto framework, la CLI e la documentazione. Leggi i commit come un segnale di attività, non di qualità.

## Download npm

<NpmDownloads packages="@solid-primitives/i18n,@mbarzda/solid-i18next,@inlang/paraglide-js,@tolgee/web,solid-intlayer" period="last-6-months" />

I download premiano le soluzioni più vecchie, non le migliori. Una libreria pubblicata anni fa viene ancora installata da ogni progetto che l'ha scelta allora, da ogni esecuzione della CI e da ogni pacchetto che ne dipende. Il numero misura l'inerzia più che una scelta attuale.

Gli assistenti IA amplificano l'effetto. `next-intl`, `i18next` e `vue-i18n` sono ovunque nel codice su cui sono stati addestrati, quindi li suggeriscono di default, senza confrontare le alternative. Ogni suggerimento aggiunge download, che alimentano il suggerimento successivo. Confronta sul benchmark, non sul numero di download.

## Risultati in dettaglio

### 1 - Soluzioni da evitare

> Nessuna soluzione chiara da evitare nell'ecosistema Solid.

### 2 - Soluzioni accettabili

<Tabs>

<Tab label="solid-i18next" value="solid-i18next">

**(solid-i18next)** (`i18next@26.0.8`):

`solid-i18next` è probabilmente l'opzione più popolare perché è stata tra le prime a soddisfare le esigenze i18n delle app JavaScript. Dispone inoltre di un ampio set di plugin della comunità per problemi specifici.

Il pacchetto è pesante (~17.5kb, circa 3.9 volte `solid-intlayer`).

Tuttavia, condivide gli stessi principali svantaggi degli stack costruiti su `t('a.b.c')`: le ottimizzazioni sono possibili ma richiedono molto tempo, e i grandi progetti rischiano cattive pratiche (namespace + caricamento dinamico + tipi).

</Tab>
<Tab label="@solid-primitives/i18n" value="@solid-primitives/i18n">

**(@solid-primitives/i18n)** (`@solid-primitives/i18n@2.2.1`):

Solid primitive è estremamente leggero ed efficiente. Consiglio questa soluzione per progetti leggeri, ma può mancare rapidamente di funzionalità per soluzioni professionali incluse la gestione dei cookie, il reindirizzamento proxy, i formattatori ecc.
Manca inoltre del lazy loading e dello scoping dei namespace per l'ottimizzazione delle dimensioni della pagina.

Nel report di dicembre, le sue pagine pesano comunque 80.8 KB, con il 90% di page leakage.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/web@7.2.0`):

`Tolgee` offre una piattaforma completa di gestione delle traduzioni con funzionalità di modifica in-context.

Su Solid non esiste attualmente un adapter nativo ufficiale (come `@tolgee/solid`), richiedendo agli sviluppatori di integrarsi tramite `@tolgee/web` con segnali personalizzati.

Il pacchetto è relativamente pesante (~12.6kb, circa 2.8× `solid-intlayer`).

Senza un meccanismo di suddivisione granulare per pagina su Solid, tutte le traduzioni vengono caricate in memoria all'avvio nelle configurazioni statiche. Ciò causa un'elevata dispersione nel bundle (50.0% di dispersione delle lingue, 90.0% di dispersione tra pagine) e dimensioni medie del bundle per pagina di ~92.3kb (rispetto a ~36.4kb per Intlayer).

La reattività al cambio di lingua è estremamente rapida (0.6ms), sfruttando la reattività a grana fine di Solid, sebbene l'overhead di idratazione sia leggermente superiore (~5.6ms rispetto a ~3.4ms per Intlayer).

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` offre un approccio innovativo e ben ponderato. Tuttavia, in questo benchmark il tree-shaking pubblicizzato dalla loro azienda non ha funzionato per la mia implementazione. Il workflow e la DX sono inoltre più complessi rispetto ad altre opzioni.
Personalmente, non amo dover rigenerare file JS prima di ogni push, il che crea un costante rischio di conflitti di merge tramite le PR.
Infine, rispetto ad altre soluzioni, Paraglide non utilizza uno store (es. Solid signal) per recuperare la lingua corrente per renderizzare il contenuto. Per ogni nodo analizzato, richiederà la lingua al localStorage / cookie ecc. Ciò porta all'esecuzione di logica non necessaria che impatta sulla reattività del componente.

</Tab>
</Tabs>

### 3 - Raccomandazioni

<Tabs>

<Tab label="solid-intlayer" value="solid-intlayer">

**(Intlayer)** (`solid-intlayer@9.5.10`):

Non giudicherò personalmente `solid-intlayer` per motivi di obiettività, essendo la mia soluzione.

</Tab>
</Tabs>

### Nota personale

Questa nota è personale e non influisce sui risultati del benchmark. Tuttavia, nel mondo i18n si vede spesso un consenso attorno a un pattern come `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` per i contenuti tradotti.

Nelle app Solid, iniettare una funzione come `JSX.Element` è, a mio avviso, un anti-pattern. Aggiunge inoltre una complessità evitabile e un overhead di esecuzione JavaScript (anche se appena percettibile).

## Domande frequenti

<FAQ>

<Question title="Qual è la migliore libreria i18n per SolidJS?">

Nel report di dicembre 2026, con il contenuto suddiviso per pagina e per lingua, le pagine pesano 30,4 KB con `solid-intlayer`, 38,1 KB con Tolgee, 40,3 KB con `solid-i18next` e 41,1 KB con Paraglide, contro 21,2 KB senza i18n. `@solid-primitives/i18n` resta a 80,8 KB, poiché non suddivide il contenuto. `solid-intlayer` è la mia libreria.

</Question>

<Question title="@solid-primitives/i18n basta per un'app SolidJS in produzione?">

Basta per un piccolo progetto che ha bisogno di cercare traduzioni con una libreria molto leggera. Le app più grandi spesso richiedono gestione dei cookie, redirect tramite proxy, formatter, lazy loading e scoping per namespace, che devi costruire da te. Nel report di dicembre 2026, le sue pagine pesano 80,8 KB con il 90% di page leakage, quindi il contenuto delle altre pagine cresce insieme all'app.

</Question>

<Question title="Perché le mie pagine SolidJS includono traduzioni di altre pagine?">

Un oggetto di messaggi condiviso tiene in memoria ogni chiave, e le ricerche `t('a.b.c')` rendono difficile al bundler eliminare quelle inutilizzate. Suddividi il contenuto per pagina o componente e carica solo la locale corrente. Con `solid-intlayer`, il contenuto è dichiarato per componente e `dictionary.importMode: 'dynamic'` lo carica per locale. Vedi [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md).

</Question>

</FAQ>

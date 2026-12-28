---
createdAt: 2026-05-10
updatedAt: 2026-12-27
priority: 6
title: "Plugin Sync PO: file Gettext con Intlayer"
description: Sincronizza i dizionari Intlayer con i file Gettext PO. Mantieni la tua i18n esistente utilizzando Intlayer per gestire, tradurre e testare i tuoi messaggi.
keywords:
  - Intlayer
  - Sync PO
  - Gettext
  - i18n
  - traduzioni
slugs:
  - doc
  - plugin
  - sync-po
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Deprecare il plugin a favore delle regole di contenuto"
  - version: 8.9.4
    date: 2026-05-10
    changes: "Documentazione iniziale del plugin Sync PO"
author: aymericzip
---

# Sync PO (ponti i18n) - Sincronizzare i file Gettext PO con Intlayer

> **Deprecato nella v10, rimosso in una versione futura.** I plugin restano il modo per collegare Intlayer a un sistema esterno, ma i file di messaggi non ne hanno più bisogno. Dichiara invece i tuoi file PO con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md): nessun pacchetto in più, stessi file. `npx intlayer config migrate` converte i tuoi plugin.
>
> ```ts
> // v9
> plugins: [syncPO({ source: ({ locale }) => `./locales/${locale}.po` })],
>
> // v10
> content: { content: ({ locale }) => `/locales/${locale}.po` }, // format: "lingui" per un progetto Lingui
> ```
>
> `loadPO` diventa una regola con `readOnly: true`, e l'opzione `location` diventa `name`.
>
> Il plugin continua a funzionare nella v10 come descritto sotto, con un avviso. Per ora mantienilo se la tua app legge da sola i file PO e ha bisogno delle chiavi dichiarate solo in file `.content`: una regola di contenuto non le copia.

Usa Intlayer come componente aggiuntivo per il tuo stack i18n esistente. Questo plugin mantiene i tuoi messaggi Gettext PO sincronizzati con i dizionari Intlayer in modo da poter:

- Mantenere il tuo attuale workflow di traduzione basato su PO.
- Gestire e tradurre i tuoi messaggi con Intlayer (CLI, CI, provider di IA, Intlayer Studio), senza rifattorizzare la tua app.

## Quando usare questo plugin

Solo quando la tua app legge da sé i file PO e ha bisogno che le chiavi dichiarate nei file `.content` vi siano copiate. Altrimenti, una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) legge e scrive gli stessi file senza plugin.

## Installazione

```bash
pnpm add -D @intlayer/sync-po-plugin
# oppure
npm i -D @intlayer/sync-po-plugin
```

## Plugin

Questo pacchetto fornisce due plugin:

- `loadPO`: Carica i file PO nei dizionari Intlayer.
  - Questo plugin viene utilizzato per caricare file PO da una sorgente e verranno inseriti nei dizionari Intlayer. Può scansionare l'intera base di codice e cercare file PO specifici.
    Questo plugin può essere utilizzato:
    - se utilizzi una libreria i18n che impone una posizione specifica per il caricamento dei tuoi file PO, ma vuoi posizionare la tua dichiarazione di contenuto dove preferisci nella tua base di codice.
    - Può essere utilizzato anche se vuoi recuperare i tuoi messaggi da una sorgente remota (es: Intlayer Studio, un'API, ecc.) e memorizzare i tuoi messaggi in file PO.

  > Sotto il cofano, questo plugin scansionerà tutta la base di codice, cercherà file PO specifici e li caricherà nei dizionari Intlayer.
  > Nota che questo plugin non scriverà l'output e le traduzioni nei file PO.

- `syncPO`: Sincronizza i file PO con i dizionari Intlayer.
  - Questo plugin viene utilizzato per sincronizzare i file PO con i dizionari Intlayer. Può scansionare la posizione specificata e caricare i PO che corrispondono al pattern per file PO specifici. Questo plugin è utile se vuoi ottenere i vantaggi di Intlayer utilizzando un'altra libreria i18n.

## Utilizzo di entrambi i plugin

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO, syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mantieni i tuoi attuali file PO sincronizzati con i dizionari Intlayer
  plugins: [
    /**
     * Caricherà tutti i file PO in src che corrispondono al pattern {key}.i18n.po
     */
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      locale: Locales.ENGLISH,
      priority: 1, // Assicura che questi file PO abbiano la precedenza sui file in `./locales/en/${key}.po`
    }),
    /**
     * Caricherà e scriverà l'output e le traduzioni nei file PO nella directory locales
     */
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      priority: 0,
    }),
  ],
};

export default config;
```

## Plugin `syncPO`

### Avvio rapido

Aggiungi il plugin al tuo `intlayer.config.ts` e puntalo alla tua struttura PO esistente.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mantieni i tuoi attuali file PO sincronizzati con i dizionari Intlayer
  plugins: [
    syncPO({
      // Layout per lingua e per namespace
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
    }),
  ],
};

export default config;
```

Alternativa: file singolo per lingua:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncPO({
      source: ({ locale }) => `./locales/${locale}.po`,
    }),
  ],
};

export default config;
```

#### Come funziona

- Lettura: il plugin scopre i file PO dal tuo costruttore `source` e li carica come dizionari Intlayer.
- Scrittura: dopo le build e i riempimenti, scrive i PO localizzati negli stessi percorsi (con gli header Gettext appropriati).
- Riempimento automatico: L'esecuzione di `intlayer fill` aggiorna per impostazione predefinita solo le traduzioni mancanti nei tuoi file PO.

API:

```ts
syncPO({
  source: ({ key, locale }) => string, // richiesto
  location?: string, // 'local' | 'hybrid' | 'remote' (predefinito: `dictionary.location` della configurazione), oppure un nome libero per la sorgente
  priority?: number, // priorità opzionale per la risoluzione dei conflitti, default: 0
});
```

### Sorgenti PO multiple e priorità

Puoi aggiungere più plugin `syncPO` per sincronizzare diverse sorgenti PO. Questo è utile quando hai più sorgenti di traduzione o diverse strutture PO nel tuo progetto.

#### Sistema di priorità

Quando più plugin puntano alla stessa chiave del dizionario, il parametro `priority` determina quale plugin ha la precedenza:

- I numeri di priorità più alti vincono su quelli più bassi
- La priorità predefinita dei file `.content` è `0`
- La priorità predefinita dei plugin è `0`
- I plugin con la stessa priorità vengono elaborati nell'ordine in cui appaiono nella configurazione

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Sorgente PO primaria (priorità massima)
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      location: "main-translations",
      priority: 10,
    }),

    // Sorgente PO di fallback (priorità inferiore)
    syncPO({
      source: ({ locale }) => `./fallback-locales/${locale}.po`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Sorgente PO legacy (priorità minima)
    syncPO({
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.po`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Plugin Load PO

### Avvio rapido

Aggiungi il plugin al tuo `intlayer.config.ts` per ingerire file PO esistenti come dizionari Intlayer. Questo plugin è di sola lettura (nessuna scrittura su disco):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Ingerisci i messaggi PO situati ovunque nel tuo albero dei sorgenti
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      // Carica una singola lingua per istanza di plugin (impostata di default sulla defaultLocale della configurazione)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Alternativa: layout per lingua, ancora di sola lettura (viene caricata solo la lingua selezionata):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadPO({
      // Solo i file per Locales.FRENCH verranno caricati da questo pattern
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Come funziona

- Scoperta: costruisce un glob dal tuo costruttore `source` e raccoglie i file PO corrispondenti.
- Ingestione: carica ogni file PO come dizionario Intlayer con la `locale` fornita.
- Sola lettura: non scrive né formatta i file di output; usa `syncPO` se hai bisogno della sincronizzazione round-trip.
- Riempimento automatico: nessuno. I file sono in sola lettura, quindi `intlayer fill` segnala un errore per essi. Usa `syncPO` per compilarli.

### API

```ts
loadPO({
  // Costruisce i percorsi per i tuoi PO. `locale` è opzionale se la tua struttura non ha un segmento per la lingua
  source: ({ key, locale }) => string,

  // Lingua di destinazione per i dizionari caricati da questa istanza di plugin
  // Di default configuration.internationalization.defaultLocale
  locale?: Locale,

  // Etichetta opzionale per identificare la sorgente
  location?: string, // 'local' | 'hybrid' | 'remote' (predefinito: `dictionary.location` della configurazione), oppure un nome libero per la sorgente

  // Priorità utilizzata per la risoluzione dei conflitti con altre sorgenti
  priority?: number, // default: 0
});
```

### Comportamento e convenzioni

- Se la tua maschera `source` include un segnaposto per la lingua, vengono ingeriti solo i file per la `locale` selezionata.
- Se non c'è un segmento `{key}` nella tua maschera, la chiave del dizionario è "index".
- Le chiavi sono derivate dai percorsi dei file sostituendo il segnaposto `{key}` nel tuo costruttore `source`.
- Il plugin utilizza solo i file scoperti e non fabbrica lingue o chiavi mancanti.
- Il plugin non imposta alcun percorso `fill`: `intlayer fill` non scrive in questi file.

## Risoluzione dei conflitti

Quando la stessa chiave di traduzione esiste in più sorgenti PO:

1. Il plugin con la priorità più alta determina il valore finale
2. Le sorgenti con priorità inferiore vengono utilizzate come fallback per le chiavi mancanti
3. Questo ti consente di mantenere le traduzioni legacy mentre migri gradualmente verso nuove strutture

## CLI

I file PO sincronizzati saranno considerati come gli altri file `.content`. Ciò significa che tutti i comandi intlayer saranno disponibili per i file PO sincronizzati. Inclusi:

- `intlayer content test` per testare se mancano traduzioni
- `intlayer content list` per elencare i file PO sincronizzati
- `intlayer fill` per riempire le traduzioni mancanti
- `intlayer push` per inviare i file PO sincronizzati
- `intlayer pull` per recuperare i file PO sincronizzati

Vedi [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per maggiori dettagli.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

## Limitazioni (attuali)

- Nessun supporto per inserimenti o plurali/ICU quando si puntano librerie di terze parti.
- L'editor visuale non è ancora disponibile per runtime diversi da Intlayer.
- Solo sincronizzazione PO; i formati di catalogo non-PO non sono supportati.

## Perché è importante

- La tua app mantiene la libreria i18n attuale: nessun componente da riscrivere.
- I messaggi mancanti nei tuoi file PO vengono tradotti con la CLI di Intlayer, in CI o con il tuo provider di IA.
- Puoi dichiarare i nuovi contenuti in file `.content` accanto ai tuoi file PO e passare a Intlayer un passo alla volta.

## Domande frequenti

<FAQ>

<Question title="Intlayer supporta le forme plurali e msgctxt nei file PO?">

I messaggi con `msgctxt` sono supportati: il contesto fa parte della chiave del dizionario, quindi lo stesso `msgid` può avere traduzioni diverse. I messaggi plurali (`msgid_plural`) non sono ancora mappati ai dizionari. Restano nel tuo file PO con le proprie forme `msgstr[n]` quando Intlayer lo riscrive, quindi continua a tradurli con i tuoi strumenti Gettext.

</Question>

<Question title="Che fine fanno le voci fuzzy in un file PO sincronizzato con Intlayer?">

Intlayer tratta un `msgstr` fuzzy o vuoto come non tradotto, come fa Gettext. Nella locale predefinita, la voce viene letta come il suo `msgid`. Nelle altre locale viene esclusa dal dizionario, così `intlayer fill` può tradurla quando il file è sincronizzato con `syncPO`. Una nuova traduzione sostituisce il `msgstr` e rimuove il flag `fuzzy`.

</Question>

</FAQ>

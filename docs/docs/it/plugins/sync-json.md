---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 6
title: "Plugin Sync JSON: mantieni i tuoi file JSON i18n"
description: "Sincronizza i dizionari di Intlayer con i JSON di i18next, next-intl, react-intl o vue-i18n, e gestiscili, traducili e testali con Intlayer."
keywords:
  - Intlayer
  - Sync JSON
  - i18next
  - next-intl
  - react-intl
  - vue-i18n
  - next-translate
  - nuxt-i18n
  - LinguiJS
  - Polyglot.js
  - Solid-i18next
  - svelte-i18n
  - i18n
  - traduzioni
slugs:
  - doc
  - plugin
  - sync-json
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Deprecare il plugin a favore delle regole di contenuto"
  - version: 9.0.0
    date: 2026-06-21
    changes: "Aggiunta l'opzione splitKeys (un dizionario per chiave namespace di primo livello) per layout a file singolo di next-intl / react-intl"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Aggiunto supporto per i formati ICU e i18next"
  - version: 6.1.6
    date: 2025-10-05
    changes: "Documentazione iniziale del plugin Sync JSON"
author: aymericzip
---

# Sync JSON (ponti i18n) - Sync JSON con supporto ICU / i18next

> **Deprecato nella v10, rimosso in una versione futura.** I plugin restano il modo per collegare Intlayer a un sistema esterno, ma i file di messaggi non ne hanno più bisogno. Dichiara invece i tuoi file JSON con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md): nessun pacchetto in più, stessi file. `npx intlayer config migrate` converte i tuoi plugin.
>
> ```ts
> // v9
> plugins: [syncJSON({ format: "i18next", source: ({ locale, key }) => `./locales/${locale}/${key}.json` })],
>
> // v10
> content: { format: "i18next", content: ({ locale, key }) => `/locales/${locale}/${key}.json` },
> ```
>
> `loadJSON` diventa una regola con `readOnly: true`, e l'opzione `location` diventa `name`.
>
> Il plugin continua a funzionare nella v10 come descritto sotto, con un avviso. Per ora mantienilo se la tua app legge da sola i file JSON e ha bisogno delle chiavi dichiarate solo in file `.content`: una regola di contenuto non le copia. Lo stesso vale per i file di messaggi JS o TS, che una regola non può leggere.

<iframe title="Come mantenere sincronizzate le tue traduzioni JSON con Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Usa Intlayer come componente aggiuntivo al tuo stack i18n esistente. Questo plugin mantiene i tuoi messaggi JSON sincronizzati con i dizionari Intlayer così puoi:

- Mantenere i18next, next-intl, react-intl, vue-i18n, next-translate, nuxt-i18n, Solid-i18next, svelte-i18n, ecc.
- Gestire e tradurre i tuoi messaggi con Intlayer (CLI, CI, provider di IA, Intlayer Studio), senza rifattorizzare la tua app.

## Quando usare questo plugin

Solo quando la tua app legge da sé i file JSON e ha bisogno che le chiavi dichiarate nei file `.content` vi siano copiate. Altrimenti, una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) legge e scrive gli stessi file senza plugin. Lo stesso vale per i file di messaggi JS o TS, che una regola non può leggere.

## Installazione

```bash
pnpm add -D @intlayer/sync-json-plugin
# oppure
npm i -D @intlayer/sync-json-plugin
```

## Plugins

Questo pacchetto fornisce due plugin:

- `loadJSON`: Carica file JSON nei dizionari Intlayer.
  - Questo plugin viene utilizzato per caricare file JSON da una sorgente e verrà caricato nei dizionari Intlayer. Può scansionare l'intera codebase e cercare file JSON specifici.
    Questo plugin può essere utilizzato
    - se utilizzi una libreria i18n che impone una posizione specifica per il caricamento dei tuoi JSON (es: `next-intl`, `i18next`, `react-intl`, `vue-i18n`, ecc.), ma vuoi posizionare la dichiarazione del tuo contenuto dove vuoi nella tua codebase.
    - Può anche essere utilizzato se vuoi recuperare i tuoi messaggi da una sorgente remota (es: Intlayer Studio, un'API, ecc.) e memorizzare i tuoi messaggi in file JSON.

  > Sotto il cofano, questo plugin scansionerà l'intera codebase e cercherà file JSON specifici e li caricherà nei dizionari Intlayer.
  > Nota che questo plugin non scriverà l'output e le traduzioni nei file JSON.

- `syncJSON`: Sincronizza i file JSON con i dizionari Intlayer.
  - Questo plugin viene utilizzato per sincronizzare i file JSON con i dizionari Intlayer. Può scansionare la posizione data e caricare i JSON che corrispondono al pattern per file JSON specifici. Questo plugin è utile se vuoi ottenere i benefici di Intlayer mentre usi un'altra libreria i18n.

## Usare entrambi i plugin

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON, syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mantieni i tuoi file JSON attuali sincronizzati con i dizionari Intlayer
  plugins: [
    /**
     * Caricherà tutti i file JSON in src che corrispondono al pattern {key}.i18n.json
     */
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      locale: Locales.ENGLISH,
      priority: 1, // Assicura che questi file JSON abbiano la precedenza sui file in `./locales/en/${key}.json`
      format: "intlayer", // Formato del contenuto JSON
    }),
    /**
     * Caricherà e scriverà l'output e le traduzioni nei file JSON nella directory locales
     */
    syncJSON({
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      priority: 0,
      format: "i18next",
    }),
  ],
};

export default config;
```

## Plugin `syncJSON`

### Avvio rapido

Aggiungi il plugin al tuo `intlayer.config.ts` e indirizzalo alla tua struttura JSON esistente.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mantieni i tuoi file JSON attuali sincronizzati con i dizionari Intlayer
  plugins: [
    syncJSON({
      // Layout per locale, per namespace (es. next-intl, i18next con namespaces)
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      format: "icu",
    }),
  ],
};

export default config;
```

Alternativa: file singolo per locale (comune con configurazioni i18next/react-intl):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./locales/${locale}.json`,
    }),
  ],
};

export default config;
```

#### Come funziona

- Lettura: il plugin individua i file JSON dal tuo builder `source` e li carica come dizionari Intlayer.
- Scrittura: dopo le build e i riempimenti, scrive i JSON localizzati negli stessi percorsi (con una newline finale per evitare problemi di formattazione).
- Auto‑fill: Eseguendo `intlayer fill` aggiorna solo le traduzioni mancanti nei tuoi file JSON per impostazione predefinita.

API:

```ts
syncJSON({
  source: ({ key, locale }) => string, // richiesto
  location?: string, // 'local' | 'hybrid' | 'remote' (predefinito: `dictionary.location` della configurazione), oppure un nome libero per la sorgente
  priority?: number, // priorità opzionale per la risoluzione dei conflitti, predefinito: 0
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // formattatore opzionale, usato per la compatibilità con il runtime Intlayer
  splitKeys?: boolean | 'key-prefix', // opzionale, divide un singolo file in un dizionario per chiave di primo livello (rilevamento automatico)
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Specifica il formattatore da utilizzare per il contenuto del dizionario durante la sincronizzazione dei file JSON. Ciò consente di utilizzare diverse sintassi di formattazione dei messaggi compatibili con il runtime Intlayer.

- `undefined`: Nessun formattatore verrà utilizzato, il contenuto JSON sarà usato così com'è.
- `'intlayer'`: Il formattatore Intlayer predefinito (predefinito).
- `'icu'`: Utilizza la formattazione dei messaggi ICU (compatibile con librerie come react-intl, next-intl).
- `'i18next'`: Utilizza la formattazione dei messaggi i18next (compatibile con i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Sintassi dei messaggi di vue-i18n.

> Nota che l'uso di un formattatore trasformerà il tuo contenuto JSON in input e output. Per regole JSON complesse come i plurali ICU, il parsing potrebbe non garantire una mappatura 1 a 1 tra input e output.
> Se non usi il runtime Intlayer, potresti preferire non impostare un formattatore.

**Esempio:**

```ts
syncJSON({
  source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
  format: "i18next", // Usare la formattazione i18next per la compatibilità
}),
```

#### `splitKeys` (boolean)

Controlla se un singolo file JSON le cui **chiavi di primo livello sono namespace** debba diventare un dizionario per ogni chiave di primo livello, invece di un singolo dizionario che contiene l'intero file.

Questo corrisponde al modello di namespace di librerie come `next-intl` e `react-intl`, dove un file `messages/{locale}.json` raggruppa diversi namespace tramite le sue chiavi di primo livello, ciascuna indirizzata indipendentemente (ad esempio `useTranslations('Hero')` si risolve nel dizionario `Hero`).

- `undefined` (predefinito): **rilevamento automatico**, il file viene diviso quando il pattern `source` non ha un segmento `{key}` (un file contiene ogni namespace), e mantenuto come un singolo dizionario altrimenti (un file per chiave).
- `true`: divide sempre ogni chiave di primo livello nel proprio dizionario.
- `false`: non divide mai; l'intero file diventa un singolo dizionario.
- `'key-prefix'`: il primo segmento (prima del punto) di ogni id dà il nome al dizionario (`footer.github` è la chiave `github` di `footer`).

Dato un singolo file `messages/{locale}.json`:

```json fileName="messages/en.json"
{
  "Hero": { "title": "Full-stack developer" },
  "Nav": { "work": "Work", "about": "About" },
  "About": { "lead": "I build apps end to end." }
}
```

```ts fileName="intlayer.config.ts"
syncJSON({
  format: "icu",
  source: ({ locale }) => `./messages/${locale}.json`,
  // splitKeys: true, // implicito perché il pattern non ha un segmento `{key}`
}),
```

Questo produce tre dizionari (`Hero`, `Nav` e `About`) quindi `useTranslations('Hero')` (next-intl) si risolve correttamente. Durante la riscrittura, tutti i namespace vengono riassemblati nello stesso file per locale.

> Quando mantieni il segmento `{key}` esplicito nel tuo `source` (ad esempio `./locales/${locale}/${key}.json`), ogni file è già un namespace, quindi la divisione è disabilitata per impostazione predefinita.

### Sorgenti JSON multiple e priorità

Puoi aggiungere più plugin `syncJSON` per sincronizzare diverse sorgenti JSON. Questo è utile quando hai più librerie i18n o diverse strutture JSON nel tuo progetto.

#### Sistema di priorità

Quando più plugin puntano alla stessa chiave del dizionario, il parametro `priority` determina quale plugin ha la precedenza:

- I numeri di priorità più alti prevalgono su quelli più bassi
- La priorità predefinita dei file `.content` è `0`
- La priorità predefinita dei plugin è `0`
- I plugin con la stessa priorità vengono elaborati nell'ordine in cui appaiono nella configurazione

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Sorgente JSON primaria (priorità più alta)
    syncJSON({
      format: "i18next",
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      location: "main-translations",
      priority: 10,
    }),

    // Sorgente JSON di fallback (priorità più bassa)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./fallback-locales/${locale}.json`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Sorgente JSON legacy (priorità più bassa)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.json`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Plugin Load JSON

### Avvio rapido

Aggiungi il plugin al tuo `intlayer.config.ts` per importare i file JSON esistenti come dizionari Intlayer. Questo plugin è di sola lettura (nessuna scrittura su disco):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Ingerisci messaggi JSON situati ovunque nel tuo albero sorgente
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      // Carica una singola locale per istanza del plugin (predefinito alla defaultLocale della configurazione)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Alternativa: layout per locale, ancora di sola lettura (viene caricata solo la locale selezionata):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadJSON({
      // Solo i file per Locales.FRENCH verranno caricati da questo pattern
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Come funziona

- Scopri: costruisce un glob dal tuo builder `source` e raccoglie i file JSON corrispondenti.
- Ingerisci: carica ogni file JSON come dizionario Intlayer con la `locale` fornita.
- Sola lettura: non scrive né formatta i file di output; usa `syncJSON` se hai bisogno di una sincronizzazione bidirezionale.
- Auto‑fill: nessuno. I file sono in sola lettura, quindi `intlayer fill` segnala un errore per essi. Usa `syncJSON` per compilarli.

### API

```ts
loadJSON({
  // Costruisci i percorsi ai tuoi JSON. `locale` è opzionale se la tua struttura non ha un segmento locale
  source: ({ key, locale }) => string,

  // Locale di destinazione per i dizionari caricati da questa istanza del plugin
  // Predefinito a configuration.internationalization.defaultLocale
  locale?: Locale,

  // Etichetta opzionale per identificare la sorgente
  location?: string, // 'local' | 'hybrid' | 'remote' (predefinito: `dictionary.location` della configurazione), oppure un nome libero per la sorgente

  // Priorità utilizzata per la risoluzione dei conflitti contro altre sorgenti
  priority?: number, // predefinito: 0

  // Formattatore opzionale per il contenuto JSON
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // predefinito: 'intlayer'

  // Divide un singolo file in un dizionario per chiave di primo livello (rilevamento automatico)
  splitKeys?: boolean | 'key-prefix',
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Specifica il formattatore da utilizzare per il contenuto del dizionario durante il caricamento dei file JSON. Ciò consente di utilizzare diverse sintassi di formattazione dei messaggi compatibili con varie librerie i18n.

- `'intlayer'`: Il formattatore Intlayer predefinito (predefinito).
- `'icu'`: Utilizza la formattazione dei messaggi ICU (compatibile con librerie come react-intl, next-intl).
- `'i18next'`: Utilizza la formattazione dei messaggi i18next (compatibile con i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Sintassi dei messaggi di vue-i18n.

**Esempio:**

```ts
loadJSON({
  source: ({ key }) => `./src/**/${key}.i18n.json`,
  locale: Locales.ENGLISH,
  format: "icu", // Usa la formattazione ICU per la compatibilità
}),
```

#### `splitKeys` (boolean)

Stesso comportamento di [`syncJSON`](#splitkeys-boolean): quando un singolo file JSON raggruppa diversi namespace tramite le sue chiavi di primo livello, ogni chiave di primo livello diventa il proprio dizionario.

- `undefined` (predefinito): **rilevamento automatico**, divide quando il pattern `source` non ha un segmento `{key}`, singolo dizionario altrimenti.
- `true` / `false`: forza o disabilita la divisione.

```ts
loadJSON({
  source: ({ locale }) => `./messages/${locale}.json`,
  format: "icu",
  // splitKeys auto-enabled: `Hero`, `Nav`, `About`, … ciascuno diventa un dizionario
}),
```

### Comportamento e convenzioni

- Se la tua maschera `source` include un segnaposto per la locale, vengono ingeriti solo i file per la `locale` selezionata.
- Se non c'è un segmento `{key}` nella tua maschera, ogni chiave di primo livello del file diventa il proprio dizionario per impostazione predefinita (vedi [`splitKeys`](#splitkeys-boolean)). Imposta `splitKeys: false` per caricare invece l'intero file come un singolo dizionario `index`.
- Le chiavi sono derivate dai percorsi dei file sostituendo il segnaposto `{key}` nel tuo builder `source`.
- Il plugin utilizza solo i file scoperti e non fabbrica locali o chiavi mancanti.
- Il plugin non imposta alcun percorso `fill`: `intlayer fill` non scrive in questi file.

## Risoluzione dei conflitti

Quando la stessa chiave di traduzione esiste in più sorgenti JSON:

1. Il plugin con la priorità più alta determina il valore finale
2. Le sorgenti con priorità inferiore vengono usate come fallback per le chiavi mancanti
3. Questo permette di mantenere le traduzioni legacy mentre si migra gradualmente verso nuove strutture

## CLI

I file JSON sincronizzati saranno considerati come altri file `.content`. Ciò significa che tutti i comandi di intlayer saranno disponibili per i file JSON sincronizzati. Inclusi:

- `intlayer content test` per verificare se ci sono traduzioni mancanti
- `intlayer content list` per elencare i file JSON sincronizzati
- `intlayer fill` per completare le traduzioni mancanti
- `intlayer push` per inviare i file JSON sincronizzati
- `intlayer pull` per scaricare i file JSON sincronizzati

Vedi [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per maggiori dettagli.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

## Limitazioni (attuali)

- Inserimenti e plurali raggiungono una libreria di terze parti solo tramite `format`. Il contenuto che la sua sintassi non può esprimere viene rifiutato.
- L'editor visuale non è ancora disponibile per runtime non Intlayer.
- Scrive solo JSON: i file di messaggi JS e TS vengono letti, mai scritti.

## Perché è importante

- La tua app mantiene la libreria i18n attuale: nessun componente da riscrivere.
- I messaggi mancanti nei tuoi file JSON vengono tradotti con la CLI di Intlayer, in CI o con il tuo provider di IA.
- Puoi dichiarare i nuovi contenuti in file `.content` accanto ai tuoi file JSON e passare a Intlayer un passo alla volta.

## Domande frequenti

<FAQ>

<Question title="Serve ancora il plugin di sincronizzazione JSON di Intlayer in v10?">

Nella maggior parte dei progetti no. Una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) legge e scrive gli stessi file JSON senza package aggiuntivi, e `npx intlayer config migrate` converte le chiamate `syncJSON` e `loadJSON`. Mantieni il plugin se la tua app legge direttamente i file JSON e ha bisogno che vi vengano copiate le chiavi dichiarate solo nei file `.content`, oppure se i tuoi messaggi stanno in file JS o TS.

</Question>

<Question title="Perché i miei messaggi ICU o i18next sono cambiati dopo la sincronizzazione dei file JSON?">

Con `format` impostato, il plugin converte i messaggi in ingresso e in uscita. Per sintassi complesse come i plurali ICU, questo giro di andata e ritorno potrebbe non restituire esattamente la stringa originale. Se la tua app non usa il runtime di Intlayer per leggere questi messaggi, lascia `format` non impostato in `syncJSON`, così alle tue stringhe non si applica nessuna conversione ICU o i18next.

</Question>

</FAQ>

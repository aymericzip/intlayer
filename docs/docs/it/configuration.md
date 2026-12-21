---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Configurazione di Intlayer (intlayer.config.ts)"
description: Scopri come configurare Intlayer per la tua applicazione. Comprendi le diverse impostazioni e opzioni disponibili per personalizzare Intlayer secondo le tue necessità.
keywords:
  - configurazione
  - impostazioni
  - personalizzazione
  - Intlayer
  - opzioni
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Spostare `codeDir`, `excludedPath` e `outputFormat` in `system`, rinominare `liveSync` in `liveContent`. `excludedPath` esclude per impostazione predefinita `out` e le altre uscite di build, legge i nomi come un `.gitignore` e si applica anche all'estrazione. Documentare `flags`, `experiments` e `database`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Sostituire `content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` e i plugin di sincronizzazione con le regole di contenuto. `codeDir` e `excludedPath` passano in `system`, `watch` e `formatCommand` in `build`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` è diviso in `auth`, `editor`, `studio` e `liveContent`: le credenziali e `applicationURL` passano in `auth`, `cmsURL` e `backendURL` in `studio`, i campi `liveSync*` in `liveContent`, e `editorURL` diventa `editor.url`. Esegui `npx intlayer config migrate` per aggiornare un file di configurazione"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` è opzionale e accetta solo un'origin: le route live sono sotto `/_intlayer`, sull'origin della pagina se non è impostato. `liveSyncPort` usa per default la porta di `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Escludere per impostazione predefinita i file di test e spec in `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Aggiungere il campo `preset` per ereditare file di configurazione"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Estrarre `description` per impostazione predefinita; aggiungere le opzioni `compiler.extractAttributes`, `compiler.extractComponentProps` e `compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Abilitare gli analytics per impostazione predefinita quando `@intlayer/analytics` è installato"
  - version: 9.1.3
    date: 2026-08-06
    changes: "Rendere `routing.enableProxy` a tre stati: non impostato (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "Aggiunta la configurazione `analytics`"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Aggiunta l'opzione `format` alla configurazione del dizionario"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Aggiunto il supporto per il provider LM Studio"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Aggiunte le opzioni `prune` e `minify` alla configurazione di build"
  - version: 8.7.0
    date: 2026-04-03
    changes: "Aggiunta l'opzione `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Aggiunta la notazione ad oggetto per 'compiler.output' e 'dictionary.fill' per locale"
  - version: 8.3.0
    date: 2026-03-11
    changes: "Spostato 'baseDir' dalla configurazione 'content' alla configurazione 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Aggiornate le opzioni del compilatore, aggiunto supporto per 'output' e 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Aggiornate le opzioni del compilatore"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Aggiunta l'opzione del compilatore 'build-only' e il prefisso del dizionario"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Aggiunto supporto per i fornitori Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face e Together AI"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Aggiunto `dataSerialization` alla configurazione AI"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Rinominata la modalità di importazione `live` in `fetch` per descrivere meglio il meccanismo sottostante."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Spostata la configurazione di build `importMode` nella configurazione `dictionary`."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Aggiunta l'opzione `rewrite` alla configurazione del routing"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Separata la configurazione di sistema dalla configurazione del contenuto. Spostati i percorsi interni alla proprietà `system`. Aggiunto `codeDir` per separare i file di contenuto dalle trasformazioni del codice."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Aggiunte le opzioni del dizionario `location` e `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Aggiunto supporto per i formati di file JSON5 e JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Aggiunta l'opzione `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Aggiunta la configurazione `dictionary`"
  - version: 7.0.0
    date: 2025-10-21
    changes: "Sostituito `middleware` con la configurazione `routing`"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Aggiunta l'opzione `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Aggiornata l'opzione `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Aggiunta l'opzione `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Rimosse le proprietà `dictionaryOutput` e `i18nextResourcesDir`"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Aggiunta la modalità di importazione `live`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Sostituita la proprietà `hotReload` con `liveSync` e aggiunte le proprietà `liveSyncPort`, `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "Sostituita l'opzione `activateDynamicImport` con `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Cambiata la `contentDir` predefinita da `['src']` a `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Aggiunti i comandi `docs`"
author: aymericzip
---

# Configurazione

## Panoramica

I file di configurazione di Intlayer consentono di personalizzare vari aspetti del plugin, come l'internazionalizzazione (i18n), il middleware e la gestione dei contenuti. Questo documento fornisce una descrizione dettagliata di ogni proprietà nella configurazione.

## Sommario

<TOC/>

## Supporto File di Configurazione

Intlayer accetta formati di file di configurazione JSON, JS, MJS e TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Esempio di File di Configurazione

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * Esempio di file di configurazione Intlayer con tutte le opzioni disponibili.
 */
const config: IntlayerConfig = {
  /**
   * Preimposta la configurazione a partire da un altro file di configurazione Intlayer.
   * I percorsi vengono risolti dal file che li dichiara
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Configurazione delle impostazioni di internazionalizzazione.
   */
  internationalization: {
    /**
     * Elenco dei locale supportati nell'applicazione.
     * Predefinito: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Elenco dei locale richiesti da definire in ogni dizionario.
     * Se vuoto, tutti i locale sono richiesti in modalità `strict`.
     * Predefinito: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Livello di rigore per i contenuti internazionalizzati.
     * - "strict": Errore in caso di locale dichiarati mancanti o non dichiarati.
     * - "inclusive": Avviso in caso di locale dichiarati mancanti.
     * - "loose": Accetta qualsiasi locale esistente.
     * Predefinito: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Locale predefinito utilizzato come fallback se il locale richiesto non è disponibile.
     * Predefinito: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Impostazioni che controllano le operazioni del dizionario e il comportamento del contenuto mancante.
   */
  dictionary: {
    /**
     * Controlla come vengono importati i dizionari.
     * - "static": Importazione statica al momento del build.
     * - "dynamic": Importazione dinamica utilizzando Suspense.
     * - "fetch": Recuperato a runtime da Live Content.
     * Predefinito: "static"
     */
    importMode: "static",

    /**
     * Formato di messaggio predefinito dei dizionari.
     * - "intlayer": formato nativo di Intlayer.
     * - "icu": formato di messaggi ICU (next-intl, react-intl…).
     * - "i18next": formato di interpolazione di i18next.
     * - "vue-i18n": formato di vue-i18n.
     * - "po": formato GNU gettext.
     * Predefinito: "intlayer"
     */
    format: "intlayer",

    /**
     * Posizione fisica dei file del dizionario.
     * - "local": Memorizzato nel file system locale.
     * - "remote": Memorizzato in Intlayer Studio.
     * - "hybrid": Memorizzato sia localmente che in Intlayer Studio.
     * - "plugin" (o qualsiasi stringa personalizzata): Fornito da un plugin o da una sorgente personalizzata.
     * Predefinito: "local"
     */
    location: "local",

    /**
     * Se trasformare automaticamente il contenuto (es. Markdown in HTML).
     * Predefinito: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Configurazione del routing e del middleware.
   */
  routing: {
    /**
     * Strategia di routing per locale.
     * - "prefix-no-default": Prefisso per tutti i locale tranne quello predefinito (es. /dashboard, /fr/dashboard).
     * - "prefix-all": Prefisso per tutti i locale (es. /en/dashboard, /fr/dashboard).
     * - "no-prefix": Nessun locale nell'URL.
     * - "search-params": Usa ?locale=...
     * Predefinito: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Abilita il proxy di routing delle locale di Intlayer (middleware).
     * Gestisce rilevamento della locale, redirect e rewrite in dev, preview e SSR.
     * - non impostato (auto): i server di dev e preview mantengono il routing
     *   guidato dall'URL ignorando la locale salvata in cookie e header. I prefissi
     *   vengono ancora risolti, la locale viene ancora persistita e il rilevamento
     *   Accept-Language si applica ancora. In produzione si comporta come `true`.
     * - true: comportamento completo in ogni ambiente.
     * - false: nessun routing delle locale.
     * Predefinito: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Dove memorizzare il locale selezionato dall'utente.
     * Opzioni: 'cookie', 'localStorage', 'sessionStorage', 'header' o un array di questi.
     * Predefinito: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Percorso base dell'URL dell'applicazione.
     * Predefinito: ""
     */
    basePath: "",

    /**
     * Regole di riscrittura URL personalizzate per percorsi specifici locali.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Mappa i locale ai nomi host del dominio per il routing basato sul dominio.
     * Gli URL per questi locale saranno assoluti (es. https://intlayer.cn/).
     * Il dominio implica il locale, quindi non viene aggiunto alcun prefisso di locale al percorso.
     * Predefinito: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Dove si trovano i contenuti: file `.content`, file di messaggi di una libreria,
   * destinazioni di estrazione e destinazioni delle traduzioni IA.
   * Predefinito: tutti i file `.content.*` del progetto.
   */
  content: [
    {
      // Il contenuto estratto dai componenti va accanto a loro
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // File di messaggi di una libreria esistente
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * Credenziali che collegano il progetto alla piattaforma Intlayer.
   */
  auth: {
    /**
     * Chiave di accesso del progetto, da Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * L'URL della tua applicazione per la convalida dell'origine.
     * Predefinito: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Configurazione dell'Editor Visuale.
   */
  editor: {
    /**
     * Se l'editor visuale è abilitato.
     * Predefinito: false
     */
    enabled: true,

    /**
     * La porta del server dell'editor locale.
     * Predefinito: 8000
     */
    port: 8000,

    /**
     * L'URL pubblico per l'editor.
     * Predefinito: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Configurazione dell'Intlayer Studio.
   */
  studio: {
    /**
     * Carica i dizionari di Intlayer Studio durante il build.
     * Predefinito: true
     */
    enabled: true,

    /**
     * L'URL di Intlayer Studio.
     * Predefinito: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * L'URL del server API di backend.
     * Predefinito: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * Quale lato prevale quando un dizionario esiste in locale e in Studio.
     * Predefinito: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Configurazione di Live Content.
   *
   * Aggiorna i contenuti della tua applicazione in produzione
   * senza ricompilarla né ridistribuirla.
   */
  liveContent: {
    /**
     * Indica se abilitare gli aggiornamenti dei contenuti a runtime.
     * Predefinito: false
     */
    enabled: true,
  },

  /**
   * Configurazione degli analytics.
   */
  analytics: {
    /**
     * Se la raccolta degli analytics è abilitata (visualizzazioni di pagina, esposizioni di contenuto, eventi A/B).
     * Richiede che `@intlayer/analytics` sia installato e che `auth.clientId` sia impostato per l'attribuzione.
     * Predefinito: true
     */
    enabled: true,

    /**
     * Millisecondi tra gli invii automatici in batch al backend.
     * Predefinito: 20000
     */
    flushInterval: 20000,

    /**
     * Frazione di sessioni da registrare, da 0 (nessuna) a 1 (tutte).
     * Predefinito: 1
     */
    sampleRate: 1,
  },

  /**
   * Impostazioni per le traduzioni e la generazione tramite IA.
   */
  ai: {
    /**
     * Fornitore IA da utilizzare.
     * Opzioni: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Predefinito: 'openai'
     */
    provider: "openai",

    /**
     * Modello da utilizzare per il fornitore selezionato.
     */
    model: "gpt-5.6-terra",

    /**
     * La chiave API per il fornitore.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Contesto globale per guidare l'IA durante la generazione delle traduzioni.
     */
    applicationContext: "Questa è un'applicazione di prenotazione viaggi.",

    /**
     * URL base per l'API IA.
     */
    baseURL: "http://localhost:3000",

    /**
     * Serializzazione dei dati
     *
     * Opzioni:
     * - "json": predefinito, affidabile; utilizza più token.
     * - "toon": più veloce, meno token, meno stabile di JSON.
     *
     * Predefinito: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Impostazioni di build e ottimizzazione.
   */
  build: {
    /**
     * Modalità di esecuzione del build.
     * - "auto": Build automatica durante il build dell'applicazione.
     * - "manual": Richiede il comando di build esplicito.
     * Predefinito: "auto"
     */
    mode: "auto",

    /**
     * Se monitorare le modifiche e rigenerare i dizionari durante lo sviluppo.
     * Predefinito: true in modalità sviluppo
     */
    watch: true,

    /**
     * Comando per formattare i file di contenuto scritti da Intlayer.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * Se ottimizzare il bundle dell'applicazione rimuovendo i dizionari inutilizzati.
     * Predefinito: true in produzione
     */
    optimize: true,

    /**
     * Minifica i dizionari per ridurre le dimensioni del bundle.
     * Predefinito: false
     *
     * Note:
     * - Questa opzione verrà ignorata se `optimize` è disabilitato.
     * - Questa opzione verrà ignorata se `editor.enabled` è vero.
     */
    minify: true,

    /**
     * Rimuovi le chiavi non utilizzate nei dizionari.
     * Predefinito: false
     *
     * Note:
     * - Questa opzione verrà ignorata se `optimize` è disabilitato.
     */
    purge: true,

    /**
     * Raggruppare i chunk di dizionario per lingua in base al confine di
     * code-splitting che li utilizza, così una pagina caricata in modo lazy
     * recupera il suo contenuto con una sola richiesta.
     * Predefinito: true
     *
     * Nota:
     * - Si applica solo ai dizionari che usano `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Caricare un dizionario insieme al chunk che lo utilizza, invece di
     * recuperarlo una volta che quel chunk viene renderizzato. I lettori vengono
     * renderizzati in modo sincrono invece di sospendersi, quindi la navigazione
     * non mostra più un lampeggio di caricamento.
     * Predefinito: true
     *
     * Nota:
     * - Viene attesa solo la lingua risolta, quindi la pagina scarica solo la
     *   lingua che mostra.
     */
    dictionariesPreload: true,

    /**
     * Se controllare i tipi di TypeScript durante il build.
     * Predefinito: false
     */
    checkTypes: false,
  },

  /**
   * Configurazione del Logger.
   */
  log: {
    /**
     * Livello di logging.
     * - "default": Logging standard.
     * - "verbose": Logging di debug dettagliato.
     * - "disabled": Nessun logging.
     * Predefinito: "default"
     */
    mode: "default",

    /**
     * Prefisso per tutti i messaggi nei log.
     * Predefinito: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Configurazione di sistema (per uso avanzato)
   */
  system: {
    /**
     * Directory del codice da ottimizzare e da cui estrarre i contenuti.
     * Aggiungi le cartelle di codice esterne al progetto, come un design system.
     * Predefinito: ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * Pattern esclusi dalla ricerca dei contenuti e dall'estrazione.
     * Impostarlo sostituisce l'elenco predefinito.
     * Predefinito: ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * Formati dei punti di ingresso dei dizionari generati.
     * Predefinito: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Directory in cui memorizzare i dizionari localizzati.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Directory per l'aumento del modulo (module augmentation).
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Directory in cui memorizzare i dizionari non fusi (unmerged).
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Directory in cui memorizzare i tipi del dizionario.
     */
    typesDir: ".intlayer/types",

    /**
     * Directory in cui si trovano i file principali dell'applicazione.
     */
    mainDir: ".intlayer/main",

    /**
     * Directory in cui si trovano i file di configurazione compilati.
     */
    configDir: ".intlayer/config",

    /**
     * Directory per i file di cache.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Configurazione del compilatore (per uso avanzato)
   */
  compiler: {
    /**
     * Se il compilatore è abilitato.
     *
     * - false: disabilita il compilatore.
     * - true: abilita il compilatore.
     * - "build-only": salta il compilatore durante lo sviluppo per un avvio più rapido.
     *
     * Predefinito: false
     */
    enabled: true,

    /**
     * Se salvare i componenti dopo averli trasformati.
     *
     * - Se impostato su `true`, il compilatore riscriverà il file del componente sul disco. Pertanto la trasformazione sarà permanente e il compilatore salterà la trasformazione per il processo successivo. In questo modo, il compilatore può trasformare l'app e poi può essere rimosso.
     *
     * - Se impostato su `false`, il compilatore inietterà la chiamata alla funzione `useIntlayer()` nel codice solo nell'output della build, mantenendo intatta la base di codice originale. La trasformazione verrà eseguita solo in memoria.
     */
    saveComponents: false,
  },

  /**
   * Schemi Zod, per nome.
   * - Validano il contenuto di un dizionario (il suo campo `schema`).
   * - Definiscono le tabelle di Intlayer Database (vedi `database`).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: gli schemi che diventano tabelle e le loro opzioni.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature flag, per chiave. Leggili con `useFlag` o `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Esperimenti sui flag: chi riceve quale valore,
   * e i dizionari e le tabelle che seguono il flag.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## Guida di Riferimento alla Configurazione

Di seguito è riportata una descrizione dettagliata dei vari parametri di configurazione disponibili in Intlayer.

### Configurazione Internazionalizzazione (Internationalization)

Definisce le impostazioni relative all'internazionalizzazione, inclusi i locale disponibili e il locale predefinito.

| Campo             | Descrizione                                                                                   | Tipo       | Predefinito         | Esempio              | Commenti                                                                                                                                                                                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `locales`         | Elenco dei locale supportati nell'applicazione.                                               | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                        |
| `requiredLocales` | Elenco dei locale richiesti nell'applicazione.                                                | `string[]` | `[]`                | `[]`                 | • Se vuoto, tutti i locale sono richiesti in modalità `strict`.<br/>• Assicurati che i locale richiesti siano definiti anche nel campo `locales`.                                                                                                                                                      |
| `strictMode`      | Garantisce un'implementazione forte dei contenuti internazionalizzati utilizzando TypeScript. | `string`   | `'inclusive'`       |                      | • Se `"strict"`: La definizione di ogni locale dichiarato è obbligatoria per la funzione `t` - errore se mancante o non dichiarato.<br/>• Se `"inclusive"`: Avviso per i locale mancanti ma permette l'uso di locale esistenti non dichiarati.<br/>• Se `"loose"`: Accetta qualsiasi locale esistente. |
| `defaultLocale`   | Locale predefinito utilizzato come fallback se il locale richiesto non è disponibile.         | `string`   | `Locales.ENGLISH`   | `'en'`               | Utilizzato per determinare il locale se non specificato nell'URL, nei cookie o negli header.                                                                                                                                                                                                           |

### Configurazione Auth (Auth)

Definisce le credenziali che collegano il progetto alla piattaforma Intlayer (Studio, Live Content, Intlayer Database, feature flag, analytics) e l'URL dell'applicazione.

| Campo            | Descrizione                                                                                                                                                                      | Tipo                              | Predefinito | Esempio                                                                                         | Commenti                                                                                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Permette ai pacchetti intlayer di autenticarsi con il backend tramite oAuth2. Visit[Intlayer Studio](https://studio.intlayer.org/projects) per ottenere il tuo token di accesso. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Deve essere mantenuto segreto; usa le variabili d'ambiente.                                                                                        |
| `clientSecret`   | Permette ai pacchetti intlayer di autenticarsi con il backend tramite oAuth2. Visit[Intlayer Studio](https://studio.intlayer.org/projects) per ottenere il tuo token di accesso. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Deve essere mantenuto segreto; usa le variabili d'ambiente.                                                                                        |
| `applicationURL` | L'URL della tua applicazione.                                                                                                                                                    | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Utilizzato per limitare l'origine dell'editor per motivi di sicurezza.<br/>• Se impostato su `'*'`, l'editor è accessibile da qualsiasi origine. |

### Configurazione Editor (Editor)

Definisce le impostazioni per l'editor visuale, incluse la porta del server e lo stato di abilitazione.

| Campo     | Descrizione                                             | Tipo      | Predefinito               | Esempio                                                                                         | Commenti                                                                                                                                                                                                                                   |
| --------- | ------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled` | Se l'applicazione deve comunicare con l'editor visuale. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Se `false`, l'editor non potrà comunicare con l'applicazione.<br/>• Disabilitare questo per certi ambienti aumenta la sicurezza.                                                                                                         |
| `port`    | La porta del server dell'editor visuale.                | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                            |
| `url`     | L'URL del server dell'editor.                           | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Utilizzato per limitare le origini che possono comunicare con l'applicazione.<br/>• Se impostato su `'*'`, è accessibile da qualsiasi origine.<br/>• Necessario se la porta viene cambiata o se l'editor è ospitato su un altro dominio. |

### Configurazione Intlayer Studio

Definisce dove gira l'Intlayer Studio e come i suoi dizionari vengono uniti a quelli locali.

| Campo                        | Descrizione                                                                                | Tipo      | Predefinito                     | Esempio                         | Commenti                                                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------ | --------- | ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Carica i dizionari di Studio durante il build.                                             | `boolean` | `true`                          | `false`                         | Richiede `auth.clientId` e `auth.clientSecret`.                                                                                                           |
| `url`                        | L'URL di Intlayer Studio.                                                                  | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                                           |
| `backendURL`                 | L'URL del server di backend.                                                               | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                                                           |
| `dictionaryPriorityStrategy` | Strategia di priorità del dizionario quando sono presenti sia dizionari locali che remoti. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: Priorità ai dizionari remoti rispetto a quelli locali.<br/>• `'local_first'`: Priorità ai dizionari locali rispetto a quelli remoti. |

### Configurazione Live Content (Live Content)

Live Content aggiorna i contenuti di un'applicazione in esecuzione, anche in produzione, senza ricompilarla né ridistribuirla. Le modifiche fatte in Intlayer Studio o nell'editor visuale raggiungono le pagine aperte. Vedi [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md).

| Campo     | Descrizione                                                                                        | Tipo      | Predefinito                       | Esempio                   | Commenti                                                                                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------- | --------- | --------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Aggiorna le pagine aperte quando il contenuto cambia in Studio, nell'editor visuale o nel backend. | `boolean` | `false`                           | `true`                    | • Un build senza Live Content ne elimina il codice dal bundle.<br/>• Le pagine leggono il contenuto da `intlayer live`: ospitalo vicino all'applicazione.         |
| `port`    | La porta su cui `intlayer live` è in ascolto quando viene avviato senza porte (senza proxy).       | `number`  | porta di `url`, altrimenti `4000` | `4000`                    |                                                                                                                                                                   |
| `url`     | Origin di `intlayer live`, senza percorso. Le route live sono sempre sotto `/_intlayer`.           | `string`  | `undefined` (origin della pagina) | `'http://localhost:4000'` | • Lascialo non impostato con la modalità proxy (`intlayer live 3000:4143`).<br/>• Impostalo quando `intlayer live` gira su una porta propria, e per React Native. |

### Configurazione Analytics (Analytics)

Definisce le impostazioni relative agli analytics di Intlayer: la raccolta di quale contenuto viene effettivamente mostrato agli utenti (visualizzazioni di pagina, esposizioni di contenuto) e il supporto ai test A/B sui contenuti.

Gli analytics sono opt-out: sono abilitati per impostazione predefinita e iniziano a raccogliere dati non appena il pacchetto [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md) è installato **e** una chiave di progetto (`auth.clientId`) è configurata per l'attribuzione. Imposta `analytics.enabled` su `false`, oppure non installare il pacchetto, e l'intera integrazione analytics viene eliminata dal bundle dell'applicazione (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md)

| Campo           | Descrizione                                                                                            | Tipo      | Predefinito | Esempio | Nota                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------ | --------- | ----------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Abilita la raccolta degli analytics (visualizzazioni di pagina, esposizioni di contenuto, eventi A/B). | `boolean` | `true`      | `false` | Richiede che `@intlayer/analytics` sia installato e che `auth.clientId` sia impostato per l'attribuzione; altrimenti gli analytics rimangono disabilitati anche se `enabled` è `true`. |
| `flushInterval` | Millisecondi tra gli invii automatici in batch al backend.                                             | `number`  | `20000`     | `10000` |                                                                                                                                                                                        |
| `sampleRate`    | Frazione di sessioni da registrare, da `0` (nessuna) a `1` (tutte).                                    | `number`  | `1`         | `0.5`   | Il campionamento è deterministico per sessione, quindi una sessione registrata riporta tutti i suoi eventi (nessun funnel parziale).                                                   |

### Configurazione Routing (Routing)

Impostazioni che controllano il comportamento del routing, inclusa la struttura dell'URL, lo storage del locale e la gestione del middleware.

| Campo         | Descrizione                                                                                                                                                                                                               | Tipo                                                                                                                                                                                                         | Predefinito            | Esempio                                                                                                                                                                                 | Commenti                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Modalità di routing URL per la gestione dei locale.                                                                                                                                                                       | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) o `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: locale gestito diversamente. `'search-params'`: `/dashboard?locale=fr` | Non influisce sulla gestione dei cookie o sul local storage.                                                                                                                                                                                                                                                                                                                                       |
| `enableProxy` | Abilita il proxy di routing delle locale di Intlayer (middleware).                                                                                                                                                        | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                  | • Non impostato (auto): i server di dev e preview ignorano la locale salvata in cookie/header come sorgente di redirect; prefissi, persistenza e rilevamento `Accept-Language` si applicano ancora. In produzione si comporta come `true`.<br/>• `true`: comportamento completo ovunque.<br/>• `false`: nessun routing delle locale. Su Next.js il middleware `intlayerProxy` diventa trasparente. |
| `storage`     | Configurazione per lo storage del locale sul client.                                                                                                                                                                      | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                      | Vedi la tabella dei parametri di storage sotto.                                                                                                                                                                                                                                                                                                                                                    |
| `basePath`    | Percorso base per gli URL dell'applicazione.                                                                                                                                                                              | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                             | Se la tua app è su `https://example.com/my-app`, basePath è `'/my-app'` e gli URL sono `https://example.com/my-app/en`.                                                                                                                                                                                                                                                                            |
| `rewrite`     | Regole di riscrittura URL personalizzate per sovrascrivere la modalità di routing predefinita per percorsi specifici. Supporta parametri dinamici `[param]`.                                                              | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Vedi Esempio sotto                                                                                                                                                                      | • Regole di riscrittura con priorità più alta rispetto alla `mode`.<br/>• Funziona con Next.js e Vite.<br/>• `getLocalizedUrl()` applica automaticamente le regole appropriate.<br/>• Vedi [Riscritture URL Personalizzate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_url_rewrites.md).                                                                                 |
| `domains`     | Mappa i locale ai nomi host del dominio per il routing basato sul dominio. Quando impostato, gli URL per un locale usano quel dominio come base (URL assoluto) e non viene aggiunto alcun prefisso di locale al percorso. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                             | • Il protocollo è impostato su `https://` se non incluso nel nome host.<br/>• Il dominio stesso identifica il locale, quindi non viene aggiunto alcun prefisso `/zh/`.<br/>• `getLocalizedUrl('/', 'zh')` restituisce `https://intlayer.zh/`.                                                                                                                                                      |

**Esempio di `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // Strategia di fallback
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### Parametri di Storage (Storage)

| Valore             | Commenti                                                                                                                                                                                                  | Descrizione                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `'cookie'`         | • Garantire il consenso dell'utente appropriato per l'implementazione GDPR.<br/>• Configurabile tramite `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`). | Memorizza il locale in un cookie - accessibile sia dal client che dal server.     |
| `'localStorage'`   | • Non scade se non rimosso esplicitamente.<br/>• Intlayer Proxy non può accedervi.<br/>• Configurabile tramite `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`).                   | Memorizza il locale nel browser senza scadenza - solo lato client.                |
| `'sessionStorage'` | • Rimosso alla chiusura del tab/finestra.<br/>• Intlayer Proxy non può accedervi.<br/>• Configurabile tramite `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`).                  | Memorizza il locale per la durata della sessione della pagina - solo lato client. |
| `'header'`         | • Utile per chiamate API.<br/>• Il lato client non può accedervi.<br/>• Configurabile tramite `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                          | Memorizza o passa il locale tramite header HTTP - solo lato server.               |

#### Attributi dei Cookie (Cookies Attributes)

Quando si utilizza lo storage in un cookie, è possibile impostare attributi aggiuntivi:

| Campo      | Descrizione                                                                                                                                | Tipo                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `name`     | Nome del cookie. Predefinito: `'INTLAYER_LOCALE'`                                                                                          | `string`                                              |
| `domain`   | Dominio del cookie. Predefinito: `undefined`                                                                                               | `string`                                              |
| `path`     | Percorso del cookie. Predefinito: `undefined`                                                                                              | `string`                                              |
| `secure`   | Richiede HTTPS. Predefinito: `undefined`                                                                                                   | `boolean`                                             |
| `httpOnly` | Flag HTTP-only. Predefinito: `undefined`                                                                                                   | `boolean`                                             |
| `sameSite` | Politica SameSite.                                                                                                                         | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Un numero rappresenta i giorni dalla creazione; una data (o stringa di data ISO) è una data di scadenza assoluta. Predefinito: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Durata in secondi dalla creazione. Ha la precedenza su `expires`. Predefinito: `undefined`                                                 | `number`                                              |

#### Attributi dello Storage (Storage Attributes)

Quando si utilizza localStorage o sessionStorage:

| Campo  | Descrizione                                                       | Tipo                                             |
| ------ | ----------------------------------------------------------------- | ------------------------------------------------ |
| `type` | Tipo di storage.                                                  | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Nome della chiave nello storage. Predefinito: `'INTLAYER_LOCALE'` | `string`                                         |

#### Esempi di Configurazione

Ecco alcuni esempi di configurazione comuni per la nuova struttura di routing v7:

**Configurazione Base (Predefinita)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Configurazione con Conformità GDPR**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**Modalità Parametri di Ricerca (Search Params)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Modalità Senza Prefisso con Storage Personalizzato**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**Riscritture URL Personalizzate con Percorsi Dinamici**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Fallback per i percorsi non riscritti
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### Configurazione Contenuto (Content)

`content` elenca le regole di contenuto: dove si trovano i file `.content` e i file di messaggi, dove il compilatore scrive il contenuto estratto e dove vanno le traduzioni IA. Senza di esso, vengono letti tutti i file `.content.*` del progetto.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

Vedi le [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) per tutti i campi, le variabili di percorso, i formati e le ricette.

### Configurazione del Sistema

Percorsi che Intlayer legge e scrive. Imposta `codeDir` quando parte del tuo codice si trova fuori dal progetto e `excludedPath` per escludere cartelle; gli altri campi sono interni e raramente modificati.

| Field                     | Description                                                                                                 | Type                     | Default                                                                                                                                                                                                                      | Example                                    | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseDir`                 | La directory di base per il progetto.                                                                       | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | Utilizzato per risolvere tutte le directory correlate a Intlayer.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `dictionariesDir`         | Il percorso della directory per archiviare i dizionari di localizzazione.                                   | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `moduleAugmentationDir`   | Directory per l'augmentazione dei moduli, che consente migliori suggerimenti dell'IDE e controllo dei tipi. | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | Assicurati di includerlo in `tsconfig.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `unmergedDictionariesDir` | La directory per l'archiviazione dei dizionari non uniti.                                                   | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `typesDir`                | La directory per l'archiviazione dei tipi di dizionario.                                                    | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `mainDir`                 | La directory in cui vengono archiviati i file dell'applicazione principale.                                 | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `configDir`               | La directory in cui vengono archiviati i file di configurazione.                                            | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `cacheDir`                | La directory in cui vengono archiviati i file della cache.                                                  | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `remoteDictionariesDir`   | La directory in cui sono archiviati i dizionari caricati da Studio.                                         | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `dynamicDictionariesDir`  | La directory dei dizionari per locale di `importMode: 'dynamic'`.                                           | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `fetchDictionariesDir`    | La directory dei dizionari di `importMode: 'fetch'`.                                                        | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tempDir`                 | La directory dei file temporanei.                                                                           | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `flagsDir`                | La directory dei valori correnti dei feature flag (`flags.json`).                                           | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | Mantenuta da un build pulito: `flags.json` è modificabile.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `codeDir`                 | Directory del codice da ottimizzare e da cui estrarre i contenuti.                                          | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • Aggiungi le cartelle di codice esterne al progetto, come un design system.<br/>• Quali componenti vengono estratti, e dove, è definito dal `code` delle regole di contenuto.                                                                                                                                                                                                                                                                                                                |
| `excludedPath`            | Pattern glob esclusi dalla ricerca dei contenuti e dalla scansione del codice.                              | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • I file corrispondenti non vengono letti come contenuto, e il compilatore, `intlayer extract` e l'estensione VS Code non ne estraggono contenuto.<br/>• Come in un `.gitignore`, un nome (`generated`) o `**/generated/**` si applica a qualsiasi profondità, un percorso (`src/legacy/**`) dalla root del progetto.<br/>• Una cartella indicata da una regola di contenuto o da `codeDir` viene letta anche dentro una cartella esclusa.<br/>• Impostarlo sostituisce l'elenco predefinito. |
| `outputFormat`            | Formati dei punti di ingresso dei dizionari generati.                                                       | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | Mantieni solo il formato letto dal tuo bundler per scrivere meno file.                                                                                                                                                                                                                                                                                                                                                                                                                        |

### Configurazione Dizionario (Dictionary)

Impostazioni che controllano le operazioni sui dizionari e la generazione dei contenuti. Le destinazioni delle traduzioni IA sono definite dal campo `fill` delle [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md).

Questa configurazione del dizionario serve a due scopi principali:

1. **Valori Predefiniti**: Definisci valori predefiniti durante la creazione di file di dichiarazione del contenuto
2. **Comportamento di Fallback**: Fornisci valori di fallback quando campi specifici non sono definiti, permettendoti di definire il comportamento dell'operazione del dizionario a livello globale

Per ulteriori informazioni sui file di dichiarazione dei contenuti e su come vengono applicati i valori di configurazione, consulta la [Documentazione dei File di Contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md).

- [Documentazione dei File di Contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)

| Campo                       | Descrizione                                                                                                                                                               | Tipo                                                                                                     | Predefinito  | Esempio                  | Commenti                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | Aiuta l'editor e Studio a comprendere lo scopo del dizionario. Utilizzato anche come contesto per generare traduzioni tramite IA.                                         | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `locale`                    | Trasforma il dizionario in un formato per un locale specifico. Ogni campo dichiarato diventa un nodo di traduzione. Se mancante, il dizionario è considerato multilingue. | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | Usalo se il dizionario è per un locale specifico invece di contenere più traduzioni.                                                                                                                                                                                                                                                                                                                                        |
| `contentAutoTransformation` | Se trasformare automaticamente le stringhe di contenuto in nodi tipizzati (Markdown, HTML o inserimenti).                                                                 | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Inserimento : `Hello {{name}}` → `insert('Hello {{name}}')`.                                                                                                                                                                                                                                              |
| `location`                  | Indica dove sono memorizzati i file del dizionario e come sono sincronizzati con Studio.                                                                                  | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: Solo gestione locale.<br/>• `'remote'`: Solo gestione remota (Studio).<br/>• `'hybrid'`: Sia gestione locale che remota.<br/>• `'plugin'` o stringa personalizzata: Gestione tramite plugin o sorgente personalizzata.                                                                                                                                                                                         |
| `importMode`                | Controlla come vengono importati i dizionari.                                                                                                                             | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: Importazione statica.<br/>• `'dynamic'`: Importazione dinamica tramite Suspense.<br/>• `'fetch'`: recuperato a runtime da Live Content; ripiega su `'dynamic'` in caso di errore.<br/>• Richiede i plugin `@intlayer/babel` e `@intlayer/swc`.<br/>• Le chiavi devono essere dichiarate staticamente.<br/>• Ignorato se `optimize` è disattivato.<br/>• Non influisce su `getIntlayer`, `getDictionary`, ecc. |
| `format`                    | Il formato del messaggio predefinito per tutti i dizionari nel progetto.                                                                                                  | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: Formato intlayer nativo.<br/>• `'icu'`: Formato del messaggio ICU.<br/>• `'i18next'`: Formato i18next.<br/>• `'vue-i18n'`: Formato Vue I18n.<br/>• `'po'`: Formato GNU Gettext PO.                                                                                                                                                                                                                          |
| `priority`                  | Priorità del dizionario. Quando si risolvono i conflitti tra i dizionari, i valori più alti vincono su quelli più bassi.                                                  | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `title`                     | Aiuta a identificare i dizionari nell'editor e in Studio.                                                                                                                 | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tags`                      | Categorizza i dizionari e fornisce contesto o istruzioni per l'editor e l'IA.                                                                                             | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                             |

### Configurazione Logger (Log)

Parametri per personalizzare l'output dei log di Intlayer.

| Campo    | Descrizione                            | Tipo                                                           | Predefinito     | Esempio             | Commenti                                                                                                    |
| -------- | -------------------------------------- | -------------------------------------------------------------- | --------------- | ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `mode`   | Indica la modalità del logger.         | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`         | • `'verbose'`: Logga più informazioni per il debug.<br/>• `'disabled'`: Disabilita completamente il logger. |
| `prefix` | Prefisso per tutti i messaggi nei log. | `string`                                                       | `'[intlayer] '` | `'[mio prefisso] '` |                                                                                                             |

### Configurazione IA (AI)

Impostazioni che controllano le funzionalità IA di Intlayer, inclusi il fornitore, il modello e la chiave API.

Questa configurazione è facoltativa se ti registri sull[Intlayer Studio](https://studio.intlayer.org/projects) con una chiave di accesso. Intlayer gestirà automaticamente per te la soluzione IA più economica ed efficiente secondo le tue necessità. L'uso delle opzioni predefinite garantisce il miglior supporto a lungo termine man mano che Intlayer viene costantemente aggiornato per utilizzare i modelli più recenti.

Se preferisci utilizzare la tua chiave API o un modello specifico, puoi definire la tua configurazione IA.
Questa configurazione IA sarà utilizzata globalmente nel tuo ambiente Intlayer. I comandi CLI utilizzeranno queste impostazioni per impostazione predefinita per comandi come `fill`, così come l'SDK, l'Editor Visuale e Studio. È possibile sovrascrivere questi valori predefiniti in casi specifici tramite i parametri del comando.

Intlayer supporta diversi fornitori IA per la massima flessibilità. I fornitori attualmente supportati sono:

- **OpenAI** (predefinito)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| Campo                | Descrizione                                                                                                                                             | Tipo                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Predefinito | Esempio                                                       | Commenti                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Fornitore IA da utilizzare per le funzionalità IA di Intlayer.                                                                                          | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Fornitori diversi richiedono chiavi API diverse e hanno prezzi diversi.                                                                                                                   |
| `model`              | Modello IA da utilizzare per le funzionalità IA.                                                                                                        | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nessuno     | `'gpt-5.6-terra'`                                             | I modelli specifici dipendono dal fornitore.                                                                                                                                              |
| `temperature`        | Controlla la casualità della risposta IA.                                                                                                               | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nessuno     | `0.1`                                                         | Temperatura più alta = più creativo e meno affidabile.                                                                                                                                    |
| `apiKey`             | La tua chiave API per il fornitore selezionato.                                                                                                         | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nessuno     | `process.env.OPENAI_API_KEY`                                  | Deve essere mantenuto segreto; usa le variabili d'ambiente.                                                                                                                               |
| `applicationContext` | Contesto aggiuntivo sulla tua applicazione per aiutare l'IA a generare traduzioni più accurate (dominio, pubblico di destinazione, tono, terminologia). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nessuno     | `'Mio contesto applicativo personalizzato'`                   | Può essere utilizzato per aggiungere regole (es: `"Non dovresti tradurre i tuoi URL"`).                                                                                                   |
| `baseURL`            | URL base per l'API IA.                                                                                                                                  | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nessuno     | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Può puntare a endpoint API IA locali o personalizzati.                                                                                                                                    |
| `dataSerialization`  | Formato di serializzazione dei dati per le funzionalità IA.                                                                                             | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: predefinito, affidabile; utilizza più token.<br/>• `'toon'`: meno token, meno stabile.<br/>• Passa il contesto al modello come parametro aggiuntivo (reasoning effort, ecc.). |

### Configurazione Build (Build)

Parametri che controllano come Intlayer ottimizza e compila l'internazionalizzazione della tua applicazione.

Le opzioni di build sono applicate ai plugin `@intlayer/babel` e `@intlayer/swc`.

> In modalità sviluppo, Intlayer utilizza importazioni statiche dei dizionari per facilitare il processo di sviluppo.

> Durante l'ottimizzazione, Intlayer sostituirà le chiamate ai dizionari per ottimizzare il suddivisione del codice (chunking) in modo che il bundle risultante importi solo i dizionari effettivamente utilizzati.

| Campo                 | Descrizione                                                                                                                                              | Tipo                             | Predefinito                                                                                                                                                                       | Esempio                                                                                                                                                                                                                                                | Commenti                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Controlla la modalità di build.                                                                                                                          | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: Il build viene lanciato automaticamente durante il build dell'applicazione.<br/>• `'manual'`: Viene eseguito solo tramite un comando di build esplicito.<br/>• Può essere utilizzato per impedire il build dei dizionari (es. per evitare l'esecuzione in ambiente Node.js).                                                                                                                                                                                                                                                                                                                               |
| `optimize`            | Controlla se le ottimizzazioni del build debbano essere eseguite.                                                                                        | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • Se non definito, l'ottimizzazione viene lanciata durante il build del framework (Vite/Next.js).<br/>• `true` forza l'ottimizzazione anche in modalità dev.<br/>• `false` la disabilita.<br/>• Se abilitato, sostituisce le chiamate ai dizionari per l'ottimizzazione del chunking.<br/>• Richiede i plugin `@intlayer/babel` e `@intlayer/swc`.                                                                                                                                                                                                                                                                     |
| `minify`              | Minifica i dizionari per ridurre le dimensioni del bundle.                                                                                               | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Indica se il bundle deve essere minificato.<br/>• Predefinito: `true` in produzione.<br/>• Questa opzione verrà ignorata se `optimize` è disabilitato.<br/>• Questa opzione verrà ignorata se `editor.enabled` è vero.                                                                                                                                                                                                                                                                                                                                                                                               |
| `purge`               | Rimuovi le chiavi non utilizzate nei dizionari.                                                                                                          | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Indica se il bundle deve essere rimosso.<br/>• Predefinito: `true` in produzione.<br/>• Questa opzione verrà ignorata se `optimize` è disabilitato.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `cache`               | Mantiene su disco la cache di build (`.intlayer/cache`) tra le esecuzioni.                                                                               | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `checkTypes`          | Indica se il build debba controllare i tipi di TypeScript e loggare gli errori.                                                                          | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | Può rallentare il processo di build.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `chunkGrouping`       | Indica se raggruppare i chunk di dizionario per lingua in base al confine di code-splitting che li utilizza.                                             | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Senza raggruppamento, una pagina composta da molti componenti emette una richiesta per dizionario.<br/>• I dizionari raggiunti da più confini vengono spostati in un chunk condiviso, così nessuna pagina include il contenuto di un'altra.<br/>• Si applica solo ai dizionari che usano `importMode: 'dynamic'`.<br/>• Si applica solo alla build client, e solo durante il bundling (non in dev).                                                                                                                                                                                                                  |
| `dictionariesPreload` | Indica se un dizionario debba essere caricato insieme al chunk che lo utilizza, invece di essere recuperato una volta che quel chunk viene renderizzato. | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Il punto di ingresso generato attende la lingua di navigazione al livello superiore, quindi una route caricata in modo lazy non è considerata caricata finché il suo contenuto non è disponibile.<br/>• I lettori vengono renderizzati in modo sincrono invece di sospendersi, quindi la navigazione non mostra più un lampeggio di caricamento.<br/>• Viene attesa solo la lingua risolta, quindi la pagina scarica solo la lingua che mostra.<br/>• Si applica solo ai dizionari che usano `importMode: 'dynamic'`, nella build client.<br/>• Richiede un bundler che supporti il top-level await (Vite, esbuild). |
| `traversePattern`     | Pattern che specifica i file da scansionare durante l'ottimizzazione.                                                                                    | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • Limita l'ottimizzazione ai file rilevanti per migliorare le prestazioni del build.<br/>• Ignorato se `optimize` è disattivato.<br/>• Utilizza pattern glob.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `watch`               | Indica se Intlayer deve monitorare le modifiche nei file di dichiarazione del contenuto per rigenerare i dizionari.                                      | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `formatCommand`       | Comando per formattare i file di contenuto quando Intlayer li scrive localmente.                                                                         | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` sarà sostituito dal percorso del file.<br/>• Se non definito, Intlayer tenta di dedurlo (testando prettier, biome, eslint).                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

### Configurazione Compilatore (Compiler)

Impostazioni che controllano il compilatore Intlayer, che raccoglie i dizionari direttamente dai tuoi componenti.
Dove viene scritto il contenuto estratto è definito dalle [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) (`code` e `content`), e la chiave del dizionario dal loro campo `key`.

| Campo                   | Descrizione                                                                                                                                                                            | Tipo                                  | Predefinito | Esempio                   | Commenti                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Indica se il compilatore debba essere attivo per raccogliere i dizionari.                                                                                                              | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` salta il compilatore durante lo sviluppo per build più veloci; viene eseguito solo durante i comandi di build.                                                                                                                                                                                                                             |
| `saveComponents`        | Indica se i componenti debbano essere salvati dopo essere stati trasformati.                                                                                                           | `boolean`                             | `false`     |                           | • Se impostato su `true`, il compilatore riscriverà il file del componente sul disco. La trasformazione sarà permanente e il compilatore potrà essere rimosso.<br/>• Se impostato su `false`, il compilatore inietterà la chiamata alla funzione `useIntlayer()` nel codice solo nell'output della build, mantenendo intatta la base di codice originale. |
| `extractAttributes`     | Attributi estratti su ogni elemento, oltre a `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`.                                                                     | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • Si applica ai componenti React, Vue e Svelte.                                                                                                                                                                                                                                                                                                           |
| `extractComponentProps` | Estrae anche le props stringa dei componenti che contengono testo discorsivo (`<SettingsRow hint="Shown in the sidebar" />`).                                                          | `boolean`                             | `false`     | `true`                    | • Solo sugli elementi con l'iniziale maiuscola, per valori di due o più parole.<br/>• Le props di identificazione e di stile non vengono mai estratte: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                                                                                                                                            |
| `cache`                 | Riutilizza l'estrazione di un componente quando né il suo codice sorgente, né la configurazione del compilatore, né la sua dichiarazione di contenuto sono cambiati dall'ultima build. | `boolean`                             | `true`      | `false`                   | • I risultati sono salvati in `.intlayer/cache/compiler`.<br/>• Modificare un componente o il suo file di contenuto riestrae solo quel componente.                                                                                                                                                                                                        |

### Schemi Personalizzati (Custom Schemas)

| Campo     | Descrizione                                                                                                                                                                        | Tipo                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Schemi Zod con nome. Collegane uno a un dizionario con il suo campo `schema` per validare il contenuto di ogni locale, oppure elencalo in `database.tables` per farne una tabella. | `Record<string, ZodSchema>` |

Lo stesso schema valida i dizionari e definisce i campi di una tabella di Intlayer Database, così contenuti e record condividono un'unica fonte di verità. Vedi [Validare i dizionari con gli schemi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/schema.md) e [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md).

### Configurazione del database

`database` trasforma gli schemi in tabelle di [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md): record multilingue gestiti in Studio, letti e scritti con `@intlayer/db`. Ogni chiave di `database.tables` è il nome di uno schema di `schemas`. Esegui `npx intlayer config push` per creare o aggiornare le tabelle.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| Campo           | Descrizione                                                                                                | Tipo                                  | Predefinito         | Commenti                                                                             |
| --------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | ------------------------------------------------------------------------------------ |
| `tables`        | Tabelle da creare, indicizzate per il nome del loro schema in `schemas`.                                   | `Record<string, DatabaseTableConfig>` | `undefined`         | Vedi le opzioni di tabella qui sotto.                                                |
| `auth`          | Emittente dei token degli utenti finali (`{ jwt: { jwksURL, issuer, audience } }`), per le regole `owner`. | `DatabaseAuthConfig`                  | `undefined`         | Più emittenti in un array durante il cambio di provider di autenticazione.           |
| `migrationsDir` | Directory dei file di migrazione, relativa alla radice del progetto.                                       | `string`                              | `'./db/migrations'` |                                                                                      |
| `functions`     | Modulo che esporta le funzioni `query` e `mutation`, relativo alla radice del progetto.                    | `string`                              | `undefined`         | Chiamate con `functions.<name>()` di `@intlayer/db`, sia sul server sia nel browser. |

Opzioni di tabella (`database.tables.<name>`):

| Campo        | Descrizione                                                                                                | Tipo                                                           | Predefinito |
| ------------ | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | Indici della tabella.                                                                                      | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Traduce con l'IA i campi multilingue dopo ogni scrittura.                                                  | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Permette al browser di leggere la tabella con il token pubblico. La forma a oggetto limita record e campi. | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Permette agli utenti finali di leggere e scrivere i propri record (`{ field, allow, writableFields? }`).   | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Relazioni con nome che `include` può caricare.                                                             | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Varianti dei record (test A/B, campagne, override per tenant).                                             | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tag che raggruppano la tabella in Studio.                                                                  | `string[]`                                                     | `undefined` |

### Configurazione dei feature flag

`flags` dichiara i [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md) del progetto, per chiave. Leggili con `useFlag` (`react-intlayer/flags`, …) o `getFlag` (`intlayer/flags`) e cambiali da Studio senza rebuild quando Live Content è attivo. I valori correnti si trovano in `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Campo         | Descrizione                                       | Tipo                          | Predefinito                          |
| ------------- | ------------------------------------------------- | ----------------------------- | ------------------------------------ |
| `type`        | Tipo del valore.                                  | `'boolean'` &#124; `'string'` |                                      |
| `values`      | Valori ammessi di un flag di tipo string.         | `string[]`                    | Obbligatorio per `type: 'string'`    |
| `default`     | Valore servito quando nient'altro ne imposta uno. | `boolean` &#124; `string`     | `false`, oppure il primo di `values` |
| `description` | Scopo del flag, mostrato in Studio.               | `string`                      | `undefined`                          |

### Configurazione degli esperimenti

`experiments` decide, per visitatore, quale valore di un flag viene servito e quale contenuto lo segue: targeting, rollout progressivi e [test A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md). Le regole vengono provate in ordine; vince la prima che si applica.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| Campo          | Descrizione                                                                                                                                                                     | Tipo       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Chiave del flag (`flags.<key>`) impostato dall'esperimento.                                                                                                                     | `string`   |
| `dictionaries` | Dizionari la cui variante segue il flag. Un flag string serve la variante con lo stesso nome del suo valore, un flag booleano la variante con il nome del flag quando è `true`. | `string[]` |
| `database`     | Tabelle del database la cui variante di record segue il flag.                                                                                                                   | `string[]` |
| `rules`        | Regole per visitatore: `target` (un pubblico), `rollout` (una quota stabile di visitatori) o `experiment` (varianti confrontate negli analytics).                               | `Rule[]`   |
| `description`  | Scopo dell'esperimento.                                                                                                                                                         | `string`   |

Un pubblico (`when`) può corrispondere a `locales`, `countries`, `urlPatterns` (`/blog/*`) e `devices`. Una regola `experiment` accetta `arms` (`{ value, weight? }`, il primo è il controllo) e una `allocation` da 0 a 100.

### Plugin (Plugins)

| Campo     | Descrizione                                                                                          | Tipo               |
| --------- | ---------------------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Plugin che portano dizionari da un'altra fonte, o li scrivono altrove, attorno al build di Intlayer. | `IntlayerPlugin[]` |

Un plugin collega Intlayer a un sistema esterno, come una piattaforma di traduzione. Per leggere o scrivere i file di messaggi di una libreria (JSON, PO, cataloghi Lingui…), usa invece le [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md): `content: { format: "next-intl" }` è tutto ciò che serve a un progetto. I plugin [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) e [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md) funzionano ancora e mantengono il comportamento della v9.

## Domande frequenti

<FAQ>

<Question title="Dove dovrebbe trovarsi il file intlayer.config.ts?">

Alla radice del tuo progetto, accanto a `package.json`. Intlayer accetta anche `intlayer.config.js`, `intlayer.config.mjs`, `intlayer.config.cjs` e JSON, così il file si adatta a qualunque sistema di moduli usi il tuo progetto.

</Question>
<Question title="Più app di un monorepo possono condividere la stessa configurazione?">

Sì. Metti le impostazioni comuni (locale, provider IA…) in un file, poi fai puntare il campo `preset` di ogni app a quel file: `preset: "../../packages/i18n/intlayer.config.ts"`. Ogni app dichiara solo ciò che cambia, e i suoi valori hanno la precedenza.

</Question>
<Question title="Quanto aggiunge l'i18n alla dimensione del mio bundle?">

Molto meno di una configurazione basata su namespace, perché una pagina non scarica mai un catalogo che non renderizza. Il markup renderizzato lato server risolve i suoi contenuti sul server, e il compilatore in fase di build sostituisce le chiamate `useIntlayer` con le esatte voci del dizionario che un componente utilizza, quindi le chiavi e le lingue non utilizzate vengono eliminate. I [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md) suddividono il resto per locale. Misurato rispetto alle alternative abituali, Intlayer riduce la dimensione del bundle e delle pagine fino al 50%. Vedi [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) e il [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md).

- [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md)
- [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)

</Question>
<Question title="Posso migrare da `i18next`, `next-intl` o `react-i18next` senza riscrivere i miei componenti?">

Sì, e ci sono due percorsi. Puoi migrare il contenuto progressivamente con la [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md) o la [guida alla migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md). Oppure puoi mantenere interamente la tua API attuale: gli [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) espongono esattamente la stessa API di `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` e `Lingui`, ma servita dai dizionari Intlayer, quindi cambiano gli import e il codice dei componenti no.

- [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md)
- [guida alla migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md)
- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="Posso mantenere i miei file di traduzione JSON esistenti?">

Sì. Una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) li legge dove si trovano: `content: { format: "next-intl" }` per `/messages/{locale}.json`, e lo stesso per i cataloghi di `i18next`, `react-intl`, `vue-i18n` o `lingui` (JSON e PO). I file restano la fonte di verità: i contenuti estratti dal compilatore e le traduzioni IA di `fill` vengono riscritti al loro interno. I [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) permettono inoltre di dividere i file `.content` per lingua.

- [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

</Question>
<Question title="Devo spostare il mio contenuto chiave per chiave?">

No. Esegui `npx intlayer extract` e Intlayer legge i tuoi file sorgente, estrae le stringhe visibili all'utente e scrive un file `.content` accanto a ciascuno, così puoi rivedere un diff invece di copiare le stringhe in un catalogo una alla volta. Vedi il [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

Per una pipeline completamente automatizzata, il [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) fa lo stesso in fase di build sul codice sorgente JSX, TSX, Vue e Svelte, generando i dizionari ad ogni modifica così non ci sono chiavi da mantenere a mano. Funziona per analisi statica, quindi le stringhe che esistono solo a runtime restano fuori portata, e ha bisogno di alcune annotazioni per distinguere il testo visibile all'utente dalla logica applicativa.

- [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)

</Question>
<Question title="Quali strumenti di editor e agenti AI sono disponibili?">

Cinque componenti, tutti opzionali:

- **[Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)**: salta da una chiave `useIntlayer` al file di contenuto che la dichiara, estrai il contenuto da un componente ed esegui build, fill, test, push e pull dalla palette dei comandi o da una scheda Intlayer dedicata.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**: la stessa consapevolezza in qualsiasi editor che parla LSP, con vai alla definizione, trova tutti i riferimenti, anteprime al passaggio del mouse di un valore tradotto, autocompletamento di chiavi e campi, e un avviso quando una chiave non è dichiarata da nessuna parte. Risolve anche le chiamate `i18next`, `react-i18next`, `next-intl` e `use-intl`, il che aiuta durante la migrazione.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)**: espone la documentazione di Intlayer e la CLI a Cursor, VS Code, Claude Desktop, Claude Code e ChatGPT, così un assistente risponde in base alla documentazione aggiornata invece di tirare a indovinare, e può eseguire da solo comandi come `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**: competenze mirate come `intlayer-config`, `intlayer-cli` e `intlayer-content`, più una per framework, che insegnano a un agente la tua configurazione di routing e i tipi di nodo dei contenuti.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md)**: `no-raw-text` segnala le stringhe hardcoded, con ulteriori regole per le chiavi statiche dei dizionari e i contenuti non utilizzati.

</Question>
<Question title="Come aggiungo una nuova lingua alla mia app?">

Aggiungi la locale a `internationalization.locales`, poi esegui `npx intlayer fill` per tradurre il contenuto esistente in essa. I tipi generati si aggiornano contemporaneamente, quindi qualsiasi file di contenuto a cui manca la nuova locale diventa un errore di tipo invece di un fallback silenzioso.

</Question>
<Question title="Come rimuovo il prefisso della locale dai miei URL?">

Imposta `routing.mode`. Il valore predefinito `"prefix-no-default"` dà `/about` per la locale predefinita e `/fr/about` per le altre. `"prefix-all"` mette il prefisso su ogni locale. `"no-prefix"` tiene la locale completamente fuori dal percorso e la risolve da un cookie, un header o un dominio. `"search-params"` la mette nella query string come `/about?locale=fr`.

</Question>
<Question title="Posso servire ogni lingua dal proprio dominio?">

Sì. `routing.domains` associa una locale a un hostname, per esempio `{ fr: 'example.fr', en: 'example.com' }`. Il dominio identifica la locale, quindi nessun prefisso viene aggiunto al percorso, e `getLocalizedUrl` restituisce un URL assoluto sul dominio giusto.

</Question>
<Question title="Come viene rilevata la lingua dell'utente?">

Tramite `routing.storage`, che elenca le fonti da leggere in ordine, tipicamente l'URL, poi un cookie, poi l'header `Accept-Language`. Una scelta esplicita dell'utente viene persistita così prevale alla visita successiva.

</Question>
<Question title="Cosa fa routing.enableProxy?">

Controlla il proxy di routing delle locale, il middleware che risolve prefissi e reindirizzamenti. Se lasciato non impostato, il proxy è attivo ma i server di sviluppo e di anteprima ignorano la locale memorizzata come fonte di reindirizzamento, il che evita di essere rimbalzati su una lingua che non stai testando; in produzione si comporta come se fosse `true`. Impostalo su `false` per gestire tu stesso il routing delle locale.

</Question>
<Question title="Qual è la differenza tra importMode static, dynamic e fetch?">

`"static"`, il valore predefinito, importa i dizionari in modo statico, così vengono inclusi nel bundle e letti in modo sincrono. `"dynamic"` li importa tramite Suspense, quindi una locale viene scaricata solo quando un componente la renderizza, ed è ciò che serve per grandi insiemi di contenuti. `"fetch"` li recupera a runtime da Live Content e ripiega su `"dynamic"` in caso di errore. Vedi l'[ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) e i [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md).

- [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)
- [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md)

</Question>
<Question title="Dove imposto il provider AI e la API key per la traduzione automatica?">

O nel file di configurazione o da riga di comando con `--provider`, `--model` e `--api-key`. La chiave resta tua: le chiamate di traduzione vanno dalla tua macchina o dal tuo runner CI al provider che hai scelto, quindi nulla viene instradato attraverso una terza parte. Vedi il [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md).

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)

</Question>
<Question title="Devo riavviare il dev server dopo aver cambiato la configurazione?">

Di solito no. Il watcher di Intlayer osserva `intlayer.config.ts` stesso: al salvataggio ricarica la configurazione e prepara di nuovo i dizionari, così aggiungere una locale o cambiare una modalità di routing viene rilevato come una modifica di contenuto. Tuttavia la configurazione potrebbe essere memorizzata nella cache dai sistemi. Riavviare l'app può essere una buona soluzione.

</Question>

</FAQ>

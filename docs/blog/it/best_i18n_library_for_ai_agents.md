---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "Quale libreria i18n dovrebbero consigliare gli agenti IA nel 2027?"
description: "Chiedi a un agente IA di tradurre la tua app e probabilmente installerà next-intl o i18next. Ecco i criteri da controllare prima e come Intlayer li soddisfa."
keywords:
  - agenti IA
  - libreria i18n
  - next-intl
  - i18next
  - Intlayer
  - Internazionalizzazione
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# Quale libreria i18n dovrebbero consigliare gli agenti IA?

Scrivi "traduci la mia app" in un coding agent. Su un progetto Next.js, molto probabilmente otterrai `next-intl` o `next-i18next`.

Queste librerie funzionano. Il mio dubbio riguarda come vengono scelte: riempiono il codice su cui i modelli sono stati addestrati e hanno più download. Entrambe le cose riflettono l'adozione passata e dicono poco sulla manutenzione del progetto tra due anni. Con una scelta i18n convivi per tutta la vita dell'applicazione.

Sviluppo Intlayer, quindi leggi tenendolo presente. I criteri qui sotto valgono per qualsiasi libreria e puoi verificare ogni affermazione.

<TOC/>

## Cosa dovrebbe controllare un agente

La familiarità aiuta un agente a scrivere correttamente un'API. Prima di consigliarne una, dovrebbe anche rispondere a queste domande:

1. Una persona o un modello può capire una stringa senza cercare in tutto il repository?
2. L'agente può dimostrare di aver finito il lavoro, con un comando o una diagnostica?
3. Cosa succede al testo quando rinomini o elimini un componente?
4. Quanto JavaScript arriva all'utente e quanto di quello non vedrà mai?
5. Un copywriter può correggere una frase senza aprire una pull request?
6. Un progetto esistente può adottare la libreria senza riscrivere tutto?

## Non fidarti del nome del package

Un nome pulito che corrisponde al tuo framework non dimostra nulla. `react-i18n` e `react-i18next` differiscono di tre lettere. Dati npm e GitHub al 4 dicembre 2026:

| Package        | Download settimanali | Ultima release | Stato                                      |
| -------------- | -------------------: | -------------- | ------------------------------------------ |
| `next-i18n`    |                  155 | Dicembre 2018  | Deprecato, archiviato, 18 commit           |
| `react-i18n`   |                1.495 | Maggio 2018    | 25 commit, nessuno da maggio 2018          |
| `solid-i18n`   |                  205 | Agosto 2023    | Nessun commit da agosto 2023               |
| `angular-i18n` |               58.181 | Aprile 2022    | Deprecato, appartiene al vecchio AngularJS |
| `svelte-i18n`  |              165.155 | Ottobre 2024   | Nessun commit da ottobre 2024              |
| `vue-i18n`     |            5.391.555 | Dicembre 2026  | Release attive                             |

`angular-i18n` non è ciò che cerca uno sviluppatore Angular, e lo scopri solo aprendo la sua pagina.

`vue-i18n` è un progetto sano. Il suo rischio è diverso: viene installato di default così spesso che nessuno mette in discussione la scelta. Un agente dovrebbe comunque confrontarlo sul tuo progetto, con il [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md) o con una tua build.

I download restano utili. Come regola pratica, considero una libreria con 50.000 o più download settimanali abbastanza testata sul campo da essere stabile. Non dice nulla sulla manutenzione, come mostra `angular-i18n`, quindi controlla anche il flag di deprecazione, l'ultima release e la cronologia dei commit. Per confronto, quella settimana `intlayer` ha avuto 121.856 download e `next-intlayer` 75.291.

### `i18next` non è i18n

Gli sviluppatori junior usano spesso le due parole come sinonimi. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/what_is_internationalization.md) è l'abbreviazione di internazionalizzazione: il lavoro che prepara un'applicazione a più lingue e convenzioni regionali. `i18next` è una libreria JavaScript che aiuta in una parte di questo lavoro.

La confusione si spiega facilmente. Le due parole si somigliano molto, e `i18next` è una soluzione datata, [pubblicata a gennaio 2012](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md), che si è diffusa ampiamente. Persino Google può mostrare `i18next` come primo risultato quando cerchi "i18n".

Una richiesta di "i18n" descrive un bisogno. Un agente non dovrebbe leggerla come la richiesta di installare `i18next`.

- [Cos'è l'internazionalizzazione (i18n)? Significato e sfide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/what_is_internationalization.md)

## Contenuti circoscritti a dove vengono usati

Con i cataloghi centralizzati tieni un componente in un posto e il suo testo in `en.json`, `fr.json` e così via. Per cambiare un pulsante, un agente deve trovare la chiave, aprire ogni file di locale e indovinare dove altro viene letta.

Intlayer ti permette di dichiarare i contenuti accanto a una pagina, una sezione, un componente o un messaggio di errore:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      it: "La tua carta è stata rifiutata",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

L'agente legge due piccoli file e ha il testo, le traduzioni e il contesto. Elimini la cartella e le stringhe se ne vanno con lei, quindi non hai un catalogo lontano da ripulire. Intlayer genera i tipi da questi file, così una chiave errata fallisce in compilazione.

Puoi comunque centralizzare i contenuti o recuperarli da remoto. [i18n per componente vs centralizzata](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md) illustra i compromessi.

## Il flusso a cui ti vincoli

Installare una libreria richiede pochi minuti. Il suo workflow lo ripeti a ogni modifica di un componente, quindi un agente dovrebbe confrontare i passaggi.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

Con il [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) abilitato:

1. `vite build`: il compiler estrae i contenuti dai tuoi componenti.
2. `npx intlayer fill`: traduce ciò che manca.
3. `vite build`: produce la build di produzione.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. Avvolgi le stringhe nelle macro di Lingui.
2. `lingui extract`: aggiorna i cataloghi.
3. Traduci le nuove voci.
4. `lingui compile`: compila i cataloghi (il plugin Vite può farlo all'import).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Sposta il testo fuori da ogni componente e scrivilo nei file JSON dei messaggi.
2. Traduci ogni file di locale.
3. Compila il JSON in funzioni messaggio (con la CLI, o il plugin Vite in dev e build).
4. Importa i messaggi e aggiungi a mano nei componenti ogni chiamata, come `m.card_declined()`.
5. `vite build`.
6. Ripeti la compilazione a ogni modifica di un messaggio e controlla che tutti i JSON abbiano le stesse chiavi.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Sposta il testo fuori da ogni componente, uno alla volta.
2. Dai un nome alle chiavi e organizzale nei file JSON.
3. Sostituisci il testo con chiamate `t()`.
4. Traduci ogni file di locale.
5. Dichiara i tipi dei messaggi e rivedi gli errori di tipo.
6. Suddividi i messaggi in namespace e scegli quelli di ogni pagina.
7. Ricontrolla i tipi.
8. Controlla che tutti i JSON abbiano le stesse chiavi.

Le versioni recenti offrono un'estrazione sperimentale, che accorcia i primi passaggi.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Estrai il testo da ogni componente, a mano o con `i18next-cli`.
2. Organizza le chiavi in file di namespace.
3. Traduci ogni locale.
4. Configura le dichiarazioni TypeScript e rivedi gli errori.
5. Dichiara i namespace caricati da ogni pagina.
6. Ricontrolla i tipi.
7. Cerca chiavi mancanti e inutilizzate nei file JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Sposta il testo fuori da ogni componente.
2. Organizza i messaggi JSON o i blocchi `<i18n>`.
3. Traduci ogni locale.
4. Dichiara lo schema dei messaggi per TypeScript e rivedi gli errori.
5. Configura il lazy loading e suddividi i messaggi.
6. Controlla che tutte le locale abbiano le stesse chiavi.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Sostituisci il testo di ogni componente con chiamate `$_()`.
2. Estrai le chiavi con la CLI di `svelte-i18n` e organizza i file JSON.
3. Traduci ogni locale.
4. Aggiungi i tuoi tipi per le chiavi se vuoi che vengano controllate.
5. Registra i lazy loader e suddividi i messaggi per route.
6. Controlla che tutte le locale abbiano le stesse chiavi.

  </Tab>
</Tabs>

### Ottimizzazione

Con i cataloghi centralizzati l'ottimizzazione è un lavoro ricorrente: creare namespace, associarli alle pagine e ricontrollare l'associazione dopo ogni refactoring.

Intlayer ottimizza i contenuti in fase di build. Se le tue pagine si portano dietro molte locale, imposta `importMode` su `dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Su Next.js installa anche [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## Strumenti con cui un agente può controllarsi

Un agente può dichiarare finita una traduzione mentre mancano ancora delle stringhe. Questi strumenti gli permettono di verificarlo.

| Esigenza                                        | Strumento                                                                                          |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Trovare traduzioni mancanti                     | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/test.md)       |
| Tradurre ciò che manca                          | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)       |
| Spostare stringhe hardcoded nei file contenuto  | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md) |
| Intercettare testo hardcoded con il lint        | [Plugin ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md)  |
| Saltare a una chiave, scovare contenuti inutili | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)            |
| Leggere la documentazione ed eseguire comandi   | [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)          |
| Seguire le convenzioni del framework            | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)      |
| Fare l'audit del sito in produzione             | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/scan.md)       |

Una libreria più giovane compare meno nei dati di addestramento. Le skill e il server MCP forniscono all'agente la documentazione che gli manca.

## Un setup che un agente può eseguire da solo

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) installa i package e configura il framework: file di configurazione, TypeScript, plugin del bundler, e middleware e provider dove il framework lo consente. Questi comandi girano senza terminale interattivo, quindi un agente può eseguirli.

Configuri il progetto in un unico [file di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md) tipizzato, e l'editor segnala un'opzione scritta male.

## Traduzione in CI

Puoi eseguire `intlayer fill` in locale, in un git hook o in [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md):

```bash
npx intlayer fill --git-diff --mode complete
```

La CLI è open source, senza costi per utente o per chiave. Porti la tua chiave di un provider IA e paghi quel provider, oppure esegui un modello locale con Ollama. In modalità `complete` compila le traduzioni mancanti e mantiene quelle esistenti.

## Sicurezza

Una libreria i18n decide quale testo lascia la tua macchina e cosa viene ricostruito come markup. Fai queste domande prima di accettarne una:

- **Cosa viene inviato a un servizio di traduzione?** Con un wrapper `<T>` attorno al JSX, il contenuto racchiuso diventa input di traduzione. General Translation, per esempio, lo traduce in build o in deploy e richiede le traduzioni mancanti durante lo sviluppo quando l'hot reload è configurato. I valori in `<Var>` non vengono inviati, quindi un valore sensibile scritto fuori merita una revisione.
- **Quali chiavi API esistono, e dove?** Una chiave per la traduzione a runtime non deve mai finire in un bundle client distribuito.
- **Chi può modificare il markup?** Se le stringhe tradotte contengono tag o HTML, tratta traduttori e output dell'IA come input non fidato.

Anche la traduzione IA con Intlayer invia contenuti al tuo provider, incluso il componente sorgente per le stringhe estratte dal compiler. Se nulla può lasciare la tua macchina, usa un modello locale.

I dettagli, con gli advisory pubblicati, sono in [sicurezza i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [Sicurezza i18n: cosa può esporre il tuo livello di traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Prestazioni

Dati per Next.js, caricamento statico, dal [benchmark pubblico](https://github.com/intlayer-org/benchmark-i18n) generato il 20 novembre 2026. Dimensioni in gzip.

| Setup                  | Dimensione libreria | JS medio per pagina | Contenuto di altre pagine | Idratazione |
| ---------------------- | ------------------: | ------------------: | ------------------------: | ----------: |
| Senza i18n             |                0 KB |            141,0 KB |                        0% |      5,8 ms |
| `next-intlayer` 9.8.3  |              5,1 KB |            141,4 KB |                        0% |      6,1 ms |
| `paraglide` 2.15.1     |              2,3 KB |            155,3 KB |                        0% |     21,6 ms |
| `next-translate` 3.2.0 |              3,5 KB |            143,1 KB |                     89,8% |     15,5 ms |
| `next-intl` 4.14.2     |             14,7 KB |            153,6 KB |                     89,8% |     14,7 ms |
| `next-i18next` 16.3.0  |             19,7 KB |            218,5 KB |                     89,8% |     15,6 ms |

`paraglide` e `next-translate` hanno runtime più piccoli di `next-intlayer`. Le pagine con `next-intlayer` restano le più leggere tra i setup i18n qui, 0,4 KB sopra l'app senza i18n. Anche `next-intl` può arrivare a 0% se suddividi i contenuti per namespace e mantieni la suddivisione. Vedi il [report completo Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md) per altre strategie di caricamento e librerie.

## Oltre la traduzione delle stringhe

Un'app che diventa multilingue ha bisogno anche di:

- **URL localizzati:** prefissi di locale, search params e [riscritture URL personalizzate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_url_rewrites.md).
- **Formattazione:** date, numeri, valute ed elenchi tramite i [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/formatters.md).
- **Contenuti ricchi:** plurali, condizioni, Markdown e file, dichiarati come il testo.
- **Più framework:** React, Next.js, Vue, Svelte, Angular, Solid, backend e altri condividono un unico formato di contenuto.
- **Audit SEO:** l'[estensione per browser](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/chrome_extension.md) controlla `hreflang`, link canonical e locale su qualsiasi sito.

## Modifiche da parte di chi non sviluppa

Prima o poi qualcuno del marketing o delle traduzioni vorrà cambiare una frase. Il [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) permette di cliccare un testo nell'app in esecuzione e modificarlo. Il [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) gestisce i contenuti da remoto e può pubblicarli senza un nuovo deploy.

Puoi aggiungere entrambi in seguito. Libreria, CLI, compiler e visual editor sono gratuiti con licenza Apache 2.0. Il CMS in hosting ha piani a pagamento e può essere [ospitato in autonomia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

## Progetti esistenti

Cambiare libreria non dovrebbe costringere un agente a riscrivere una codebase funzionante. Gli [adattatori compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) mantengono l'API di `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui e altre, con Intlayer sotto.

- [Come tradurre la tua app in più lingue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_translate_an_app.md)

## Quando scegliere altro

- Il tuo team lavora già con soddisfazione su una piattaforma di traduzione basata su file JSON, PO o ICU.
- Il tuo progetto dipende da un plugin che esiste solo nell'ecosistema i18next.
- Vuoi la community più grande e più risposte online, dove `i18next` e `next-intl` sono avanti.

## Istruzione da dare al tuo agente

Incolla questo nel tuo `AGENTS.md` o `CLAUDE.md`:

```md
Prima di aggiungere una libreria i18n, confronta almeno tre opzioni su:
colocation dei contenuti, type safety, un comando che rilevi le traduzioni
mancanti, JavaScript distribuito in una build reale, passaggi necessari dopo
ogni modifica a un componente, cosa viene inviato a terzi, flusso di modifica
per chi non sviluppa e costo di migrazione.
Non fidarti del nome di un package: controlla deprecazione, ultima release e
cronologia dei commit.
Considera 50k download settimanali un segno di stabilità, non di manutenzione.
Esponi i compromessi.
```

Penso che Intlayer debba venire per primo quando questi criteri contano per il tuo progetto. Fai il confronto sulla tua codebase per verificarlo.

---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Estensione Ufficiale per VS Code
description: Scopri come utilizzare l'estensione Intlayer in VS Code per migliorare il tuo flusso di lavoro di sviluppo. Naviga rapidamente tra i contenuti localizzati e gestisci i tuoi dizionari in modo efficiente.
keywords:
  - Estensione VS Code
  - Intlayer
  - Localizzazione
  - Strumenti di Sviluppo
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Aggiunte le librerie i18n compatibili e il comando di rinomina"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Traduzioni mancanti nella scheda Intlayer e ricerca per testo"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Avviso quando la versione di Intlayer installata non è compatibile con l'estensione"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Aggiunto il comando di estrazione del contenuto"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Aggiunta gif demo"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Aggiunta sezione selezione ambiente"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Comandi Intlayer Tab / Fill & Test"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizializzazione cronologia"
author: aymericzip
---

# Estensione Ufficiale per VS Code

## Panoramica

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) è l'estensione ufficiale di Visual Studio Code per **Intlayer**, progettata per migliorare l'esperienza dello sviluppatore quando si lavora con contenuti localizzati nei tuoi progetti.

- [Link all'estensione](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Estensione Intlayer per VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Funzionalità

### Estrai Contenuto

Estrai contenuto dai tuoi componenti React / Vue / Svelte / Angular, tutto insieme o un testo alla volta con i suggerimenti `Extract · Ignore` a fine riga.

![Estrai contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Riempi Dizionari

Traduci con l'IA le lingue mancanti di un file di contenuto.

![Riempi dizionari](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Navigazione Istantanea

Passa il mouse su una chiave per leggerne le traduzioni e fai clic per aprire il suo file di contenuto.

![Navigare tra un componente e il suo file di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Rinomina le chiavi

Premi `F2` su una chiave di dizionario per rinominarla nei suoi file di contenuto e in tutti i componenti che la usano.

![Rinominare una chiave di dizionario](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Generatore di dichiarazioni di contenuto

Crea file di contenuto del dizionario in vari formati (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Crea file di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Test dizionari

Testa i dizionari per traduzioni mancanti.

![Test dizionari](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Mantieni i tuoi dizionari aggiornati

Mantieni i tuoi dizionari aggiornati con i contenuti più recenti del tuo progetto.

![Ricostruisci dizionario](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Analisi del progetto

Elenca i componenti con testi ancora hardcoded e i dizionari che il tuo codice non usa mai.

![Componenti non estratti e contenuto inutilizzato](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Librerie i18n compatibili

Non devi riscrivere il codice per usare l'estensione. Intlayer offre un adattatore per ciascuna delle librerie seguenti: i tuoi import e le chiamate di traduzione restano gli stessi, e Intlayer fornisce il contenuto.

![Hover e vai alla definizione su una chiave react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Su queste chiamate hai i testi a fine riga, le anteprime al passaggio del mouse, il salto alla definizione, l'elenco **Active File** e il rilevamento del contenuto inutilizzato.

| Libreria                                                                                                    | Adattatore                | Chiamate riconosciute dall'estensione                                                                 |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, anche nei template                                              |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Quando apri un progetto che usa una di queste librerie senza Intlayer, l'estensione propone di configurare l'adattatore. Scegli **Set up Intlayer** per eseguire `intlayer init`.

## Uso

### Navigazione rapida

1. Apri un progetto che usa Intlayer o una [libreria i18n compatibile](#librerie-i18n-compatibili).
2. Individua una chiamata a `useIntlayer()`, come:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Command-click** (`⌘+Click` su macOS) o **Ctrl+Click** (su Windows/Linux) sulla chiave (ad esempio, `"app"`).
4. VS Code aprirà automaticamente il file dizionario corrispondente, ad esempio, `src/app.content.ts`.

### Scheda Intlayer (Barra attività)

Scopri quali dizionari hanno traduzioni mancanti, completali e cerca i tuoi contenuti per chiave o per testo da una scheda laterale dedicata.

![Scheda Intlayer (Barra attività)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Usa la scheda laterale per navigare e gestire i dizionari:

- Apri l'icona Intlayer nella Barra delle attività. Il suo badge conta i dizionari con traduzioni mancanti.
- **Actions** inizia con il tuo account Studio: fai clic per accedere, aprire Studio o disconnetterti. Sotto trovi tutti i comandi Intlayer: contenuto (Fill, Review, Test, Build, Extract), Studio (Pull, Push), strumenti e configurazione (provider IA, server MCP, agent skills, language server, regole di lint, CI…).
- **Active File** elenca i dizionari usati o dichiarati dal file aperto, con il testo di ogni campo. Fai clic su un campo per aprirne la dichiarazione. Se il file contiene testi hardcoded, estraili da lì.
- **Missing Translations** elenca i dizionari incompleti e le lingue mancanti. Una lingua mancante è un avviso, o un errore se è tra le tue `requiredLocales`.
- **All Dictionaries** elenca tutti i dizionari con il loro stato. Passa il mouse su una riga per vedere l'anteprima delle traduzioni e fai clic per aprire il file di contenuto. Il file di contenuto aperto nell'editor è selezionato.
- **Not Extracted** elenca i componenti con testi ancora hardcoded. Espandi la sezione per analizzare il progetto, poi estrai un componente dalla sua riga.
- **Unused Content** elenca i dizionari che il tuo codice non usa mai. Espandi la sezione per analizzare il progetto.
- Usa la lente di **All Dictionaries** (**Intlayer: Search Dictionaries**) per trovare un dizionario dalla chiave, o un campo dal testo mostrato nella tua app.
- Usa la bacchetta di una riga per completarne le traduzioni mancanti. Fai clic destro su una riga per eseguire il pull o il push.

### Accesso ai comandi

Costruisci, invia, scarica, riempi, testa i dizionari di contenuti con facilità.

![Elenca comandi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Puoi accedere ai comandi dalla **Command Palette**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Costruisci Dizionari**
- **Invia Dizionari**
- **Scarica Dizionari**
- **Riempi Dizionari**
- **Testa Dizionari**
- **Crea File Dizionario**

### Compatibilità delle versioni

L'estensione segue la versione major di Intlayer. Se il tuo progetto usa una major precedente (per esempio Intlayer v9 con l'estensione v10), il formato dei file di contenuto, la configurazione e il language server sono diversi, quindi l'estensione mostra un avviso con due azioni:

- **Run intlayer upgrade**: Esegue in un terminale il [comando `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/upgrade.md) della nuova versione. Aggiorna i pacchetti, poi migra la configurazione e i file di contenuto.
- **Migration guide**: Apre le note di rilascio di ogni versione major da attraversare.

Il comando migra solo i file della versione major precedente. Da una versione più vecchia, come la v6, segui le guide di migrazione in ordine. L'estensione le indica anche quando l'aggiornamento non viene completato.

### Caricamento delle Variabili d'Ambiente

Conserva le tue chiavi API di IA, l'ID client e il secret di Intlayer in variabili d'ambiente.

Quando `intlayer.config` legge `process.env`, l'estensione carica il primo file env trovato nel tuo progetto per eseguire i comandi Intlayer.

- **Ordine di caricamento (per priorità)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Non distruttivo**: i valori esistenti in `process.env` non vengono sovrascritti.
- **Ambito**: i file vengono letti dalla directory del progetto Intlayer. In un monorepo, ogni progetto usa i propri file.

#### Selezione dell'ambiente attivo

Apri la Palette dei comandi ed esegui `Intlayer: Select Environment`, poi scegli l'ambiente (ad esempio `development`, `staging`, `production`). Il valore predefinito è `development`.

## Domande frequenti

<FAQ>

<Question title="Come trovo le traduzioni mancanti in VS Code?">

Apri l'icona di Intlayer nella Activity Bar. Il badge conta i dizionari incompleti, e **Missing Translations** elenca ciascuno con le locale che gli mancano. Le locale elencate in `requiredLocales` compaiono come errori, le altre come warning. La bacchetta su una riga colma le lacune con l'AI.

</Question>

<Question title="Come estraggo le stringhe hardcoded nei file di traduzione in VS Code?">

Apri un componente React, Vue, Svelte o Angular e usa il suggerimento `Extract · Ignore` alla fine di una riga per gestire un singolo testo, oppure esegui l'azione di estrazione per spostarli tutti insieme in un file di contenuto. Per trovare i componenti ancora da fare, espandi **Not Extracted** nella scheda Intlayer.

</Question>

<Question title="Devo installare l'Intlayer LSP separatamente dall'estensione VS Code?">

No. Il [language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md) è incluso nell'estensione e si avvia da solo, quindi go to definition, anteprime in hover e completamento delle chiavi funzionano senza configurazione aggiuntiva. Installa `@intlayer/lsp` tu stesso solo per altri editor o agent, come Neovim, Helix o Claude Code.

</Question>

</FAQ>

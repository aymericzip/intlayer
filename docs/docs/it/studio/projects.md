---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gestire i progetti Intlayer Studio: ambienti, Git e impostazioni"
description: "Crea un progetto Intlayer Studio, cambia lingue e URL dell'applicazione, aggiungi ambienti, collega un repository Git, configura l'IA ed elimina il progetto."
keywords:
  - Progetto
  - Ambienti
  - Repository Git
  - Configurazione
  - Webhook
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Gestire i progetti in Intlayer Studio

Un progetto contiene i contenuti, le chiavi di accesso e la configurazione di un'applicazione.

Un progetto per applicazione tiene separati analytics, feature flag e chiavi di accesso. I progetti possono [condividere dizionari](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#projectids-string).

**Dove:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). Mostra le impostazioni del progetto selezionato, con le relative sezioni nella barra laterale, o l'elenco dei progetti se nessuno è selezionato. Fai clic su **Torna a tutti i progetti** nella barra laterale per tornare all'elenco.

## Indice dei contenuti

<TOC/>

## Trovare un progetto

Cerca nell'elenco per nome, poi fai clic su un progetto per aprirlo. Per cambiare da un'altra pagina, apri il menu del progetto nella barra in alto.

Il logo accanto a un nome è il framework del progetto. Per TanStack Start è la libreria UI: React o Solid. Studio lo rileva, e acquisisce lo screenshot del progetto, quando l'URL dell'applicazione viene impostato o modificato. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/configuration.md) lo legge invece dal tuo `package.json`. Fino ad allora, Studio mostra la prima lettera del nome.

## Creare un progetto

Fai clic su **Crea progetto** nell'elenco, oppure apri il menu del progetto nella barra in alto e fai clic su **Crea nuovo progetto**. Poi:

- **Importa un repository Git**: Studio trova il tuo `intlayer.config` e crea il progetto a partire da esso.
- **Inizia con un progetto vuoto**: inserisci un nome.

Un nome in stile repository diventa leggibile: `intlayer-vite-react-template` crea **Intlayer Vite React Template**. Per rinominare il progetto, apri [/projects#general](https://studio.intlayer.org/projects#general).

Il numero di progetti dipende dal tuo [piano](https://studio.intlayer.org/pricing). Poi [crea una chiave di accesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md) per collegare la tua applicazione.

## Cambiare la configurazione

**Dove:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Questa sezione contiene le lingue, gli URL dell'applicazione e le impostazioni IA del progetto. Per aggiornarli:

- Inviali dal tuo codice con [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/configuration.md).
- Come admin del progetto, usa i pulsanti della sezione: **Modifica configurazione**, **Carica file di configurazione** o **Importa da repository**. Compaiono quando il progetto ha una configurazione.

<StudioView page="projects#configuration" highlight="locales" />

L'[editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/content.md#modificare-i-contenuti-sul-tuo-sito) richiede l'URL dell'applicazione.

## Usare gli ambienti

**Dove:** [/projects#general](https://studio.intlayer.org/projects#general), in **Ambienti**

Ogni ambiente ha i propri contenuti. `production` esiste sempre e non può essere eliminato. Solo gli admin del progetto possono creare, migrare o eliminare un ambiente.

- **Creare**: fai clic su **Aggiungi ambiente**, inserisci un nome come `staging`, poi fai clic su **Crea**.
- **Cambiare**: selezionalo nell'elenco, o usa il menu dell'ambiente nella barra in alto.
- **Impostare il suo URL**: fai clic sull'icona della matita e inserisci dove gira l'app, ad esempio `https://my-app-staging.vercel.app`. Analytics, l'editor visivo e le richieste del browser con la chiave pubblica funzioneranno allora su quel dominio. Senza URL, l'ambiente usa quello del progetto.
- **Copiare i contenuti**: fai clic su **Migra**, scegli l'origine e la destinazione, poi cosa copiare. **Riempi solo i mancanti** conserva i contenuti esistenti nella destinazione, **Sovrascrivi tutto** li sostituisce.
- **Eliminare**: fai clic sull'icona del cestino, poi tieni premuto il pulsante per confermare. I contenuti e le impostazioni dell'ambiente vanno persi.

Nella CLI, `--env staging` carica `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` salva la configurazione sull'ambiente, compreso `auth.applicationURL`. Le impostazioni del progetto non cambiano.

<StudioView page="projects#general" highlight="environments" />

## Configurare l'IA e l'auto-fill

**Dove:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **Usa OpenRouter**: esegui le funzionalità IA con la tua chiave e il tuo modello OpenRouter. Smettono di usare i crediti IA del tuo piano.
- **Compilazione automatica al push**: traduce automaticamente i contenuti mancanti quando un dizionario cambia.

<StudioView page="projects#ai" highlight="auto-fill" />

Vedi [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/autoFill.md) per tradurre dalla tua codebase.

## Collegare un repository Git

**Dove:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio supporta GitHub, GitLab (anche self-hosted), Bitbucket, Codeberg e Gitee. Fai clic su un provider: se il tuo account non è ancora collegato, la sua pagina di autorizzazione si apre subito. Poi seleziona il repository. Se contiene un solo file di configurazione Intlayer, Studio lo usa senza chiedere.

Dopo il collegamento, una finestra suggerisce di creare una [chiave di accesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md) se il progetto non ne ha.

Puoi anche:

- **Cambiare il branch**: modifica **Branch** nel repository collegato, poi fai clic su **Salva**. Il branch deve contenere il file di configurazione.
- **Fare il commit delle modifiche di Studio nel repository**: quando un dizionario con posizione `hybrid` viene modificato in Studio, il suo file `.content` viene aggiornato e committato.
- **Usare il codice dei componenti come contesto di traduzione**: quando Studio traduce un dizionario estratto dal [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md), l'IA riceve il sorgente del componente dal repository, così sa dove viene mostrato ogni testo. Le classi CSS vengono rimosse e i secret rilevati oscurati. Attivo di default.
- **Configura CI**: controlla se il repository ha un workflow CI e aggiungine uno che fa la build della tua applicazione quando i contenuti cambiano.
- **Aggiungi webhook**: chiama Vercel, Netlify o la tua pipeline quando i contenuti cambiano.

<StudioView page="projects#repository" highlight="provider" />

Vedi [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md).

## Seguire l'utilizzo di un progetto

**Dove:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **Utilizzo IA**: crediti, token e richieste degli ultimi 7, 30 o 90 giorni, giorno per giorno. Le chiamate con la tua chiave IA contano nei token, non nei crediti.
- **Funzionalità**, **Modelli** e **Chiavi di accesso** suddividono questo utilizzo. I membri vedono solo le chiavi di accesso che hanno creato.
- **Membri** mostra l'utilizzo di ogni membro, solo agli admin.
- **Spazio di archiviazione**: dimensione delle tabelle del database e degli asset del progetto, e quanto resta nel piano dell'organizzazione. Un'istanza self-hosted non ha limiti di spazio, quindi la voce è nascosta.

Gli admin dell'organizzazione possono passare da **Progetto** a **Organizzazione** per vedere tutti i progetti insieme.

<StudioView page="projects#usage" />

## Eliminare un progetto

> [!WARNING]
> L'operazione è irreversibile. Tutto ciò che si trova nel progetto viene eliminato, in ogni ambiente: dizionari, tag, asset e i loro file, tabelle del database, feature flag, esperimenti, analytics, chiavi di accesso e impostazioni.

Solo gli admin del progetto vedono questa sezione.

1. Apri [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) e fai clic su **Elimina progetto**.
2. Controlla l'elenco di ciò che viene eliminato con il progetto.
3. Digita il nome del progetto, o copialo con il pulsante e incollalo.
4. Tieni premuto **Elimina** per confermare.

Un dizionario condiviso con altri progetti viene conservato. Viene solo rimosso da questo. Anche gli account dei membri del progetto vengono conservati.

<StudioView page="projects#danger-zone" highlight="delete" />

## Link utili

- [Dove trovare tutto in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/navigation.md)
- [Chiavi di accesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md)
- [Membri e ruoli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md)
- [Riferimento di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

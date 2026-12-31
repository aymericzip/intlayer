---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Navigazione in Intlayer Studio: dove trovare ogni pagina e impostazione"
description: "Trova l'URL giusto di Intlayer Studio per ogni attività: creare una chiave di accesso, aggiungere membri, gestire dizionari, cambiare ambiente o piano, eliminare l'account."
keywords:
  - Intlayer Studio
  - Navigazione
  - Dashboard
  - Chiavi di accesso
  - Membri
  - Dizionari
  - Impostazioni account
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Navigazione in Intlayer Studio

L'URL diretto per ogni attività in [Intlayer Studio](https://studio.intlayer.org).

Self-hosted? Sostituisci `https://studio.intlayer.org` con il tuo URL. I percorsi sono gli stessi.

## Indice dei contenuti

<TOC/>

## Prima di iniziare: organizzazione, progetto, ambiente

Studio ha tre livelli:

- Un'**organizzazione** contiene i membri, il piano e i progetti.
- Un **progetto** contiene i contenuti, le chiavi di accesso e la configurazione di un'applicazione.
- Un **ambiente** (`production`, `staging`…) ha la propria versione dei contenuti di un progetto.

Gli URL di Studio non contengono il nome del progetto. **Ogni pagina mostra l'organizzazione, il progetto e l'ambiente selezionati nella barra in alto**: se un link apre i contenuti sbagliati, controllali prima.

<StudioView page="overview" highlight="projects" />

## Trovare una pagina in base all'attività

### Account

| Voglio…                              | Vai a                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| Accedere                             | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| Creare un account                    | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| Reimpostare una password dimenticata | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| Cambiare nome, avatar o password     | [/profile](https://studio.intlayer.org/profile)                                 |
| Attivare la 2FA o aggiungere passkey | [/profile](https://studio.intlayer.org/profile)                                 |
| Collegare GitHub, GitLab o Google    | [/profile](https://studio.intlayer.org/profile), **Account collegati**          |
| Eliminare il mio account             | [/profile](https://studio.intlayer.org/profile), **Elimina account** in fondo   |

Vedi [Gestire il tuo account](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/account.md).

### Progetto

| Voglio…                                                 | Vai a                                                                         |
| ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Creare, aprire o rinominare un progetto                 | [/projects](https://studio.intlayer.org/projects)                             |
| Creare, aggiornare o eliminare una chiave di accesso    | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Aggiungere un membro a un progetto, limitarne l'accesso | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Cambiare le lingue o l'URL dell'applicazione            | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Creare, migrare o eliminare un ambiente                 | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Usare la mia chiave IA, attivare l'auto-fill            | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Collegare un repository Git, CI o webhook               | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Vedere l'utilizzo dell'IA per giorno e lo spazio        | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Eliminare un progetto                                   | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Vedi [Gestire i progetti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md) e [Chiavi di accesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md).

### Organizzazione

| Voglio…                                           | Vai a                                                                             |
| ------------------------------------------------- | --------------------------------------------------------------------------------- |
| Rinominare l'organizzazione                       | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Invitare o rimuovere un membro, cambiare un ruolo | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Cambiare piano, vedere le fatture                 | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Vedere crediti IA e spazio                        | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Configurare l'SSO                                 | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Inviare email dal mio provider                    | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Eliminare l'organizzazione                        | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Vedi [Membri e ruoli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md) e [Gestire la tua organizzazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/organization.md).

### Contenuto

| Voglio…                                              | Vai a                                                               |
| ---------------------------------------------------- | ------------------------------------------------------------------- |
| Vedere l'avanzamento delle traduzioni                | [/](https://studio.intlayer.org), la pagina **Panoramica**          |
| Creare, modificare o eliminare un dizionario         | [/dictionary](https://studio.intlayer.org/dictionary)               |
| Aprire un singolo dizionario                         | `/dictionary/<dictionary-key>`                                      |
| Tradurre più dizionari fianco a fianco               | [/translate](https://studio.intlayer.org/translate)                 |
| Modificare i contenuti direttamente sul sito         | [/editor](https://studio.intlayer.org/editor)                       |
| Gestire le raccolte                                  | [/collection](https://studio.intlayer.org/collection)               |
| Gestire le varianti                                  | [/variants](https://studio.intlayer.org/variants)                   |
| Dare istruzioni all'IA con i tag                     | [/tags](https://studio.intlayer.org/tags)                           |
| Definire il glossario seguito dall'IA                | [/glossary](https://studio.intlayer.org/glossary)                   |
| Caricare immagini                                    | [/assets](https://studio.intlayer.org/assets)                       |
| Sfogliare tabelle e record                           | [/database](https://studio.intlayer.org/database)                   |
| Importare o esportare record                         | `/database/<table>`                                                 |
| Importare o esportare qualsiasi altro elenco in JSON | **Importa JSON** e **Esporta JSON** nella sua barra degli strumenti |
| Leggere lo schema di una tabella                     | `/database/<table>/schema`                                          |
| Svuotare o eliminare una tabella                     | `/database/<table>/settings`                                        |

Vedi [Gestire i contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/content.md) e [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md).

### Rilascio e misurazione

| Voglio…                                       | Vai a                                                                       | Guida                                                                                                                         |
| --------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Attivare o disattivare un feature flag        | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md)                                |
| Vedere o avviare un test A/B                  | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md)                                    |
| Creare un test A/B                            | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md)                                    |
| Vedere visitatori, pagine e lingue            | [/analytics](https://studio.intlayer.org/analytics)                         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md)                                       |
| Vedere gli obiettivi inviati con `track()`    | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md)                                       |
| Creare un funnel di conversione               | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md#funnel)                                |
| Eliminare i dati di analytics                 | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md#eliminare-i-dati)                      |
| Azzerare i risultati di un test A/B           | `/experiments/<experiment-key>/setup`                                       | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md#modificare-un-esperimento-in-corso) |
| Scansionare il mio sito per problemi SEO i18n | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                               |
| Modificare online il mio repository GitHub    | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                               |

## Muoversi nell'interfaccia

### Barra in alto

- **Menu di organizzazione, progetto e ambiente**: passa dall'uno all'altro, o crea un'organizzazione o un progetto. Il menu dell'ambiente si apre solo se il progetto ha più ambienti.
- **Menu delle applicazioni**: appare quando `auth.applicationURL` contiene più URL. Seleziona quello aperto dall'editor visuale, dallo scanner e dal link di visita. Analytics mantiene il proprio filtro per dominio.
- **Ricerca** (`Ctrl + K` o `⌘ K`): apre qualsiasi pagina, dizionario, tabella del database o tag e cambia il tema.
- **Anello di utilizzo**: crediti IA e spazio rimanenti.
- **Assistente IA**: risponde alle domande sul tuo progetto e può apportare modifiche, che approvi prima.

Fai clic sull'icona informativa accanto al titolo di una pagina (**Informazioni su questa pagina**) per vedere a cosa serve e aprire la sua guida.

La lingua e il tema di Studio si trovano in fondo alla pagina.

<StudioView page="assistant" />

### Barra laterale

La barra laterale raggruppa le pagine in **Contenuto**, **Sviluppo**, **Approfondimenti** e **Impostazioni**.

- Fai clic su **Torna a tutti i progetti** per uscire dal progetto corrente e vedere l'elenco. Da lì, **Torna a tutte le organizzazioni** mostra le tue organizzazioni.
- Fai clic sulla tua email in fondo per aprire il profilo, aggiungere un altro account o disconnetterti.
- Passa il mouse su una pagina di dizionario, tag, tabella o editor e apri **Altre azioni** per fissarla o rinominarla. Trascina gli elementi per riordinarli.
- Apri un dizionario, un tag, una tabella o un record e fai clic sull'icona della puntina (**Aggiungi alla barra laterale**) per tenerlo nella barra laterale.
- Premi `Alt + ←` per comprimere la barra laterale.

<StudioView page="dictionary" />

### Mostrare una sezione nascosta

Nascoste di default:

| Sezione                                    | Come mostrarla                                                                                                                                                              |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database, Varianti, Feature flag, Test A/B | Mostrate quando la configurazione inviata con il push le dichiara. Per mostrarle prima, fai clic sull'icona delle impostazioni (**Sezioni visibili**).                      |
| Raccolte, Tag                              | Mostrate quando un dizionario le usa. Per mostrarle prima, usa **Sezioni visibili**.                                                                                        |
| Glossario                                  | Sempre nascosto all'inizio. Per mostrarlo, usa **Sezioni visibili**.                                                                                                        |
| Editor                                     | Mostrato quando `editor.enabled` è `true` nella configurazione inviata con il push. Per mostrarlo prima, usa **Sezioni visibili**.                                          |
| IDE                                        | Mostrato quando un repository GitHub è collegato in [/projects#repository](https://studio.intlayer.org/projects#repository). Per mostrarlo prima, usa **Sezioni visibili**. |
| Risorse                                    | Mostrata quando il progetto ha un asset. Per caricare il primo, usa **Sezioni visibili**.                                                                                   |
| Scanner                                    | Mostrato quando l'URL dell'applicazione del progetto è pubblico. Un URL `localhost` non può essere scansionato.                                                             |
| Analisi                                    | Mostrata quando `@intlayer/analytics` è attivo nella configurazione inviata con il push, o quando vengono raccolte visite. Per mostrarla prima, usa **Sezioni visibili**.   |

**Dizionari** e **Traduci** sono mostrati per impostazione predefinita. Per nascondere una di queste sezioni, deselezionala in **Sezioni visibili**.

Esegui `npx intlayer config push` per aggiornare questi valori predefiniti dal tuo `intlayer.config.ts`. Puoi comunque selezionare o deselezionare qualsiasi sezione in **Sezioni visibili**: il browser ricorda le tue scelte, finché un push non cambia i valori predefiniti.

Anche il tuo ruolo può nascondere una sezione: Database, Feature flag e Test A/B richiedono il relativo permesso di lettura.

## Domande frequenti

<FAQ>

<Question title="Perché /projects apre le impostazioni di un progetto invece dell'elenco?">

Un progetto è selezionato. Fai clic su **Torna a tutti i progetti** in cima alla barra laterale per vedere l'elenco.

</Question>
<Question title="Perché finisco sulla pagina del progetto o dell'organizzazione quando apro un link?">

La pagina richiede un progetto e nessuno è selezionato. Seleziona un'organizzazione, poi un progetto, e riapri il link.

</Question>
<Question title="Perché un pulsante è disabilitato o manca una sezione?">

Il tuo ruolo non consente l'azione. L'eliminazione di un progetto, ad esempio, è mostrata solo agli admin del progetto. Vedi [Membri e ruoli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md).

</Question>

</FAQ>

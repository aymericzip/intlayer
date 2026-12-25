---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: self-hosting di Intlayer Studio"
description: "Installa l'app desktop di Intlayer o ospita Intlayer Studio con Docker, come container all-in-one o stack Docker Compose."
keywords:
  - CLI
  - Infrastruttura
  - Auto-hosting
  - Applicazione desktop
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "Aggiungi il comando init infra"
author: aymericzip
---

# Comando Intlayer CLI Init Infra

## Descrizione

`init infra` configura Intlayer sul tuo computer: l'app desktop o uno Studio in self-hosting. Scarica il programma di installazione ospitato (`https://intlayer.org/install.sh` su macOS / Linux, `https://intlayer.org/install.ps1` su Windows) e lo esegue nel tuo terminale, così domande e avanzamento ti arrivano senza modifiche.

Il comando chiede come desideri eseguire Intlayer, oppure ti lascia saltare il passaggio:

- **Applicazione desktop**: scarica la dashboard nativa per il tuo sistema operativo e CPU, poi la apre o la installa. Comunica con il backend Intlayer Cloud.
- **Docker all-in-one**: dashboard + API + MongoDB + Redis + MinIO in un unico contenitore con un volume. Scrive i segreti generati in `./intlayer.env` e scarica `intlayer/cms-all`.
- **Docker Compose**: un contenitore per servizio, per un auto-hosting scalabile. Scrive `docker-compose.yml` e `.env` in `./intlayer/` e scarica le immagini.

La CLI esegue il programma di installazione ospitato invece di reimplementarne i passaggi, quindi `npx intlayer init infra` e `curl -fsSL https://intlayer.org/install.sh | sh` eseguono la stessa configurazione.

## Utilizzo

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

Lo stesso passaggio è offerto nell'elenco di controllo di `npx intlayer init --interactive`, sotto **Infrastruttura (applicazione desktop / auto-hosting)**.

## Opzioni

- `-m, --mode <mode>` - Opzionale, ma obbligatorio senza terminale. Salta il menu: `desktop`, `docker` (all-in-one) o `compose`. Qualsiasi altro valore termina con un errore che elenca queste modalità.

## Esempi

### Scegli la modalità in modo interattivo

```bash
npx intlayer init infra
```

### Installa l'applicazione desktop

```bash
npx intlayer init infra --mode desktop
```

### Auto-ospita con il contenitore all-in-one

```bash
npx intlayer init infra --mode docker
```

### Auto-ospita con Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Esempio di output

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

Dato un dominio (ad esempio `example.org`), il programma di installazione suggerisce `https://studio.example.org` per la dashboard e `https://back.example.org` per l'API, e li scrive nel file di ambiente. Poiché l'immagine pubblicata della dashboard funziona solo su `localhost`, ti fa poi eseguire la build dal repository.

- [Dominio personalizzato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md#custom-domain)

## Impostazioni del programma di installazione

La CLI passa queste variabili di ambiente al programma di installazione. Impostale prima di eseguire il comando:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Variabile                 | Predefinito               | Si applica a | Descrizione                                                          |
| ------------------------- | ------------------------- | ------------ | -------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(richiesto)_             | tutte        | `desktop`, `docker` o `compose`, eseguendo lo script (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop      | Dove viene salvato il programma di installazione dell'app            |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker       | Immagine all-in-one da scaricare                                     |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker       | Dove scrivere il file di ambiente                                    |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker       | Nome del contenitore                                                 |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker       | Volume con nome montato in `/data`                                   |
| `INTLAYER_APP_PORT`       | `3000`                    | docker       | Porta host per la dashboard                                          |
| `INTLAYER_API_PORT`       | `3100`                    | docker       | Porta host per l'API                                                 |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker       | Porta host per la console MinIO                                      |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose      | Dove vengono scritti `docker-compose.yml` e `.env`                   |
| `INTLAYER_SELFHOST_REF`   | `main`                    | entrambe     | Rif Git da cui vengono recuperati il file compose e il modello env   |

> Le variabili di porta modificano solo il lato **host** della mappatura. Le immagini pubblicate hanno `http://localhost:3000` e `http://localhost:3100` compilati nel bundle della dashboard, quindi mantieni i valori predefiniti a meno che tu non crei le tue immagini.

- [guida all'auto-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md#limitations)

## Requisiti

- **L'applicazione desktop** richiede [Node.js](https://nodejs.org): l'app incorpora il server della dashboard e lo avvia con il binario `node` del computer.
- **Le modalità Docker** richiedono [Docker](https://docs.docker.com/get-docker/) (Docker Desktop con backend WSL 2 su Windows). La modalità Compose richiede inoltre il plug-in `docker compose`.

## Note

- Rieseguire il comando è sicuro e vale come aggiornamento: il programma di installazione non sovrascrive mai un file di ambiente esistente, scarica le immagini più recenti e mantiene i segreti.
- Il programma di installazione viene scaricato in una directory temporanea ed eliminato al termine, qualunque sia il risultato.
- Il comando termina con il codice di uscita del programma di installazione. Se il download fallisce, la CLI stampa il comando `curl … | sh` (o `irm … | iex`) per eseguirlo direttamente.
- Le modalità Docker richiedono un mailer per inviare le email di accesso. Il programma di installazione lo chiede. Se salti la domanda, o esegui senza terminale (tutte le domande vengono saltate), configura Resend o SMTP nel file di ambiente generato: consulta [Mailer globale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md#global-mailer).

## Correlati

- [Guida all'auto-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)
- [Inizializza Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

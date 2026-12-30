---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "Server MCP di Intlayer per assistenti IA"
description: "Collega il server MCP di Intlayer a Cursor, VS Code o Claude Desktop perché il tuo assistente IA legga la documentazione e aiuti a configurare Intlayer."
keywords:
  - Server MCP
  - Gestione Server
  - Ottimizzazione
  - Intlayer
  - Documentazione
  - Configurazione
  - Funzionalità
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Gli strumenti di Studio sono elencati solo dopo la connessione a Intlayer Studio. Aggiunti gli strumenti di amministrazione della piattaforma"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Aggiunti gli strumenti di login di sessione, chiavi di accesso e push della configurazione"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Aggiunti gli strumenti di analytics e l'autenticazione con chiave di accesso sul server remoto"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Aggiunta configurazione di ChatGPT. Aggiunta configurazione di Claude Desktop. Aggiunto trasporto Streamable HTTP e server remoto"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizializzazione della cronologia"
author: aymericzip
---

# Server MCP di Intlayer

Il **Server MCP (Model Context Protocol) di Intlayer** fornisce assistenza IDE potenziata dall'IA, su misura per l'ecosistema Intlayer.

## Configurazione tramite la CLI di Intlayer (consigliata)

Intlayer fornisce un comando CLI per configurare automaticamente il server MCP nel tuo progetto.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

Questo comando permetterà di:

1. Chiederti quale piattaforma stai utilizzando (Cursor, VS Code, Claude Code, ecc.).
2. Chiederti quale metodo di trasporto vuoi utilizzare (Server locale (stdio) o Server remoto (Streamable HTTP)).
3. Aggiornare il tuo file di configurazione (es. `.cursor/mcp.json`, `.vscode/mcp.json` o `.mcp.json` per Claude Code).

## Dove posso usarlo?

- Su ambienti di sviluppo moderni come **Cursor**, **VS Code** e qualsiasi IDE che supporti il protocollo MCP.
- Sul tuo assistente AI preferito come **Claude Desktop**, **Gemini**, **ChatGPT**, ecc.

## Perché usare il Server MCP di Intlayer?

Abilitando il Server MCP di Intlayer nel tuo IDE, sblocchi:

- **Documentazione Contestuale**
  Il server MCP carica ed espone la documentazione di Intlayer. Per velocizzare la tua configurazione, le tue migrazioni, ecc.
  Questo garantisce che i suggerimenti di codice, le opzioni dei comandi e le spiegazioni siano sempre aggiornati e pertinenti.

- **Integrazione Intelligente della CLI**
  Accedi ed esegui i comandi CLI di Intlayer direttamente dall'interfaccia del tuo IDE. Utilizzando il server MCP, puoi permettere al tuo assistente AI di eseguire comandi come `intlayer dictionaries build` per aggiornare i tuoi dizionari, o `intlayer dictionaries fill` per completare le traduzioni mancanti.

  > Visualizza l'elenco completo dei comandi e delle opzioni nella [documentazione CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md).

- **Accesso a Studio e agli analytics**
  Una volta effettuato l'accesso, il tuo assistente può configurare il progetto Intlayer Studio, gestirne i dizionari e analizzarne il pubblico: traffico per locale e pagina, esposizione dei contenuti, conversioni e test A/B.

## Server locale (stdio) vs Server remoto (Streamable HTTP)

Il server MCP può essere utilizzato in due modi:

- Server locale (stdio)
- Server remoto (Streamable HTTP)

### Server locale (stdio) (consigliato)

Intlayer fornisce un pacchetto NPM che può essere installato localmente sulla tua macchina. Può essere installato nel tuo IDE preferito, come VS Code, Cursor, così come nella tua applicazione assistente locale, come ChatGPT, Claude Desktop, ecc.

Questo server è il modo consigliato per utilizzare il server MCP, in quanto integra tutte le funzionalità del server MCP, inclusi gli strumenti CLI.

### Server remoto (Streamable HTTP)

Intlayer lo ospita su https://mcp.intlayer.org, con il trasporto Streamable HTTP. È pubblico, gratuito e non richiede autenticazione.

Non include strumenti CLI, autocompletamento IA, ecc. Senza credenziali funzionano solo gli strumenti di documentazione. Invia una chiave di accesso per usare anche gli strumenti Studio e di analytics, vedi [Strumenti di analytics](#strumenti-di-analytics).

> A causa dei costi di hosting del server, la disponibilità del server remoto non può essere garantita. Limitiamo il numero di connessioni simultanee. Raccomandiamo di utilizzare il metodo di trasporto del server locale (stdio) per un'esperienza più affidabile.

## Setup via Intlayer VS Code extension

1. Apri la tavolozza dei comandi (Ctrl+Shift+P o Cmd+Shift+P).
2. Digita `Intlayer: Setup MCP`
3. Scegli la piattaforma che utilizzi (es. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, ecc.).
4. Scegli l'MCP da installare (stdio, Streamable HTTP)
5. Premi Invio.

## Configurazione manuale

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Configurazione in Cursor

Segui la [documentazione ufficiale](https://docs.cursor.com/context/mcp) per configurare il server MCP in Cursor.

Nella radice del tuo progetto, aggiungi il seguente file di configurazione `.cursor/mcp.json`:

#### Server locale (stdio) (consigliato)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Server remoto (Streamable HTTP)

Punta il tuo client MCP al servizio ospitato:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

Con `@latest`, `npx` recupera l'ultima versione pubblicata a ogni avvio invece di riusare la copia in cache.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Configurazione in VS Code

Segui la [documentazione ufficiale](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) per configurare il server MCP in VS Code.

Per utilizzare il server MCP Intlayer con VS Code, devi configurarlo nelle impostazioni del tuo workspace o utente.

#### Server locale (stdio) (consigliato)

Crea un file `.vscode/mcp.json` nella radice del tuo progetto:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Server remoto (Streamable HTTP)

Punta il tuo client MCP al servizio ospitato:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### Configurazione in ChatGPT

#### Server remoto (Streamable HTTP)

Segui la [documentazione ufficiale](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) per configurare il server MCP in ChatGPT.

1. Vai al [promt dashboard](https://platform.openai.com/prompts)
2. Clicca su `+ Create`
3. Clicca su `Tools (Create or +)`
4. Seleziona `MCP Server`
5. Clicca su `Add new`
6. Compila i seguenti campi:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Clicca su `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Configurazione in Claude Desktop

Segui la [documentazione ufficiale](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) per configurare il server MCP in Claude Desktop.

Percorso del file di configurazione:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Server locale (stdio) (consigliato)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Server remoto (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Configurazione in Claude Code (CLI)

Segui la [documentazione ufficiale](https://modelcontextprotocol.io/quickstart/user) per configurare il server MCP in Claude Code.

#### Server locale (stdio) (consigliato)

Per connettere il server Intlayer MCP a Claude Code utilizzando stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Server remoto (Streamable HTTP)

Per connettere il server MCP di Intlayer a Claude Code utilizzando Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Utilizzo del Server MCP tramite CLI

Puoi anche eseguire direttamente il server MCP di Intlayer dalla riga di comando per test, debug o integrazione con altri strumenti.

```bash
# Installa globalmente
npm install -g @intlayer/mcp

# Oppure usa direttamente con npx (consigliato)
npx @intlayer/mcp
```

## Configurare Intlayer Studio dal tuo assistente

Sul server locale, il tuo assistente può accedere a tuo nome e collegare la tua applicazione a Intlayer Studio. Chiedi per esempio:

> Accedi a Intlayer Studio, crea un progetto per questa applicazione, collegala, poi pubblica la sua configurazione e i suoi contenuti.

| Strumento                                        | A cosa serve                                                                        |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `intlayer-login`                                 | Accedere tramite browser. La sessione dura 2 ore ed è condivisa con la CLI          |
| `intlayer-session-get`                           | Mostrare l'utente connesso e l'organizzazione, il progetto e l'ambiente selezionati |
| `intlayer-organization-select`                   | Lavorare in un'altra organizzazione                                                 |
| `intlayer-cms-project-create`, `-select`         | Creare o selezionare il progetto                                                    |
| `intlayer-cms-environment-create`, `-select`     | Creare o selezionare un ambiente                                                    |
| `intlayer-access-key-create`, `-list`, `-delete` | Gestire le chiavi di accesso del progetto                                           |
| `intlayer-config-push`                           | Pubblicare la configurazione locale: locale, editor, feature flag                   |
| `intlayer-push`                                  | Pubblicare i contenuti locali                                                       |
| `intlayer-logout`                                | Rimuovere la sessione dalla tua macchina                                            |

`intlayer-access-key-create` scrive `INTLAYER_CLIENT_ID` e `INTLAYER_CLIENT_SECRET` nel file di ambiente della tua applicazione, aggiunge quel file a `.gitignore` e abilita le credenziali in `intlayer.config`. Il secret non viene mostrato nella conversazione. Per impostazione predefinita, la chiave può leggere e scrivere contenuti, configurazione e feature flag, ma non eliminarli.

L'organizzazione, il progetto e l'ambiente selezionati in questo modo valgono solo per la sessione: la tua dashboard non cambia. La CLI condivide la sessione, quindi `intlayer push` usa l'ultimo ambiente selezionato. Passa `--env production` per tornare in produzione.

> La sessione ha gli stessi diritti del tuo account, tranne l'eliminazione di progetti e organizzazioni.

### Quali strumenti sono elencati

Per non appesantire il contesto del tuo assistente, il server elenca solo gli strumenti che può usare:

- **Non connesso a Studio**: documentazione, strumenti CLI locali e `intlayer-login` sul server locale.
- **Connesso** con una sessione o una chiave di accesso: anche contenuti, progetti, chiavi di accesso, analytics, database, feature flag, `intlayer-push` e `intlayer-pull`.

L'elenco si aggiorna dopo l'accesso o la disconnessione. Se il tuo client non mostra i nuovi strumenti, riconnetti il server MCP.

Sul server remoto, `intlayer-login` non è disponibile. Invia il token di sessione come header `Authorization: Bearer <session-token>`, oppure usa una chiave di accesso. `intlayer-access-key-create` restituisce allora il secret nella conversazione.

## Strumenti di amministrazione della piattaforma

Questi strumenti sono per gli admin della piattaforma, per esempio su un'istanza self-hosted. Sono elencati solo sul server locale, dopo che un admin ha effettuato l'accesso con `intlayer-login`. Funziona anche la chiave di accesso di un admin, se ha il permesso `user:admin`.

| Strumento                             | A cosa serve                                                                             |
| ------------------------------------- | ---------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Elencare gli account, dalle iscrizioni più recenti                                       |
| `intlayer-admin-user-deletion-impact` | Vedere le sessioni, i workspace e i progetti rimossi con un account                      |
| `intlayer-admin-user-sessions-revoke` | Disconnettere un account da tutti i browser e le CLI                                     |
| `intlayer-admin-user-delete`          | Eliminare definitivamente un account, le sue sessioni e i workspace che nessun altro usa |

Per chiudere le sessioni o eliminare un account servono l'e-mail dell'account e un motivo. Il server li registra insieme all'admin che ha fatto la richiesta. Il tuo account, gli altri admin e gli account con un abbonamento attivo non possono essere eliminati in questo modo.

## Strumenti di analytics

Il server risponde a domande come «quali locale sono cresciute questo mese?», «su quali pagine arrivano i visitatori francesi?» o «perché le conversioni sono calate la settimana scorsa?» usando gli analytics raccolti dal tuo progetto Intlayer Studio.

| Strumento                                | A cosa serve                                                                                                                 |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Elencare dimensioni e metriche disponibili, conservazione dei dati, locale ed esperimenti A/B                                |
| `intlayer-analytics-run-report`          | Visualizzazioni di pagina, visitatori, pagine di ingresso, esposizione dei contenuti e conversioni per data, locale, pagina… |
| `intlayer-analytics-run-realtime-report` | Attività degli ultimi 60 minuti                                                                                              |
| `intlayer-analytics-list-annotations`    | Eventi datati che spiegano un cambiamento: modifiche ai contenuti, commit del repository, nuove locale, esperimenti          |
| `intlayer-analytics-page-flow`           | Percorsi di navigazione a partire da una pagina                                                                              |

I report contengono solo dati aggregati e anonimi. Tutte le date sono in UTC.

### Funnel

Un funnel segue le visite attraverso passaggi ordinati, ognuno raggiunto con una pagina o un obiettivo `track()`.

| Strumento                 | A cosa serve                                                              |
| ------------------------- | ------------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Elencare i funnel salvati e i loro passaggi                               |
| `intlayer-funnel-targets` | Elencare le pagine e gli obiettivi `track()` utilizzabili in un passaggio |
| `intlayer-funnel-report`  | Conversione, tempo mediano e uscite di ogni passaggio, per lingua e paese |
| `intlayer-funnel-create`  | Salvare un funnel, visibile nella pagina **Analytics** della dashboard    |
| `intlayer-funnel-update`  | Rinominare un funnel o sostituirne i passaggi                             |
| `intlayer-funnel-delete`  | Eliminare un funnel salvato                                               |

Per creare, modificare ed eliminare un funnel serve il diritto **ANALYTICS : WRITE**.

### Autenticazione

Sul server locale, accedi con `intlayer-login`. Per un accesso duraturo, crea una chiave di accesso nella dashboard del tuo progetto (**Project settings > Access keys**) e abilita il diritto **ANALYTICS : READ**. Mantieni solo i diritti di cui il tuo assistente ha bisogno.

<Tabs>
  <Tab label="Server locale (stdio)" value="local-server">

Imposta le credenziali come variabili d'ambiente del server:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="Server remoto (Streamable HTTP)" value="remote-server">

Invia le credenziali come header:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> Evita di incollare il client secret nella chat: verrebbe salvato nella cronologia della conversazione.

## Domande frequenti

<FAQ>

<Question title="Serve un account Intlayer per usare il server MCP?">

No per le funzioni di base. Senza accedere puoi cercare nella documentazione, e il server locale esegue anche tool CLI come la build e il content test. I tool di Studio e analytics richiedono `intlayer-login` o una access key. Tradurre con `intlayer-fill` richiede l'accesso all'AI, con la tua API key del provider oppure un account Intlayer.

</Question>

<Question title="Il mio assistente AI può tradurre la mia app tramite il server MCP di Intlayer?">

Sì, sul server locale. Il tool `intlayer-fill` traduce il contenuto mancante, e puoi limitarlo per chiave di dizionario, file, locale di output o modifiche git. Scrive nei tuoi file di contenuto, quindi poi controlla il diff. Chiedi all'assistente di eseguire `intlayer-content-test` per vedere cosa manca ancora. Vedi il [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md).

</Question>

<Question title="Qual è la differenza tra il server MCP di Intlayer e le Agent Skills?">

Il server MCP è un processo in esecuzione che espone tool che il tuo assistente può chiamare: consultazione della documentazione, comandi CLI e azioni di Studio. Le [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md) sono file di istruzioni copiati nel tuo progetto che spiegano come scrivere codice Intlayer per il tuo framework. Funzionano bene insieme.

</Question>

</FAQ>

---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Chiavi di accesso: creare e gestire le credenziali di Intlayer Studio"
description: "Crea una chiave di accesso di Intlayer Studio, ottieni client ID e client secret, scegli i suoi permessi, poi aggiornala o eliminala."
keywords:
  - Chiave di accesso
  - Client ID
  - Client secret
  - API key
  - Permessi
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Chiavi di accesso di Intlayer Studio

Una chiave di accesso è composta da un **client ID** e un **client secret** che collegano la tua applicazione, la CLI o la tua CI a un progetto Studio.

**Dove:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), con il progetto selezionato.

## Indice dei contenuti

<TOC/>

## Creare una chiave di accesso

> Il modo più rapido: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/login.md) apre Studio e ti fornisce le credenziali.

A mano:

<Steps>
<Step number={1} title="Apri le chiavi di accesso">

Seleziona il tuo progetto, apri [Progetto > Chiavi di accesso](https://studio.intlayer.org/projects#access-keys) e fai clic su **Crea chiave di accesso**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Assegna un nome e imposta i limiti">

- **Nome**: una chiave per ogni uso (`local`, `ci`, `production`) rende più facile gestire un leak.
- **Scade il**: da 1 giorno a 3 anni, una data personalizzata o nessuna scadenza.
- **Diritti**: vedi [Scegliere i diritti](#scegliere-i-diritti).
- **Ambito degli ambienti** e **Ambito delle lingue**: limitano la chiave ad alcuni ambienti o lingue. Ogni opzione compare solo se il progetto ne ha più di uno. Una chiave limitata ad alcune lingue [non può scrivere dizionari](#scegliere-i-diritti).
- **Indirizzi IP consentiti** (facoltativo): vedi [Limitare gli indirizzi IP](#limitare-gli-indirizzi-ip).

</Step>
<Step number={3} title="Copia le credenziali">

Copia il client ID e il client secret nel tuo file `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Usale nella tua configurazione">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> Il client secret può dare accesso in scrittura ai tuoi contenuti. Tienilo sul server, non inserirlo mai in un commit e non esporlo mai al browser.

## Scegliere i diritti

Puoi dare a una chiave solo i diritti che hai tu stesso.

Una chiave limitata ad alcune lingue può leggere i dizionari ma non scriverli, perché `intlayer push` invia tutte le lingue insieme. Questo vale anche per le chiavi di un membro limitato ad alcune lingue.

| Categoria       | Diritto          | Selezionato di default      | Serve per                                                                                                                                       |
| --------------- | ---------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Contenuto       | **Dizionari**    | Sì                          | Push e pull dei dizionari                                                                                                                       |
| Database        | **Tabelle**      | No                          | Leggere o fare il push delle tabelle di [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md) |
| Database        | **Record**       | No                          | Leggere o scrivere record                                                                                                                       |
| Sviluppo        | **Feature flag** | **Lettura** e **Scrittura** | Leggere e fare il push dei [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md)                       |
| Approfondimenti | **Analisi**      | No                          | Leggere le analytics, ad esempio con il [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)               |
| Impostazioni    | **Progetto**     | Sì                          | Fare il push della tua configurazione                                                                                                           |

Le categorie **Database**, **Sviluppo** e **Approfondimenti** seguono la barra laterale: se la sezione è nascosta, fai clic su **Mostra altre opzioni** per mostrare i suoi diritti. I diritti già selezionati in una categoria nascosta sono elencati sotto il pulsante.

## Limitare gli indirizzi IP

Questo limite è facoltativo: di default, una chiave funziona da qualsiasi indirizzo. Per impostarlo, inserisci in **Indirizzi IP consentiti** un indirizzo IPv4 o IPv6, o un intervallo CIDR, per riga:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Le richieste da qualsiasi altro indirizzo vengono rifiutate con l'errore `ACCESS_KEY_IP_NOT_ALLOWED`, anche con un secret valido.

- Usalo per i client con un indirizzo in uscita fisso, come un server di produzione. La maggior parte dei runner CI e delle connessioni domestiche cambia indirizzo.
- Se il tuo server ha anche un indirizzo IPv6, aggiungilo.
- Gli indirizzi si impostano alla creazione della chiave. Per cambiarli, crea una nuova chiave.
- Il server MCP ospitato chiama Studio dal proprio indirizzo, quindi una chiave limitata non funziona con esso.

## Chi può usare una chiave

Una chiave agisce come il membro che l'ha creata. Solo quel membro può vedere il suo client secret, aggiornarla o eliminarla. Gli altri membri del progetto, admin compresi, vedono il nome, i diritti e un secret mascherato.

## Aggiornare una chiave

Fai clic su **Aggiorna** sulla chiave per generare un nuovo client secret. Il vecchio secret e le sessioni aperte con esso smettono subito di funzionare, quindi aggiorna ogni punto che lo usa. Il client ID non cambia.

<StudioView page="projects#access-keys" highlight="refresh" />

## Eliminare una chiave

Fai clic su **Elimina** sulla chiave, poi tieni premuto il pulsante per confermare. L'operazione è irreversibile: le applicazioni che la usano perdono l'accesso a Studio.

## Domande frequenti

<FAQ>

<Question title="Perché il client secret è nascosto da asterischi?">

La chiave è stata creata da un altro membro, oppure non hai accesso in scrittura al progetto. Solo chi crea una chiave ne vede il secret completo. Crea una tua chiave.

</Question>
<Question title="Perché il pulsante di creazione è disabilitato?">

Ti serve l'accesso in scrittura al progetto. Chiedi a un admin del progetto di cambiare il tuo ruolo in [Progetto > Membri](https://studio.intlayer.org/projects#members).

</Question>
<Question title="Perché intlayer push fallisce con un errore di permessi?">

La chiave potrebbe essere limitata ad alcune lingue, o appartenere a un membro che lo è. Crea una chiave senza limiti di lingua, da un account con accesso a tutte le lingue.

</Question>
<Question title="Perché ricevo ACCESS_KEY_IP_NOT_ALLOWED?">

La chiave è limitata ad alcuni indirizzi IP e la tua richiesta arriva da un altro. Controlla l'indirizzo in uscita del tuo server, poi crea una chiave che lo consenta.

</Question>
<Question title="Il mio secret è trapelato. Cosa devo fare?">

Aggiorna la chiave, o eliminala se nulla la usa più, poi aggiorna le tue variabili d'ambiente.

</Question>

</FAQ>

## Link utili

- [Dove trovare tutto in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/navigation.md)
- [Membri e ruoli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/login.md)
- [Configurazione Auth](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md#configurazione-auth-(auth)>)

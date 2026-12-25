---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: sincronizzare i contenuti di Studio"
description: "Usa Live Content di Intlayer per applicare le modifiche fatte in Studio all'applicazione in esecuzione, senza rebuild né nuovo deploy."
keywords:
  - Live Content
  - Studio
  - Runtime
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Comandi Live Content

Live Content applica le modifiche ai contenuti di Studio alla tua app a runtime, senza ricompilare né ridistribuire. Gli aggiornamenti vengono trasmessi a un server Live Content, che aggiorna i dizionari letti dall’app. Vedi [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` viene eseguito davanti alla tua app (`npx intlayer live 3000:4143 --with 'next start'`) o su una porta propria (`npx intlayer live --with 'next start'`). Vedi gli [schemi di entrambe le configurazioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) e [come verificare che funzioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md).

## Argomenti:

- **`[ports]`**: Porta pubblica e porta della tua app, ad esempio `3000:4143`. `intlayer live` serve l’app e le route live sulla prima porta. Vedi [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md).

- **`--with`**: Comando che avvia la tua app. `intlayer live` si ferma quando si ferma l’app, con lo stesso codice di uscita.

  > Esempio: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: File che conserva il contenuto di Studio tra due esecuzioni. Viene servito all’avvio finché Studio non è raggiungibile, e ignorato se più vecchio della build.

  > Esempio: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Opzioni di configurazione:**

- **`--base-dir`**: Specifica la directory base per il progetto. Per recuperare la configurazione di intlayer, il comando cercherà il file `intlayer.config.{ts,js,json,cjs,mjs}` nella directory base.

- **`--no-cache`**: Disabilita la cache.

  > Esempio: `npx intlayer live --no-cache`

- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.

  > Esempio: `npx intlayer live --ci`

**Opzioni di log:**

- **`--verbose`**: Abilita il logging dettagliato per il debug. (impostazione predefinita a true usando la CLI)

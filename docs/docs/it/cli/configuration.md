---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: leggere e inviare la config"
description: "Usa la CLI di Intlayer per mostrare la configurazione risolta e inviarla al CMS di Intlayer, così dashboard e progetto restano sincronizzati."
keywords:
  - Configurazione
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Aggiunto il comando `configuration migrate`"
author: aymericzip
---

# Gestire la Configurazione

## Ottenere la Configurazione

Il comando `configuration get` recupera la configurazione corrente di Intlayer, in particolare le impostazioni della locale. Questo è utile per verificare la tua configurazione.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Alias:

- `npx intlayer config get`
- `npx intlayer conf get`

## Argomenti:

- **`--env`**: Specifica l'ambiente (es. `development`, `production`).
- **`--env-file`**: Fornisci un file ambiente personalizzato da cui caricare le variabili.
- **`--base-dir`**: Specifica la directory base per il progetto.
- **`--verbose`**: Abilita il logging dettagliato per il debug. (impostato di default su true tramite CLI)
- **`--no-cache`**: Disabilita la cache.
- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.

## Inviare la Configurazione

Il comando `configuration push` carica la tua configurazione nel CMS e nell'editor di Intlayer. Questo passaggio è necessario per abilitare l'uso di dizionari remoti nell'Intlayer Visual Editor.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Alias:

- `npx intlayer config push`
- `npx intlayer conf push`

## Argomenti:

- **`--env`**: Specifica l'ambiente (es. `development`, `production`).
- **`--env-file`**: Fornisci un file ambiente personalizzato da cui caricare le variabili.
- **`--base-dir`**: Specifica la directory base per il progetto.
- **`--verbose`**: Abilita il logging dettagliato per il debug. (impostato di default su true tramite CLI)
- **`--no-cache`**: Disabilita la cache.
- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.

Spingendo la configurazione, il tuo progetto è completamente integrato con il CMS di Intlayer, permettendo una gestione fluida dei dizionari tra i team.

## Migrare la Configurazione

Il comando `configuration migrate` sposta le chiavi v9 del tuo file di configurazione al loro posto nella v10: `editor` verso `auth`, `cms` e `liveSync`. Modifica il file sul posto e conserva ogni valore così come è scritto, riferimenti a `process.env` inclusi. `npx intlayer upgrade` lo esegue per te.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Alias:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Argomenti:

- **`--file`**: File di configurazione da migrare, relativo alla directory di base, ad esempio un preset (predefinito: `intlayer.config.*`).
- **`--dry-run`**: Elenca le chiavi da spostare senza scrivere il file.
- **`--base-dir`**: Specifica la directory base per il progetto.

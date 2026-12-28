---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Test delle traduzioni mancanti
description: Scopri come testare e identificare le traduzioni mancanti nei tuoi dizionari.
keywords:
  - Test
  - Traduzioni Mancanti
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Test delle traduzioni mancanti

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="I tuoi file JSON i18n, controllati e completati dall'IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Alias:

- `npx intlayer test`

Elenca le traduzioni mancanti in ogni locale configurato, per chiave di dizionario. Termina con codice 1 quando manca un locale richiesto.

## Esempio di output:

```bash
pnpm intlayer content test
Traduzioni mancanti:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locali: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Locali richieste: en
Locali mancanti: pl, tr, es
Locali richieste mancanti: -
Totale locali mancanti: 3
Totale locali richieste mancanti: 0
```

## Argomenti:

**Opzioni di configurazione:**

- **`--env`**: Specifica l'ambiente (es. `development`, `production`).
- **`--env-file [envFile]`**: Fornisce un file ambiente personalizzato da cui caricare le variabili.
- **`--base-dir`**: Specifica la directory base per il progetto.

  > Esempio: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: Disabilita la cache.

  > Esempio: `npx intlayer test --no-cache`

- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.

  > Esempio: `npx intlayer test --ci`

**Opzioni di preparazione:**

- **`--build`**: Costruisce i dizionari prima del test per assicurarsi che il contenuto sia aggiornato. True forza la build, false la salta, undefined permette di usare la cache della build.

**Opzioni di log:**

- **`--verbose`**: Abilita il logging dettagliato per il debug. (default a true usando la CLI)

  > Esempio: `npx intlayer content test --verbose`

## Esempio:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

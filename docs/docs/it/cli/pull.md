---
createdAt: 2024-08-11
updatedAt: 2026-12-21
priority: 5
title: "intlayer pull: scaricare i dizionari dal Studio"
description: "Scarica nel progetto i dizionari modificati nell'editor visuale o in Intlayer Studio, per portare le modifiche remote nel codice."
keywords:
  - Estrazione
  - Dizionari
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - pull
author: aymericzip
---

# Estrazione Dizionari Remoti

```bash packageManager="npm"
npx intlayer pull
```

```bash packageManager="yarn"
yarn intlayer pull
```

```bash packageManager="pnpm"
pnpm intlayer pull
```

```bash packageManager="bun"
bun x intlayer pull
```

Se l'[editor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) è installato, puoi anche estrarre dizionari direttamente dall'editor. In questo modo, puoi sovrascrivere il contenuto dei tuoi dizionari in base alle esigenze della tua applicazione.

- [editor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

## Alias:

- `npx intlayer dictionaries pull`
- `npx intlayer dictionary pull`
- `npx intlayer dic pull`

## Argomenti:

**Opzioni dizionario:**

- **`-d, --dictionaries`**: Id degli dizionari da estrarre. Se non specificato, verranno estratti tutti i dizionari.

  > Esempio: `npx intlayer dictionary pull -d my-dictionary-id my-other-dictionary-id`

- **`--dictionary`**: Id degli dizionari da estrarre (alias di --dictionaries).

  > Esempio: `npx intlayer dictionary pull --dictionary my-dictionary-id my-other-dictionary-id`

**Opzioni di configurazione:**

- **`--base-dir`**: Specifica la directory base del progetto. Per recuperare la configurazione di intlayer, il comando cercherà il file `intlayer.config.{ts,js,json,cjs,mjs}` nella directory base.

  > Esempio: `npx intlayer dictionary push --env-file .env.production.local`

- **`--no-cache`**: Disabilita la cache.

  > Esempio: `npx intlayer build --no-cache`

- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.

  > Esempio: `npx intlayer pull --ci`

**Opzioni delle variabili d'ambiente:**

- **`--env`**: Specifica l'ambiente (es. `development`, `production`).
- **`--env-file`**: Fornisce un file di ambiente personalizzato da cui caricare le variabili.
- **`--base-dir`**: Specifica la directory base del progetto. Per recuperare la configurazione di intlayer, il comando cercherà il file `intlayer.config.{ts,js,json,cjs,mjs}` nella directory base.

  > Esempio: `npx intlayer dictionary push --env-file .env.production.local`

  > Esempio: `npx intlayer dictionary push --env production`

**Opzioni di output:**

- **`--new-dictionaries-path`** : Percorso della directory in cui verranno salvati i nuovi dizionari. Se non specificato, i nuovi dizionari saranno salvati nella directory `./intlayer-dictionaries` del progetto. Se nel contenuto del dizionario è specificato un campo `filePath`, i dizionari non considereranno questo argomento e saranno salvati nella directory `filePath` specificata.

**Opzioni di log:**

- **`--verbose`**: Abilita il logging dettagliato per il debug. (impostazione predefinita a true usando la CLI)

## Esempio:

```bash packageManager="npm"
npx intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="yarn"
yarn intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="pnpm"
pnpm intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="bun"
bun x intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

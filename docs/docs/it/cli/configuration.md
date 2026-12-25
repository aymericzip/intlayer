---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: leggere e inviare la config"
description: "Usa la CLI di Intlayer per mostrare la configurazione risolta e inviarla a Intlayer Studio, così dashboard e progetto restano sincronizzati."
keywords:
  - Configurazione
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Documentare `system.dir`, che sostituisce le cartelle di `system`. Convertire `codeDir` e `excludedPath` in `code` ed `exclude` delle regole di contenuto in `configuration migrate`. Convertire `content`, `compiler`, `dictionary.fill` e i plugin sync in regole di contenuto in `configuration migrate`, e aggiungere `configuration explain`. Aggiunto il comando `configuration migrate`"
author: aymericzip
---

# Gestire la Configurazione

## Ottenere la Configurazione

Il comando `configuration get` mostra la configurazione Intlayer risolta, comprese le impostazioni della locale. Usalo per verificare il tuo setup.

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

Il comando `configuration push` carica la tua configurazione in Intlayer Studio e nell'editor, insieme ai feature flag e alle tabelle del database, se presenti. È necessario per usare i dizionari remoti nell'Intlayer Visual Editor.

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

- **`--env`**: Specifica l'ambiente (es. `development`, `production`). Con `--env staging`, la configurazione viene salvata solo nell'[ambiente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging`. Per impostazione predefinita viene aggiornato il progetto stesso.
- **`--env-file`**: Fornisci un file ambiente personalizzato da cui caricare le variabili.
- **`--base-dir`**: Specifica la directory base per il progetto.
- **`--verbose`**: Abilita il logging dettagliato per il debug. (impostato di default su true tramite CLI)
- **`--no-cache`**: Disabilita la cache.
- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: Segnala le modifiche alle tabelle del database senza applicarle. La configurazione e i feature flag non vengono inviati.
- **`--force`**: Applica modifiche incompatibili alle tabelle. I record che non rispettano il nuovo schema vengono contrassegnati come non validi.

Una volta inviata la configurazione, il progetto è collegato a Intlayer Studio e i tuoi team possono gestirne i dizionari.

## Migrare la Configurazione

Il comando `configuration migrate` sposta le chiavi v9 del tuo file di configurazione nella loro posizione v10. Modifica il file sul posto e mantiene ogni valore così com'è scritto, compresi i riferimenti a `process.env` e i commenti. Legge file TypeScript, JavaScript e JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`), e migra anche quelli dei workspace sotto il progetto.

Dalla v9, esegui invece `npx intlayer@latest upgrade`: aggiorna i pacchetti, poi esegue questa migrazione.

- La migrazione rinomina `cms` in `studio` e `liveSync` in `liveContent`. Se esistono entrambe le sezioni, le lascia dov'erano perché tu possa unirle.
- `build.outputFormat` passa in `system`. `codeDir` ed `excludedPath`, in `content`, `build` o `system`, diventano `code` ed `exclude` delle regole di contenuto: solo le directory di codice fuori dal progetto diventano regole, le altre vengono scartate perché il progetto viene sempre letto.
- Le cartelle di `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) diventano `system.dir` quando condividono lo stesso genitore, e vengono rimosse quando mantengono il valore predefinito.
- Le chiavi di `editor` passano in `auth`, `studio` e `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` e `dictionary.fill` diventano [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md). `watch` e `formatCommand` passano in `build`.
- I plugin `syncJSON`, `syncPO`, `loadJSON` e `loadPO` diventano regole di contenuto, i loro import vengono rimossi e i pacchetti da disinstallare vengono elencati. `format: 'icu'` diventa `next-intl`, `react-intl` o `lingui` quando è installato solo uno di essi.
- Ciò che non può essere convertito, come un `contentDir` calcolato a runtime, resta al suo posto e viene segnalato con il motivo.

Una configurazione senza `content` non ne riceve: tutti i file `.content.*` vengono letti per impostazione predefinita. Rieseguire il comando non cambia nulla.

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

- **`--file`**: File di configurazione da migrare, relativo alla directory di base, ad esempio un preset (predefinito: il file di configurazione del progetto e quelli dei suoi workspace).
- **`--dry-run`**: Elenca le modifiche senza scrivere il file.
- **`--base-dir`**: Specifica la directory base per il progetto.

## Spiegare un File

Il comando `configuration explain` mostra quale [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) si applica a un componente o a un file di contenuto, le regole scartate e perché, e dove va il suo contenuto. Le regole sono scelte per precisione, non per ordine: usalo quando due regole si sovrappongono.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Per un file di messaggi, mostra la sua regola, la sintassi dei messaggi e se ogni chiave di primo livello è un dizionario.

## Argomenti:

- **`<file>`**: Componente o file di contenuto, relativo alla directory di base.
- **`--base-dir`**: Specifica la directory base per il progetto.

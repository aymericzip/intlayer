---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Aggiorna i pacchetti Intlayer
description: Scopri come utilizzare il comando upgrade della CLI di Intlayer per aggiornare ogni pacchetto Intlayer del tuo progetto o monorepo, e migrarne i file di configurazione e di contenuto.
keywords:
  - CLI
  - Upgrade
  - Aggiornamento
  - Pacchetti
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Rimuovere i pacchetti Intlayer deprecati. Convertire i file di dichiarazione dei contenuti alla sintassi `$`. Migrare i file di configurazione alla v10. Rimuovere i plugin sync convertiti in regole di contenuto. Aggiornare gli skill Intlayer installati"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Installa e registra i plugin di lint / Prettier, aggiorna le voci del server MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Aggiungi il comando upgrade"
author: aymericzip
---

# Aggiorna i pacchetti Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

Il comando `upgrade` elenca i pacchetti Intlayer dichiarati in ogni `package.json` del tuo progetto, compresi i workspace di un monorepo, e li aggiorna all'ultima versione pubblicata: integrazioni dei framework, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` e ogni altro pacchetto `@intlayer/*`. Poi migra i file di configurazione e di dichiarazione dei contenuti, e aggiorna gli strumenti che li circondano.

> **Passi dalla v9 alla v10?** Esegui `npx intlayer@latest upgrade`. Senza `@latest` viene eseguita la CLI v9 installata, che non migra né la configurazione né i file di contenuto. Vedi le [note di migrazione v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v10.md#migrare-con-un-comando).

## Argomenti:

- `--project-root [projectRoot]` - Opzionale. La directory principale del progetto. Per impostazione predefinita, il comando parte dal `package.json` più vicino sopra la directory di lavoro corrente.
- `--dry-run` - Opzionale. Elenca i pacchetti con la versione di destinazione, le chiavi di configurazione e i file di contenuto da migrare, e gli skill Intlayer obsoleti, senza modificare alcun file.
- `--tag <tag>` - Opzionale. Il dist-tag npm a cui aggiornare (ad esempio `canary`). Il valore predefinito è `latest`.
- `--no-eslint` - Opzionale. Non installa né registra le regole di lint di Intlayer.
- `--no-prettier` - Opzionale. Non installa né registra il plugin Prettier di Intlayer.

## Cosa fa:

1. **Elenca i pacchetti Intlayer** - Esegue la scansione di ogni `package.json` del progetto (ignorando `node_modules` e gli output di build) alla ricerca di dipendenze e devDependencies `intlayer`, `@intlayer/*`, `*-intlayer` e `intlayer-*`.
2. **Recupera la versione di destinazione** - Legge dal registro npm la versione del dist-tag selezionato (`latest` per impostazione predefinita) di ciascun pacchetto.
3. **Riscrive i range** - Aggiorna ogni intervallo obsoleto direttamente nel file, mantenendo il relativo operatore (`^`, `~` o nessuno) e l'indentazione del file. Un dist-tag (`latest`, `canary`) viene sostituito con un intervallo `^`: per un tag npm mantiene qualsiasi versione già installata o in cache, quindi i vecchi pacchetti potrebbero restare sulla tua CI. I pacchetti che non fanno più parte di Intlayer, come `@intlayer/dictionaries-entry`, `@intlayer/chokidar` o `intlayer-cli`, vengono rimossi da `package.json`: `intlayer` include già ciò che fornivano.
4. **Installa una sola volta** - Esegue una singola installazione dalla root del workspace (la directory più vicina con un lock file), utilizzando il gestore di pacchetti proprietario del lock file:

| Lock file                     | Comando        |
| ----------------------------- | -------------- |
| `bun.lock` / `bun.lockb`      | `bun install`  |
| `pnpm-lock.yaml`              | `pnpm install` |
| `yarn.lock`                   | `yarn install` |
| `package-lock.json` o no lock | `npm install`  |

Se non è presente alcun lock file, viene utilizzato il campo `packageManager` di `package.json` (ad esempio `"bun@1.2.0"`) prima di ricorrere a npm.

Gli intervalli che non puntano al registro, come `workspace:*`, `file:`, `link:`, `catalog:` o URL git, non vengono mai modificati.

5. **File di configurazione** - Migra il file `intlayer.config.*` o `.intlayerrc` del progetto e di ogni workspace alle chiavi attuali, come fa [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/configuration.md#migrare-la-configurazione). Quando converte tutti i plugin `syncJSON`, `loadJSON`, `syncPO` o `loadPO` in regole di contenuto, `@intlayer/sync-json-plugin` o `@intlayer/sync-po-plugin` viene rimosso da `package.json` e l'installazione viene eseguita di nuovo. Il pacchetto resta se un altro file del progetto lo menziona ancora.
6. **Dichiarazioni di contenuto** - Converte i nodi di contenuto di ogni file `.json`, `.jsonc`, `.json5`, `.yaml` e `.yml` del progetto (sia le dichiarazioni `.content.*` sia le sorgenti delle regole di contenuto), dalla forma `nodeType` della v9 alla [sintassi `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v10.md#i-nodi-di-contenuto-usano-la-sintassi-dollaro): `{ "nodeType": "translation", "translation": { … } }` diventa `{ "$t": { … } }`. I commenti e l'ordine delle chiavi vengono mantenuti. Un file in cui non è possibile viene riscritto a partire dai suoi dati, con un avviso. Gli oggetti scritti a mano con `nodeType` in un file `.content.ts` o `.content.js` vengono elencati con il loro file e la loro riga, senza essere riscritti: sostituiscili con la funzione corrispondente (`t()`, `enu()`…). I file già nella sintassi `$` restano invariati.
7. **Plugin di lint e Prettier** - Quando il progetto usa ESLint / oxlint per il lint o Prettier per la formattazione, installa `eslint-plugin-intlayer` / `prettier-plugin-intlayer` se mancano e li registra: `...intlayer.configs.recommended` nella flat config di ESLint, le regole in `.oxlintrc.json` e il plugin nella config di Prettier (JSON, YAML, JavaScript o TypeScript). Se la forma di una config non può essere modificata in sicurezza, il comando mostra lo snippet da incollare.
8. **Server MCP** - Punta le voci MCP stdio di Intlayer del progetto (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) a `@intlayer/mcp@<tag>`, così `npx` avvia il server aggiornato invece di una copia in cache.
9. **Skill** - Cerca gli skill Intlayer (`intlayer-usage`, `intlayer-react`…) installati da [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) nella cartella di ogni strumento IA (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), workspace inclusi. I file che differiscono dalla versione corrente, compresi i riferimenti alla documentazione, vengono riscritti, quindi le modifiche che vi hai apportato vengono sostituite. Non viene aggiunto nessun nuovo skill e gli altri tuoi skill restano invariati.

## Esempi:

### Elenca gli aggiornamenti disponibili senza applicarli:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Aggiorna alla versione canary:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Output di esempio:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Note:

- Esegui il comando dalla directory principale del repository per aggiornare ogni workspace. Eseguilo da un workspace per aggiornare solo quel workspace.
- Se il tuo codice importa direttamente un pacchetto deprecato, aggiorna quell'import: il pacchetto viene rimosso senza controllare i tuoi file sorgente.
- I pacchetti la cui versione non può essere recuperata (pacchetto privato o non pubblicato) vengono elencati e lasciati invariati. Se non se ne può recuperare nessuna (offline, proxy, dist-tag sconosciuto), il comando si ferma prima di scrivere qualsiasi file.
- Gli skill provengono dalla versione della CLI che esegui. Usa `npx intlayer@latest upgrade` per ottenere i più recenti.
- Se l'installazione fallisce, gli intervalli aggiornati vengono conservati in `package.json`. Esegui manualmente il comando di installazione del tuo gestore di pacchetti.

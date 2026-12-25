---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: tradurre doc Markdown"
description: Scopri come tradurre automaticamente i file di documentazione utilizzando servizi di traduzione AI.
keywords:
  - Traduci
  - Documento
  - Documentazione
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Traduci Documento

Il comando `doc translate` traduce automaticamente i file di documentazione da una locale base a locali target utilizzando servizi di traduzione AI.

## Punti chiave:

- Divide i file markdown grandi in parti che rientrano nella finestra di contesto del modello AI.
- Riprova una parte quando il formato di output è errato.
- Invia il contesto della tua applicazione e le parti adiacenti per migliorare l'accuratezza.
- Sovrascrive le traduzioni esistenti. Passa `--skip-if-exists` per conservarle.
- Elabora file, parti e locali in parallelo con una coda.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` e `--locales` sono obbligatori. Gli esempi seguenti li omettono per mostrare un'opzione alla volta.

## Argomenti:

**Opzioni lista file:**

- **`--doc-pattern [docPattern...]`**: Pattern glob per selezionare i file di documentazione da tradurre.

  > Esempio: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Pattern glob da escludere dalla traduzione.

  > Esempio: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Salta il file se è stato modificato prima del tempo indicato.
  - Tempo assoluto, come "2025-12-05" (stringa o Date)
  - Tempo relativo in ms, come `1 * 60 * 60 * 1000` (1 ora)
  - Legge l'ora di aggiornamento del file tradotto con `fs.stat`, quindi Git o altri strumenti che modificano i file possono influenzarla.

  > Esempio: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Salta il file se è stato modificato entro il tempo indicato.
  - Tempo assoluto, come "2025-12-05" (stringa o Date)
  - Tempo relativo in ms, come `1 * 60 * 60 * 1000` (1 ora)
  - Legge l'ora di aggiornamento del file tradotto con `fs.stat`, quindi Git o altri strumenti che modificano i file possono influenzarla.

  > Esempio: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Salta il file se esiste già.

  > Esempio: `npx intlayer doc translate --skip-if-exists`

**Opzioni di output delle voci:**

- **`--locales [locales...]`**: Locali di destinazione per tradurre la documentazione.

  > Esempio: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: Locale sorgente da cui tradurre.

  > Esempio: `npx intlayer doc translate --base-locale en`

**Opzioni di elaborazione dei file:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Numero di parti tradotte simultaneamente, su tutti i file e le locali. Predefinito: 20.

  > Esempio: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**Opzioni AI:**

- **`--model [model]`**: Il modello AI da utilizzare per la traduzione (es. `gpt-3.5-turbo`).
- **`--provider [provider]`**: Il provider AI da utilizzare per la traduzione.
- **`--temperature [temperature]`**: Impostazione della temperatura per il modello AI.
- **`--api-key [apiKey]`**: Fornisci la tua chiave API per il servizio AI.
- **`--application-context [applicationContext]`**: Fornisci un contesto aggiuntivo per la traduzione AI.
- **`--data-serialization [dataSerialization]`**: Il formato di serializzazione dei dati da utilizzare per le funzionalità AI di Intlayer. Opzioni: `json` (standard, affidabile), `toon` (meno token, meno coerente).
- **`--custom-prompt [prompt]`**: Personalizza il prompt base di traduzione. Nella maggior parte dei casi, preferisci `--custom-instructions`.

  > Esempio: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "La mia applicazione è un negozio di gatti"`

**Opzioni variabili d'ambiente:**

- **`--env`**: Specifica l'ambiente (es. `development`, `production`).
- **`--env-file [envFile]`**: Fornisce un file ambiente personalizzato da cui caricare le variabili.
- **`--base-dir`**: Specifica la directory base per il progetto.
- **`--no-cache`**: Disabilita la cache.

  > Esempio: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.

  > Esempio: `npx intlayer doc translate --ci`

**Opzioni di log:**

- **`--verbose`**: Abilita il logging dettagliato per il debugging. (impostazione predefinita a true usando la CLI)

  > Esempio: `npx intlayer doc translate --verbose`

**Opzioni istruzioni personalizzate:**

- **`--custom-instructions [customInstructions]`**: Istruzioni aggiunte al prompt, come regole di formattazione o di traduzione degli URL.

  > Esempio: `npx intlayer doc translate --custom-instructions "Evita di tradurre gli URL e mantieni il formato markdown"`

  > Esempio: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Opzioni Git:**

- **`--git-diff`**: Esegui solo sui file modificati tra la base (predefinita `origin/main`) e il branch corrente (predefinito `HEAD`).
- **`--git-diff-base`**: Specifica il riferimento base per il git diff (predefinito `origin/main`).
- **`--git-diff-current`**: Specifica il riferimento corrente per il git diff (predefinito `HEAD`).
- **`--uncommitted`**: Includi le modifiche non committate.
- **`--unpushed`**: Includi le modifiche non pushate.
- **`--untracked`**: Includi i file non tracciati.

  > Esempio: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Esempio: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> Il percorso del file di output è costruito sostituendo questi pattern:
>
> - `/{{baseLocale}}/` con `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` con `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` con `_{{locale}}.`
> - `{{baseLocale}}_` con `{{locale}}_`
> - `.{{baseLocale}}.` con `.{{locale}}.`
>
> Se nessun pattern corrisponde, `.{{locale}}` viene aggiunto prima dell'estensione del file: `./my/file.md` diventa `./my/file.fr.md` per il francese.

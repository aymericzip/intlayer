---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: revisionare le doc tradotte"
description: Scopri come revisionare i file di documentazione per qualità, coerenza e completezza tra diverse localizzazioni.
keywords:
  - Revisione
  - Documento
  - Documentazione
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Aggiunto il flag `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Aggiunta opzione --log"
author: aymericzip
---

# Revisione Documento

Il comando `doc review` analizza i file di documentazione per qualità, coerenza e completezza tra diverse localizzazioni.

## Punti chiave:

- Divide i file markdown grandi in chunk che rientrano nella finestra di contesto del modello di IA.
- Salta i chunk già tradotti e non modificati.
- Elabora file e locale in parallelo con una coda.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` e `--locales` sono obbligatori. Gli esempi seguenti li omettono per mostrare un'opzione alla volta.

Usalo per verificare che i file già tradotti siano corretti. Nella maggior parte dei casi:

- Usa `doc translate` quando il file tradotto non esiste ancora.
- Usa `doc review` quando esiste già.

> Rivedere un intero file consuma più token di input che tradurlo, ma `doc review` salta le parti non modificate.

## Argomenti:

**Opzioni lista file:**

- **`--doc-pattern [docPattern...]`**: Pattern glob dei file da rivedere.

  > Esempio: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Pattern glob dei file da escludere.

  > Esempio: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Salta il file se è stato modificato prima del tempo indicato.
  - Orario assoluto, come "2025-12-05" (string o Date)
  - Tempo relativo in ms, come `1 * 60 * 60 * 1000` (1 ora)
  - Legge la data di aggiornamento del file con `fs.stat`, quindi Git o altri strumenti che modificano i file possono influire.

  > Esempio: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Salta il file se è stato modificato entro il tempo indicato.
  - Orario assoluto, come "2025-12-05" (string o Date)
  - Tempo relativo in ms, come `1 * 60 * 60 * 1000` (1 ora)
  - Legge la data di aggiornamento del file con `fs.stat`, quindi Git o altri strumenti che modificano i file possono influire.

  > Esempio: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Salta il file se esiste già.

  > Esempio: `npx intlayer doc review --skip-if-exists`

**Opzioni di modalità di revisione:**

- **`--mode [mode]`**: Come viene eseguita la revisione. Il valore predefinito è `apply`.

  - `apply`: traduce con l'IA i blocchi divergenti e scrive i file.
  - `report`: nessuna chiamata IA. Registra i blocchi che richiedono attenzione (numeri di riga e contenuto, locale base e di destinazione), così un altro agente può scrivere le traduzioni.
  - `synthesis`: nessuna chiamata IA e nessun output per blocco. Registra solo il riepilogo finale.

  > Esempio: `npx intlayer doc review --mode report`

  > Esempio: `npx intlayer doc review --mode synthesis`

Ogni modalità termina con una sintesi: i documenti allineati al documento base e quelli con blocchi ancora da modificare.

**Opzioni di output delle voci:**

- **`--locales [locales...]`**: Locale di destinazione da rivedere.

  > Esempio: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Locale sorgente (documento base) con cui confrontare.

  > Esempio: `npx intlayer doc review --base-locale en`

**Opzioni di elaborazione dei file:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Numero di revisioni (un file in un locale) eseguite contemporaneamente. Predefinito: 3, max: 10.

  > Esempio: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Opzioni AI:**

- **`--model [model]`**: Modello di IA (es. `gpt-3.5-turbo`).
- **`--provider [provider]`**: Provider di IA.
- **`--temperature [temperature]`**: Temperatura del modello di IA.
- **`--api-key [apiKey]`**: La tua chiave API per il servizio di IA.
- **`--application-context [applicationContext]`**: Contesto aggiuntivo per l'IA.
- **`--data-serialization [dataSerialization]`**: Formato dei dati delle funzionalità IA: `json` (standard, affidabile), `toon` (meno token, meno coerente).
- **`--custom-prompt [prompt]`**: Personalizza il prompt di revisione di base. Nella maggior parte dei casi, preferisci `--custom-instructions`.

  > Esempio: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "La mia applicazione è un negozio di gatti"`

**Opzioni variabili d'ambiente:**

- **`--env`**: Specifica l'ambiente (es. `development`, `production`).
- **`--env-file [envFile]`**: Fornisce un file ambiente personalizzato da cui caricare le variabili.
- **`--base-dir`**: Specifica la directory base per il progetto.
- **`--no-cache`**: Disabilita la cache.

  > Esempio: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.

  > Esempio: `npx intlayer doc review --ci`

**Opzioni di log:**

- **`--verbose`**: Abilita il logging dettagliato per il debugging. (impostazione predefinita a true usando la CLI)

  > Esempio: `npx intlayer doc review --verbose`

**Opzioni istruzioni personalizzate:**

- **`--custom-instructions [customInstructions]`**: Istruzioni aggiunte al prompt, come regole di formattazione o di traduzione degli URL.

  > Esempio: `npx intlayer doc review --custom-instructions "Evita di tradurre gli URL e mantieni il formato markdown"`

  > Esempio: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Opzioni Git:**

- **`--git-diff`**: Esegue solo sui file modificati tra la base (predefinita `origin/main`) e il branch corrente (predefinito `HEAD`).
- **`--git-diff-base`**: Specifica il riferimento base per il git diff (predefinito `origin/main`).
- **`--git-diff-current`**: Specifica il riferimento corrente per il git diff (predefinito `HEAD`).
- **`--uncommitted`**: Includi le modifiche non committate.
- **`--unpushed`**: Includi le modifiche non pushate.
- **`--untracked`**: Includi i file non tracciati.

  > Esempio: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Esempio: `npx intlayer doc review --uncommitted --unpushed --untracked`

> Il percorso del file di output si ottiene sostituendo questi pattern:
>
> - `/{{baseLocale}}/` con `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` con `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` con `_{{locale}}.`
> - `{{baseLocale}}_` con `{{locale}}_`
> - `.{{baseLocale}}.` con `.{{locale}}.`
>
> Se nessun pattern corrisponde, `.{{locale}}` viene aggiunto prima dell'estensione del file: `./my/file.md` diventa `./my/file.fr.md` per il francese.

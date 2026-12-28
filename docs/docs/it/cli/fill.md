---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: tradurre i dizionari con l'IA"
description: "Completa le traduzioni mancanti, verifica quelle esistenti e traduci i dizionari di Intlayer con l'IA dalla CLI, in locale o in CI."
keywords:
  - Riempire
  - Controllare
  - Tradurre
  - Dizionari
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Riempire / controllare / tradurre dizionari

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` controlla i tuoi file di dichiarazione dei contenuti alla ricerca di traduzioni mancanti, incoerenze strutturali e discrepanze di tipo, poi scrive gli aggiornamenti che mantengono i tuoi dizionari coerenti e completi.

<iframe title="I tuoi file JSON i18n, controllati e completati dall'IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Punti Chiave:

- Divide i file JSON di grandi dimensioni in chunk per rispettare i limiti della finestra di contesto del modello di IA.
- Riprova la traduzione se il formato dell'output è errato.
- Incorpora il contesto specifico dell'applicazione e del file per migliorare l'accuratezza della traduzione.
- Per i contenuti estratti dal compilatore, invia il componente sorgente insieme alle stringhe, così che ognuna venga tradotta sapendo dove viene mostrata (pulsante, titolo, placeholder…).
- In modalità `complete`, non sovrascrive mai le traduzioni esistenti.
- Elabora file, chunk e locale in parallelo utilizzando un sistema di queue per aumentare la velocità.

## Alias:

- `fill` non ha alias: `intlayer dictionary` (`dictionaries`, `dic`) raggruppa solo `build`, `watch`, `pull` e `push`.

## Esempi di output:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Argomenti:

**Opzioni lista file:**

- **`-f, --file [files...]`**: Una lista di file specifici di dichiarazione dei contenuti da controllare. Se non fornito, verranno controllati tutti i file `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` scoperti in base alla configurazione del tuo file.

  > Esempio: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Filtra i dizionari in base alle chiavi. Se non fornito, verranno controllati tutti i dizionari.

  > Esempio: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Filtra i dizionari in base alle chiavi (alias di --keys).

  > Esempio: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Esclude i dizionari in base alle chiavi. Se non fornito, verranno controllati tutti i dizionari.

  > Esempio: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Esclude i dizionari in base alle chiavi (alias di --excluded-keys).

  > Esempio: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Filtra i dizionari per percorso del file. La corrispondenza è esatta, relativa alla directory base: i pattern glob non vengono espansi.

  > Esempio: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Opzioni di output delle voci:**

- **`--source-locale [sourceLocale]`**: La locale sorgente da cui tradurre. Se non specificata, verrà usata la locale predefinita dalla tua configurazione.

- **`--output-locales [outputLocales...]`**: Locali di destinazione in cui tradurre. Se non specificate, verranno usate tutte le locali della tua configurazione eccetto la locale sorgente.

- **`--mode [mode]`**: Modalità di traduzione: `complete`, `review`. Il valore predefinito è `complete`. `complete` riempirà tutti i contenuti mancanti, `review` riempirà i contenuti mancanti e rivedrà le chiavi esistenti.

**Opzioni Git:**

- **`--git-diff`**: Esegui solo sui dizionari che includono modifiche dalla base (predefinita `origin/main`) al ramo corrente (predefinito: `HEAD`).
- **`--git-diff-base`**: Specifica il riferimento base per il git diff (predefinito `origin/main`).
- **`--git-diff-current`**: Specifica il riferimento corrente per il git diff (predefinito `HEAD`).
- **`--uncommitted`**: Includi le modifiche non commesse.
- **`--unpushed`**: Includi le modifiche non pushate.
- **`--untracked`**: Includi i file non tracciati.

  > Esempio: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Esempio: `npx intlayer fill --uncommitted --unpushed --untracked`

**Opzioni AI:**

- **`--model [model]`**: Il modello AI da utilizzare per la traduzione (predefinito: `claude-haiku-5-5`). Applicato solo con la tua chiave API, o con `ollama` / `lmstudio`.
- **`--provider [provider]`**: Il provider AI da utilizzare per la traduzione. Predefinito: `ai.provider` della tua configurazione, altrimenti `anthropic`.
- **`--temperature [temperature]`**: Impostazione della temperatura per il modello AI.
- **`--api-key [apiKey]`**: Fornisci la tua chiave API per il servizio AI.
- **`--custom-prompt [prompt]`**: Fornisci un prompt personalizzato per le tue istruzioni di traduzione.
- **`--application-context [applicationContext]`**: Fornisci un contesto aggiuntivo per la traduzione AI.
- **`--data-serialization [dataSerialization]`**: Il formato di serializzazione dei dati da utilizzare per le funzionalità AI di Intlayer. Opzioni: `json` (standard, affidabile), `toon` (meno token, meno coerente).

  > Esempio: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "La mia applicazione è un negozio di gatti"`

**Opzioni per le variabili d'ambiente:**

- **`-e, --env`**: Specifica l'ambiente (es. `development`, `production`).
- **`--env-file [envFile]`**: Fornisce un file di ambiente personalizzato da cui caricare le variabili.

  > Esempio: `npx intlayer fill --env-file .env.production.local`

  > Esempio: `npx intlayer fill --env production`

**Opzioni di configurazione:**

- **`--base-dir`**: Specifica la directory base per il progetto.

  > Esempio: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Disabilita la cache.

  > Esempio: `npx intlayer fill --no-cache`

- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.

  > Esempio: `npx intlayer fill --ci`

**Opzioni di preparazione:**

- **`--build`**: Forza la build dei dizionari prima del riempimento, `--build false` la salta. Senza l'opzione viene usata la cache della build.

- **`--skip-metadata`**: Salta il riempimento dei metadati mancanti (descrizione, titolo, tag) per i dizionari.

- **`--no-component-context`**: Non inviare all'IA il componente sorgente dei dizionari estratti dal compilatore. Per impostazione predefinita, il codice del componente (troncato a 30.000 caratteri) viene allegato alla richiesta di traduzione come contesto.

**Opzioni di log:**

- **`--verbose`**: Abilita il logging dettagliato per il debug. (impostazione predefinita a true usando la CLI)

## Tradurre con Claude Code, Codex o OpenCode

Se hai già effettuato l'accesso a un agente di coding, `intlayer fill` può tradurre con quello. Non serve una chiave API:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Per usarlo come predefinito, imposta il provider nella configurazione:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Installa la CLI dell'agente ed effettua l'accesso, poi installa `@intlayer/ai` nel tuo progetto.
- Intlayer avvia la CLI sulla tua macchina e non legge mai le sue credenziali. L'utilizzo viene conteggiato sul tuo account e sui suoi limiti.
- `claude-code` usa il modello `haiku` per impostazione predefinita, `codex` e `opencode` scelgono il proprio. Cambialo con `--model`.
- Se `ANTHROPIC_API_KEY` è impostata nel tuo ambiente, Claude Code usa quella chiave invece del tuo abbonamento.
- Questi provider funzionano solo nella CLI, non in Studio. `--temperature` non ha effetto su di essi.

## Esempio:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Questo comando tradurrà il contenuto dall'inglese al francese e allo spagnolo per tutti i file di dichiarazione del contenuto nella directory `src/home/` utilizzando il modello Claude Haiku 5.5.

## Domande frequenti

<FAQ>

<Question title="Serve un account Intlayer per tradurre con intlayer fill?">

No. Con la tua chiave del provider AI (`--api-key` o `ai.apiKey` nella configurazione) e il package `@intlayer/ai` installato, la traduzione viene eseguita sulla tua macchina e paghi il tuo provider. Ollama non richiede chiavi. Senza una chiave locale, il comando passa dal backend di Intlayer, che richiede le credenziali di Studio (`npx intlayer login`).

</Question>

<Question title="Quali provider AI supporta intlayer fill?">

Anthropic è quello predefinito. Puoi anche impostare `ai.provider` o `--provider` su OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI o un modello locale con Ollama, tra gli altri. La [documentazione della configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md) elenca tutti i valori accettati. Scegli il modello con `ai.model` o `--model`.

</Question>

<Question title="Come traduco solo il contenuto modificato in una pull request?">

Esegui `fill` con `--git-diff`. Limita l'esecuzione ai dizionari con modifiche tra un riferimento base e quello corrente, di default `origin/main` e `HEAD`:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

In CI, scarica abbastanza cronologia git perché il branch base sia disponibile.

</Question>

</FAQ>

---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrare da svelte-i18n a Intlayer"
description: "Migra un'app Svelte o SvelteKit da svelte-i18n a Intlayer passo dopo passo. Mantieni funzionanti gli store $_, $date e $number con il compat adapter @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leggere i file di messaggi con una regola di contenuto al posto del plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrare da svelte-i18n a Intlayer

## Perché migrare da svelte-i18n a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Intlayer distribuisce solo i dizionari usati da ogni pagina, non interi file di locale. La libreria nativa `svelte-intlayer` pesa **3,8 KiB** con gzip, contro i 16,6 KiB di `svelte-i18n`. Nella stessa app di 10 pagine in 10 lingue, una pagina scarica **42,7 KB** di JavaScript invece di 55,9 KB con il caricamento dinamico con scope, e 62,2 KB invece di 106,3 KB con il caricamento statico ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/svelte.md)). Questi dati misurano `svelte-intlayer` nativo, non l'adapter di compatibilità.

![Dimensione della libreria misurata su Svelte, con gzip: 3,8 KiB per svelte-intlayer, 16,6 KiB per svelte-i18n, 1,8 KiB per paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Manutenibilità">

I dizionari sono **tipizzati**: con `useIntlayer`, una chiave o un campo errato è un errore TypeScript. Gli id di `$_` restano semplici stringhe. I contenuti possono stare accanto ai componenti che li usano.

</Accordion>
<Accordion header="Agente IA">

Il contenuto co-locato **riduce il contesto necessario** agli LLM. Intlayer include una **CLI** per verificare le traduzioni mancanti, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**, un **[server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)** e delle **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**.

</Accordion>
<Accordion header="Automazione">

Traduci i messaggi mancanti nella tua pipeline CI/CD con l'LLM che preferisci, oppure in background con l[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md).

</Accordion>
<Accordion header="Scalare con i non sviluppatori">

Intlayer fornisce un **[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)** self-hosted e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)** perché traduttori e copywriter possano modificare i contenuti in tempo reale.

</Accordion>
</AccordionGroup>

> Per capire da dove vengono queste librerie, leggi [la storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md).

## Strategie di migrazione

1. **Compat adapter (consigliato per le app esistenti)**: installa `@intlayer/svelte-i18n`. Espone la stessa API di `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) e serve i messaggi dai dizionari Intlayer. ICU MessageFormat funziona come prima.
2. **Migrazione completa**: sostituisci gradualmente gli store svelte-i18n con `useIntlayer` di `svelte-intlayer` e file `.content.ts` accanto ai tuoi componenti.

## Indice

<TOC/>

## Migrazione rapida

<Steps>
<Step number={1} title="Configurazione rapida con `intlayer init`">

Esegui il comando `init` nella root del tuo progetto:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Rileva `svelte-i18n` e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer e l'adapter `@intlayer/svelte-i18n`
- sposta `svelte-i18n` nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi esistenti
- aggiunge `svelteI18n()` a `vite.config.ts`
- lascia intatti route, provider e layout

Con `--interactive`, puoi anche aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, i passi da 2 a 4 sono già fatti: controlla i file generati, poi prosegui con il passo 5. Nella content rule, imposta `format: "icu"`: al momento `init` scrive `i18next`, che mostra `{name}` come testo semplice.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti Intlayer e l'adapter di compatibilità:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Mantieni installato `svelte-i18n` (basta in `devDependencies`): gli import `svelte-i18n` invariati ne prendono i tipi TypeScript.

</Step>
<Step number={3} title="Configurare Intlayer">

Punta una regola di contenuto ai tuoi file di traduzione esistenti. Con un file per namespace (`src/locales/en/home.json`), ogni file diventa un dizionario:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` viene risolto nel campo `title` del dizionario `home`. Se usi un unico file per locale (`src/locales/en.json`) con namespace annidati, usa invece `content: ({ locale }) => \`./src/locales/${locale}.json\``: ogni chiave di primo livello diventa un dizionario.

</Step>
<Step number={4} title="Aggiungere il plugin Vite">

`svelteI18n()` esegue il build di Intlayer e crea un alias di `svelte-i18n` verso `@intlayer/svelte-i18n`, senza modifiche ai file sorgente.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Per SvelteKit, aggiungi `svelteI18n()` dopo `sveltekit()` nello stesso array `plugins`.

</Step>
<Step number={5} title="Semplificare la configurazione i18n">

Mantieni `init()`, ma rimuovi `register()` e `addMessages()`: i messaggi provengono dai dizionari Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

I tuoi componenti continuano a funzionare senza modifiche:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Impostare `$locale = 'fr'` cambia la lingua sia per gli store svelte-i18n sia per `useIntlayer`.

## Migrazione completa

<Steps>
<Step number={6} title="Rinomina esplicita degli import (opzionale)" isOptional={true}>

Il plugin Vite gestisce già gli alias. Per rendere esplicita la dipendenza:

| Prima                                        | Dopo                                                   |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Spostare il contenuto in file .content.ts" isOptional={true}>

I nuovi componenti possono usare il contenuto nativo di Intlayer, accanto alle chiamate svelte-i18n esistenti:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Attivare la traduzione con IA" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Le traduzioni completate vengono riscritte nei tuoi file JSON. Consulta la [documentazione della CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per la configurazione dell'IA.

</Step>
</Steps>

## Cosa puoi eliminare dopo la migrazione

| File / pattern                          | Perché non serve più                                          |
| --------------------------------------- | ------------------------------------------------------------- |
| Chiamate `register()` / `addMessages()` | I dizionari sono compilati e caricati da Intlayer.            |
| `waitLocale()` prima del render         | I messaggi sono disponibili non appena la locale è impostata. |

## Configurare TypeScript

Includi i tipi generati nel tuo `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configurazione Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Domande frequenti

<FAQ>

<Question title="Posso ancora caricare alcuni messaggi a runtime con register() di svelte-i18n?">

Sì. L'adattatore mantiene `register()`, `addMessages()` e `waitLocale()` per i cataloghi che vivono fuori da Intlayer, come i messaggi recuperati dalla tua API. I messaggi che arrivano dai file della tua content rule non ne hanno bisogno, quindi rimuovi i loader che importavano quei file.

</Question>

<Question title="Come passo da un unico file en.json a contenuto per componente in Svelte?">

Parti con `` content: ({ locale }) => `./src/locales/${locale}.json` ``, così ogni chiave di primo livello diventa un dizionario e le chiamate `$_` restano invariate. Poi sposta una chiave alla volta in un file `.content.ts` accanto al suo componente, leggila con `useIntlayer` da `svelte-intlayer` ed elimina la chiave da tutti i file JSON.

</Question>

</FAQ>

## Go Further

- [Compat adapter svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/svelte-i18n.md)
- [Regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)
- [Intlayer con Vite e Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+svelte.md)
- [Intlayer con SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_svelte_kit.md)
- [Editor visuale Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

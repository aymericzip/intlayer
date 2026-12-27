---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrare da Lingui a Intlayer"
description: "Migra un'app React da Lingui a Intlayer passo dopo passo. Mantieni funzionanti le macro Lingui, useLingui e <Trans> con il compat adapter @intlayer/lingui."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Configurazione delle macro con `@rolldown/plugin-babel` per `@vitejs/plugin-react` 6. Leggere i file di messaggi con una regola di contenuto al posto del plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrare da Lingui a Intlayer

## Perché migrare da Lingui a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Lingui carica un catalogo compilato per locale, contenente tutti i messaggi dell'app. Intlayer suddivide il contenuto per dizionario e invia solo ciò che ogni pagina usa.

In una build statica di TanStack Start (React), una pagina scarica **135,0 KB** di JavaScript gzip con `react-intlayer`, contro 181,6 KB con Lingui. Con il contenuto suddiviso per pagina e locale, la pagina con Lingui è più leggera: 121,8 KB contro 127,8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Manutenibilità">

I dizionari Intlayer sono **completamente tipizzati** e possono stare accanto ai componenti che li usano. Nessun passaggio `compile` da ricordare: il plugin del bundler genera i dizionari, e i file `.content.ts` non richiedono nemmeno `extract`.

</Accordion>
<Accordion header="Agente IA">

Il contenuto co-locato **riduce il contesto necessario** agli LLM. Intlayer include una **CLI** per verificare le traduzioni mancanti, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**, un **[server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)** e delle **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**.

</Accordion>
<Accordion header="Automazione">

Traduci i messaggi mancanti nella tua pipeline CI/CD con l'LLM che preferisci, oppure in background con [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md).

</Accordion>
<Accordion header="Scalare con i non sviluppatori">

Intlayer fornisce un **[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)** self-hosted e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)** perché traduttori e copywriter possano modificare i contenuti in tempo reale.

</Accordion>
</AccordionGroup>

> Per capire da dove vengono queste librerie, leggi [la storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md).

## Strategie di migrazione

1. **Compat adapter (consigliato per le app esistenti)**: installa `@intlayer/lingui`. Espone la stessa API di `@lingui/core` e `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) e serve i messaggi dai dizionari Intlayer. Le tue macro (`` t`…` ``, `<Trans>`, `msg`, `plural`) continuano a compilare esattamente come prima.
2. **Migrazione completa**: sostituisci gradualmente le chiamate Lingui con `useIntlayer` e file `.content.ts` accanto ai tuoi componenti.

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

Rileva Lingui e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer e l'adapter `@intlayer/lingui`
- sposta Lingui nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi esistenti
- fa puntare l'import del plugin Vite di Lingui a `@intlayer/lingui/plugin`
- lascia intatti route, provider e layout

Con `--interactive`, puoi anche aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, i passi da 2 a 4 sono già fatti: controlla i file generati per completare la migrazione rapida.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti Intlayer e l'adapter di compatibilità:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> Mantieni installati `@lingui/core`, `@lingui/react` (≥ 6.3) e il tuo plugin per le macro (`@lingui/babel-plugin-lingui-macro` o `@lingui/swc-plugin`). Le macro continuano a essere eseguite e i package Lingui forniscono i tipi TypeScript.

</Step>
<Step number={3} title="Configurare Intlayer">

Intlayer legge i tuoi cataloghi Lingui come fonte di verità. Con l'organizzazione predefinita di Lingui (`src/locales/{locale}/messages.po`), punta una regola di contenuto su di essi:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="Usare cataloghi JSON">

Con `@lingui/format-json`, punta la regola ai file JSON:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Usa id di messaggio espliciti (`t({ id: "hero.title", message: "Welcome" })` o `<Trans id="hero.title">`). Gli id generati dal testo sorgente non vengono risolti nei cataloghi.

</Step>
<Step number={4} title="Sostituire il plugin Vite di Lingui">

Sostituisci `@lingui/vite-plugin` con `@intlayer/lingui/plugin`. Il binding resta `lingui()`: esegue il build di Intlayer e crea alias di `@lingui/core` e `@lingui/react` verso `@intlayer/lingui`, senza modifiche ai file sorgente.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Mantieni il plugin delle macro nel plugin React (Babel o `@lingui/swc-plugin`), così le macro vengono compilate in chiamate `i18n._()` prima che Intlayer le risolva.

`@vitejs/plugin-react` 6 (Vite 8) non ha l'opzione `babel`. Esegui invece il plugin delle macro tramite `@rolldown/plugin-babel`:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> Il plugin delle macro legge `lingui.config.js` e fallisce senza di esso: mantieni quel file, anche se `lingui compile` non è più necessario.

</Step>
</Steps>

I tuoi componenti continuano a funzionare senza modifiche:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

Il cambio di locale passa sempre da `i18n.activate(locale)`, che aggiorna ogni consumer di `useLingui()`.

## Migrazione completa

<Steps>
<Step number={5} title="Rimuovere il caricamento dei cataloghi a runtime" isOptional={true}>

I messaggi ora provengono dai dizionari Intlayer compilati al build. Le chiamate a `i18n.load()` / `i18n.loadAndActivate()` servono solo come fallback, e `i18n.load()` mostra un avviso in sviluppo. Sostituiscile con `i18n.activate(locale)` ed elimina il passaggio `lingui compile`. Mantieni `lingui extract` per raccogliere i nuovi id di messaggio.

</Step>
<Step number={6} title="Rinomina esplicita degli import (opzionale)" isOptional={true}>

Il plugin Vite gestisce già gli alias. Per rendere esplicita la dipendenza:

| Prima                                              | Dopo                                                  |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Spostare il contenuto in file .content.ts" isOptional={true}>

I nuovi componenti possono usare il contenuto nativo di Intlayer, accanto alle chiamate Lingui esistenti:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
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

Le traduzioni completate vengono riscritte nei tuoi cataloghi Lingui. Consulta la [documentazione della CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per la configurazione dell'IA.

</Step>
</Steps>

## Cosa puoi eliminare dopo la migrazione

| File / pattern                                | Perché non serve più                                         |
| --------------------------------------------- | ------------------------------------------------------------ |
| `i18n.load()` / import dinamici dei cataloghi | I dizionari sono compilati e caricati da Intlayer.           |
| `lingui compile` e cataloghi `.js` compilati  | Intlayer genera i dizionari direttamente dai tuoi cataloghi. |
| `@lingui/vite-plugin`                         | Sostituito da `lingui()` di `@intlayer/lingui/plugin`.       |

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

<Question title="Perché i miei messaggi Lingui mostrano il testo sorgente dopo la migrazione a Intlayer?">

Nella maggior parte dei casi il messaggio non ha un id esplicito. Gli id che Lingui genera dal testo sorgente non vengono risolti nei cataloghi, quindi l'adattatore ripiega sul messaggio sorgente. Scrivi `t({ id: "hero.title", message: "Welcome" })` o `<Trans id="hero.title">`, poi esegui `lingui extract` per aggiornare i cataloghi.

</Question>

<Question title="Mi servono ancora lingui extract e lingui compile dopo la migrazione?">

Mantieni `lingui extract`: continua a raccogliere i nuovi id dei messaggi nei cataloghi. Elimina `lingui compile`, perché Intlayer costruisce i dizionari direttamente dai cataloghi PO o JSON. Mantieni anche `lingui.config.js` e il plugin delle macro, perché le macro devono comunque essere compilate in chiamate `i18n._()`.

</Question>

<Question title="Come uso @intlayer/lingui con Vite 8 e @vitejs/plugin-react 6?">

La versione 6 di `@vitejs/plugin-react` ha rimosso l'opzione `babel`, quindi esegui il plugin delle macro Lingui tramite `@rolldown/plugin-babel` e aggiungi dopo `lingui()` da `@intlayer/lingui/plugin`:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Compat adapter Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/lingui.md)
- [Regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)
- [Intlayer con Vite e React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)
- [Editor visuale Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

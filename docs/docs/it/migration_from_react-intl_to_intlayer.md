---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrare da react-intl (FormatJS) a Intlayer"
description: "Migra un'app React da react-intl a Intlayer passo dopo passo. Mantieni funzionanti useIntl, FormattedMessage e tutti i componenti Formatted* con il compat adapter @intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leggere i file di messaggi con una regola di contenuto al posto del plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrare da react-intl (FormatJS) a Intlayer

## Perché migrare da react-intl a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Con react-intl, tutti i messaggi della locale vengono passati a `IntlProvider`, quindi ogni pagina porta con sé l'intero catalogo. Intlayer carica solo il contenuto necessario a ogni pagina. In un'app TanStack Start (React) con 10 pagine e 10 lingue, in modalità statica, una pagina scarica **135,0 KB** di JavaScript (gzip) con `react-intlayer`, contro 196,7 KB con `react-intl` e 117,3 KB senza libreria i18n. Con il contenuto diviso per pagina e lingua, il divario si riduce a 127,8 contro 132,9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)). Questi valori riguardano l'API nativa `react-intlayer` (passo 7). L'adapter `@intlayer/react-intl` non è misurato, e gli adapter misurati per altre librerie (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) non li raggiungono.

![JavaScript scaricato per pagina con 13 setup i18n per TanStack Start, static e scoped dynamic: da 120.8 KB con lingo.dev a 199.3 KB con @intlayer/use-intl, contro 117.3 KB senza i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Manutenibilità">

Gli id dei messaggi sono **tipizzati** sui tuoi dizionari quando importi da `@intlayer/react-intl` (passo 6): un id non valido fallisce il controllo dei tipi. Il contenuto può stare accanto ai componenti che lo usano.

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

1. **Compat adapter (consigliato per le app esistenti)**: installa `@intlayer/react-intl`. Espone la stessa API di `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) e serve i messaggi dai dizionari Intlayer. ICU MessageFormat, plurali, select e tag rich text funzionano come prima.
2. **Migrazione completa**: sostituisci gradualmente le chiamate react-intl con `useIntlayer` e file `.content.ts` accanto ai tuoi componenti.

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

Rileva `react-intl` e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer e l'adapter `@intlayer/react-intl`
- sposta `react-intl` nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi esistenti
- aggiunge `reactIntl()` a `vite.config.ts`
- lascia intatti route, provider e layout

Con `--interactive`, puoi anche aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, i passi da 2 a 4 sono già fatti: controlla i file generati, poi prosegui con il passo 5.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti Intlayer e l'adapter di compatibilità:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Mantieni `react-intl` installato: l'adapter lo dichiara come peer dependency e ne usa i tipi (`devDependencies` è sufficiente).

</Step>
<Step number={3} title="Configurare Intlayer">

Punta una regola di contenuto ai tuoi file di messaggi esistenti. I cataloghi react-intl sono mappe piatte di id con punti:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → dizionario `home`, chiave `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Il primo segmento di ogni id (`home`) diventa un dizionario Intlayer, quindi ogni pagina carica solo i dizionari che usa. Quando Intlayer riscrive le traduzioni, il file mantiene la sua forma piatta.

</Step>
<Step number={4} title="Aggiungere il plugin Vite">

`reactIntl()` esegue il build di Intlayer e crea un alias di `react-intl` verso `@intlayer/react-intl`, senza modifiche ai file sorgente.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Usi un altro bundler? Rinomina gli import in `@intlayer/react-intl` (vedi passo 6) e usa il plugin Intlayer per il tuo bundler, ad esempio `withIntlayer` di `next-intlayer/server` per Next.js.

</Step>
<Step number={5} title="Smettere di passare i messaggi a IntlProvider">

`IntlProvider` continua a funzionare, ma ora i messaggi sono caricati da Intlayer. Rimuovi la prop `messages` e l'import del catalogo:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Se `messages` viene ancora passato, viene ignorato e in sviluppo viene mostrato un avviso.

</Step>
</Steps>

I tuoi componenti continuano a funzionare senza modifiche (per gli id tipizzati, vedi il passo 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Migrazione completa

<Steps>
<Step number={6} title="Rinomina esplicita degli import (opzionale)" isOptional={true}>

Il plugin Vite gestisce già gli alias. Rinomina gli import per rendere esplicita la dipendenza e tipizzare gli id dei messaggi sui tuoi dizionari:

| Prima                                           | Dopo                                                      |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Spostare il contenuto in file .content.ts" isOptional={true}>

I nuovi componenti possono usare il contenuto nativo di Intlayer, accanto alle chiamate react-intl esistenti:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

Le traduzioni completate vengono riscritte nei tuoi file JSON. Consulta la [documentazione della CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per la configurazione dell'IA.

</Step>
</Steps>

## Cosa puoi eliminare dopo la migrazione

| File / pattern                                   | Perché non serve più                                                   |
| ------------------------------------------------ | ---------------------------------------------------------------------- |
| Prop `messages` e caricamento del catalogo       | I dizionari sono compilati e caricati da Intlayer.                     |
| Passaggio `formatjs compile`                     | Intlayer analizza i messaggi ICU direttamente dai file JSON.           |
| Generazione degli id con `babel-plugin-formatjs` | Usa id espliciti con punti perché ogni id corrisponda a un dizionario. |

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

<Question title="Perché i miei messaggi react-intl mancano dopo la migrazione a Intlayer?">

Controlla gli id dei messaggi. Il primo segmento puntato di un id nomina il dizionario, quindi `home.title` legge `title` in `home`. Gli id generati da `babel-plugin-formatjs` sono hash che non corrispondono a nessuna voce dei tuoi cataloghi. Assegna a ogni messaggio un id esplicito con i punti. Un messaggio mancante ripiega su `defaultMessage`, poi sull'id.

</Question>

<Question title="Posso migrare da react-intl in un progetto Next.js o Webpack?">

Sì, con un passaggio in più. `reactIntl()` copre solo Vite, quindi altrove rinomina gli import da `react-intl` in `@intlayer/react-intl` e aggiungi il plugin Intlayer del tuo bundler per costruire i dizionari, come `withIntlayer` da `next-intlayer/server` per Next.js.

</Question>

<Question title="Devo mantenere IntlProvider dopo la migrazione da react-intl?">

Sì. `IntlProvider` fornisce ancora ai componenti la locale e le impostazioni di formattazione, quindi continua a passare `locale` e `defaultLocale`. Solo la prop `messages` sparisce: Intlayer carica i messaggi dai propri dizionari, ignora la prop e avvisa in sviluppo. Puoi quindi eliminare il codice che importava un catalogo per locale.

</Question>

</FAQ>

## Go Further

- [Compat adapter react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/react-intl.md)
- [Regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)
- [Intlayer con Vite e React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)
- [Migrare da react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_react-i18next_to_intlayer.md)
- [Editor visuale Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

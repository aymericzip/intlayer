---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide acquisito da GT: conviene migrare nel 2027?"
description: "Paraglide JS fa parte di General Translation. Ecco come passare a Intlayer, estrarre i messaggi dai componenti e distribuire solo la locale corrente."
keywords:
  - Paraglide
  - Paraglide JS
  - Migrazione
  - General Translation
  - Intlayer
  - Compiler
  - TanStack Start
  - Internazionalizzazione
  - i18n
  - Dimensione del bundle
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Perché valutare una migrazione da Paraglide JS nel 2027?

Paraglide JS era una delle librerie i18n consigliate da TanStack. La guida i18n ufficiale di TanStack Router e l'esempio `start-i18n-paraglide` si basano entrambi su questa libreria.

Il 16 novembre 2026 Paraglide JS è entrato in General Translation (GT). Mantiene la licenza MIT e le applicazioni esistenti continuano a funzionare. La direzione è però cambiata: il [README di Paraglide](https://github.com/opral/paraglide-js) raccomanda General Translation per tradurre i file dei messaggi, mentre GT propone i propri SDK, [`gt-react` o `gt-next`](https://github.com/generaltranslation/gt), per riportare i testi nei componenti.

Il rischio è un peggioramento della manutenzione nei prossimi mesi. L'annuncio affida il progetto al team GT, ma non dice che il creatore o Inlang, l'azienda dietro Paraglide.js, siano entrati in GT. Quasi tutti i precedenti sviluppatori principali lavorano già altrove.
GT ha anche un proprio SDK da promuovere, ancora poco maturo a dicembre 2026 (vedi sotto). Sono promesse correzioni di bug e sicurezza, ma la roadmap punta su CLI di traduzione, dashboard e inferenza di GT. I download npm settimanali di [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) sono passati da 1,51 milioni (7-13 novembre) a 1,32 milioni (27 novembre-3 dicembre), circa il 13% in meno. Il secondo periodo comprende il Ringraziamento negli Stati Uniti: parte del calo è quindi stagionale.

Questa guida è per chi preferisce non dipendere da un'azienda che vende traduzioni. Intlayer genera traduzioni gratuitamente sul tuo computer, con le tue chiavi API (OpenAI, Anthropic, Mistral...) o un modello locale in Ollama o LM Studio.

<TOC/>

## I punti di forza di Paraglide

Paraglide compila ogni messaggio in una funzione JavaScript (`m.hero_title()`). Una pagina importa solo le funzioni che chiama, così il bundler elimina i messaggi delle altre pagine. Nel [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md), Paraglide carica lo 0% di contenuti di altre pagine, mentre molte librerie distribuiscono un grande JSON per locale.

- [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)

## I costi

Ogni funzione di messaggio importa il testo di tutte le locale:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Un visitatore francese scarica le versioni inglese, spagnola, tedesca... di ogni string della pagina. Con due locale, metà delle traduzioni è inutile. Con dieci, il 90% del contenuto tradotto consegnato non viene mai mostrato. Paraglide non offre un modo dinamico per risolvere il problema, e caricare una funzione per messaggio in lazy loading richiederebbe migliaia di richieste.

Il secondo costo è `getLocale()`. Senza provider, ogni chiamata `m.key()` risolve nuovamente la locale (cookie, storage, URL). Una pagina con 200 string lo fa 200 volte per rendering.

Altri dettagli in [Intlayer è più leggero di Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/is_intlayer_lighter_than_paraglide.md).

- [Is Intlayer lighter than Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/is_intlayer_lighter_than_paraglide.md)

## Pensato per Svelte, meno per React

Paraglide genera JavaScript nella tua codebase: lo stesso risultato funziona in Svelte, Vue, JavaScript vanilla o React. Nei template Svelte, `{m.hero_title()}` è idiomatico, e il benchmark Svelte + Vite è quello in cui il tree shaking funziona meglio.

- In React, una chiamata a funzione per string (`<>{m.hero_title()}</>`) può essere considerata un anti-pattern.
- React non sa che il risultato dipende dalla locale, quindi non esegue nuovi rendering quando cambia. Per impostazione predefinita, `setLocale()` di Paraglide ricarica l'intera pagina.
- La chiamata viene ripetuta a ogni rendering di ogni componente, inclusa la risoluzione della locale.
- Il contenuto ricco (un link o un `<strong>` in una frase) non entra in una funzione che restituisce una string.

Intlayer funziona con più framework, ma offre un'integrazione dedicata per ciascun framework e meta-framework, in base al rendering: context e Server Components React, ref Vue, store Svelte, signal Solid e Angular, oltre a Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro e framework backend come Express o Hono.

## E General Translation?

GT è un framework giovane il cui business è la traduzione IA distribuita dal proprio CDN. Abbiamo analizzato un'applicazione di produzione con `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/t3code_i18n_reverse_engineered.md)) e trovato:

- un runtime di **38 KB** dopo gzip, circa il doppio di `react-i18next`;
- un catalogo per locale per tutta l'app: il **63%** di ciò che carica un utente francese riguarda schermate non aperte;
- ogni string distribuita **due volte**: la sorgente inglese nel codice e la traduzione nel catalogo;
- chiavi ottenute dall'hash del testo inglese, quindi correggere un refuso cambia la chiave.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/t3code_i18n_reverse_engineered.md)

Se hai scelto Paraglide per la dimensione del bundle, GT va nella direzione opposta.

## Perché Intlayer

Anche Intlayer importa i dizionari dove vengono usati, senza contenuti di altre pagine. Con `importMode: "dynamic"` carica solo la locale corrente, cosa che Paraglide non fa. Un provider legge la locale una volta per rendering anziché per string. Il compiler permette di scrivere testo in JSX e lo estrae al build.

TanStack Start, 10 pagine, gzip:

| Configurazione                     | JS medio per pagina | Rispetto alla base | Altre locale | Altre pagine |
| ---------------------------------- | ------------------- | ------------------ | ------------ | ------------ |
| Base (senza i18n)                  | 111.0 KB            | -                  | 0.0%         | 0.0%         |
| `paraglide` (qualsiasi strategia)  | 125.1 KB            | +14.1 KB           | 49.7%        | 0.0%         |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**        | **+7.6 KB**        | **0.0%**     | **0.0%**     |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Dati completi: [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md), [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md).

- [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)
- [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)

## Confronto delle funzionalità

| Funzionalità                        | Intlayer                                                                 | Paraglide JS                              | General Translation (`gt-react`, `gt-next`)          |
| ----------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------- | ---------------------------------------------------- |
| **Manutenzione**                    | Team Intlayer (Apache-2.0)                                               | Team GT da novembre 2026 (MIT)            | GT, azienda di traduzioni IA (SDK MIT)               |
| **Traduzioni vicine ai componenti** | ✅ File di contenuto adiacenti o testo con compiler                      | ❌ Un JSON per locale                     | ⚠️ Sorgente inline, traduzioni centralizzate         |
| **TypeScript**                      | ✅ Tipi generati automaticamente                                         | ✅ Funzioni di messaggio tipizzate        | ⚠️ Nessuna chiave da tipizzare (hash della sorgente) |
| **Rilevamento traduzioni mancanti** | ✅ Errori di tipo, avvisi di build, `npx intlayer test` in CI            | ⚠️ Fallback alla locale base              | ⚠️ Fallback al testo sorgente                        |
| **Contenuto ricco (JSX, Markdown)** | ✅ Supporto diretto                                                      | ⚠️ Solo string                            | ✅ JSX dentro `<T>`                                  |
| **Pluralizzazione**                 | ✅ `plural()`, `enu()`                                                   | ✅ Varianti                               | ✅ `<Plural>`, `<Branch>`                            |
| **Routing localizzato**             | ✅ Integrato (Next.js, Vite)                                             | ✅ `urlPatterns` e rewrite del router     | ✅ Middleware `gt-next`                              |
| **Contenuto diviso per pagina**     | ✅ Per dizionario                                                        | ✅ Per messaggio (dipende dal bundler)    | ❌ Un catalogo per locale per tutta l'app            |
| **Solo locale corrente**            | ✅ `importMode: "dynamic"` o `"fetch"`                                   | ❌ Tutte le locale in ogni messaggio      | ⚠️ Un catalogo più sorgente inglese nel codice       |
| **Risoluzione locale**              | ✅ Una volta, dal provider                                               | ⚠️ A ogni chiamata di messaggio           | ✅ Una volta, dal provider                           |
| **Runtime (gzip)**                  | ~5 KB                                                                    | 1,8 KB più runtime generato nell'app      | ~38 KB                                               |
| **Traduzione IA**                   | ✅ Gratuita, propria chiave API o modello locale (Ollama, LM Studio)     | ⚠️ Non integrata, documentazione verso GT | ⚠️ Servizio GT ospitato e a pagamento                |
| **Editor visuale / CMS**            | ✅ Editor locale e CMS facoltativo                                       | ⚠️ App inlang                             | ✅ Dashboard GT ospitato                             |
| **Estensione VS Code**              | ✅ Definizione, estrazione, suggerimenti inline, rinomina chiavi         | ⚠️ Sherlock (inlang), tramite plugin      | ❌ Nessuna trovata                                   |
| **LSP (Zed, Neovim e altri)**       | ✅ `@intlayer/lsp`                                                       | ❌ No                                     | ❌ No                                                |
| **Framework**                       | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backend e altri | Qualsiasi framework JS                    | React, Next.js, React Native, TanStack Start, Vue    |

> Le dimensioni provengono dal [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md) e dall'[analisi T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/t3code_i18n_reverse_engineered.md). Vedi anche [estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md) e [configurazione provider IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

- [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)
- [T3 Code analysis](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/t3code_i18n_reverse_engineered.md)
- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [AI provider configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

## Corrispondenza delle API

| Paraglide JS                           | Intlayer                                             |
| -------------------------------------- | ---------------------------------------------------- |
| `project.inlang/settings.json`         | `intlayer.config.ts`                                 |
| `messages/{locale}.json`               | Testo nei componenti (compiler) o `.content.ts`      |
| `m.hero_title()`                       | `Ship faster` in JSX o `content.title`               |
| `m.greeting({ name })`                 | `Hello {name}` in JSX o `content.greeting({ name })` |
| `getLocale()` / `setLocale()`          | `useLocale()` da `react-intlayer`                    |
| `localizeHref()`                       | `getLocalizedUrl()` da `intlayer`                    |
| `paraglideMiddleware` in `server.ts`   | Integrato nel plugin Vite `intlayer()`               |
| `rewrite` del router (`deLocalizeUrl`) | Segmento `{-$locale}`                                |
| `urlPatterns` (percorsi localizzati)   | `routing.rewrite` in `intlayer.config.ts`            |
| `paraglideVitePlugin`                  | `intlayer()` da `vite-intlayer`                      |

## Migrazione passo dopo passo

Gli esempi usano TanStack Start con React. Gli stessi passaggi valgono per Next.js, Svelte, Vue o Astro con il package Intlayer corrispondente.

<Steps>
<Step number={1} title="Installare Intlayer">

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

Il comando rileva il framework, installa `intlayer`, `react-intlayer` e `vite-intlayer` e crea `intlayer.config.ts`. Scegli **Compiler** quando richiesto.

</Step>
<Step number={2} title="Copiare le locale e attivare il compiler">

Copia le locale da `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Sostituire il plugin Vite e rimuovere il middleware Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

Il plugin `intlayer()` include rilevamento della locale e redirect di `paraglideMiddleware`. Puoi eliminare `src/server.ts` (o la chiamata al middleware) e il blocco `rewrite` in `src/router.tsx`.

</Step>
<Step number={4} title="Spostare le route sotto {-$locale}">

Paraglide elimina il prefisso locale con un rewrite del router. Intlayer usa un segmento facoltativo: TanStack Router conosce la locale e i link tipizzati continuano a funzionare:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

La [guida TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_tanstack.md) contiene `route.tsx` completo, layout radice, link localizzato e selettore di locale.

- [TanStack Start guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Riportare le string nei componenti">

Sostituisci ogni chiamata `m.key()` con il testo inglese restituito:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

Il componente non importa più messaggi né riferisce chiavi. In una codebase grande, dai questo prompt al tuo agente di codice:

```text
Remove Paraglide JS from this project. For every call to a message function
from "paraglide/messages" (m.key() or m.key({ ... })), replace it with the
English text from messages/en.json. Write it inline in the JSX, or as a string
literal in attributes. Turn {param} placeholders into JSX expressions
({param}) or template literals. Remove the now-unused imports.
Don't touch messages/*.json yet.
```

</Step>
<Step number={6} title="Lasciare estrarre il contenuto al compiler">

Avvia il server di sviluppo o un build. Il compiler rileva testo visibile nei componenti (JSX, `title`, `placeholder`, `alt`, `aria-label`...), scrive un file di contenuto accanto a ciascun componente e sostituisce il testo con `useIntlayer()` nell'output del build. I sorgenti restano come li hai scritti.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Escludi una string dall'estrazione (marchi, ID) con `intlayer-ignore-next-line`. Vedi la [documentazione del compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md).

- [compiler documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)

</Step>
<Step number={7} title="Recuperare le traduzioni esistenti">

I file estratti contengono per ora solo inglese. Le traduzioni francesi, spagnole e altre sono ancora in `messages/*.json`. Copiale prima di eliminare qualsiasi cosa:

```text
For each *.content.json file generated by the Intlayer compiler, find the
English value in messages/en.json, take the matching key from
messages/{locale}.json, and add it under "translation" for each locale.
Convert {param} placeholders to {{param}}.
```

Verifica che non manchi nulla e traduci il resto con la tua chiave API o un modello locale:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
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

</Step>
<Step number={8} title="Rimuovere Paraglide">

Elimina `project.inlang/`, `messages/`, `src/paraglide/` e la dipendenza `@inlang/paraglide-js`. Apri il visualizzatore del bundle: ogni pagina dovrebbe contenere solo il proprio contenuto, in una locale.

</Step>
</Steps>

## Preferisci file di contenuto espliciti?

Il compiler è facoltativo. Se preferisci scrivere i file di contenuto, dichiarali accanto al componente:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Per convertire i componenti esistenti in file di contenuto in un passaggio, esegui `npx intlayer extract`. Leggi [Compiler o i18n dichiarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md) per scegliere.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="Paraglide JS è ancora mantenuto?">

Sì. General Translation dice che Paraglide resta gratuito e MIT e continuerà a correggere bug e problemi di sicurezza. Il nuovo sviluppo riguarda CLI di traduzione, dashboard e inferenza di GT.

</Question>

<Question title="Posso conservare messages/*.json senza migrarli?">

In parte. Le [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) con `format: "icu"` leggono `messages/{locale}.json` come dizionari Intlayer, e i messaggi `{param}` semplici funzionano così come sono. Le varianti plurali di Paraglide hanno una forma diversa e vanno riscritte con [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md). Inoltre manterresti un unico dizionario grande, perdendo la divisione per pagina.

- [Regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)

</Question>

<Question title="Cambieranno i miei URL localizzati?">

No, mantenendo lo stesso routing. `prefix-no-default` produce `/about` e `/fr/about`, come la strategia `url` predefinita di Paraglide. I percorsi localizzati (`/fr/a-propos`) si configurano in `routing.rewrite`: vedi [Rewrite URL personalizzati](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_url_rewrites.md).

- [Custom URL Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_url_rewrites.md)

</Question>

<Question title="Posso migrare una pagina alla volta?">

Sì. Paraglide e Intlayer non condividono nulla a runtime, quindi possono convivere mentre sposti i componenti. Rimuovi Paraglide quando scompare l'ultimo import di `m.`.

</Question>

</FAQ>

## Altre letture

- [Is Intlayer lighter than Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/is_intlayer_lighter_than_paraglide.md)
- [TanStack Start i18n with Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_using_tanstack-start_paraglide.md)
- [We reverse-engineered T3 Code's i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/t3code_i18n_reverse_engineered.md)
- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)
- [Bundle Optimization and `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)

---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: Plugin ESLint | Regole di lint per Intlayer
description: "Individua testi fissi, chiamate dinamiche che il compilatore di Intlayer non può ottimizzare e contenuti inutilizzati con eslint-plugin-intlayer, per ESLint e oxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Linting
  - i18n
  - Internazionalizzazione
  - no-raw-text
  - Stringhe hardcoded
  - Traduzioni inutilizzate
  - Contenuto inutilizzato
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access segnala i campi annidati e suggerisce select(). Aggiunta la regola no-direct-database-import"
  - version: 9.8.5
    date: 2026-11-22
    changes: "Aggiunta la regola no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Cronologia iniziale"
author: aymericzip
---

# Plugin ESLint x OXLint

`eslint-plugin-intlayer` rileva i tipi di errori i18n che TypeScript non può individuare:

1. **Testo hardcoded** che non è mai stato inserito in un dizionario.
2. **Chiamate dinamiche** che superano il controllo dei tipi e vengono eseguite, ma che il compilatore Intlayer non può ottimizzare.
3. **Contenuto usato come stringa** senza `.value`, che rompe i tipi quando l'editor visuale è attivo.
4. **Contenuto inutilizzato (dead content)**: dizionari e campi che nessun elemento nel progetto legge (attivazione opzionale).

Le chiavi di dizionario sconosciute, i percorsi di campo sconosciuti e le impostazioni internazionali mancanti sono già errori di compilazione, quindi il plugin non li ripete.

## Installazione

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

Richiede ESLint 9 o versione successiva (flat config). ESLint 10 è supportato. `bun lint` richiede Bun 1.5 o versione successiva.

## Utilizzo

Il plugin funziona in ESLint, [oxlint](https://oxc.rs) e [`bun lint`](https://bun.com/docs/lint), stesse regole, stesse opzioni.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Oppure espandi una configurazione e imposta tu stesso le severità:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

Due precisazioni: il supporto ai plugin JS in oxlint è ancora in versione alfa e oxlint non supporta parser personalizzati, quindi i file `.vue`, `.svelte`, `.astro` e i template Angular non vengono analizzati lì. Esegui oxlint sui tuoi file JS/TS/JSX e mantieni ESLint per il resto.

`no-unused-content` è intenzionalmente esclusa sopra: necessita della directory di lavoro e del percorso del file analizzato dal contesto della regola, cosa che il bridge alfa del plugin JS non garantisce. Eseguila sotto ESLint o `bun lint`.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` legge lo stesso `.oxlintrc.json` di oxlint. Tutte le regole vi girano, `no-unused-content` inclusa:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Se il tuo progetto ha già un `eslint.config.mjs`, `bun lint` lo esegue così com'è, parser inclusi, quindi vengono analizzati anche i file letti da un parser personalizzato (`.vue` con `vue-eslint-parser`, …). Vedi [Frameworks](#frameworks). Se esistono entrambi i file, scegline uno con `--flavor=eslint` o `--flavor=oxlint`.

Se `package.json` ha uno script `lint`, `bun lint` esegue quello script al suo posto. Imposta lo script su `bun lint`, oppure passa `--no-script`.

  </Tab>
</Tabs>

### Configurazioni

| Configurazione  | `no-raw-text`                     | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | --------------------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                              | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ letterali esterni a JSX) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                               | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` mantiene deliberatamente `no-raw-text` su `warn`: applicarla a una base di codice esistente fa emergere tutte le stringhe non tradotte contemporaneamente, il che non dovrebbe interrompere la build dal primo giorno.

`enforce-adapter-import` è disabilitata per impostazione predefinita, attivala esplicitamente se lo desideri.

`no-unused-content` è disattivata in ogni configurazione, inclusa `strict`. È l'unica regola che legge la configurazione di Intlayer ed esamina i file sorgente dal disco, pertanto la sua attivazione dovrebbe essere una scelta deliberata anziché un'impostazione predefinita.

## Regole

### `no-raw-text`

Segnala il testo rivolto all'utente che non è dichiarato in un dizionario. Utilizza lo stesso rilevamento di `intlayer extract`, pertanto i nomi di brand, le classi CSS e gli identificatori tecnici vengono ignorati.

```jsx
// ✗ Segnalato
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ Corretto
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

I file di dichiarazione del contenuto (`*.content.ts`, …) vengono ignorati.

Per correggere un intero file in una volta, esegui `npx intlayer extract` e lascia che il compilatore sposti le stringhe in un dizionario al posto tuo.

**Opzioni**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Attributi il cui valore è testo rivolto all'utente.
      // Predefinito: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // Elementi il cui contenuto non è mai testo rivolto all'utente.
      // Predefinito: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Espressioni regolari per il testo da non segnalare mai.
      ignorePatterns: ["^Powered by"],

      // Segnala anche i letterali di stringa fuori dal markup. Predefinito: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Richiede che la chiave del dizionario sia un valore letterale stringa.

Il compilatore può precaricare un dizionario solo quando può leggere la chiave direttamente nel punto di chiamata. Con una chiave calcolata, salta silenziosamente l'ottimizzazione e include invece tutti i dizionari nel bundle.

```typescript
// ✗ Segnalato
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Una variabile non è un letterale
const key = "home";
useIntlayer(key);

// ✓ Corretto
useIntlayer("home");
getTranslations({ namespace: "home" });
```

Questo vale per `useIntlayer`, `getIntlayer` e tutti gli adattatori di compatibilità (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

Richiede che il campo letto da un dizionario sia noto staticamente.

Il compilatore non può sapere quale chiave legge un accesso dinamico, quindi mantiene l'intero ramo nel bundle e non ne minifica le chiavi. L'accesso viene segnalato a qualsiasi profondità.

```typescript
// ✗ Segnalato
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ Corretto
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` dichiarato con select()
t("hero.title");
```

Per leggere un contenuto a partire da un valore di runtime, dichiara il campo con [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md) e chiamalo:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

Richiede `.value` quando il contenuto è usato come stringa. Correggibile automaticamente.

Con `editor.enabled: true`, ogni campo restituito da `useIntlayer` / `getIntlayer` è un nodo renderizzabile (`ReactNode`, `JSX.Element`, `VNode`…), non una stringa, quindi le forme seguenti non superano più il type-check. `.value` contiene la stringa in entrambe le modalità.

```tsx
const content = useIntlayer("home");

// ✗ Segnalato
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ Corretto
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // renderizzato come nodo
<Card title={content.title} />; // le props dei componenti possono accettare un nodo
html`<h1>${content.title}</h1>`; // i tagged template (Lit) ricevono il nodo
```

Rimuove anche `.value` da un figlio JSX: `<h1>{content.title.value}</h1>` diventa `<h1>{content.title}</h1>`, così l'editor visuale può selezionare il testo. Si applica a React, Next.js, Preact, Solid e React Native.

Copre React, Next.js, Preact, Solid, React Native, Vue (script e binding `:attr`), Svelte (script e letture `$content` nel markup), Angular (`content().title`), Lit, vanilla e Astro. `getIntlayer` di `intlayer` e gli adattatori server restituiscono stringhe semplici e non sono controllati.

### `no-direct-database-import`

Segnala l'import di una query o di una mutation dal suo file `.db`. In un bundle client questo import fallisce con `SERVER_ONLY` e può includere codice server. Chiama la funzione tramite la sua `key`, importata da `@intlayer/db`, anche sul server. Gli import di tipi sono consentiti.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

Preferisce l'adattatore di compatibilità `@intlayer/*` rispetto al pacchetto originale. Il pacchetto originale si risolve in Intlayer solo quando è configurato l'alias del bundler; l'adattatore lo fa sempre. Corregibile automaticamente con `--fix`.

```typescript
// ✗ Segnalato
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ Corretto
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Disattivata per impostazione predefinita.** Segnala i contenuti che nessun elemento nel progetto legge, oltre alle chiavi di dizionario dichiarate in più punti.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Segnalato se nessun chiamante nel progetto richiede "home"
  content: {
    title: t({ it: "Titolo", en: "Title" }),

    // ✗ Segnalato se nulla legge `hero`
    hero: {
      subtitle: t({ it: "Sottotitolo", en: "Subtitle" }),
    },
  },
};
```

A differenza delle altre regole, questa non può rispondere dal solo file che ha davanti: un campo è inutilizzato solo rispetto all'intero progetto. Alla prima dichiarazione di contenuto di un'esecuzione del lint carica la tua configurazione Intlayer, scorre i file sorgente che quella configurazione dichiara (`build.traversePattern`, i glob `code` delle regole di contenuto) ed esegue lo stesso analizzatore di utilizzo usato da `@intlayer/lsp` e dal testo barrato "unused" nell'estensione VS Code. Il risultato resta in cache per `cacheTtl` millisecondi, quindi la scansione avviene una volta per esecuzione e non una volta per file.

**Opzioni**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Segnala le chiavi di dizionario a cui nulla fa riferimento. Predefinito: true
      reportUnusedDictionaries: true,

      // Segnala i campi di contenuto che nulla legge. Predefinito: true
      reportUnusedFields: true,

      // Segnala le chiavi dichiarate in più posizioni. Predefinito: true
      reportDuplicateKeys: true,

      // Espressioni regolari per i percorsi di campo da non segnalare mai.
      ignoreFields: ["^meta"],

      // Directory radice del progetto da cui parte la scansione. Predefinito: directory di lavoro di ESLint
      baseDir: process.cwd(),

      // Durata del riutilizzo di una scansione del progetto, in ms. Predefinito: 30000
      cacheTtl: 30000,
    },
  ],
}
```

Riduci `cacheTtl` quando esegui il lint da un server dell'editor a lunga durata e desideri che le modifiche vengano riflesse prima; imposta `baseDir` quando una singola esecuzione di lint comprende diversi progetti Intlayer in un monorepo.

> **Predilige il silenzio.** Un falso positivo in questo caso eliminerebbe una traduzione, pertanto non viene segnalato nulla quando il dizionario viene utilizzato in un modo che l'analisi non può tracciare: l'oggetto contenuto passato nel suo insieme, una funzione di traduzione associata ad esso (`const t = useTranslations("home")`), una dichiarazione raggiunta tramite un'importazione diretta (`useDictionary(myDictionary)`), un `nest()` da un altro dizionario o un elenco di campi reso non esaustivo da uno spread. I componenti a file singolo (`.vue`, `.svelte`, `.astro`) contano come utilizzatori di ogni campo dei dizionari che menzionano, poiché i loro blocchi di script non vengono analizzati qui.

`reportDuplicateKeys` legge i dizionari non uniti che la build scrive sotto `.intlayer/`, quindi rimane inattiva finché il progetto non è stato compilato almeno una volta. Due dichiarazioni che condividono una chiave vengono unite, il che è un modello valido: la segnalazione esiste perché un campo definito su entrambi i lati mantiene silenziosamente solo uno dei due valori.

L'analizzatore viene caricato da `@intlayer/lsp`, distribuito come modulo ESM. La regola necessita pertanto di una versione di Node in grado di eseguire `require()` su un modulo ES, Node 20.19+ o 22.12+. Con versioni precedenti, non segnala nulla anziché interrompere l'esecuzione del lint.

## Frameworks

Tutte le regole funzionano su tutte le integrazioni Intlayer, compresi i template Vue, Svelte e Angular. Devi solo indicare a ESLint quale parser legge ciascun tipo di file.

| Framework                 | File              | Parser                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Template Angular          | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

Installa solo i parser di cui il tuo progetto ha bisogno.

> **Limitazione nota.** Nei template Vue e Angular, un'espressione come `{{ content[key] }}` non viene verificata da `no-dynamic-field-access`. Le letture dinamiche scritte nel blocco script vengono invece rilevate normalmente.

## Domande frequenti

<FAQ>

<Question title="Come rilevo le stringhe hardcoded in React o Vue con ESLint?">

Installa `eslint-plugin-intlayer` ed espandi la sua flat config consigliata. La regola `intlayer/no-raw-text` segnala allora il testo scritto direttamente nel markup e in attributi come `placeholder` o `alt`:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Per i file `.vue`, imposta anche `vue-eslint-parser` come mostrato in [Frameworks](#frameworks).

</Question>

<Question title="Come trovo le chiavi di traduzione inutilizzate con ESLint?">

Attiva `intlayer/no-unused-content`, che nessun preset abilita:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

Segnala dizionari e campi che nessun file del progetto legge. Controlla ogni segnalazione prima di eliminare qualcosa, soprattutto se il tuo codice costruisce chiavi o legge il contenuto in modi che una scansione statica non riesce a seguire.

</Question>

<Question title="Perché `intlayer/no-unused-content` non segnala nulla?">

Controlla prima la versione di Node.js: la regola richiede 20.19+ o 22.12+ e resta silenziosa nelle versioni precedenti. Inoltre salta un dizionario di cui non riesce a seguire l'utilizzo, per esempio quando passi l'intero oggetto di contenuto a un'altra funzione. Le chiavi duplicate compaiono solo dopo aver fatto la build del progetto almeno una volta.

</Question>

</FAQ>

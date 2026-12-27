---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - Guida completa per tradurre la tua applicazione"
description: "Configura Intlayer in un'app mobile Lynx e React: contenuti tipizzati per componente, rilevamento della lingua del dispositivo e selettore di lingua."
keywords:
  - Internazionalizzazione
  - Documentazione
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aggiornare l'uso dell'API useIntlayer di Solid all'accesso diretto alle proprietà"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Aggiungi comando init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizio cronologia"
author: aymericzip
---

# Traduci la tua Lynx and React mobile app con Intlayer

Consulta [Application Template](https://github.com/aymericzip/intlayer-lynx-template) su GitHub.

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Come internazionalizzare la tua applicazione usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## Perché Intlayer rispetto alle alternative?

Cosa fa Intlayer in modo diverso da `react-native-localize` e `i18next`:

<AccordionGroup>
<Accordion header="Copertura completa Lynx">

**Contenuti dichiarati per componente**, **supporto TypeScript** e tutto ciò che serve per far crescere l'internazionalizzazione (i18n) di app Lynx e React.

</Accordion>
<Accordion header="Dimensione del bundle">

In fase di build, il plugin Lynx rimuove dal tuo bundle il codice Intlayer che i tuoi contenuti e la tua configurazione non usano.

</Accordion>
<Accordion header="Manutenibilità">

Ogni funzionalità tiene il proprio contenuto nella propria cartella. Duplica o elimina la cartella, e le traduzioni la seguono. Il contenuto è tipizzato: una chiave sbagliata appare come errore di tipo.

</Accordion>
<Accordion header="Agente IA">

Il tuo agente trova un componente e il suo testo uno accanto all'altro, quindi gli serve meno contesto. La CLI rileva le traduzioni mancanti, e questi strumenti danno all'agente la documentazione e i comandi:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Accordion>
<Accordion header="Automazione">

`intlayer fill` traduce il contenuto mancante, anche nella tua CI/CD, con l'LLM che preferisci: paghi solo il tuo provider di IA. Intlayer offre anche un **compilatore** per automatizzare l'estrazione dei contenuti, e Intlayer Studio traduce in background:

- [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
<Accordion header="Prestazione">

File JSON di grandi dimensioni collegati ai componenti possono rallentare il caricamento e i re-render. Intlayer prepara il contenuto in fase di build.

</Accordion>
<Accordion header="Scalabilità con nessuno sviluppatore">

Traduttori e copywriter modificano il testo nell'editor visuale, che puoi ospitare tu stesso, o in Intlayer Studio. Il contenuto può stare nel tuo repository, in remoto o in entrambi. Possono collaborare in tempo reale con gli altri membri del team.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

![Editor visuale: un testo selezionato nell'app, con i suoi valori in inglese, francese e spagnolo in un pannello laterale](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

Rileva il tuo framework e il tuo package manager, poi:

- installa il pacchetto principale `intlayer`
- crea il file di configurazione `intlayer.config.ts`
- aggiunge i tipi di Intlayer a `tsconfig.json` e `.intlayer` a `.gitignore`
- registra i plugin Intlayer per lint e Prettier se il tuo progetto usa ESLint, oxlint o Prettier

Con `--interactive`, chiede anche come appare la locale nei tuoi URL e come dichiari i tuoi contenuti, poi ti permette di aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, il passo 3 è già fatto: controlla i file generati e aggiungi le tue locale in `intlayer.config.ts`. `init` non installa `react-intlayer` né `lynx-intlayer`, quindi prosegui con il passo 2.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti con il tuo package manager:

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### Pacchetti

- **intlayer**  
  Il toolkit i18n principale per la configurazione, il contenuto del dizionario, la generazione di tipi e i comandi CLI.

- **react-intlayer**  
  Integrazione React che fornisce i provider di contesto e gli hook React che utilizzerai in Lynx per ottenere e cambiare le lingue.

- **lynx-intlayer**  
  Integrazione Lynx che fornisce il plugin per integrare Intlayer con il bundler Lynx.

</Step>
<Step number={3} title="Crea una Configurazione Intlayer">

Crea un file di **configurazione Intlayer** nella radice del progetto (o dove ti è più comodo):

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Aggiungi altre lingue necessarie
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

All'interno di questa configurazione, puoi:

- Configurare la tua **lista di lingue supportate**.
- Impostare una lingua **predefinita**.
- Successivamente, potrai aggiungere opzioni più avanzate (es. log, directory di contenuti personalizzate, ecc.).
- Consulta la [documentazione sulla configurazione di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md) per ulteriori informazioni.

</Step>
<Step number={4} title="Aggiungi il plugin Intlayer al bundler Lynx">

Per utilizzare Intlayer con Lynx, devi aggiungere il plugin al file `lynx.config.ts`:

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... altri plugin
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="Aggiungi il provider Intlayer">

Avvolgi il componente radice con l'`IntlayerProvider` di `react-intlayer` per mantenere la lingua sincronizzata in tutta l'app, e chiama `intlayerPolyfill()` perché Intlayer funzioni in Lynx:

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="Dichiarare i tuoi contenuti">

Crea file di **dichiarazione dei contenuti** ovunque nel tuo progetto (comunemente all'interno di `src/`), utilizzando uno qualsiasi dei formati di estensione supportati da Intlayer:

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- ecc.

Esempio:

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      it: "su Lynx",
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      it: "Tocca il logo e divertiti!",
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        it: "Modifica",
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        it: "per vedere gli aggiornamenti!",
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "it": "su Lynx",
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "it": "Tocca il logo e divertiti!",
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "it": "Modifica",
          "en": "Edit",
          "fr": "Modifier",
          "es": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "it": "per vedere gli aggiornamenti!",
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!",
          "es": "para ver actualizaciones!"
        }
      }
    ]
  }
}
```

> Per dettagli sulle dichiarazioni di contenuto, consulta la [documentazione sui contenuti di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md).

- [documentazione sui contenuti di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)

</Step>
<Step number={7} title="Usa Intlayer nei tuoi Componenti">

Usa il hook `useIntlayer` nei componenti figli per ottenere contenuti localizzati.

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");
  const onTap = useCallback(() => {
    "background only";
    // solo sfondo
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` mostra il contenuto così com'è. Le props che accettano solo una stringa, come `accessibility-label`, richiedono `.value`, per esempio `accessibility-label={title.value}`.

</Step>
<Step number={8} title="Cambia la Lingua dell'App">

Per cambiare la lingua direttamente dai tuoi componenti, puoi usare il metodo `setLocale` del hook `useLocale`:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

Questo attiva un nuovo rendering di tutti i componenti che utilizzano i contenuti di Intlayer, mostrando ora le traduzioni per la nuova lingua.

> Consulta la documentazione di [`useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useLocale.md) per maggiori dettagli.

- [`useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## Configura TypeScript (se utilizzi TypeScript)

Intlayer genera definizioni di tipo in una cartella nascosta (di default `.intlayer`) per migliorare l'autocompletamento e rilevare errori di traduzione:

```json5 fileName="tsconfig.json"
{
  // ... la tua configurazione TS esistente
  "include": [
    "src", // il tuo codice sorgente
    ".intlayer/types/**/*.ts", // <-- assicurati che i tipi generati automaticamente siano inclusi
    // ... qualsiasi altra cosa già inclusa
  ],
}
```

Questo abilita funzionalità come:

- **Autocompletamento** per le chiavi del tuo dizionario.
- **Controllo dei tipi** che avvisa se accedi a una chiave inesistente o se il tipo non corrisponde.

![Errore TypeScript in home.content.ts: manca la traduzione en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Configurazione Git

La cartella `.intlayer` è generata da Intlayer: tienila fuori da Git. Aggiungila al tuo `.gitignore`:

```bash
# Ignora i file generati da Intlayer
.intlayer
```

### Estensione VS Code

Installa l'estensione Intlayer per VS Code:

- [Installa dal Marketplace di VS Code](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Questa estensione fornisce:

- **Autocompletamento** per le chiavi di traduzione.
- **Rilevamento degli errori in tempo reale** per le traduzioni mancanti.
- **Anteprime inline** del contenuto tradotto.
- **Azioni rapide** per creare e aggiornare facilmente le traduzioni.

![F12 su useIntlayer in Home.tsx apre il file di contenuto home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Per maggiori dettagli su come utilizzare l'estensione, consulta la [documentazione dell'estensione Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md).

- [documentazione dell'estensione Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)

## Domande frequenti

<FAQ>

<Question title="Posso usare gli hook di react-intlayer in un'app ReactLynx?">

Sì. Installa `intlayer`, `react-intlayer` e `lynx-intlayer`, aggiungi `pluginIntlayerLynx()` a `lynx.config.ts` e racchiudi il componente root in `IntlayerProvider`. I componenti chiamano poi `useIntlayer` e `useLocale` come in un'app web React. Renderizza i valori dentro elementi `<text>` e usa `.value` per le prop che accettano solo una stringa, come `accessibility-label`.

</Question>

<Question title="Perché serve intlayerPolyfill() in un'app Lynx?">

Il runtime di Lynx può non avere API che Intlayer e le sue dipendenze si aspettano da un browser. `intlayerPolyfill()` da `lynx-intlayer` aggiunge `structuredClone` quando manca, e versioni no-op di `window.addEventListener`, `removeEventListener` e `postMessage` quando `window` esiste senza di esse. Chiamala una volta nel file di entry, prima di `root.render()`.

</Question>

<Question title="Come imposto la lingua predefinita di un'app Lynx?">

Imposta `internationalization.defaultLocale` in `intlayer.config.ts`. Per sceglierla all'avvio, per esempio da un valore che il tuo host nativo passa all'app, forniscila al provider:

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

Gli utenti possono poi cambiare lingua con `setLocale` da `useLocale`.

</Question>

</FAQ>

## Approfondisci

- [Editor Visivo di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

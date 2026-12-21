---
createdAt: 2025-06-18
updatedAt: 2026-12-20
priority: 9
title: "i18n in Expo + React Native: guida completa alla traduzione"
description: "Configura Intlayer in Expo e React Native: contenuti tipizzati per componente, rilevamento della lingua del dispositivo, selettore di lingua e bundling Metro."
keywords:
  - Internazionalizzazione
  - Documentazione
  - Intlayer
  - React Native
  - Expo
  - JavaScript
slugs:
  - doc
  - environment
  - react-native-and-expo
applicationTemplate: https://github.com/aymericzip/intlayer-react-native-template
applicationShowcase: https://intlayer-react-native.vercel.app
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Aggiunti i link di Expo Router localizzati per le app distribuite sul web"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Importa provider e hook direttamente da react-native-intlayer; react-intlayer non è più necessario come dipendenza diretta"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Aggiungi comando init"
  - version: 6.1.6
    date: 2025-10-02
    changes: "Aggiunta della sezione debug"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Storia iniziale"
author: aymericzip
---

# Traduci la tua app Expo e React Native

<Tabs defaultTab="code">
  <Tab label="Codice" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-native-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://intlayer-react-native.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-react-native-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Indice

<TOC/>

## Perché Intlayer rispetto alle alternative?

Rispetto alle soluzioni principali come `react-native-localize` o `i18next`, Intlayer è una soluzione dotata di ottimizzazioni integrate come:

<AccordionGroup>
<Accordion header="Copertura nativa React completa">

Intlayer è ottimizzato per funzionare perfettamente con React Native ed Expo offrendo **ambito del contenuto a livello di componente**, **supporto TypeScript** e tutte le funzionalità necessarie per ridimensionare l'internazionalizzazione (i18n) nelle app mobili.

</Accordion>
<Accordion header="Manutenibilità">

L'ambito del contenuto dell'applicazione **facilita la manutenzione** per applicazioni su larga scala. Puoi duplicare o eliminare una singola cartella di funzionalità senza l'onere mentale di rivedere l'intera codebase dei contenuti. Inoltre, Intlayer è **completamente tipizzato (fully typed)** per garantire l'accuratezza dei tuoi contenuti.

</Accordion>
<Accordion header="Agente IA">

La co-localizzazione dei contenuti **riduce il contesto necessario** dai Large Language Models (LLM). Intlayer viene fornito anche con una suite di strumenti, come una **CLI** per verificare le traduzioni mancanti,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)** e **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**, per rendere l'esperienza dello sviluppatore (DX) ancora più fluida per gli agenti IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Accordion>
<Accordion header="Automazione">

Utilizza l'automazione per tradurre nella tua pipeline CI/CD utilizzando il LLM di tua scelta al costo del tuo provider di intelligenza artificiale. Intlayer offre anche un **compilatore** per automatizzare l'estrazione dei contenuti, nonché un[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) per aiutare a **tradurre in background**.

- [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
<Accordion header="Prestazione">

La connessione di enormi file JSON ai componenti può portare a problemi di prestazioni e reattività. Intlayer ottimizza il caricamento dei contenuti in fase di compilazione.

</Accordion>
<Accordion header="Scalabilità con nessuno sviluppatore">

Più di una semplice soluzione i18n, Intlayer fornisce un **[editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)** self-hosted e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)** per aiutarti gestisci i tuoi contenuti multilingue in **tempo reale**, semplificando la collaborazione con traduttori, copywriter e altri membri del team. I contenuti possono essere archiviati localmente e/o in remoto.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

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

- installa i pacchetti Intlayer per il tuo stack
- crea il file di configurazione `intlayer.config.ts`
- aggiunge i tipi di Intlayer a `tsconfig.json` e `.intlayer` a `.gitignore`
- aggiunge il plugin Metro di Intlayer a `metro.config.js`, creando il file se necessario
- registra i plugin Intlayer per lint e Prettier se il tuo progetto usa ESLint, oxlint o Prettier

Con `--interactive`, chiede anche come dichiari i tuoi contenuti, poi ti permette di aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, i passi da 2 a 4 sono già fatti: controlla i file generati e aggiungi le tue locale in `intlayer.config.ts`, poi prosegui con il passo 5.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti con il tuo package manager:

```bash packageManager="npm"
npm install intlayer react-native-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-native-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-native-intlayer
```

```bash packageManager="bun"
bun add intlayer react-native-intlayer
```

### Pacchetti

- **intlayer**  
  Il toolkit i18n principale per la configurazione, il contenuto del dizionario, la generazione dei tipi e i comandi CLI.

- **react-native-intlayer**  
  Integrazione React Native che fornisce i provider di contesto e gli hook React che utilizzerai per ottenere e cambiare le localizzazioni, i polyfill React Native e il plugin Metro per integrare Intlayer con il bundler di React Native. Riesporta tutto da `react-intlayer`, quindi hai bisogno solo di questo singolo pacchetto in un'app React Native.

</Step>
<Step number={3} title="Crea una Configurazione Intlayer">

### Architettura

In questa architettura, `react-native-intlayer` fornisce l'`IntlayerProvider` radice e gli hook React Native per gestire le traduzioni tra schermate e componenti. Le dichiarazioni di contenuto risiedono accanto ai rispettivi componenti.

```bash
.
├── src
│   ├── app
│   │   ├── _layout.tsx               # Root layout with IntlayerProvider
│   │   └── index.tsx
│   └── components
│       ├── HomeScreen.content.ts
│       ├── HomeScreen.tsx
│       └── LocaleSwitcher.tsx
├── app.json
├── intlayer.config.ts
├── metro.config.js
├── package.json
└── tsconfig.json
```

### Configurazione

Nella root del tuo progetto (o in qualsiasi posizione conveniente), crea un file di **configurazione Intlayer**. Potrebbe apparire così:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
/**
 * Se i tipi Locales non sono disponibili, prova a impostare moduleResolution su "bundler" nel tuo tsconfig.json
 */
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Aggiungi qualsiasi altra localizzazione di cui hai bisogno
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

All'interno di questa configurazione, puoi:

- Configurare la tua **lista di localizzazioni supportate**.
- Impostare una localizzazione **predefinita**.
- Successivamente, potrai aggiungere opzioni più avanzate (ad esempio, log, directory di contenuti personalizzate, ecc.).
- Consulta la [documentazione di configurazione di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md) per maggiori informazioni.

</Step>
<Step number={4} title="Aggiungi il plugin Metro">

Metro è il bundler di Expo e React Native. Aggiungi il plugin Intlayer al tuo `metro.config.js`:

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig);
})();
```

> `configMetroIntlayer` restituisce una promise perché genera i dizionari all'avvio di Metro. `configMetroIntlayerSync` salta questa build, quindi usalo solo se esegui `npx intlayer build` prima di Metro.

> Metro non rigenera i dizionari quando un file `.content` cambia. Durante lo sviluppo, tieni `npx intlayer watch` in esecuzione in un secondo terminale.

</Step>
<Step number={5} title="Aggiungi il provider Intlayer">

Per mantenere sincronizzata la lingua dell'utente in tutta l'applicazione, devi avvolgere il componente radice con il componente `IntlayerProvider` da `react-native-intlayer`.

> Importa sempre da `react-native-intlayer`. Il suo `IntlayerProvider` include polyfill per le API web usate da Intlayer, e il pacchetto riesporta tutti gli hook e le utilità da `react-intlayer`.

La lingua del dispositivo viene letta con `expo-localization`:

```bash
npx expo install expo-localization
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import { getLocales } from "expo-localization";
import { Stack } from "expo-router";
import { type FC } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => (
  <IntlayerProvider defaultLocale={getDeviceLocale()}>
    <Stack />
  </IntlayerProvider>
);

export default RootLayout;
```

</Step>
<Step number={6} title="Dichiarare il Tuo Contenuto">

Crea file di **dichiarazione del contenuto** in qualsiasi punto del tuo progetto (comunemente all'interno di `src/`), utilizzando uno qualsiasi dei formati di estensione supportati da Intlayer:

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

> **Expo Router (web): tieni i file `.content.*` fuori dalla directory `app/`.** Expo Router tratta ogni file JavaScript/TypeScript all'interno di `app/` come una rotta. Sul web, la sua scoperta delle rotte scansiona direttamente il file system e **non** rispetta il `resolver.blockList` di Metro, quindi un `*.content.ts` co-localizzato viene registrato come una rotta. Un file come `app/(tabs)/_layout.content.ts` viene persino analizzato come un layout (la parte `.content` viene letta come suffisso della piattaforma), il che entra in conflitto con il vero `_layout.tsx` e genera l'errore:
>
> ```
> The layouts "./(tabs)/_layout.content.ts" and "./(tabs)/_layout.tsx" conflict on the route "/(tabs)/_layout.content". Remove or rename one of these files.
> ```
>
> Posiziona le tue dichiarazioni in una directory al di fuori di `app/` (ad esempio `content/` o `src/content/`). Intlayer scopre i file `.content.*` ovunque nel progetto e i dizionari sono referenziati tramite la loro `key`, quindi non sono necessarie modifiche agli import. Su nativo questo non è richiesto (la `blockList` di Metro li nasconde già), ma utilizzare una directory diversa da `app/` mantiene entrambe le piattaforme funzionanti.

Esempio:

```typescript fileName="src/components/HomeScreen.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeScreenContent = {
  key: "home-screen",
  content: {
    title: t({
      en: "Welcome!",
      fr: "Bienvenue!",
      es: "¡Bienvenido!",
    }),
  },
} satisfies Dictionary;

export default homeScreenContent;
```

```json fileName="src/components/HomeScreen.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home-screen",
  "content": {
    "title": {
      "nodeType": "translation",
      "translation": {
        "en": "Welcome!",
        "fr": "Bienvenue!",
        "es": "¡Bienvenido!"
      }
    }
  }
}
```

> Per dettagli sulle dichiarazioni di contenuto, consulta la [documentazione di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md).

- [documentazione di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)

</Step>
<Step number={7} title="Usa Intlayer nei tuoi componenti">

Usa l'hook `useIntlayer` nei componenti figli per ottenere contenuti localizzati.

### Esempio

```tsx fileName="src/components/HomeScreen.tsx" codeFormat={["typescript", "esm"]}
import { type FC } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useIntlayer } from "react-native-intlayer";

export const HomeScreen: FC = () => {
  const { title } = useIntlayer("home-screen");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
});
```

```tsx fileName="src/app/index.tsx" codeFormat={["typescript", "esm"]}
export { HomeScreen as default } from "@/components/HomeScreen";
```

> `Text` mostra il contenuto così com'è. Le props che accettano solo una stringa, come `placeholder`, `accessibilityLabel` o il `title` di un `Button`, richiedono `.value`, ad esempio `accessibilityLabel={title.value}`.

> Se la tua app esiste già, puoi utilizzare l' [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) in combinazione con il [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md) per convertire migliaia di componenti in un secondo.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)
- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

</Step>
<Step number={8} title="Cambiare la Lingua dell'App" isOptional={true}>

Per cambiare la lingua dall'interno dei tuoi componenti, puoi usare il metodo `setLocale` dell'hook `useLocale`:

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat={["typescript", "esm"]}
import { type FC } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-native-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales } = useLocale();

  return (
    <View style={styles.container}>
      {availableLocales.map((locale) => (
        <TouchableOpacity
          key={locale}
          style={styles.button}
          onPress={() => setLocale(locale)}
        >
          <Text style={styles.text}>{getLocaleName(locale)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#ddd",
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
});
```

Questo provoca un nuovo rendering di tutti i componenti che utilizzano contenuti Intlayer, mostrando ora le traduzioni per la nuova localizzazione.

> Vedi la documentazione di [`useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useLocale.md) per maggiori dettagli.

- [`useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useLocale.md)

> Su iOS e Android, `getLocaleName` restituisce il codice della locale (`fr`) finché non aggiungi i polyfill della sezione Debug.

### Mantenere la locale dopo un riavvio

Su iOS e Android, la locale scelta con `setLocale` resta in memoria e si perde al riavvio dell'app. Per mantenerla, salvala, ad esempio con AsyncStorage, e ripassala al provider:

```bash
npx expo install @react-native-async-storage/async-storage
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { Stack } from "expo-router";
import { type FC, useEffect, useState } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const LOCALE_STORAGE_KEY = "locale";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => {
  const [locale, setLocale] = useState<string>();

  useEffect(() => {
    AsyncStorage.getItem(LOCALE_STORAGE_KEY).then((storedLocale) => {
      if (storedLocale) setLocale(storedLocale);
    });
  }, []);

  const saveLocale = (newLocale: string) => {
    setLocale(newLocale);
    AsyncStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
  };

  return (
    <IntlayerProvider
      locale={locale}
      defaultLocale={getDeviceLocale()}
      setLocale={saveLocale}
    >
      <Stack />
    </IntlayerProvider>
  );
};

export default RootLayout;
```

</Step>
<Step number={9} title="Localizzare i link di Expo Router" isOptional={true}>

Su iOS e Android basta `setLocale`: le schermate non hanno un URL visibile. Se distribuisci l'app anche sul web, le route di Expo Router diventano URL. Inserisci la lingua negli URL, così ogni lingua ha la sua pagina, condivisibile e indicizzabile (`/fr/about`). Gli stessi URL aprono l'app tramite deep link su mobile.

Expo Router non ha segmenti di route opzionali, quindi ogni URL contiene la lingua. Imposta la modalità di routing `prefix-all`:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-all",
  },
};

export default config;
```

Sposta le tue schermate in `src/app/[locale]/`, leggi la lingua dall'URL e reindirizza `/` alla lingua dell'utente:

```bash
src/app
├── _layout.tsx        # IntlayerProvider, lingua letta dall'URL
├── index.tsx          # Reindirizza / verso /en, /fr...
└── [locale]
    ├── index.tsx
    └── about.tsx
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import { getLocales } from "expo-localization";
import { Stack, useGlobalSearchParams } from "expo-router";
import { type FC } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => {
  // Lingua dell'URL (`/fr/about`), undefined su `/`
  const { locale } = useGlobalSearchParams<{ locale?: string }>();

  return (
    <IntlayerProvider locale={locale} defaultLocale={getDeviceLocale()}>
      <Stack />
    </IntlayerProvider>
  );
};

export default RootLayout;
```

```tsx fileName="src/app/index.tsx" codeFormat={["typescript", "esm"]}
import { Redirect } from "expo-router";
import { localizeHref } from "intlayer";
import { useLocale } from "react-native-intlayer";

const Index = () => {
  const { locale } = useLocale();

  return <Redirect href={localizeHref("/", locale)} />;
};

export default Index;
```

Poi localizza i tuoi link. Scegli uno dei tre approcci: un piccolo componente (il più leggero), `localize()` (mantiene i tipi del router) o l'opzione `navigation` del plugin Metro (nessun import da cambiare, per le app esistenti).

<Tabs group="localized-link">
  <Tab label="Componente" value="component">

Un componente che localizza la sua destinazione con `localizeHref`:

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link, type LinkProps } from "expo-router";
import { localizeHref } from "intlayer";
import { type FC } from "react";
import { useLocale } from "react-native-intlayer";

type LocalizedLinkProps = Omit<LinkProps, "href"> & { href: string };

export const LocalizedLink: FC<LocalizedLinkProps> = ({ href, ...props }) => {
  const { locale } = useLocale();

  return <Link {...props} href={localizeHref(href, locale)} />;
};
```

- I link esterni, i percorsi relativi (`#faq`, `../`) e i file (`/logo.png`) restano invariati.

Dal codice, localizza la destinazione allo stesso modo. Con l'hook seguente, `router.push("/about")` porta a `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localizeHref } from "intlayer";
import { useLocale } from "react-native-intlayer";

export const useLocalizedRouter = () => {
  const router = useRouter();
  const { locale } = useLocale();

  return {
    ...router,
    push: (href: string) => router.push(localizeHref(href, locale)),
    replace: (href: string) => router.replace(localizeHref(href, locale)),
  };
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Avvolgi `Link` (`expo-router`) con `localize`: le props e i tipi restano invariati, e gli URL interni vengono localizzati per la lingua corrente. Un utente francofono che tocca `/about` arriva su `/fr/about`.

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const LocalizedLink = localize(Link);
```

- I link esterni, i percorsi relativi (`#faq`, `../`) e i file (`/logo.png`) restano invariati.
- Passa `locale` per puntare a un'altra lingua: `<LocalizedLink href="/about" locale="es">` punta a `/es/about`. Con la lingua nell'URL, cambia lingua così invece che con `setLocale`: `<LocalizedLink href={pathname} locale="es">`, con `pathname` preso da `usePathname()`, resta sulla pagina corrente.
- Gli href oggetto mantengono la loro route: `{ pathname: "/[locale]/users/[id]", params: { id } }` riceve il parametro `locale`. Expo richiede questa forma per le route dinamiche quando le typed routes sono attive.

`localize` avvolge anche il router. Con l'hook seguente, `router.push("/about")` porta a `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const useLocalizedRouter = localize(useRouter);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

L'opzione `navigation` localizza `Link`, `Redirect`, `useRouter` e `router` (`expo-router`) quando Metro crea il bundle, solo nel tuo codice: gli import restano invariati e `<Link href="/about">` porta a `/fr/about`.

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig, { navigation: true });
})();
```

Con il plugin, i link seguono la lingua corrente. Per un link verso un'altra lingua, come in un selettore di lingua, usa `localize()` e la sua prop `locale` (scheda precedente).

  </Tab>
</Tabs>

</Step>

</Steps>

## Configurare TypeScript (se usi TypeScript)

Intlayer genera definizioni di tipo in una cartella nascosta (di default `.intlayer`) per migliorare l'autocompletamento e rilevare errori di traduzione:

```json5 fileName="tsconfig.json"
{
  // ... la tua configurazione TS esistente
  "include": [
    "src", // il tuo codice sorgente
    ".intlayer/types/**/*.ts", // <-- assicurati che i tipi generati automaticamente siano inclusi
    // ... qualsiasi altra cosa che già includi
  ],
}
```

Questo abilita funzionalità come:

- **Completamento automatico** per le chiavi del tuo dizionario.
- **Controllo dei tipi** che avvisa se accedi a una chiave inesistente o se c'è un disallineamento di tipo.

## Configurazione Git

Per evitare di commettere file generati automaticamente da Intlayer, aggiungi quanto segue al tuo `.gitignore`:

```bash
# Ignora i file generati da Intlayer
.intlayer
```

## Estensione VS Code

Per migliorare la tua esperienza di sviluppo con Intlayer, puoi installare la **Estensione ufficiale Intlayer per VS Code**.

- [Installa dal Marketplace di VS Code](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Questa estensione offre:

- **Completamento automatico** per le chiavi di traduzione.
- **Rilevamento errori in tempo reale** per traduzioni mancanti.
- **Anteprime inline** del contenuto tradotto.
- **Azioni rapide** per creare e aggiornare facilmente le traduzioni.

Per maggiori dettagli su come utilizzare l'estensione, consulta la [documentazione dell'estensione Intlayer per VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md).

- [documentazione dell'estensione Intlayer per VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)

## Debug

Checklist:

- Utilizza le versioni più recenti di `intlayer` e `react-native-intlayer`.
- Hermes, il motore JavaScript di React Native, non implementa `Intl.DisplayNames` e `Intl.ListFormat`. Senza di essi, `getLocaleName` restituisce il codice della locale (`fr` invece di `Français`). Installa i polyfill di FormatJS:

```bash
npx expo install @formatjs/intl-getcanonicallocales @formatjs/intl-locale @formatjs/intl-displaynames @formatjs/intl-listformat
```

Poi importali all'inizio di `src/app/_layout.tsx`, con i dati di ogni locale dichiarata:

```ts fileName="src/app/_layout.tsx"
import "@formatjs/intl-getcanonicallocales/polyfill";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
import "@formatjs/intl-displaynames/locale-data/en";
import "@formatjs/intl-displaynames/locale-data/fr";
import "@formatjs/intl-displaynames/locale-data/es";
import "@formatjs/intl-listformat/polyfill";
import "@formatjs/intl-listformat/locale-data/en";
import "@formatjs/intl-listformat/locale-data/fr";
import "@formatjs/intl-listformat/locale-data/es";
```

- Verifica la configurazione di Metro (resolver aliases, asset plugins, percorsi `tsconfig`) se i moduli non vengono risolti.

## Vai oltre

- [Visual Editor di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

Divertiti a sviluppare le tue app **React Native** con un i18n completamente potenziato tramite **Intlayer**!

## Domande frequenti

<FAQ>

<Question title="Quali sono le diverse soluzioni disponibili per internazionalizzare un'app React Native o Expo?">

- **`i18n-js`** abbinato a `expo-localization`: l'abbinamento storico, un semplice oggetto di messaggi senza tipizzazione.
- **`react-i18next`**: lo standard dell'ecosistema React, con namespace JSON caricati a runtime.
- **`Intlayer`**: la soluzione più avanzata. Contenuto dichiarato ovunque nella tua codebase ([accanto a ogni componente o centralizzato](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md)) e compilato dal plugin Metro in fase di build, completamente tipizzato, con traduzione AI, un editor visivo e Intlayer Studio.

Su mobile tutto il contenuto finisce nel binario dell'app. Dichiarato accanto al suo componente, il contenuto sparisce con la funzionalità quando la elimini, e le chiavi tipizzate rilevano una chiave sbagliata in fase di compilazione. Vedi [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md).

- [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md)

</Question>
<Question title="Quanto aggiunge l'i18n alla dimensione del bundle della mia app?">

Il tuo contenuto finisce nel binario dell'app, come con qualsiasi catalogo: ogni dizionario, in ogni locale dichiarata in `intlayer.config.ts`. L'[ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) che rimuove chiavi e locale inutilizzate sul web non funziona ancora con Metro, quindi dichiara solo le locale che distribuisci.

- [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)

</Question>
<Question title="Posso migrare da `i18n-js` o `react-i18next` senza riscrivere i miei componenti?">

Sì, e ci sono due percorsi. Puoi migrare il contenuto progressivamente con la [guida alla migrazione da i18n-js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/i18n-js.md) o la [guida alla migrazione da react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_react-i18next_to_intlayer.md). Oppure puoi mantenere interamente la tua API attuale: gli [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) espongono esattamente la stessa API di `react-i18next` e `react-intl`, ma servita dai dizionari Intlayer, quindi cambiano gli import e il codice dei componenti no.

- [guida alla migrazione da i18n-js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/i18n-js.md)
- [guida alla migrazione da react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_react-i18next_to_intlayer.md)
- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="Posso mantenere i miei file di traduzione JSON esistenti?">

Sì. Il [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) mantiene i tuoi file `/messages/{locale}/{namespace}.json` come fonte di verità e genera dizionari Intlayer da essi, in entrambe le direzioni. Un [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md) fa lo stesso per i cataloghi gettext, e i [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) ti permettono di dividere il contenuto per lingua invece di raggruppare i locale in un unico file.

- [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)
- [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

</Question>
<Question title="Devo spostare il mio contenuto chiave per chiave?">

No. Esegui `npx intlayer extract` e Intlayer legge i tuoi file sorgente, estrae le stringhe visibili all'utente e scrive un file `.content` accanto a ciascuno, così puoi rivedere un diff invece di copiare le stringhe in un catalogo una alla volta. Vedi il [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

Per una pipeline completamente automatizzata, il [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) fa lo stesso in fase di build sul codice sorgente JSX, TSX, Vue e Svelte, generando i dizionari ad ogni modifica così non ci sono chiavi da mantenere a mano. Funziona per analisi statica, quindi le stringhe che esistono solo a runtime restano fuori portata, e ha bisogno di alcune annotazioni per distinguere il testo visibile all'utente dalla logica applicativa.

- [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)

</Question>
<Question title="Quali strumenti di editor e agenti AI sono disponibili?">

Cinque componenti, tutti opzionali:

- **[Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)**: salta da una chiave `useIntlayer` al file di contenuto che la dichiara, estrai il contenuto da un componente ed esegui build, fill, test, push e pull dalla palette dei comandi o da una scheda Intlayer dedicata.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**: la stessa consapevolezza in qualsiasi editor che parla LSP, con vai alla definizione, trova tutti i riferimenti, anteprime al passaggio del mouse di un valore tradotto, autocompletamento di chiavi e campi, e un avviso quando una chiave non è dichiarata da nessuna parte. Risolve anche le chiamate `i18next`, `react-i18next`, `next-intl` e `use-intl`, il che aiuta durante la migrazione.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)**: espone la documentazione di Intlayer e la CLI a Cursor, VS Code, Claude Desktop, Claude Code e ChatGPT, così un assistente risponde in base alla documentazione aggiornata invece di tirare a indovinare, e può eseguire da solo comandi come `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**: competenze mirate come `intlayer-config`, `intlayer-cli` e `intlayer-content`, più una per framework, che insegnano a un agente la tua configurazione di routing e i tipi di nodo dei contenuti.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md)**: `no-raw-text` segnala le stringhe hardcoded, con ulteriori regole per le chiavi statiche dei dizionari e i contenuti non utilizzati.

</Question>
<Question title="Intlayer funziona con Expo e il bundler Metro?">

Sì. Il passo 4 aggiunge il plugin Metro, che genera i tuoi dizionari all'avvio di Metro. Metro non li rigenera quando un file `.content` cambia, quindi tieni `npx intlayer watch` in esecuzione durante lo sviluppo. Funziona sia in Expo Go sia nelle development build.

</Question>
<Question title="Come rilevo la lingua del dispositivo?">

Leggila da `expo-localization` e passala a `IntlayerProvider` come `defaultLocale`, come nel passo 5. Un tag come `en-US` viene risolto in `en`, e una lingua che non dichiari ricade sulla tua locale predefinita. Il passo 8 mostra come mantenere la scelta dell'utente dopo un riavvio.

</Question>
<Question title="Come cambio la lingua dell'app a runtime?">

Lo copre il passo 8. `useLocale` espone la locale attiva, le locale dichiarate e un setter, e i componenti che leggono contenuto vengono ri-renderizzati immediatamente, così la lingua cambia senza riavviare l'app.

</Question>
<Question title="Come supporto le lingue da destra a sinistra come l'arabo o l'ebraico?">

Usa `getHTMLTextDir` per sapere se la locale attiva è da destra a sinistra, e applicalo attraverso l'`I18nManager` di React Native. Tieni presente che React Native richiede un ricaricamento per un ribaltamento completo del layout RTL, quindi la maggior parte delle app chiede una volta all'utente quando seleziona una lingua RTL.

</Question>
<Question title="Come traduco l'app automaticamente con l'AI?">

Esegui `npx intlayer fill`, che riempie le traduzioni mancanti con l'LLM di tua scelta usando il tuo provider e la tua API key, e `--git-diff` limita l'esecuzione ai contenuti modificati nel branch. Vedi il [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md) e l'[integrazione CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md).

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)
- [integrazione CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md)

</Question>
<Question title="Intlayer supporta plurali, genere e rich text?">

Sì: [forme plurali](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md), [contenuto basato sul genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md), condizioni, [inserimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md) e [formattatori](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/formatters.md) per numeri, date e valute.

- [forme plurali](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)
- [contenuto basato sul genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md)
- [inserimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- [formattatori](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/formatters.md)

</Question>
<Question title="Come possono i traduttori modificare il contenuto senza toccare il codice?">

Attraverso l'[editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md), che gira sulla tua infrastruttura e permette a chiunque di modificare il testo sul posto nell'app in esecuzione, o [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md), che esternalizza il contenuto così può cambiare senza un deployment.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Question>
<Question title="Intlayer è gratuito e open source?">

Sì, sotto licenza Apache 2.0, uso commerciale incluso. Studio ospitato è un servizio a pagamento opzionale che può anche essere [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

- [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

</Question>

</FAQ>

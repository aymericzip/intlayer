---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl in Next.js 16: guida alla configurazione dell'App Router"
description: "Configura next-intl in Next.js 16 con next/root-params e proxy.ts, guarda cosa cambia con Next.js 14 e 15, poi automatizza le traduzioni con Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - internazionalizzazione
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Come configurare next-intl in Next.js 16 (App Router)

Da Next.js 16.3, next-intl legge il locale da `next/root-params`. Le tue pagine restano statiche senza `setRequestLocale`. La prima parte lo configura, la seconda lascia che Intlayer estragga e traduca i contenuti della stessa app.

## Indice

<TOC/>

## Cosa cambia in base alla tua versione di Next.js

| Next.js        | File di routing | Come next-intl legge il locale          | Per mantenere pagine statiche                                        |
| :------------- | :-------------- | :-------------------------------------- | :------------------------------------------------------------------- |
| 16.3+          | `proxy.ts`      | `next/root-params`                      | `generateStaticParams` nel layout radice                             |
| Da 16.0 a 16.2 | `proxy.ts`      | `next/root-params`, dietro un flag      | `generateStaticParams` nel layout radice                             |
| 15.5           | `middleware.ts` | `next/root-params`, dietro un flag      | `generateStaticParams` nel layout radice                             |
| Fino a 15.4    | `middleware.ts` | `requestLocale`, inviato dal middleware | `generateStaticParams`, e `setRequestLocale` in ogni layout e pagina |

Il flag è `experimental: { rootParams: true }` in `next.config.ts`. `requestLocale` e `setRequestLocale` funzionano ancora sulle versioni recenti, ma next-intl ora li considera legacy.

## Parte 1: configurare next-intl

Se la configurazione la scrive un agente di coding, dagli questo prompt e usa i passaggi qui sotto per controllare il risultato:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="Installare next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Poi registra il suo plugin. Trova `src/i18n/request.ts` da solo.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Dichiarare i locale e proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Il proxy prende il locale dall'URL, poi dal cookie `NEXT_LOCALE`, poi dalla lingua del browser.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Caricare i messaggi con getRequestConfig">

Crea un file JSON per locale. Il primo livello di chiavi è il namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

La request config li carica. È il file che dipende dalla tua versione di Next.js.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 e successive'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` prende il nome dalla cartella `[locale]`. Prima della 16.3, attiva il flag `rootParams`, altrimenti la build fallisce su questo import.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 e precedenti'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Chiama `setRequestLocale(locale)` in ogni layout e pagina, prima di qualsiasi altra funzione di next-intl. Una pagina che lo dimentica viene renderizzata a ogni richiesta.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Spostare le route in app/[locale]">

`[locale]/layout.tsx` deve essere il layout radice, quello che renderizza `<html>`. Altrimenti `locale` non è un root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` invia tutti i messaggi al browser, compresi quelli delle altre pagine. In un'app grande, passagli una prop `messages` con i soli namespace che servono alla pagina.

</Step>
<Step number={5} title="Leggere i messaggi: useTranslations vs getTranslations">

| Dove                                         | API                                                     |
| :------------------------------------------- | :------------------------------------------------------ |
| Server Component async, `generateMetadata`   | `await getTranslations("about")`                        |
| Client Component, Server Component non async | `useTranslations("about")`                              |
| Server Actions, Route Handlers               | `await getTranslations({ locale, namespace: "about" })` |

I root params non esistono nelle Server Action e nei Route Handler, quindi lì passa tu il locale.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Esegui `next build` per controllare il risultato. Ogni pagina deve comparire una volta per locale con un `●`. Una `ƒ` significa che viene renderizzata a ogni richiesta.

Per `hreflang`, la sitemap e `robots.txt`, vedi [Internazionalizzazione e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/internationalization_and_SEO.md).

- [Internazionalizzazione e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/internationalization_and_SEO.md)

## Parte 2: automatizzare i contenuti con Intlayer

next-intl mostra i tuoi messaggi. Resta a te scrivere le chiavi, spostare le stringhe nel JSON e tradurre ogni file. Intlayer può occuparsene senza sostituire le tue chiamate a `useTranslations`.

<Steps>
<Step number={1} title="Eseguire intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Rileva next-intl e cambia quattro cose:

| Cosa                 | Modifica                                                                                                |
| :------------------- | :------------------------------------------------------------------------------------------------------ |
| Pacchetti            | Aggiunge `intlayer`, `next-intlayer` e `@intlayer/next-intl`, e sposta `next-intl` in `devDependencies` |
| `next.config.ts`     | Importa il plugin da `@intlayer/next-intl/plugin`                                                       |
| `intlayer.config.ts` | Nuovo file, con i tuoi locale e il percorso dei tuoi messaggi JSON                                      |
| Tipi, `.gitignore`   | Aggiunge la cartella generata `.intlayer`                                                               |

I tuoi componenti, le route e i file JSON restano come sono.

</Step>
<Step number={2} title="Controllare il routing">

L'[adattatore `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md) risponde agli import `next-intl` del tuo codice. Due punti da controllare dopo `init`:

- In `intlayer.config.ts`, imposta `routing.enableProxy` su `true`. Il tuo `proxy.ts` ora passa da Intlayer, e non fa nulla finché il valore è `false`.
- L'adattatore non legge ancora `next/root-params`. Chiama `setRequestLocale` nei tuoi layout e nelle tue pagine per mantenerli statici, come su Next.js 15.4.

- [Adattatore `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md)

</Step>
<Step number={3} title="Estrarre il testo hardcoded">

Scrivi il componente con testo normale, poi esegui:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Il testo va in un file di contenuto, e il componente lo legge da lì:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Di default, il testo va in un file `.content.ts` accanto al componente. Per tenere tutto nei JSON di next-intl, aggiungi una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)

</Step>
<Step number={4} title="Oppure lasciar fare al compilatore">

Il [compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) estrae il testo durante la build di Next.js e non tocca i tuoi componenti. Installa `@intlayer/babel`, poi attivalo:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Vuoi                                                | Usa                |
| :-------------------------------------------------- | :----------------- |
| Rivedere ogni modifica, o ripulire un'app esistente | `intlayer extract` |
| Scrivere testo normale e non gestire mai chiavi     | Compilatore        |

- [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)

</Step>
<Step number={5} title="Tradurre ciò che manca">

```bash
npx intlayer fill
```

`fill` traduce i locale mancanti con il provider IA e la chiave impostati in `intlayer.config.ts`, e mantiene le traduzioni esistenti. Eseguilo prima di una build di produzione: un nuovo file di contenuto ha solo il tuo locale predefinito, e TypeScript lo rifiuta finché mancano gli altri. `npx intlayer test` elenca ciò che manca, per esempio nella tua CI.

- [Comando `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)
- [Comando `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/test.md)

</Step>
<Step number={6} title="Configurare l'editor e l'agente">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

L'[estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md) capisce `useTranslations` e `getTranslations`. Passa il mouse su una chiave per leggerne le traduzioni, cliccala per aprire il messaggio, ed estrai un testo dal suggerimento a fine riga.

Le [skill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md) e il [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md) danno al tuo agente di coding la documentazione e i comandi di Intlayer, così puoi chiedergli "estrai e traduci la pagina dei prezzi".

- [Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Skill per agenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)
- [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)

</Step>
</Steps>

Il [template next-intl](https://github.com/aymericzip/next-intl-template) è un'app completa che gira sull'adattatore.

## Dimensione del bundle: next-intl e l'adattatore

Il [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md) costruisce la stessa app con 10 pagine e 10 locale con ogni configurazione (`next-intl` 4.14.2) e misura cosa arriva al browser.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Dati chiave (gzip):

| Configurazione                    | Dimensione libreria | JS medio per pagina | Leak altre locale | Leak altre pagine |
| :-------------------------------- | ------------------: | ------------------: | ----------------: | ----------------: |
| Base (senza i18n)                 |                   - |            141.0 KB |              0.0% |              0.0% |
| `next-intl`                       |             14.7 KB |            153.6 KB |              4.2% |             89.8% |
| `@intlayer/next-intl` (compat)    |              8.0 KB |            148.7 KB |              0.0% |              0.0% |
| `next-intlayer` (Intlayer nativo) |              5.5 KB |            141.3 KB |              0.0% |              0.0% |

Nella configurazione con `next-intl`, tutti i messaggi si caricano in un layout condiviso. Per questo l'89.8% del testo inviato a una pagina appartiene ad altre pagine.

## Domande frequenti

<FAQ>

<Question title="Mi serve ancora setRequestLocale con next-intl?">

Da Next.js 16.3 no, se `src/i18n/request.ts` legge il locale da `next/root-params`. Dalla 15.5 alla 16.2, attiva prima `experimental.rootParams`. Sulle versioni precedenti, chiamalo in ogni layout e pagina che vuoi statici.

</Question>

<Question title="next-intl funziona con Next.js 16 e proxy.ts?">

Sì. Next.js 16 rinomina `middleware.ts` in `proxy.ts`. Il contenuto del file non cambia.

</Question>

<Question title="Ho bisogno di NextIntlClientProvider?">

Solo per i Client Component che chiamano gli hook di next-intl. I Server Component leggono direttamente la request config.

</Question>

<Question title="Devo riscrivere il mio codice next-intl per usare Intlayer?">

No. `@intlayer/next-intl` ha la stessa API, quindi le tue chiamate a `useTranslations` e `getTranslations` restano. Puoi passare a `useIntlayer` un componente alla volta, o mai.

</Question>

<Question title="next-intl o next-i18next?">

Entrambi funzionano con l'App Router. next-intl usa messaggi ICU, next-i18next usa il formato e i plugin di i18next. Vedi [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Per approfondire

- [Migrare da next-intl a Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer con Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
- [Riferimento di `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)
- [Suite di benchmark i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)

---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl in Next.js 16: Setup-Anleitung für den App Router"
description: "next-intl in Next.js 16 mit next/root-params und proxy.ts einrichten, Unterschiede zu Next.js 14 und 15 sehen und Übersetzungen mit Intlayer automatisieren."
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
  - Internationalisierung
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

# So richten Sie next-intl in Next.js 16 ein (App Router)

Seit Next.js 16.3 liest next-intl die Locale aus `next/root-params`. Ihre Seiten bleiben ohne `setRequestLocale` statisch. Der erste Teil richtet das ein, im zweiten extrahiert und übersetzt Intlayer den Inhalt derselben App.

## Inhaltsverzeichnis

<TOC/>

## Was sich mit Ihrer Next.js-Version ändert

| Next.js       | Routing-Datei   | So liest next-intl die Locale                | Damit Seiten statisch bleiben                                                  |
| :------------ | :-------------- | :------------------------------------------- | :----------------------------------------------------------------------------- |
| 16.3+         | `proxy.ts`      | `next/root-params`                           | `generateStaticParams` im Root-Layout                                          |
| 16.0 bis 16.2 | `proxy.ts`      | `next/root-params`, hinter einem Flag        | `generateStaticParams` im Root-Layout                                          |
| 15.5          | `middleware.ts` | `next/root-params`, hinter einem Flag        | `generateStaticParams` im Root-Layout                                          |
| Bis 15.4      | `middleware.ts` | `requestLocale`, von der Middleware gesendet | `generateStaticParams`, und `setRequestLocale` in jedem Layout und jeder Seite |

Das Flag ist `experimental: { rootParams: true }` in `next.config.ts`. `requestLocale` und `setRequestLocale` funktionieren auch in neueren Versionen noch, next-intl bezeichnet sie aber inzwischen als legacy.

## Teil 1: next-intl einrichten

Wenn ein Coding-Agent das Setup schreibt, geben Sie ihm diesen Prompt und prüfen Sie das Ergebnis mit den Schritten darunter:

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
<Step number={1} title="next-intl installieren">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Registrieren Sie danach das Plugin. Es findet `src/i18n/request.ts` von selbst.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Locales und proxy.ts deklarieren">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Der Proxy nimmt die Locale aus der URL, dann aus dem Cookie `NEXT_LOCALE`, dann aus der Browsersprache.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Nachrichten mit getRequestConfig laden">

Legen Sie eine JSON-Datei pro Locale an. Die erste Ebene der Schlüssel ist der Namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

Die Request Config lädt sie. Diese Datei hängt von Ihrer Next.js-Version ab.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 und neuer'>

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

`rootParams.locale` hat seinen Namen vom Ordner `[locale]`. Aktivieren Sie vor 16.3 das Flag `rootParams`, sonst schlägt der Build bei diesem Import fehl.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 und älter'>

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

Rufen Sie `setRequestLocale(locale)` in jedem Layout und jeder Seite auf, vor jeder anderen next-intl-Funktion. Eine Seite ohne diesen Aufruf wird bei jeder Anfrage gerendert.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Routen nach app/[locale] verschieben">

`[locale]/layout.tsx` muss das Root-Layout sein, also das, das `<html>` rendert. Sonst ist `locale` kein Root Param.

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

`NextIntlClientProvider` sendet alle Nachrichten an den Browser, auch die anderer Seiten. Geben Sie ihm in einer großen App eine `messages`-Prop, die nur die Namespaces der Seite enthält.

</Step>
<Step number={5} title="Nachrichten lesen: useTranslations vs getTranslations">

| Wo                                                    | API                                                     |
| :---------------------------------------------------- | :------------------------------------------------------ |
| Async Server Components, `generateMetadata`           | `await getTranslations("about")`                        |
| Client Components, nicht asynchrone Server Components | `useTranslations("about")`                              |
| Server Actions, Route Handlers                        | `await getTranslations({ locale, namespace: "about" })` |

In Server Actions und Route Handlers gibt es keine Root Params, übergeben Sie die Locale dort selbst.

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

Prüfen Sie das Ergebnis mit `next build`. Jede Seite muss einmal pro Locale mit einem `●` aufgeführt sein. Ein `ƒ` bedeutet, dass sie bei jeder Anfrage gerendert wird.

Zu `hreflang`, Sitemap und `robots.txt` siehe [Internationalisierung und SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/internationalization_and_SEO.md).

- [Internationalisierung und SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/internationalization_and_SEO.md)

## Teil 2: Inhalte mit Intlayer automatisieren

next-intl zeigt Ihre Nachrichten an. Die Schlüssel schreiben, die Strings ins JSON verschieben und jede Datei übersetzen müssen Sie weiterhin selbst. Intlayer kann diese Arbeit übernehmen, ohne Ihre `useTranslations`-Aufrufe zu ersetzen.

<Steps>
<Step number={1} title="intlayer init ausführen">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Der Befehl erkennt next-intl und ändert vier Dinge:

| Was                  | Änderung                                                                                                             |
| :------------------- | :------------------------------------------------------------------------------------------------------------------- |
| Pakete               | Fügt `intlayer`, `next-intlayer` und `@intlayer/next-intl` hinzu und verschiebt `next-intl` in die `devDependencies` |
| `next.config.ts`     | Importiert das Plugin aus `@intlayer/next-intl/plugin`                                                               |
| `intlayer.config.ts` | Neue Datei mit Ihren Locales und dem Pfad Ihrer JSON-Nachrichten                                                     |
| Typen, `.gitignore`  | Fügt den generierten Ordner `.intlayer` hinzu                                                                        |

Ihre Komponenten, Routen und JSON-Dateien bleiben, wie sie sind.

</Step>
<Step number={2} title="Das Routing prüfen">

Der [Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md) beantwortet die `next-intl`-Imports in Ihrem Code. Zwei Punkte sollten Sie nach `init` prüfen:

- Setzen Sie in `intlayer.config.ts` den Wert `routing.enableProxy` auf `true`. Ihre `proxy.ts` läuft jetzt über Intlayer und tut nichts, solange dort `false` steht.
- Der Adapter liest `next/root-params` noch nicht. Rufen Sie `setRequestLocale` in Ihren Layouts und Seiten auf, damit sie statisch bleiben, wie bei Next.js 15.4.

- [Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md)

</Step>
<Step number={3} title="Hartcodierten Text extrahieren">

Schreiben Sie Ihre Komponente mit normalem Text und führen Sie dann aus:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Der Text landet in einer Content-Datei, und die Komponente liest ihn von dort:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Standardmäßig landet der Text in einer `.content.ts`-Datei neben der Komponente. Damit alles in Ihren next-intl-JSON-Dateien bleibt, fügen Sie eine [Content-Regel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) hinzu:

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)

</Step>
<Step number={4} title="Oder den Compiler arbeiten lassen">

Der [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) extrahiert den Text beim Build von Next.js und lässt Ihre Komponenten unverändert. Installieren Sie `@intlayer/babel` und schalten Sie ihn ein:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Sie möchten                                             | Verwenden Sie      |
| :------------------------------------------------------ | :----------------- |
| Jede Änderung prüfen oder eine bestehende App aufräumen | `intlayer extract` |
| Normalen Text schreiben und nie Schlüssel verwalten     | Compiler           |

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

</Step>
<Step number={5} title="Fehlendes übersetzen">

```bash
npx intlayer fill
```

`fill` übersetzt die fehlenden Locales mit dem KI-Provider und dem Schlüssel aus `intlayer.config.ts` und behält Ihre bestehenden Übersetzungen. Führen Sie den Befehl vor einem Produktions-Build aus: Eine neue Content-Datei enthält nur Ihre Standard-Locale, und TypeScript lehnt sie ab, bis die anderen da sind. `npx intlayer test` listet auf, was fehlt, zum Beispiel in Ihrer CI.

- [Befehl `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)
- [Befehl `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/test.md)

</Step>
<Step number={6} title="Editor und Agent einrichten">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

Die [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md) versteht `useTranslations` und `getTranslations`. Fahren Sie mit der Maus über einen Schlüssel, um seine Übersetzungen zu lesen, klicken Sie darauf, um die Nachricht zu öffnen, und extrahieren Sie einen Text über den Hinweis am Zeilenende.

Die [Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md) und der [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md) geben Ihrem Coding-Agent die Dokumentation und die Befehle von Intlayer. Sie können ihn dann bitten: "Extrahiere und übersetze die Preisseite".

- [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)
- [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)

</Step>
</Steps>

Das [next-intl-Template](https://github.com/aymericzip/next-intl-template) ist eine vollständige App, die mit dem Adapter läuft.

## Bundle-Größe: next-intl und der Adapter

Der [Next.js-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md) baut dieselbe App mit 10 Seiten und 10 Locales mit jedem Setup (`next-intl` 4.14.2) und misst, was an den Browser ausgeliefert wird.

- [Next.js-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Wichtige Kennzahlen (gzip):

| Setup                              | Bibliotheksgröße | Ø Seiten-JS | Leak anderer Locales | Leak anderer Seiten |
| :--------------------------------- | ---------------: | ----------: | -------------------: | ------------------: |
| Basis (ohne i18n)                  |                - |    141.0 KB |                 0.0% |                0.0% |
| `next-intl`                        |          14.7 KB |    153.6 KB |                 4.2% |               89.8% |
| `@intlayer/next-intl` (Compat)     |           8.0 KB |    148.7 KB |                 0.0% |                0.0% |
| `next-intlayer` (natives Intlayer) |           5.5 KB |    141.3 KB |                 0.0% |                0.0% |

Im `next-intl`-Setup werden alle Nachrichten in einem gemeinsamen Layout geladen. Deshalb gehören 89.8% des an eine Seite gesendeten Textes zu anderen Seiten.

## Häufig gestellte Fragen

<FAQ>

<Question title="Brauche ich setRequestLocale mit next-intl noch?">

Ab Next.js 16.3 nicht mehr, wenn `src/i18n/request.ts` die Locale aus `next/root-params` liest. Aktivieren Sie von 15.5 bis 16.2 zuerst `experimental.rootParams`. Rufen Sie es in älteren Versionen in jedem Layout und jeder Seite auf, die statisch sein sollen.

</Question>

<Question title="Funktioniert next-intl mit Next.js 16 und proxy.ts?">

Ja. Next.js 16 benennt `middleware.ts` in `proxy.ts` um. Der Inhalt der Datei ändert sich nicht.

</Question>

<Question title="Brauche ich NextIntlClientProvider?">

Nur für Client Components, die next-intl-Hooks aufrufen. Server Components lesen die Request Config direkt.

</Question>

<Question title="Muss ich meinen next-intl-Code umschreiben, um Intlayer zu nutzen?">

Nein. `@intlayer/next-intl` hat dieselbe API, Ihre Aufrufe von `useTranslations` und `getTranslations` bleiben also. Sie können Komponente für Komponente zu `useIntlayer` wechseln, oder nie.

</Question>

<Question title="next-intl oder next-i18next?">

Beide funktionieren mit dem App Router. next-intl nutzt ICU-Nachrichten, next-i18next das Format und die Plugins von i18next. Siehe [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Weiterführende Links

- [Von next-intl zu Intlayer migrieren](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer mit Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
- [Referenz zu `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)
- [i18n-Benchmark-Suite](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

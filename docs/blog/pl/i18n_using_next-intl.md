---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl w Next.js 16: przewodnik konfiguracji App Router"
description: "Skonfiguruj next-intl w Next.js 16 z next/root-params i proxy.ts, sprawdź różnice w Next.js 14 i 15, a potem zautomatyzuj tłumaczenia z Intlayer."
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
  - internacjonalizacja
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

# Jak skonfigurować next-intl w Next.js 16 (App Router)

Od Next.js 16.3 next-intl odczytuje locale z `next/root-params`. Strony pozostają statyczne bez `setRequestLocale`. Pierwsza część to konfiguruje, w drugiej Intlayer wyodrębnia i tłumaczy treść tej samej aplikacji.

## Spis treści

<TOC/>

## Co się zmienia w zależności od wersji Next.js

| Next.js      | Plik routingu   | Jak next-intl odczytuje locale             | Aby strony były statyczne                                                            |
| :----------- | :-------------- | :----------------------------------------- | :----------------------------------------------------------------------------------- |
| 16.3+        | `proxy.ts`      | `next/root-params`                         | `generateStaticParams` w głównym layoucie                                            |
| 16.0 do 16.2 | `proxy.ts`      | `next/root-params`, za flagą               | `generateStaticParams` w głównym layoucie                                            |
| 15.5         | `middleware.ts` | `next/root-params`, za flagą               | `generateStaticParams` w głównym layoucie                                            |
| Do 15.4      | `middleware.ts` | `requestLocale`, wysyłane przez middleware | `generateStaticParams` oraz `setRequestLocale` w każdym layoucie i na każdej stronie |

Flaga to `experimental: { rootParams: true }` w `next.config.ts`. `requestLocale` i `setRequestLocale` nadal działają w nowszych wersjach, ale next-intl określa je teraz jako legacy.

## Część 1: konfiguracja next-intl

Jeśli konfigurację pisze agent AI, daj mu ten prompt i sprawdź wynik według kroków poniżej:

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
<Step number={1} title="Zainstaluj next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Następnie zarejestruj plugin. Sam znajdzie `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Zadeklaruj locale i proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Proxy bierze locale z URL, potem z cookie `NEXT_LOCALE`, a potem z języka przeglądarki.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Załaduj komunikaty przez getRequestConfig">

Utwórz jeden plik JSON na locale. Pierwszy poziom kluczy to namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

Ładuje je request config. To ten plik zależy od wersji Next.js.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 i nowsze'>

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

`rootParams.locale` bierze nazwę z folderu `[locale]`. Przed 16.3 włącz flagę `rootParams`, inaczej build zakończy się błędem na tym imporcie.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 i starsze'>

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

Wywołaj `setRequestLocale(locale)` w każdym layoucie i na każdej stronie, przed każdą inną funkcją next-intl. Strona bez tego wywołania jest renderowana przy każdym żądaniu.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Przenieś trasy do app/[locale]">

`[locale]/layout.tsx` musi być głównym layoutem, czyli tym, który renderuje `<html>`. W przeciwnym razie `locale` nie jest root paramem.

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

`NextIntlClientProvider` wysyła do przeglądarki wszystkie komunikaty, także te z innych stron. W dużej aplikacji przekaż mu prop `messages` tylko z namespace'ami potrzebnymi stronie.

</Step>
<Step number={5} title="Odczytaj komunikaty: useTranslations vs getTranslations">

| Gdzie                                                  | API                                                     |
| :----------------------------------------------------- | :------------------------------------------------------ |
| Asynchroniczne Server Components, `generateMetadata`   | `await getTranslations("about")`                        |
| Client Components, nieasynchroniczne Server Components | `useTranslations("about")`                              |
| Server Actions, Route Handlers                         | `await getTranslations({ locale, namespace: "about" })` |

Root params nie istnieją w Server Actions i Route Handlers, więc tam przekaż locale samodzielnie.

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

Uruchom `next build`, aby sprawdzić wynik. Każda strona musi pojawić się raz na locale z symbolem `●`. Symbol `ƒ` oznacza, że jest renderowana przy każdym żądaniu.

O `hreflang`, sitemap i `robots.txt` przeczytasz w artykule [Internacjonalizacja i SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/internationalization_and_SEO.md).

- [Internacjonalizacja i SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/internationalization_and_SEO.md)

## Część 2: automatyzacja treści z Intlayer

next-intl wyświetla komunikaty. Nadal samodzielnie piszesz klucze, przenosisz stringi do JSON i tłumaczysz każdy plik. Intlayer może przejąć tę pracę bez zastępowania wywołań `useTranslations`.

<Steps>
<Step number={1} title="Uruchom intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Polecenie wykrywa next-intl i zmienia cztery rzeczy:

| Co                   | Zmiana                                                                                                    |
| :------------------- | :-------------------------------------------------------------------------------------------------------- |
| Pakiety              | Dodaje `intlayer`, `next-intlayer` i `@intlayer/next-intl` oraz przenosi `next-intl` do `devDependencies` |
| `next.config.ts`     | Importuje plugin z `@intlayer/next-intl/plugin`                                                           |
| `intlayer.config.ts` | Nowy plik z Twoimi locale i ścieżką do komunikatów JSON                                                   |
| Typy, `.gitignore`   | Dodaje generowany folder `.intlayer`                                                                      |

Komponenty, trasy i pliki JSON pozostają bez zmian.

</Step>
<Step number={2} title="Sprawdź routing">

[Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md) obsługuje importy `next-intl` w Twoim kodzie. Po `init` sprawdź dwie rzeczy:

- W `intlayer.config.ts` ustaw `routing.enableProxy` na `true`. Twój `proxy.ts` działa teraz przez Intlayer i nic nie robi, dopóki ta wartość to `false`.
- Adapter nie odczytuje jeszcze `next/root-params`. Wywołuj `setRequestLocale` w layoutach i na stronach, aby pozostały statyczne, tak jak w Next.js 15.4.

- [Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md)

</Step>
<Step number={3} title="Wyodrębnij tekst wpisany na stałe">

Napisz komponent ze zwykłym tekstem, a potem uruchom:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Tekst trafia do pliku z treścią, a komponent odczytuje go stamtąd:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Domyślnie tekst trafia do pliku `.content.ts` obok komponentu. Aby trzymać wszystko w plikach JSON next-intl, dodaj [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)

</Step>
<Step number={4} title="Albo zostaw to kompilatorowi">

[Kompilator Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) wyodrębnia tekst podczas buildu Next.js i nie zmienia komponentów. Zainstaluj `@intlayer/babel`, a potem go włącz:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Chcesz                                                       | Użyj               |
| :----------------------------------------------------------- | :----------------- |
| Przejrzeć każdą zmianę lub uporządkować istniejącą aplikację | `intlayer extract` |
| Pisać zwykły tekst i nigdy nie zarządzać kluczami            | Kompilator         |

- [Kompilator Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

</Step>
<Step number={5} title="Przetłumacz to, czego brakuje">

```bash
npx intlayer fill
```

`fill` tłumaczy brakujące locale za pomocą dostawcy AI i klucza ustawionych w `intlayer.config.ts` i zachowuje istniejące tłumaczenia. Uruchom je przed buildem produkcyjnym: nowy plik z treścią ma tylko domyślne locale, a TypeScript odrzuca go, dopóki nie ma pozostałych. `npx intlayer test` wypisuje braki, na przykład w CI.

- [Polecenie `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)
- [Polecenie `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/test.md)

</Step>
<Step number={6} title="Skonfiguruj edytor i agenta">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md) rozumie `useTranslations` i `getTranslations`. Najedź na klucz, aby przeczytać jego tłumaczenia, kliknij go, aby otworzyć komunikat, i wyodrębnij tekst z podpowiedzi na końcu linii.

[Skille](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md) i [serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md) dają agentowi dokumentację i polecenia Intlayer, więc możesz go poprosić: "wyodrębnij i przetłumacz stronę z cennikiem".

- [Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Skille dla agentów](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)
- [Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)

</Step>
</Steps>

[Szablon next-intl](https://github.com/aymericzip/next-intl-template) to kompletna aplikacja działająca na adapterze.

## Rozmiar bundle'a: next-intl i adapter

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md) buduje tę samą aplikację z 10 stronami i 10 locale w każdej konfiguracji (`next-intl` 4.14.2) i mierzy, co trafia do przeglądarki.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Kluczowe dane (gzip):

| Konfiguracja                       | Rozmiar biblioteki | Średni JS strony | Wyciek innych locale | Wyciek innych stron |
| :--------------------------------- | -----------------: | ---------------: | -------------------: | ------------------: |
| Baza (bez i18n)                    |                  - |         141.0 KB |                 0.0% |                0.0% |
| `next-intl`                        |            14.7 KB |         153.6 KB |                 4.2% |               89.8% |
| `@intlayer/next-intl` (compat)     |             8.0 KB |         148.7 KB |                 0.0% |                0.0% |
| `next-intlayer` (natywny Intlayer) |             5.5 KB |         141.3 KB |                 0.0% |                0.0% |

W konfiguracji z `next-intl` wszystkie komunikaty ładują się we wspólnym layoucie. Dlatego 89.8% tekstu wysyłanego do strony należy do innych stron.

## Najczęściej zadawane pytania

<FAQ>

<Question title="Czy nadal potrzebuję setRequestLocale z next-intl?">

Od Next.js 16.3 nie, jeśli `src/i18n/request.ts` odczytuje locale z `next/root-params`. Od 15.5 do 16.2 najpierw włącz `experimental.rootParams`. W starszych wersjach wywołuj je w każdym layoucie i na każdej stronie, które mają być statyczne.

</Question>

<Question title="Czy next-intl działa z Next.js 16 i proxy.ts?">

Tak. Next.js 16 zmienia nazwę `middleware.ts` na `proxy.ts`. Zawartość pliku się nie zmienia.

</Question>

<Question title="Czy potrzebuję NextIntlClientProvider?">

Tylko dla Client Components, które wywołują hooki next-intl. Server Components czytają request config bezpośrednio.

</Question>

<Question title="Czy muszę przepisać kod next-intl, aby używać Intlayer?">

Nie. `@intlayer/next-intl` ma to samo API, więc wywołania `useTranslations` i `getTranslations` zostają. Możesz przechodzić na `useIntlayer` komponent po komponencie albo wcale.

</Question>

<Question title="next-intl czy next-i18next?">

Oba działają z App Router. next-intl używa komunikatów ICU, a next-i18next formatu i pluginów i18next. Zobacz [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Co dalej

- [Migracja z next-intl do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer z Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
- [Dokumentacja `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)
- [Zestaw benchmarków i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

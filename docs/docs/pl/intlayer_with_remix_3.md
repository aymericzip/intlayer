---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Kompletny przewodnik po tłumaczeniu aplikacji"
description: "Konfiguracja Intlayer w Remix 3: wykrywanie locale w middleware routera, przetłumaczone handlery tras i widoki, zlokalizowane URL."
keywords:
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Standardy internetowe
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Dodanie zlokalizowanych linków: `localizeHref`, `localize(redirect)` i runtime JSX `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Użycie middleware i hooków remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Początkowa dokumentacja dla Remix 3"
author: aymericzip
---

# Przetłumacz swoją stronę Remix 3 za pomocą Intlayer

Skonfiguruj i18n w aplikacji **Remix 3** z **Intlayer**: routing według ustawień regionalnych, typowane deklaracje treści i komponenty JSX renderowane po stronie serwera, na Node.js, Bun, Deno i Cloudflare Workers.

## Czym jest Remix 3?

**Remix 3** to **kompozycyjny framework webowy, niezależny od środowiska uruchomieniowego i w całości oparty na standardach sieciowych**. Nie jest związany z bundlerem ani własnościowym API serwera i jest dostarczany jako pakiety o jednym przeznaczeniu:

- **`remix/fetch-router`** (lub `remix/router`): Lekki, zgodny ze standardami routing oparty na Fetch API (`Request` i `Response`).
- **`remix/component`**: Model komponentów JSX (`jsxImportSource: "remix/component"`). Komponent to funkcja konfiguracyjna (setup function), która zwraca funkcję renderującą (render function), odbierając propsy za pośrednictwem typowanego uchwytu (handle).
- **`remix/middleware/render`**: Instaluje `context.render(<Page />)` dla każdego żądania, strumieniując drzewo JSX do obiektu HTML `Response`.
- **`remix/node-fetch-server`**: Adaptery serwerowe dla Node.js z natywnym wsparciem dla Bun, Deno i środowisk edge.
- **`remix/cookie`**: Kryptograficznie podpisane parsowanie i serializacja ciasteczek.

**`remix-intlayer`** dodaje middleware ustawień regionalnych oraz hooki `useIntlayer` / `useDictionary` / `useLocale` z `react-intlayer`, powiązane z kontekstem żądania Remix. Z **Intlayer** zyskujesz bezpieczeństwo typów w czasie kompilacji, automatyczne tłumaczenia AI, renderowanie serwerowe bez narzutu i trasowanie językowe.

## Spis treści

<TOC/>

## Dlaczego warto wybrać Intlayer?

W porównaniu z `i18next` lub własnymi loaderami tłumaczeń Intlayer oferuje:

<AccordionGroup>
<Accordion header="Pełna obsługa Remix 3 i standardów webowych">

`remix-intlayer` podłącza się do routera Fetch w Remix 3 jako middleware oparte na standardach sieciowych (`Request`, `Response`, `Headers`, `URL`). Odczytuje ustawienia regionalne ze ścieżki URL, plików cookie lub nagłówka `Accept-Language` i udostępnia je handlerom, widokom i komponentom `remix/component`, bez przekazywania ich ręcznie i bez uzależniania od jednego środowiska.

</Accordion>
<Accordion header="Bezpieczne pod kątem typów deklaracje treści">

Żadnych luźnych kluczy JSON ani awarii w czasie działania z powodu brakującego klucza. TypeScript sprawdza każde zadeklarowane ustawienie regionalne i ostrzega podczas budowania, gdy brakuje tłumaczenia lub jest ono nieprawidłowe.

![Błąd TypeScript w home.content.ts: brakuje tłumaczenia en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Zero narzutu na rozmiar paczki na serwerze">

Remix 3 renderuje JSX na serwerze i przesyła HTML strumieniowo, więc do wyniku trafia tylko tekst żądanego języka. Bundle hydratacji ani katalog tłumaczeń nie są potrzebne, chyba że komponent jest oznaczony jako `clientEntry`.

</Accordion>
<Accordion header="Gotowość na agentów AI i automatyzację">

Deklaracje treści (`.content.ts`) leżą obok logiki tras, co zmniejsza kontekst potrzebny dużemu modelowi językowemu (LLM). `intlayer fill` i `intlayer test` automatyzują tłumaczenia w CI/CD, w cenie Twojego dostawcy AI.

</Accordion>
<Accordion header="Edytor wizualny i Intlayer Studio">

Hostowany samodzielnie [Edytor Wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) oraz [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) pozwalają nietechnicznym redaktorom, tłumaczom i copywriterom aktualizować treści bez ponownego wdrażania kodu.

![Edytor wizualny: tekst zaznaczony w aplikacji i jego wartości po angielsku, francusku i hiszpańsku w panelu bocznym](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Edytor Wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Przewodnik krok po kroku

<Tabs defaultTab="code">
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Jak zinternacjonalizować aplikację za pomocą Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo szablonu Remix 3 Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Zobacz [Szablon Aplikacji](https://github.com/aymericzip/intlayer-remix-3-template) na GitHubie.

<Steps>
<Step number={1} title="Instalacja zależności">

Zainstaluj `intlayer`, `remix-intlayer` i `remix` (wersja 3) za pomocą preferowanego menedżera pakietów:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: Główny silnik internacjonalizacji zapewniający zarządzanie konfiguracją, deklarację słowników (`t()`, `Dictionary`), narzędzia CLI oraz interpreter czasu wykonania.
- **`remix-intlayer`**: Integracja z Remix 3: middleware routera `intlayer()`, które rozpoznaje ustawienia regionalne każdego żądania, oraz hooki `useIntlayer`, `useDictionary` i `useLocale`, które odczytują je w dowolnym miejscu poniżej.
- **`remix`**: Ujednolicony pakiet frameworka Remix 3 eksportujący `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` oraz `remix/node-fetch-server`.

</Step>
<Step number={2} title="Konfiguracja Intlayer">

### Architektura

`intlayer()` jest rejestrowany w `createRouter()` przed `render()`. Usuwa prefiks języka, zanim router dopasuje trasę, więc `src/routes.ts` deklaruje każdą trasę raz, bez segmentu `:locale`. Reszta żądania działa w zakresie `AsyncLocalStorage`, dzięki czemu `useIntlayer` / `useLocale` odczytują język bez argumentów. Deklaracje treści leżą obok widoków w `src/`:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Konfiguracja

Utwórz plik `intlayer.config.ts` w katalogu głównym projektu, aby zadeklarować obsługiwane języki i ustawienia:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Dodatkowe informacje o konfiguracji znajdziesz w [dokumentacji konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentacji konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Step>
<Step number={3} title="Deklarowanie treści wielojęzycznych">

Zadeklaruj przetłumaczoną treść w pliku `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      pl: "Witaj w Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      pl: "Modułowa aplikacja oparta na standardach webowych z natywną obsługą i18n.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      pl: "Zmień język:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer obsługuje również formaty JSON, YAML i CommonJS. Zobacz [Dokumentację deklaracji treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md).

- [Dokumentację deklaracji treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)

![F12 na useIntlayer w Home.tsx otwiera plik treści home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Budowanie słowników Intlayer">

Skompiluj definicje słowników, aby wygenerować typy TypeScript oraz rejestry:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

To polecenie kompiluje zawartość do katalogu `.intlayer`, zapewniając autouzupełnianie w TypeScript i szybki dostęp do słowników.

</Step>
<Step number={5} title="Dodaj middleware Intlayer">

Remix 3 zapewnia konfigurowalny potok middleware za pośrednictwem `createRouter({ middleware: [...] })`.

`remix-intlayer` dostarcza middleware `intlayer()`, odpowiednik proxy z `next-intlayer` i `vite-intlayer` dla Remix. Dla każdego przychodzącego żądania:

1. **Trasuje język** zgodnie z `routing.mode` (domyślnie `prefix-no-default`). URL bez prefiksu języka jest przekierowywany na zlokalizowany URL wykrytego języka (cookie `INTLAYER_LOCALE` lub własny nagłówek `x-intlayer-locale`, następnie standardowa negocjacja `Accept-Language`, następnie Twój `defaultLocale`), chyba że ten język nie wymaga prefiksu. URL z prefiksem, taki jak `/fr/about`, jest obsługiwany **przez trasę `/about`** po francusku, `/en/about` jest przekierowywany na `/about`, a reguły `routing.rewrite` działają w obu kierunkach (`/fr/about` → `/fr/a-propos`). W trybie `search-params` URL przenosi język jako `?locale=`. Zasoby statyczne oraz, przy `routing.domains`, domeny językowe są obsługiwane tak jak w innych integracjach.
2. **Rozpoznaje język** w kontekście żądania Remix jako `context.intlayer` (lub `context.get(Intlayer)`), z `locale`, `defaultLocale` i `availableLocales`.
3. **Utrwala język** przez skonfigurowane cookie / nagłówek, aby kolejne żądania rozpoznawały ten sam język.

Trasy są więc deklarowane raz, bez segmentu `:locale`, w każdym trybie routingu. Reszta żądania działa w zakresie `AsyncLocalStorage` powiązanym z kontekstem żądania, więc hooki odczytują język bez argumentów w procedurach obsługi tras, widokach i komponentach `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// W dowolnym miejscu poniżej middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` lub `useIntlayer("faq", { item: 2 })` nadpisują ustawienia regionalne żądania dla jednego wywołania, a `useDictionary(homeContent)` odczytuje zaimportowany słownik zamiast klucza. Poza żądaniem hooki powracają do domyślnych ustawień regionalnych.

> Middleware przygotowuje również słowniki Intlayer podczas uruchamiania serwera, dzięki czemu brakujące `intlayer build` nie pozostawia rejestru pustego.

> Ustaw `routing.enableProxy: false` w `intlayer.config.ts`, aby zachować wyłącznie rozpoznawanie locale i samodzielnie obsługiwać routing. `intlayer({ ignore })` pozostawia pasujące żądania bez zmian (na przykład prefiks API), a `intlayer({ isDevServer })` określa, czy zapisane locale steruje przekierowaniami w domyślnym trybie automatycznym `enableProxy`.

</Step>
<Step number={6} title="Definiowanie bezpiecznych typowo tras">

Zdefiniuj trasy aplikacji za pomocą `route()` z `remix/routes`. Zadeklaruj je raz, bez segmentu języka. Middleware obsługuje z nich wszystkie języki:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` zapewnia bezpieczne typowo generowanie URL w całej aplikacji, a `getLocalizedPath` stosuje do nich tryb routingu:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Renderowanie zlokalizowanych stron za pomocą JSX">

Remix 3 używa `remix/component` do komponentów JSX. Komponent to **funkcja konfiguracyjna (setup function)**, która zwraca **funkcję renderującą (render function)**. Props są przekazywane przez typowany `handle` (na przykład `handle.props.locale`):

Zacznij od współdzielonej powłoki `Document`, która ustawia atrybuty `<html lang="..." dir="...">` na podstawie ustawień regionalnych rozpoznanych przez middleware:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Następnie utwórz stronę główną. Odczytuje ona zlokalizowany słownik za pomocą `useIntlayer` i renderuje przełącznik języków na podstawie propsa `pathname`, który router przekazuje w kroku 8:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX to nie React: `class` jest zapisywane bez zmian (`className` jest również akceptowane), a ponowne renderowanie jest wyzwalane jawnie za pomocą `handle.update()`. Interpolowane wartości są automatycznie uciekane. Hooki Intlayer to zwykłe funkcje odczytujące zakres żądania, więc można je wywoływać zarówno z funkcji konfiguracji (setup), jak i funkcji renderowania.

</Step>
<Step number={8} title="Łączenie routera i serwera">

Utwórz `src/router.tsx`, aby zarejestrować middleware i zdefiniować akcje tras. Użyj `remix/middleware/render`, aby zainstalować pomocnika `context.render()`, i przekaż swój komponent JSX bezpośrednio:

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` przyjmuje opcjonalny `ResponseInit` jako drugi argument, np. `context.render(<NotFoundPage />, { status: 404 })`. Rozpoznane ustawienia regionalne pozostają dostępne z poziomu procedury obsługi jako `context.intlayer.locale`, na przykład w celu utworzenia odpowiedzi `Response.json`.

Teraz połącz `src/server.ts` za pomocą `remix/node-fetch-server` dla Node.js (lub wyeksportuj moduł obsługi `fetch` bezpośrednio dla Bun, Deno lub Cloudflare Workers):

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Serwer HTTP Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Serwer działa pod adresem http://localhost:${PORT}`);
  });
}

// Eksport dla Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Linki z internacjonalizacją" isOptional={true}>

Middleware przekierowuje francuskich odwiedzających z `/about` na `/fr/about`. Linkuj od razu do zlokalizowanego URL: oszczędzasz przekierowanie, a wyszukiwarki widzą właściwy URL. Ten komponent lokalizuje swój `href` dla języka żądania:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

Linki zewnętrzne, ścieżki względne (`#faq`, `../`) i pliki (`/logo.png`) pozostają bez zmian.

<Tabs group="localized-link">
  <Tab label="Komponent" value="component">

W handlerze trasy zlokalizuj przekierowanie w ten sam sposób. Z poniższą funkcją `localizedRedirect("/about")` przekierowuje na `/fr/about`:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

W handlerze trasy opakuj `redirect` (`remix/response/redirect`) w `localize`: `localizedRedirect("/about")` przekierowuje na `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Przekaż `locale`, aby przekierować do innego języka: `localize(redirect, { locale: "es" })("/about")` przekierowuje na `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Użyj `remix-intlayer` jako źródła importu JSX zamiast `remix/component`: elementy `<a>` Twoich widoków są lokalizowane podczas renderowania, bez `LocalizedLink`, a `<a href="/about">` prowadzi do `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Z pluginem linki podążają za językiem żądania. Link do innego języka, np. w przełączniku języka, wskazuje go przez `hreflang`: `<a href="/about" hreflang="es">` prowadzi do `/es/about`. Do przekierowań użyj `localize(redirect)` (poprzednia zakładka).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Audyt i automatyczne uzupełnianie tłumaczeń">

Intlayer udostępnia narzędzie CLI do sprawdzania brakujących tłumaczeń i ich automatycznego uzupełniania za pomocą AI:

```bash packageManager="npm"
# Sprawdź brakujące tłumaczenia
npx intlayer test

# Uzupełnij brakujące tłumaczenia za pomocą AI
npx intlayer fill
```

```bash packageManager="pnpm"
# Sprawdź brakujące tłumaczenia
pnpm dlx intlayer test

# Uzupełnij brakujące tłumaczenia za pomocą AI
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Sprawdź brakujące tłumaczenia
yarn dlx intlayer test

# Uzupełnij brakujące tłumaczenia za pomocą AI
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Sprawdź brakujące tłumaczenia
bun x intlayer test

# Uzupełnij brakujące tłumaczenia za pomocą AI
bun x intlayer fill
```

</Step>
</Steps>

## Konfiguracja TypeScript

Skonfiguruj `tsconfig.json`, aby wskazać środowisko wykonawcze `remix/component` dla JSX i dołączyć wygenerowane typy `.intlayer`:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` sprawia, że `<HomePage />` odwołuje się do funkcji `createElement` z Remix zamiast z Reacta. Żadne środowisko wykonawcze React nie jest ładowane.

## Podsumowanie

Remix 3 i Intlayer dają lekki, w pełni typowany stack, przenośny między środowiskami i oparty na otwartych standardach sieciowych, od zlokalizowanych stron marketingowych po globalnie rozproszone usługi renderowane na edge.

## Często Zadawane Pytania

<FAQ>

<Question title="Jak wykryć język użytkownika w Remix 3?">

Zarejestruj `intlayer()` w `createRouter()`, przed `render()`. W domyślnym trybie routingu najpierw używa prefiksu URL. Gdy go nie ma, czyta zapisane locale (ciasteczko `INTLAYER_LOCALE` lub nagłówek `x-intlayer-locale`), potem `Accept-Language`, a na końcu Twoje `defaultLocale`. Wynik odczytasz przez `useLocale()` w dowolnym miejscu żądania lub jako `context.intlayer.locale` w handlerze.

</Question>

<Question title="Jak dodać tagi hreflang do aplikacji Remix 3?">

Wyrenderuj po jednym `<link rel="alternate">` na locale w `<head>` komponentu dokumentu. `getMultilingualUrls` z `intlayer` zwraca zlokalizowany URL ścieżki dla każdego zadeklarowanego locale:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Poprzedź każdy URL originem witryny, ponieważ wyszukiwarki oczekują bezwzględnych linków `hreflang`.

</Question>

<Question title="Czy Intlayer działa z Remix 3 na Cloudflare Workers lub Bun?">

Tak. `remix-intlayer` to middleware routera Fetch, więc ten sam router działa w Node.js, Bun, Deno i Cloudflare Workers. Przechowuje locale żądania w `AsyncLocalStorage` z `node:async_hooks`. W Cloudflare Workers włącz flagę zgodności `nodejs_compat` w konfiguracji Wrangler, aby ten moduł był dostępny.

</Question>

</FAQ>

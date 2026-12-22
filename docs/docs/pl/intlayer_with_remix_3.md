---
createdAt: 2026-09-09
updatedAt: 2026-12-20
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
applicationShowcase: https://intlayer-remix-3-template.vercel.app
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

Ten przewodnik pokazuje, jak zintegrować **Intlayer** w celu bezproblemowej internacjonalizacji w aplikacjach **Remix 3** z routingiem uwzględniającym język, bezpiecznymi pod kątem typów deklaracjami treści, komponentami JSX renderowanymi na serwerze oraz wsparciem dla środowisk Node.js, Bun, Deno i Cloudflare Workers.

## Czym jest Remix 3?

**Remix 3** reprezentuje fundamentalną zmianę architektoniczną w kierunku **modułowego, niezależnego od środowiska uruchomieniowego frameworka opartego w całości na standardach internetowych**. Zamiast powiązania z konkretnymi bundlerami lub własnościowymi API serwerowymi, Remix 3 jest dystrybuowany jako zestaw modułowych pakietów:

- **`remix/fetch-router`** (lub `remix/router`): Lekki, zgodny ze standardami routing oparty na Fetch API (`Request` i `Response`).
- **`remix/component`**: Model komponentów JSX (`jsxImportSource: "remix/component"`). Komponent to funkcja konfiguracyjna (setup function), która zwraca funkcję renderującą (render function), odbierając propsy za pośrednictwem typowanego uchwytu (handle).
- **`remix/middleware/render`**: Instaluje `context.render(<Page />)` dla każdego żądania, strumieniując drzewo JSX do obiektu HTML `Response`.
- **`remix/node-fetch-server`**: Adaptery serwerowe dla Node.js z natywnym wsparciem dla Bun, Deno i środowisk edge.
- **`remix/cookie`**: Kryptograficznie podpisane parsowanie i serializacja ciasteczek.

W połączeniu z **Intlayer** i pakietem **`remix-intlayer`**, middleware ustawień regionalnych oraz tymi samymi hookami `useIntlayer` / `useDictionary` / `useLocale` co w `react-intlayer`, powiązanymi z kontekstem żądania Remix, otrzymujesz kompletny system internacjonalizacji zapewniający bezpieczeństwo typów w czasie kompilacji, automatyczne tłumaczenia AI, renderowanie serwerowe bez narzutu i płynne trasowanie językowe.

## Spis treści

<TOC/>

## Dlaczego warto wybrać Intlayer?

W porównaniu z tradycyjnymi rozwiązaniami, takimi jak `i18next` czy dedykowane loadery tłumaczeń, Intlayer oferuje zintegrowane środowisko programistyczne zoptymalizowane pod kątem nowoczesnej architektury aplikacji webowych:

<AccordionGroup>
<Accordion header="Pełna obsługa Remix 3 i standardów webowych">

Intlayer został zbudowany z myślą o bezproblemowej współpracy ze standardami sieciowymi (`Request`, `Response`, `Headers` i `URL`). `remix-intlayer` integruje się z routerem Fetch Remix 3 jako lekkie middleware, pobierając ustawienia regionalne ze ścieżek URL, plików cookie lub nagłówków `Accept-Language` i udostępniając je reszcie żądania, procedurom obsługi, widokom i komponentom `remix/component`, bez konieczności przekazywania ich jako argumentów.

</Accordion>
<Accordion header="Bezpieczne pod kątem typów deklaracje treści">

Pożegnaj luźne klucze JSON i błędy brakujących tłumaczeń w czasie działania aplikacji. Intlayer wymusza weryfikację TypeScript dla wszystkich zadeklarowanych języków, ostrzegając już na etapie kompilacji, jeśli tłumaczenie jest niekompletne lub niepoprawne.

</Accordion>
<Accordion header="Zero narzutu na rozmiar paczki na serwerze">

Podczas korzystania z komponentów JSX Remix 3 renderowanych na serwerze, do strumienia odpowiedzi trafia wyłącznie przetłumaczony tekst dla wybranego języka. Komponenty działają w całości na serwerze, chyba że wyraźnie skonfigurujesz hydratację klienta za pomocą `clientEntry`. Domyślnie do klienta nie są wysyłane żadne katalogi tłumaczeń ani środowiska uruchomieniowe hydratacji.

</Accordion>
<Accordion header="Gotowość na agentów AI i automatyzację">

Intlayer umieszcza deklaracje treści (`.content.ts`) bezpośrednio przy logice tras, zmniejszając kontekst tokenów potrzebny dla modeli LLM. Wbudowane polecenia CLI, takie jak `intlayer fill` i `intlayer test`, pozwalają na automatyzację tłumaczeń w pipeline'ach CI/CD po bezpośrednim koszcie wybranego dostawcy AI.

</Accordion>
<Accordion header="Edytor wizualny i Intlayer Studio">

Oprócz pracy z kodem, Intlayer zapewnia hostowany lokalnie [Edytor Wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) oraz [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md), umożliwiając edytorom i tłumaczom aktualizację treści bez ponownego wdrażania kodu.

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
  src="https://intlayer-remix-3-template.vercel.app"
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
npm install intlayer remix-intlayer remix@next
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix@next
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix@next
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix@next
```

- **`intlayer`**: Główny silnik internacjonalizacji zapewniający zarządzanie konfiguracją, deklarację słowników (`t()`, `Dictionary`), narzędzia CLI oraz interpreter czasu wykonania.
- **`remix-intlayer`**: Integracja z Remix 3: middleware routera `intlayer()`, które rozpoznaje ustawienia regionalne każdego żądania, oraz hooki `useIntlayer`, `useDictionary` i `useLocale`, które odczytują je w dowolnym miejscu poniżej.
- **`remix`**: Ujednolicony pakiet frameworka Remix 3 eksportujący `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` oraz `remix/node-fetch-server`.

</Step>
<Step number={2} title="Konfiguracja Intlayer">

### Architektura

W tej architekturze middleware `intlayer()` z `remix-intlayer` jest rejestrowany w `createRouter()` przed middleware `render()`. Usuwa prefiks locale przed dopasowaniem przez router, dzięki czemu trasy są deklarowane tylko raz w `src/routes.ts` bez segmentu `:locale`, oraz wykonuje resztę żądania w zasięgu `AsyncLocalStorage`, co pozwala `useIntlayer` / `useLocale` odczytywać locale bez argumentów w handlerach tras i widokach `remix/component`. Deklaracje zawartości są umieszczane obok Twoich widoków w `src/`:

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

`remix-intlayer` dostarcza middleware `intlayer()`. Dla każdego przychodzącego żądania rozpoznaje ustawienia regionalne przy użyciu:

1. Adresu URL, w każdym trybie trasowania oprócz `no-prefix`: prefiksu ścieżki (np. `/pl` lub `/en`) lub parametru wyszukiwania `?locale=`.
2. Ustawień regionalnych zapisanych przez klienta: pliku cookie (`INTLAYER_LOCALE`) lub niestandardowego nagłówka (`x-intlayer-locale`).
3. Standardowej negocjacji `Accept-Language`, z powrotem do skonfigurowanego `defaultLocale`.

Wynik jest przechowywany w kontekście żądania Remix jako `context.intlayer` (lub `context.get(Intlayer)`), z wartościami `locale`, `defaultLocale` i `availableLocales`. Następnie middleware uruchamia resztę żądania w zakresie `AsyncLocalStorage` powiązanym z tym kontekstem, co pozwala hookom pakietu odczytywać ustawienia regionalne bez argumentów, zarówno w procedurach obsługi tras, widokach, jak i komponentach `remix/component`:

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

Zdefiniuj trasy aplikacji za pomocą `route()` z `remix/routes`:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  // Trasa domyślnego języka
  home: "/",

  // Trasa zlokalizowana z dynamicznym segmentem :locale
  localizedHome: "/:locale",
});
```

Użycie `route()` zapewnia bezpieczne typowo generowanie adresów URL w całej aplikacji:

```typescript
routes.home.href(); // "/"
routes.localizedHome.href({ locale: "pl" }); // "/pl"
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

Następnie utwórz stronę główną. Odczytuje ona zlokalizowany słownik za pomocą `useIntlayer` i renderuje przełącznik języków:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import { Document } from "./document";

export const HomePage = () => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale();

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
import { isDeclaredLocale } from "intlayer";
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers
router.map(routes, {
  actions: {
    // Default locale route
    home(context) {
      return context.render(<HomePage />);
    },

    // Localized route
    localizedHome(context) {
      if (!isDeclaredLocale(context.params.locale)) {
        return new Response("Not Found", { status: 404 });
      }
      return context.render(<HomePage />);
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
const server = http.createServer(
  createRequestListener((request) => router.fetch(request))
);

server.listen(PORT, () => {
  console.log(`Serwer działa pod adresem http://localhost:${PORT}`);
});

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

Dzięki Remix 3 i Intlayer otrzymujesz lekki, w pełni typowany i elastyczny stos technologiczny oparty na otwartych standardach sieciowych. Twoja aplikacja może bez wysiłku skalować się od prostych stron marketingowych po globalnie dystrybuowane usługi renderowane na krawędzi (edge).

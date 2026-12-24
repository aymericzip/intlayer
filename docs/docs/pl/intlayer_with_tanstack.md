---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - Kompletny przewodnik po tłumaczeniu swojej aplikacji"
description: "Konfiguracja Intlayer w TanStack Start: parametr locale w trasach, przetłumaczona treść zgodna z SSR, zlokalizowane metadane head, hreflang i sitemap."
keywords:
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Tanstack Start
  - React
  - i18n
  - TypeScript
  - Routing lokalizacji
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Prawdziwy status 404 dla nieznanych prefiksów i ścieżek. Reguły treści zamiast `contentDir` i `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Odczyt metadanych przez `await getIntlayer`, który zastępuje przestarzałe `getIntlayerAsync`. Użycie `localize` do zlokalizowanych linków i nawigacji"
  - version: 9.8.2
    date: 2026-11-17
    changes: "Zachowanie względnych celów i reducerów params w LocalizedLink, ignorowanie kliknięć z klawiszami modyfikującymi w przełączniku języka"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Porównanie statycznego, dynamicznego i buforowanego dynamicznego rozwiązywania słowników metadanych w funkcjach head tras"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualizacja użycia API useIntlayer w Solid do bezpośredniego dostępu do właściwości"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Dodaj polecenie init"
  - version: 7.4.0
    date: 2025-12-11
    changes: "Wprowadzenie validatePrefix oraz dodanie kroku 14: Obsługa stron 404 z lokalizowanymi trasami."
  - version: 7.3.9
    date: 2025-12-05
    changes: "Dodany krok 13: Pobieranie lokalizacji w akcjach serwerowych (Opcjonalnie)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "Dodaj krok 13: Adaptacja Nitro"
  - version: 7.1.0
    date: 2025-11-17
    changes: "Naprawienie domyślnego prefiksu poprzez dodanie funkcji getPrefix useLocalizedNavigate, LocaleSwitcher i LocalizedLink."
  - version: 6.5.2
    date: 2025-10-03
    changes: "Aktualizacja dokumentacji"
  - version: 5.8.1
    date: 2025-09-09
    changes: "Dodano dla Tanstack Start"
author: aymericzip
---

# Przetłumacz swoją stronę Tanstack Start za pomocą Intlayer

## Spis treści

<TOC/>

Dodaj Intlayer do aplikacji TanStack Start: osobny URL dla każdego języka (`/about`, `/fr/about`), przetłumaczone strony i metadane, przełącznik języka i zlokalizowana sitemapa.

## Dlaczego Interlayer zamiast alternatyw?

Co Intlayer robi inaczej niż `react-i18next`, `use-intl` i `paraglide`:

<AccordionGroup>
<Accordion header="Pełne pokrycie TanStack Start">

Zlokalizowany routing, cookie z locale, przetłumaczone metadane, sitemapa i ładowanie treści per język działają z TanStack Start, łącznie z renderowaniem po stronie serwera i pre-renderingiem.

</Accordion>
<Accordion header="Rozmiar bundle'a">

Strona ładuje tylko treść używaną przez jej komponenty, a nie cały plik JSON.

</Accordion>
<Accordion header="Łatwość konserwacji">

Każda funkcja trzyma swoją treść we własnym folderze. Zduplikuj lub usuń folder, a tłumaczenia pójdą za nim. Treść jest typowana: błędny klucz pojawia się jako błąd typu.

</Accordion>
<Accordion header="Agent AI">

Agent znajduje komponent i jego tekst obok siebie, więc potrzebuje mniej kontekstu. CLI wykrywa brakujące tłumaczenia, a te narzędzia dają agentowi dokumentację i polecenia:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)

</Accordion>
<Accordion header="Automatyzacja">

`intlayer fill` tłumaczy brakującą treść, także w CI/CD, za pomocą wybranego LLM: płacisz tylko swojemu dostawcy AI. Kompilator wyciąga tekst z komponentów, a Intlayer Studio tłumaczy w tle:

- [platformę internetową](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
<Accordion header="Wydajność">

Duże pliki JSON podłączone do komponentów mogą spowalniać ładowanie i ponowne renderowanie. Intlayer przygotowuje treść podczas buildu.

</Accordion>
<Accordion header="Skalowanie bez programistów">

Tłumacze i copywriterzy edytują tekst w edytorze wizualnym, który możesz hostować samodzielnie, albo w Intlayer Studio. Treść może być przechowywana w repozytorium, zdalnie lub w obu miejscach.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Rozmiar biblioteki na TanStack Start (React), gzip: 4,8 KiB dla react-intlayer, 3,7 dla lingui, 13,0 dla use-intl i 20,0 dla react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Zmierzone na TanStack Start ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)). Porównanie funkcja po funkcji: [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md).

## Przewodnik krok po kroku, jak skonfigurować Intlayer w aplikacji Tanstack Start

<Tabs defaultTab="video">
  <Tab label="Wideo" value="video">

<iframe title="Najlepsze rozwiązanie i18n dla Tanstack Start? Odkryj Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Jak internacjonalizować swoją aplikację za pomocą Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Zobacz [Szablon aplikacji](https://github.com/aymericzip/intlayer-tanstack-start-template) na GitHub.

Zacznij od istniejącej aplikacji TanStack Start albo utwórz ją według [przewodnika quick start TanStack Start](https://tanstack.com/start/latest/docs/framework/react/quick-start).

<Steps>
<Step number={1} title="Szybka konfiguracja z `intlayer init`">

Uruchom polecenie `init` w katalogu głównym projektu:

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

Wykrywa ono Twój framework i menedżer pakietów, a następnie:

- instaluje pakiety Intlayer dla Twojego stacku
- tworzy plik konfiguracyjny `intlayer.config.ts`
- dodaje typy Intlayer do `tsconfig.json` oraz `.intlayer` do `.gitignore`
- dodaje plugin `intlayer()` do `vite.config.ts` i sprawia, że TanStack Router nie traktuje plików `.content` jako tras
- opakowuje dokument główny w `IntlayerProvider`, przenosząc trasy do `{-$locale}`, gdy locale jest częścią URL
- rejestruje pluginy Intlayer do lintera i Prettiera, jeśli projekt używa ESLint, oxlint lub Prettiera

Z flagą `--interactive` pyta też, jak locale ma wyglądać w URL i jak deklarujesz treści, a potem pozwala dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki i dodaj swoje locale w `intlayer.config.ts`, a potem przejdź do kroku 5.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety za pomocą swojego menedżera pakietów:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Konfiguracja, [pliki treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md), tłumaczenie i [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

- **react-intlayer**
  Provider i hooki dla Reacta.

- **vite-intlayer**
  Wtyczka Vite, która wykrywa też język odwiedzającego i go przekierowuje.

</Step>
<Step number={3} title="Konfiguracja projektu">

### Architektura

Zlokalizowane trasy leżą pod segmentem `{-$locale}`, więc każdy język ma własny URL:

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Konfiguracja

Zadeklaruj języki swojej aplikacji:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> W tym samym pliku ustawisz tryb routingu, przetłumaczone adresy URL, nazwę ciasteczka i pozostałe opcje:

- [dokumentacji konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Step>
<Step number={4} title="Integracja Intlayer w konfiguracji Vite">

Dodaj wtyczkę `intlayer()`:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});

export default config;
```

> Kompiluje ona pliki treści i obserwuje je podczas developmentu.

</Step>
<Step number={5} title="Utwórz układ główny">

`useParams` odczytuje locale z URL, które ustawia `lang` i `dir` na `<html>` i trafia do `IntlayerProvider`:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Utwórz układ lokalizacji">

Utwórz układ, który obsługuje prefiks lokalizacji i wykonuje walidację.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // To nie jest zadeklarowany język (`/xx`, `/concept`): odpowiedz 404 w miejscu, bez przekierowania
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Tutaj `{-$locale}` jest dynamicznym parametrem trasy, który zostaje zastąpiony aktualną lokalizacją. Ta notacja sprawia, że slot jest opcjonalny, co pozwala na współpracę z trybami routingu takimi jak `'prefix-no-default'` itp.

> Pamiętaj, że ten slot może powodować problemy, jeśli używasz wielu dynamicznych segmentów w tej samej trasie (np. `/{-$locale}/other-path/$anotherDynamicPath/...`).
> W trybie `'prefix-all'` możesz woleć zmienić slot na `$locale`.
> W trybach `'no-prefix'` lub `'search-params'` możesz całkowicie usunąć ten slot.

</Step>
<Step number={7} title="Zadeklaruj swoją treść">

Twórz i zarządzaj deklaracjami treści, aby przechowywać tłumaczenia:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> Deklaracje treści można definiować w dowolnym miejscu aplikacji: odczytywane są wszystkie pliki `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` projektu. Aby ograniczyć miejsca wyszukiwania, użyj [reguł treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md).

> Po więcej szczegółów odsyłamy do [dokumentacji deklaracji zawartości](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md).

- [dokumentacji deklaracji zawartości](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)

</Step>
<Step number={8} title="Tworzenie komponentów i hooków uwzględniających lokalizację">

Wybierz jedno z trzech podejść: mały komponent (najlżejszy), `localize()` (zachowuje typy routera) lub opcja `navigation` pluginu (bez zmiany importów, dla istniejących aplikacji).

<Tabs group="localized-link">
  <Tab label="Komponent" value="component">

Komponent, który dodaje segment `{-$locale}` i ustawia parametr `locale`:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

W kodzie zlokalizuj cel w ten sam sposób. Z poniższym hookiem `navigate({ to: "/about" })` prowadzi do `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Opakuj `Link` i `navigate` z TanStack Router funkcją `localize`, aby nawigowały w bieżącym języku:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` zachowuje typy TanStack, a `prefix` pozwala, by `to` przyjmowało Twoje trasy z segmentem `{-$locale}` lub bez niego: podpowiadane są zarówno `to="/about"`, jak i `to="/{-$locale}/about"`, a nieznana trasa jest błędem typu. Intlayer dodaje prefiks i ustawia parametr `locale`: `/fr/about` po francusku, `/about` w języku domyślnym.

- Przekaż `locale`, aby linkować do innego języka: `<LocalizedLink to="/about" locale="es" />` prowadzi do `/es/about`, a `navigate({ to: "/about", locale: "es" })` tam przechodzi.
- Ścieżka obliczana w runtime, np. `to={pathWithoutLocale}` w przełączniku języka, jest akceptowana i lokalizowana.
- `prefix` to segment, który zawiera język w Twoich trasach: `"$locale"` dla wymaganego segmentu (tryb `prefix-all`). W trybach `no-prefix` i `search-params` jest ignorowany: ścieżki pozostają bez zmian, a `search-params` dodaje `?locale=`.
- Przy `prefix` parametry `params` i `search` nie są sprawdzane względem celu. Aby zachować sprawdzanie TanStack, użyj `localize(Link)` bez `prefix` i wpisz wzorzec trasy: `to="/{-$locale}/about"`.
- Cele względne (`.`, `..`), inne strony i pliki pozostają bez zmian.

> `localize` działa z dowolnym komponentem lub hookiem routera (`Link` i `NavLink` z React Router, `Link` i `useRouter` z Next.js...) i jest dostępne w każdym pakiecie frameworka Intlayer. Aby lokalizować inaczej, przekaż mapper: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Opcja `navigation` lokalizuje `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) podczas builda, tylko w Twoim kodzie: importy pozostają bez zmian, a `<Link to="/{-$locale}/about">` prowadzi do `/fr/about`.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
  ],
});
```

`prefix` to segment, który zawiera język w Twoich trasach: `{-$locale}` w tym przewodniku, `$locale` dla wymaganego segmentu (tryb `prefix-all`). Przy uruchomieniu Intlayer ostrzega, gdy Twoje trasy nie pasują do niego lub do Twojego `routing.mode`.

Z pluginem linki podążają za bieżącym językiem. Dla linku do innego języka, np. w przełączniku języka, użyj `localize()` i jego propsa `locale` (poprzednia zakładka).

  </Tab>
</Tabs>

#### Które podejście wybrać?

|                      | Komponent                    | `localize()`                                                   | Plugin                                  |
| -------------------- | ---------------------------- | -------------------------------------------------------------- | --------------------------------------- |
| Waga                 | najlżejszy                   | niewielki narzut w runtime, nieco większy bundle               | lekki runtime, podpinany podczas builda |
| Bezpieczeństwo typów | tak ścisłe jak twoje typy    | trasy sprawdzane, `params` i `search` niesprawdzane z `prefix` | `{-$locale}` wymagany w każdym `to`     |
| Personalizacja       | pełna, kod należy do ciebie  | przez mapper                                                   | tylko opcje presetu                     |
| Importy do zmiany    | każdy `Link` i `useNavigate` | każdy `Link` i `useNavigate`                                   | brak                                    |
| Najlepszy do         | pełnej kontroli              | czystego kodu z typami TanStack                                | migracji istniejącego codebase'u        |

</Step>
<Step number={9} title="Wykorzystaj Intlayer na swoich stronach">

> Domyślnie używaj **`useIntlayer`**: to zalecany sposób odczytu treści wewnątrz komponentów, a kompilator rozwiązuje go do renderowanej lokalizacji. Po `getIntlayer` sięgaj tylko poza drzewem React: w `head` tras, loaderach i funkcjach serwerowych.

Uzyskaj dostęp do swoich słowników treści w całej aplikacji:

#### Strona główna zlokalizowana

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> Jeśli chcesz użyć zawartości w atrybucie `string`, takim jak `alt`, `title`, `href`, `aria-label` itd., możesz użyć wartości funkcji, na przykład:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Aby dowiedzieć się więcej o hook'u `useIntlayer`, zapoznaj się z [dokumentacją](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/react-intlayer/useIntlayer.md).

- [Dokumentacja hooka useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Utwórz komponent przełącznika języków">

Utwórz komponent umożliwiający użytkownikom zmianę języka:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* Locale - np. FR */}
              {localeEl}
            </span>
            <span>
              {/* Język w bieżącym locale - np. Francés przy bieżącym locale ustawionym na Locales.SPANISH */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* Język w jego własnym locale - np. Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Język w angielskim - np. French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> Aby dowiedzieć się więcej o hook'u `useLocale`, zapoznaj się z [dokumentacją](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/react-intlayer/useLocale.md).

- [Dokumentacja hooka useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Zarządzanie atrybutami HTML">

Tak jak w kroku 5, komponent główny odczytuje locale z URL i ustawia `lang` oraz `dir` na `<html>`, na serwerze i po stronie klienta:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="Dodaj middleware">

Od v9 wtyczka `intlayer()` zawiera proxy. Dla adresu URL bez locale czyta ono ciasteczko locale, potem języki przeglądarki, i przekierowuje do właściwego języka. Użyj `ignore`, aby pominąć trasy API.

> Uwaga: aby użyć `intlayerProxy` w środowisku produkcyjnym, musisz przenieść pakiet `vite-intlayer` z `devDependencies` do `dependencies`.

> Aby je wyłączyć, ustaw `routing.enableProxy` na `false` w `intlayer.config.ts`.

- [notatkami do wydania v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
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

</Step>
<Step number={13} title="Internationalizuj swoje metadane">

<Tabs>

<Tab label="Rozdzielczość statyczna" value="static">

`getIntlayer` rozwiązuje się synchronicznie względem **scalonego** słownika, tego zawierającego każdy zadeklarowany język. `head` pozostaje synchroniczny i nic nie jest oczekiwane, ale cały wielojęzyczny słownik jest pobierany do fragmentu trasy wysyłanego do przeglądarki.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // Ścieżka dla tej trasy

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Link kanoniczny: wskazuje na bieżącą stronę zlokalizowaną
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: powiadomi Google o wszystkich zlokalizowanych wersjach
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: dla użytkowników w niedopasowanych językach
        // Zdefiniuj domyślny fallback locale (zwykle Twój język podstawowy)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

Najlepsze dla małych słowników metadanych, kilku locale'i lub podczas prototypowania.

</Tab>

<Tab label="Rozdzielczość dynamiczna" value="dynamic">

Z `await` funkcja `getIntlayer` (**v9.11+**) ładuje tylko chunk żądanego locale, gdy `importMode` słownika to `dynamic` lub `fetch`.

Pobierz słownik w `loader` trasy i odczytaj go z `loaderData` w `head`. Z `staleTime: Infinity` router pobiera go raz, a potem serwuje ze swojego cache.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Rozwiązywany równolegle z innymi dopasowanymi trasami, poza krytyczną ścieżką head
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // Słownik nigdy się nie zmienia dla danego locale: rozwiąż fragment raz
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // Ścieżka dla tej trasy

    return {
      links: [
        // Link kanoniczny: wskazuje na bieżącą stronę zlokalizowaną
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: powiadomi Google o wszystkich zlokalizowanych wersjach
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: dla użytkowników w niedopasowanych językach
        // Zdefiniuj domyślny fallback locale (zwykle Twój język podstawowy)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` może być wywoływany przed osadzeniem loadera, więc `loaderData` jest wpisywana jako możliwie `undefined`. Zachowaj opcjonalne łańcuchowanie lub zwróć tytuł fallback.

Ceną jest developer experience: treść przechodzi z loadera do `head` przez `loaderData`.

> Dlaczego nie użyć `await getIntlayer` w `head`? `head` wykonuje się przy każdym dopasowaniu trasy: powodowałoby to dodatkowe żądania i opóźniało renderowanie dokumentu, co pogarsza **LCP**.

</Tab>

</Tabs>

#### Którą rozdzielczość powinienem wybrać?

|                          | Rozdzielczość statyczna    | Rozdzielczość dynamiczna                |
| ------------------------ | -------------------------- | --------------------------------------- |
| API                      | `getIntlayer`              | `await getIntlayer` w `loader` (v9.11+) |
| Sygnatura `head`         | synchroniczna              | synchroniczna, czyta `loaderData`       |
| Ustawienia regionalne    | każdy zadeklarowany locale | tylko żądany locale                     |
| Nawigacja na kliencie    | nic do rozwiązania         | obsługiwane z cache'u routera           |
| Doświadczenie dewelopera | najprostsze                | zawartość przesłana przez `loaderData`  |

</Step>
<Step number={14} title="Pobierz locale w swoich server actions">

W server functions i endpointach API `getLocale` z `intlayer` odczytuje locale z żądania.

Oto przykład używający server functions TanStack Start:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Pobierz cookie z żądania (domyślnie: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Pobierz nagłówek z żądania (domyślnie: 'x-intlayer-locale')
    // Fallback używający negocjacji Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Pobierz zawartość używając getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Zarządzanie stronami &quot;nie znaleziono&quot;">

Prefiks locale zmienia sposób, w jaki TanStack Router wywołuje stronę not found.

#### Zrozumienie obsługi 404 w TanStack Router z prefiksami lokalizacji

Zlokalizowane trasy wymagają trzech elementów:

1. **Dedykowana trasa 404**: Konkretna trasa do wyświetlenia interfejsu 404
2. **Walidacja na poziomie trasy**: Sprawdza prefiksy języka i odpowiada kodem 404 na nieznane
3. **Trasa catch-all**: Przechwytuje wszystkie niedopasowane ścieżki w segmencie lokalizacji

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// To tworzy dedykowaną trasę /[locale]/404
// Jest używana zarówno jako bezpośrednia trasa, jak i importowana jako komponent w innych plikach
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// Eksportowane osobno, aby `route.tsx` mógł użyć go jako `notFoundComponent`
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad uruchamia się przed renderowaniem trasy (zarówno na serwerze, jak i kliencie)
  // To idealne miejsce do walidacji prefiksu lokalizacji
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // To nie jest zadeklarowany język (`/xx`, `/concept`): odpowiedz 404 w miejscu, bez przekierowania
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent jest wywoływane, gdy trasa potomna nie istnieje
  // np. /en/nieistniejaca-strona wyzwala to w układzie /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// Trasa $ (splat/catch-all) pasuje do każdej ścieżki, która nie pasuje do innych tras
// np. /en/jakas/gleboko/zagniezdzona/niewazna/sciezka
// To zapewnia, że WSZYSTKIE niedopasowane ścieżki w lokalizacji wyświetlają stronę 404
// Bez tego niedopasowane głębokie ścieżki mogą wyświetlać pustą stronę lub błąd
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` renderuje `notFoundComponent` layoutu i wysyła status 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Wyodrębnij zawartość swoich komponentów" isOptional={true}> isOptional={true}>

W istniejącej aplikacji nie musisz przenosić tekstu ręcznie.

`intlayer extract` wyciąga go z komponentów i zapisuje plik `.content` obok każdego z nich. Kompilator robi to samo przy każdym buildzie.

- [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)
- [ekstraktor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

Opcje znajdują się w sekcji `compiler` pliku `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Reszta Twojej konfiguracji
  compiler: {
    /**
     * Wskazuje, czy kompilator powinien być włączony.
     */
    enabled: true,

    /**
     * Wskazuje, czy komponenty powinny zostać zapisane po transformacji. W ten sposób kompilator można uruchomić tylko raz, aby przetransformować aplikację, a następnie go usunąć.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="Polecenie wyodrębniania">

Uruchom ekstraktor, aby przetransformować komponenty i wyodrębnić zawartość

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value="Kompilator Babel">

 <Tabs>
 <Tab value='intlayer >= 9'>

> Kompilator jest częścią wtyczki `intlayer()`: nie trzeba nic dodawać.

 </Tab>
 <Tab value='intlayer < 9'>

Zaktualizuj `vite.config.ts`, aby dołączyć wtyczkę `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Następnie zbuduj aplikację lub uruchom ją w trybie deweloperskim:

```bash packageManager="npm"
npm run build # Lub npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Or pnpm run dev
```

```bash packageManager="yarn"
yarn build # Or yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Pre-render & Generate Sitemap">

Funkcja `generateSitemap` z Intlayer buduje sitemapę obejmującą zlokalizowane trasy.

> Dodaje wpisy `xhtml:link` (hreflang), które łączą wszystkie wersje językowe strony (`/about`, `/fr/about`, `/es/about`), tak aby wyszukiwarki wyświetlały właściwą.

Aby go używać, najpierw musisz skonfigurować swój plik `vite.config.ts`, aby włączyć pre-rendering dla zlokalizowanych tras i wyłączyć domyślne generowanie mapy witryny TanStack Start.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... inne importy

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... pozostałe wtyczki
    tanstackStart({
      // ... pozostała konfiguracja
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

Następnie utwórz trasę `src/routes/sitemap[.]xml.ts`, która wykorzystuje funkcję `generateSitemap`:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="Konfiguruj TypeScript">

Dołącz wygenerowane typy, aby mieć autouzupełnianie i błędy typów dla swoich treści.

`intlayer init` robi to za Ciebie:

```json5 fileName="tsconfig.json"
{
  // ... twoje istniejące konfiguracje
  include: [
    // ... twoje istniejące includy
    ".intlayer/**/*.ts", // Dołącz auto-generowane typy
  ],
}
```

</Step>

</Steps>

### Konfiguracja Git

Folder `.intlayer` jest generowany z plików treści, więc trzymaj go poza Gitem.

`intlayer init` robi to za Ciebie:

```plaintext fileName=".gitignore"
# Ignoruj pliki generowane przez Intlayer
.intlayer
```

## Rozszerzenie VS Code

Zainstaluj rozszerzenie Intlayer dla VS Code:

- [Zainstaluj z VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 na useIntlayer w Home.tsx otwiera plik treści home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

To rozszerzenie zapewnia:

- **Autouzupełnianie** dla kluczy tłumaczeń.
- **Wykrywanie błędów w czasie rzeczywistym** dla brakujących tłumaczeń.
- **Podglądy inline** przetłumaczonej zawartości.
- **Szybkie akcje** do łatwego tworzenia i aktualizacji tłumaczeń.

Aby uzyskać więcej szczegółów na temat korzystania z rozszerzenia, zapoznaj się z [dokumentacją rozszerzenia Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md).

- [dokumentacją rozszerzenia Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)

## Idź dalej

Tłumacze mogą edytować tekst w działającej aplikacji albo poza kodem, w Intlayer Studio:

![Edytor wizualny: tekst zaznaczony w aplikacji i jego wartości po angielsku, francusku i hiszpańsku w panelu bocznym](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

## Referencje Dokumentacji

- [Dokumentacja Intlayer](https://intlayer.org)
- [Dokumentacja Tanstack Start](https://tanstack.com/start/latest)
- [hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/react-intlayer/useIntlayer.md)
- [hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/react-intlayer/useLocale.md)
- [Deklaracja Zawartości](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)
- [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Jakie są różne rozwiązania dostępne do internacjonalizacji aplikacji TanStack Start?">

TanStack Start nie posiada własnej warstwy i18n, więc wybór sprowadza się do bibliotek:

- **`i18next` / `react-i18next`** oraz **`react-intl`**: popularne biblioteki oparte na przestrzeniach nazw JSON ładowanych w runtime.
- **`Intlayer`**: treści obok każdego komponentu lub [scentralizowane](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md), kompilowane podczas builda, z typowanymi kluczami, zlokalizowanym routingiem, sitemapą, tłumaczeniem AI, edytorem wizualnym i Intlayer Studio.

W TanStack Start różnica leży w routingu i renderowaniu po stronie serwera: Intlayer wpina się w router oparty na plikach, w `head` i w pre-rendering. Zobacz [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md) oraz [benchmark i18n dla TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md).

- [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md)
- [Najlepsze rozwiązanie i18n dla TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)

</Question>
<Question title="O ile i18n zwiększa rozmiar mojego bundle'a w TanStack Start?">

Strona nie pobiera tekstu, którego nie wyświetla: kompilator zastępuje wywołania `useIntlayer` wpisami używanymi przez komponent, a [dynamiczne słowniki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) dzielą je per język. Intlayer zmniejsza rozmiar bundla i stron nawet o 50%. Zobacz [optymalizację bundla](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) i [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md).

- [słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [Najlepsze rozwiązanie i18n dla TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)

</Question>
<Question title="Czy mogę zmigrować z react-i18next lub react-intl bez przepisywania moich komponentów?">

Tak. [Adaptery compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) udostępniają to samo API co `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` i `Lingui`, ale czytają słowniki Intlayer. Twoje komponenty pozostają bez zmian. Aby stopniowo przejść na `useIntlayer`, skorzystaj z [przewodników migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration.md).

- [przewodnika migracji z react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_react-i18next_to_intlayer.md)
- [Migracja z i18next do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md)
- [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. Wskaż swoje pliki JSON lub gettext PO w [regule treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md), a Intlayer będzie je czytać i zapisywać w tym samym miejscu. W v9 użyj wtyczek [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) i [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md). Pliki `.content` też można podzielić [według języka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md).

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md)
- [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md) wyciąga tekst z komponentów i zapisuje plik `.content` obok każdego z nich.

[Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo przy każdym buildzie.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

Oba opierają się na analizie statycznej: tekst istniejący tylko w runtime, taki jak kody błędów API czy pola CMS, nadal trzeba zadeklarować. W dużej codebase kompilator potrzebuje też kilku adnotacji, by odróżnić widoczny tekst od logiki takiej jak `className="active"`. Z [komendą extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md) sam sprawdzasz wynik.

- [extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

</Question>
<Question title="Jakie narzędzia dla edytora i agentów AI są dostępne?">

Pięć narzędzi, wszystkie opcjonalne:

- **[Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)**: otwiera plik treści klucza `useIntlayer`, wyciąga tekst z komponentu i uruchamia `build`, `fill` i `test`.
- **[Serwer LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**: ta sama nawigacja w innych edytorach, z podglądem i autouzupełnianiem kluczy.
- **[Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)**: pozwala asystentowi AI czytać aktualną dokumentację i uruchamiać polecenia takie jak `intlayer fill`.
- **[Umiejętności agenta (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**: uczą agenta AI Twojej konfiguracji routingu i typów treści.
- **[Wtyczka ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)**: reguła `no-raw-text` oznacza tekst wpisany na stałe.

</Question>
<Question title="Czy Intlayer obsługuje renderowanie po stronie serwera (SSR) i prerenderowanie w TanStack Start?">

Tak. Treść jest rozwiązywana podczas SSR, a krok 17 pre-renderuje jeden statyczny dokument na każdą zlokalizowaną trasę, wraz ze zlokalizowaną sitemapą.

</Question>
<Question title="Jak dodać tagi hreflang i zlokalizowaną mapę witryny?">

Funkcja `generateSitemap` w trasie `src/routes/sitemap[.]xml.ts` dodaje wpisy `xhtml:link` łączące wersje językowe każdej strony (krok 17). O metadanych w `head` mówi krok 13.

</Question>
<Question title="Czy muszę umieszczać lokalizację w adresie URL?">

Nie. `routing.mode` przyjmuje `"prefix-no-default"` (domyślnie: `/about` i `/fr/about`), `"prefix-all"`, `"no-prefix"` i `"search-params"`. Każdy język może też mieć [własną domenę](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_domains.md). W każdym przypadku `getMultilingualUrls` generuje linki `hreflang`. Zobacz [konfigurację](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Question>
<Question title="Jak zbudować przełącznik języka, który pozostaje na bieżącej trasie?">

`useLocale` zwraca bieżące locale, dostępne locale i `setLocale`, które zapisuje wybór. `LocalizedLink` z propem `locale` prowadzi do bieżącej strony w tym języku (krok 10).

</Question>
<Question title="Jak obsługiwać strony 404 na zlokalizowanych trasach?">

Opisuje to krok 15. `validatePrefix` mówi, czy segment locale jest zadeklarowanym locale, więc `/xx/about` zwraca prawdziwy błąd 404. Bez tego nieznany prefiks zostaje przyjęty, a wyszukiwarki indeksują zduplikowaną stronę.

</Question>
<Question title="Jak automatycznie przetłumaczyć aplikację TanStack Start za pomocą AI?">

Uruchom [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md). Polecenie tłumaczy brakującą treść przez Twojego dostawcę AI i z Twoim kluczem API. W [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md) dodaj `--git-diff`, aby tłumaczyć tylko to, co zmieniło się na branchu.

- [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)
- [integrację CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md)

</Question>
<Question title="Czy Intlayer obsługuje formy mnogie, płeć i sformatowany tekst (rich text)?">

Tak: [formy mnogie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md), [treści zależne od płci](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/gender.md), warunki, [wstawki (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md) oraz [formatowania](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/formatters.md) dla liczb, dat i walut.

- [formy mnogie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md)
- [treści zależne od płci](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/gender.md)
- [wstawki (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md)
- [formatowania](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/formatters.md)

</Question>
<Question title="Jak tłumacze mogą edytować treść bez dotykania kodu?">

W [edytorze wizualnym](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) klikają tekst w działającej aplikacji, a zmiana trafia do Twoich plików treści. W [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) treścią zarządza się poza kodem, a [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) aktualizuje aplikację bez deploymentu.

- [edytora wizualnego](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Question>
<Question title="Jaki jest koszt edytora wizualnego? Czy to przesada, jeśli go nie potrzebuję?">

Żaden, jeśli nie włączysz [edytora wizualnego](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md).

- [Edytor wizualny Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

Po włączeniu dodaje około 5 KB, ładowane tylko wtedy, gdy edytor jest aktywny. Sam interfejs działa w osobnej aplikacji.

</Question>
<Question title="Czy Intlayer jest darmowy i open source?">

Tak, na licencji Apache 2.0, także w projektach komercyjnych. Dotyczy to biblioteki, CLI, kompilatora i edytora wizualnego. Hostowane Intlayer Studio to opcjonalna płatna usługa, a możesz też [hostować je samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

- [hostować samodzielnie (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

</Question>

</FAQ>

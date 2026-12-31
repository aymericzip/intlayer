---
createdAt: 2025-11-20
updatedAt: 2026-12-30
priority: 9
title: "SvelteKit i18n - Kompletny przewodnik po tłumaczeniu swojej aplikacji"
description: "Konfiguracja Intlayer w SvelteKit: routing locale przez hooks, przetłumaczona treść w funkcjach load i komponentach, hreflang i sitemap."
keywords:
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - SvelteKit
  - JavaScript
  - SSR
slugs:
  - doc
  - environment
  - sveltekit
applicationTemplate: https://github.com/aymericzip/intlayer-sveltekit-template
applicationShowcase: https://sveltekit.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Uruchamianie proxy lokalizacji w `hooks.server.ts` przez `createIntlayerWebProxyHandler` i aktualizacja przewodnika do SvelteKit 3. Reguły treści zamiast `contentDir` i `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Użycie `localize` do zlokalizowanych linków i nawigacji"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Dodanie zakładek SvelteKit 3 / SvelteKit 2 i aktualizacja przykładów do składni Svelte 5"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualizacja użycia API useIntlayer w Solid do bezpośredniego dostępu do właściwości"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Dodaj polecenie init"
  - version: 7.1.10
    date: 2025-11-20
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Przetłumacz swoją stronę SvelteKit za pomocą Intlayer

<Tabs defaultTab="code">
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-sveltekit-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://sveltekit.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-sveltekit-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Spis treści

<TOC/>

## Dlaczego Interlayer zamiast alternatyw?

W porównaniu do głównych rozwiązań, takich jak `svelte-i18n` czy `i18next`, Intlayer jest rozwiązaniem wyposażonym w zintegrowane optymalizacje, takie jak:

<AccordionGroup>
<Accordion header="Pełne pokrycie SvelteKit">

**Routing wielojęzyczny**, **obsługa SSR** i wszystko, czego potrzeba do skalowania internacjonalizacji (i18n) w SvelteKit.

</Accordion>
<Accordion header="Rozmiar bundle'a">

Strona ładuje tylko treść używaną przez jej komponenty, a nie cały plik JSON. Rozmiar biblioteki zmierzony w Svelte, gzip ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md)): 3,8 KiB dla `svelte-intlayer`, 16,6 KiB dla `svelte-i18n`, 1,8 KiB dla `paraglide-js`.

![Rozmiar biblioteki zmierzony w Svelte, gzip: 3,8 KiB dla svelte-intlayer, 16,6 KiB dla svelte-i18n, 1,8 KiB dla paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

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
<Accordion header="Skalowanie bez użycia dewelopera">

Tłumacze i copywriterzy edytują tekst w edytorze wizualnym, który możesz hostować samodzielnie, albo w Intlayer Studio. Treść może być przechowywana w repozytorium, zdalnie lub w obu miejscach.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Przewodnik krok po kroku: konfiguracja Intlayer w aplikacji SvelteKit

Zobacz [Application Template](https://github.com/aymericzip/intlayer-sveltekit-template) na GitHub.

Aby rozpocząć, utwórz nowy projekt SvelteKit. Oto końcowa struktura, którą stworzymy:

```bash
.
├── intlayer.config.ts
├── package.json
├── src
│   ├── app.d.ts
│   ├── app.html
│   ├── hooks.server.ts
│   ├── lib
│   │   └── components
│   │       ├── LanguageSwitcher.svelte
│   │       └── LocalizedLink.svelte
│   ├── params.ts                 # SvelteKit 2: params/locale.ts
│   └── routes
│       ├── [[locale=locale]]
│       │   ├── +layout.svelte
│       │   ├── +layout.ts
│       │   ├── +page.svelte
│       │   ├── +page.ts
│       │   ├── about
│       │   │   ├── +page.svelte
│       │   │   ├── +page.ts
│       │   │   └── page.content.ts
│       │   ├── Header.content.ts
│       │   ├── Header.svelte
│       │   ├── home.content.ts
│       │   └── layout.content.ts
│       ├── +layout.svelte
│       └── layout.css
├── static
│   ├── favicon.svg
│   └── robots.txt
├── tsconfig.json
└── vite.config.ts
```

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
- dodaje plugin `intlayer()` do `vite.config.ts`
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
npm install intlayer svelte-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer svelte-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer svelte-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer svelte-intlayer
bun add vite-intlayer --save-dev
```

- **intlayer**: Podstawowy pakiet i18n.
- **svelte-intlayer**: Zapewnia dostawców kontekstu i sklepy dla Svelte/SvelteKit.
- **vite-intlayer**: Wtyczka Vite do integracji deklaracji treści z procesem budowania.

</Step>
<Step number={3} title="Konfiguracja projektu">

Utwórz plik konfiguracyjny w katalogu głównym projektu:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

</Step>
<Step number={4} title="Integracja Intlayer w konfiguracji Vite">

Dodaj plugin Intlayer do `vite.config.ts`. Transpiluje on Twoje pliki z treścią.

```typescript fileName="vite.config.ts"
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(), // kolejność ma znaczenie, Intlayer powinien być umieszczony przed SvelteKit
    sveltekit({ adapter: adapter() }), // SvelteKit 3: opcje z svelte.config.js
  ],
});
```

> SvelteKit 3 czyta swoje opcje (`adapter`, `prerender`…) z `sveltekit({...})` i odrzuca plik `svelte.config.js`, a `tsconfig.json` rozszerza `$app/tsconfig`. W SvelteKit 2 zostaw opcje w `svelte.config.js`, wywołuj `sveltekit()` bez argumentu i rozszerzaj `./.svelte-kit/tsconfig.json`.

</Step>
<Step number={5} title="Zadeklaruj swoją treść">

Twórz pliki z treścią w dowolnym miejscu w `src` (np. `src/lib/content` lub obok komponentów). Funkcja `t()` przechowuje jedną wartość dla każdego locale:

```ts fileName="src/features/hero/hero.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero-section",
  content: {
    title: t({
      en: "Welcome to SvelteKit",
      fr: "Bienvenue sur SvelteKit",
      es: "Bienvenido a SvelteKit",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

</Step>
<Step number={6} title="Wykorzystaj Intlayer w swoich komponentach">

`useIntlayer` zwraca reaktywny store, który podąża za bieżącym locale, zarówno podczas SSR, jak i nawigacji po stronie klienta.

> **Uwaga:** `useIntlayer` zwraca store Svelte: dodaj przedrostek `$`, aby odczytać jego wartość (np. `$content.title`).

```svelte fileName="src/lib/components/Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  // "hero-section" odpowiada kluczowi zdefiniowanemu w Kroku 5
  const content = useIntlayer("hero-section");
  const Title = $derived($content.title);
</script>

<!-- Renderuj treść jako prostą zawartość -->
<h1>{$content.title}</h1>
<!-- Aby renderować treść edytowalną za pomocą edytora -->
<h1><Title /></h1>
<!-- Aby wyrenderować zawartość jako ciąg znaków -->
<div aria-label={$content.title.value}></div>
<div aria-label={$content.title.toString()}></div>
<div aria-label={String($content.title)}></div>
```

</Step>
<Step number={7} title="Skonfiguruj routing" isOptional={true}>

Routing oparty na locale umieszcza locale w URL (`/en/about`, `/fr/about`), co poprawia SEO i wrażenia użytkownika.

```bash
.
└─── src
    ├── app.d.ts                  # Definiuje typ lokalizacji
    ├── hooks.server.ts           # Zarządza routingiem lokalizacji
    ├── params.ts                 # Definiuje parametr lokalizacji (SvelteKit 2: params/locale.ts)
    └── routes
        ├── [[locale=locale]]     # Opakowuje w grupę tras, aby ustawić lokalizację
        │   ├── +layout.svelte    # Lokalny layout dla trasy
        │   ├── +layout.ts
        │   ├── +page.svelte
        │   ├── +page.ts
        │   └── about
        │       ├── +page.svelte
        │       └── +page.ts
        └── +layout.svelte         # Główny layout dla fontów i stylów globalnych
```

</Step>
<Step number={8} title="Obsługa wykrywania lokalizacji po stronie serwera">

SSR potrzebuje locale na serwerze. Decyduje o nim prefiks URL: `/fr/about` renderuje się po francusku, zarówno dla odwiedzających, jak i crawlerów. Dla URL bez prefiksu proxy Intlayer odczytuje zapisane locale (cookie) lub nagłówek `Accept-Language` i przekierowuje: francuski użytkownik trafia z `/about` na `/fr/about`.

Plugin Vite `intlayer()` uruchamia to proxy na serwerze deweloperskim. Na serwerze produkcyjnym uruchom je w `src/hooks.server.ts` za pomocą `createIntlayerWebProxyHandler`:

```typescript fileName="src/hooks.server.ts"
import { building, dev } from "$app/env";
import * as builtConfiguration from "@intlayer/config/built";
import type { Handle } from "@sveltejs/kit/hooks";
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from "intlayer";
import { createIntlayerWebProxyHandler } from "vite-intlayer/web-proxy-handler";

type ProxyConfiguration = Parameters<
  typeof createIntlayerWebProxyHandler
>[0]["configuration"];

const runIntlayerProxy = createIntlayerWebProxyHandler({
  // Zbudowana konfiguracja projektu (bez sekretów)
  configuration: builtConfiguration as unknown as ProxyConfiguration,
  isDevServer: dev,
  // Endpointy serwera nie dostają prefiksu lokalizacji
  ignore: (request) => request.url?.startsWith("/api/"),
});

export const handle: Handle = async ({ event, resolve }) => {
  let proxyHeaders = new Headers();

  // Prerenderowana strona jest renderowana raz dla wszystkich odwiedzających: o lokalizacji decyduje tylko jej URL
  if (!building) {
    const outcome = runIntlayerProxy({
      url: event.url,
      headers: event.request.headers,
    });

    // Przekierowanie lokalizacji, np. "/about" → "/fr/about"
    if (outcome.kind === "response") return outcome.response;
    proxyHeaders = outcome.headers;
  }

  // Wygrywa prefiks URL: "/fr" wyświetla się po francusku, nawet dla crawlera bez cookie
  const locale = getLocaleFromPath(event.url.pathname) ?? defaultLocale;
  event.locals.locale = locale;

  // <html lang dir> z src/app.html
  const response = await resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace("%lang%", getLocaleLang(locale))
        .replace("%dir%", getHTMLTextDir(locale)),
  });

  // Set-Cookie z lokalizacją ustaloną przez proxy
  for (const [name, value] of proxyHeaders) {
    response.headers.append(name, value);
  }

  return response;
};
```

Następnie dodaj placeholdery `%lang%` i `%dir%` do `src/app.html`:

```html fileName="src/app.html"
<!doctype html>
<html lang="%lang%" dir="%dir%">
  <head>
    %sveltekit.head%
  </head>
  <body>
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

> Proxy stosuje sekcję `routing` Twojej konfiguracji (tryb prefiksu, zapis w cookie lub nagłówku). Zobacz [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

> SvelteKit 2: importuj `Handle` z `@sveltejs/kit`, a `building` i `dev` z `$app/environment`.

> Z `adapter-node` prerenderowane strony są serwowane jako pliki statyczne, zanim uruchomi się `handle`: proxy dotyczy tylko pozostałych URL.

Jeśli lokalizacja nie jest skonfigurowana, chcemy zwrócić błąd 404. Aby to ułatwić, możemy stworzyć funkcję `match`, która sprawdzi, czy lokalizacja jest poprawna:

<Tabs group="sveltekit-version">
<Tab label="SvelteKit 3" value="sveltekit-3">

```ts fileName="src/params.ts"
import { defineParams } from "@sveltejs/kit/params";
import { locales } from "intlayer";

export const params = defineParams({
  locale: (param) => locales.find((locale) => locale === param),
});
```

</Tab>
<Tab label="SvelteKit 2" value="sveltekit-2">

```ts fileName="src/params/locale.ts"
import { locales, type Locale } from "intlayer";

export const match = (param: string): param is Locale =>
  locales.includes(param as Locale);
```

</Tab>
</Tabs>

> **Uwaga:** Upewnij się, że Twój plik `src/app.d.ts` zawiera definicję lokalizacji:
>
> ```typescript
> declare global {
>   namespace App {
>     interface Locals {
>       locale: import("intlayer").Locale;
>     }
>   }
> }
> ```

Dla pliku `+layout.svelte` możemy usunąć wszystko, aby zachować tylko statyczną zawartość, niezwiązaną z i18n:

```svelte fileName="src/routes/+layout.svelte"
<script lang="ts">
	 import './layout.css';

    let { children } = $props();
</script>

<div class="app">
	{@render children()}
</div>

<style>
	.app {
    /*  */
	}
</style>
```

Następnie utwórz stronę i layout w grupie `[[locale=locale]]`. Klucze `layout` i `home`, które odczytują, deklaruje się jak w kroku 5, w `layout.content.ts` i `home.content.ts`:

```ts fileName="src/routes/[[locale=locale]]/+layout.ts"
import { defaultLocale } from "intlayer";
import type { LayoutLoad } from "./$types";

export const prerender = true;

export const load: LayoutLoad = ({ params }) => ({
  // "params.locale" to zadeklarowana lokalizacja, sprawdzona przez src/params.ts
  locale: params.locale ?? defaultLocale,
});
```

```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
<script lang="ts">
	import { untrack } from 'svelte';
	import { useIntlayer, setupIntlayer } from "svelte-intlayer";
	import Header from './Header.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// Inicjalizuj Intlayer z lokalizacją z trasy
	const intlayer = setupIntlayer(untrack(() => data.locale));
	// Utrzymuje synchronizację locale przy przechodzeniu między językami
	$effect.pre(() => {
		intlayer.setLocale(data.locale);
	});
	// Użyj słownika zawartości layoutu
	const layoutContent = useIntlayer('layout');
</script>

<Header />

<main>
	{@render children()}
</main>

<footer>
	<p>
		{$layoutContent.footer.prefix.value}{' '}
		<a href="https://svelte.dev/docs/kit">{$layoutContent.footer.linkLabel.value}</a>{' '}
		{$layoutContent.footer.suffix.value}
	</p>
</footer>

<style>
  /*  */
</style>
```

```ts fileName="src/routes/[[locale=locale]]/+page.ts"
export const prerender = true;
```

```svelte fileName="src/routes/[[locale=locale]]/+page.svelte"
<script lang="ts">
	import { useIntlayer } from "svelte-intlayer";

	// Użyj słownika treści strony głównej
	const homeContent = useIntlayer('home');
</script>

<svelte:head>
	<title>{$homeContent.title.value}</title>
</svelte:head>

<section>
	<h1>
		{$homeContent.title}
	</h1>
</section>

<style>
  /*  */
</style>
```

</Step>
<Step number={9} title="Linki z internacjonalizacją" isOptional={true}>

Dla SEO zaleca się poprzedzanie swoich ścieżek lokalizacją (np. `/en/about`, `/fr/about`). Ten komponent automatycznie dodaje prefiks lokalizacji do każdego linku.

```svelte fileName="src/lib/components/LocalizedLink.svelte"
<script lang="ts">
  import type { Snippet } from "svelte";
  import { localizeHref } from "intlayer";
  import { useLocale } from "svelte-intlayer";

  let { href = "", children }: { href?: string; children?: Snippet } = $props();
  const { locale } = useLocale();

  // Pomocnik do dodawania prefiksu lokalizacji do URL
  const localizedHref = $derived(localizeHref(href, $locale));
</script>

<a href={localizedHref}>
  {@render children?.()}
</a>
```

SvelteKit 3 usunął alias `$lib`. Aby zaimportować komponent, zadeklaruj subpath import `#lib` w `package.json` (SvelteKit 2: `$lib/components/LocalizedLink.svelte`):

```json fileName="package.json"
{
  "imports": {
    "#lib/*": "./src/lib/*"
  }
}
```

```svelte fileName="src/routes/[[locale=locale]]/Header.svelte"
<script lang="ts">
  import LocalizedLink from "#lib/components/LocalizedLink.svelte";
</script>

<LocalizedLink href="/about">O nas</LocalizedLink>
```

Linki zewnętrzne, ścieżki względne (`#faq`, `../`) i pliki (`/logo.png`) pozostają bez zmian.

<Tabs group="localized-link">
  <Tab label="Komponent" value="component">

W kodzie zlokalizuj cel w ten sam sposób. Z poniższym hookiem `localizedGoto("/about")` prowadzi do `/fr/about`:

```typescript fileName="src/lib/useLocalizedGoto.ts"
import { goto } from "$app/navigation";
import { localizeHref } from "intlayer";
import { get } from "svelte/store";
import { useLocale } from "svelte-intlayer";

export const useLocalizedGoto = () => {
  const { locale } = useLocale();

  return (url: string, options?: Parameters<typeof goto>[1]) =>
    goto(localizeHref(url, get(locale)), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Aby nawigować z poziomu kodu, opakuj `goto` ze SvelteKit funkcją `localize`: `localizedGoto("/about")` prowadzi do `/fr/about`.

```typescript fileName="src/lib/navigation.ts"
import { goto } from "$app/navigation";
import { localize } from "svelte-intlayer/navigation";

export const localizedGoto = localize(goto);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Opcja `navigation` lokalizuje `goto` (`$app/navigation`) podczas builda, tylko w Twoim kodzie: importy pozostają bez zmian, a `goto("/about")` prowadzi do `/fr/about`.

```ts fileName="vite.config.ts"
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { svelteKitNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [intlayer({ navigation: svelteKitNavigation() }), sveltekit()],
});
```

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Przełącznik języka" isOptional={true}>

Aby umożliwić użytkownikom zmianę języka, zaktualizuj URL.

```svelte fileName="src/lib/components/LanguageSwitcher.svelte"
<script lang="ts">
  import { getLocalizedUrl, getLocaleName } from 'intlayer';
  import { useLocale } from "svelte-intlayer";
  import { page } from '$app/state';
  import { goto } from '$app/navigation';

  const { locale, setLocale, availableLocales } = useLocale({
    onLocaleChange: (newLocale) => {
      const localizedPath = getLocalizedUrl(page.url.pathname, newLocale);
      // Zachowuje pozycję scrolla i fokus (SvelteKit 2: noScroll: true, keepFocus: true)
      goto(localizedPath, { reset: false });
    },
  });
</script>

<ul class="locale-list">
  {#each availableLocales as localeEl}
    <li>
      <a
        href={getLocalizedUrl(page.url.pathname, localeEl)}
        onclick={(e) => {
          e.preventDefault();
          setLocale(localeEl); // Ustawi locale w store i wywoła onLocaleChange
        }}
        class:active={$locale === localeEl}
      >
        {getLocaleName(localeEl)}
      </a>
    </li>
  {/each}
</ul>

<style>
  /* */
</style>
```

</Step>
<Step number={11} title="Dodaj backend proxy" isOptional={true}>

Plugin `intlayer()` uruchamia proxy lokalizacji na serwerach dev i preview Vite, a `hooks.server.ts` uruchamia je na produkcji (krok 8). Aby pominąć niektóre żądania, na przykład trasy API, przekaż funkcję `ignore` w obu miejscach:

> Od Intlayer v9 `intlayerProxy()` jest wbudowany w plugin `intlayer()` i domyślnie włączony (`routing.enableProxy: true`). Osobna rejestracja jest teraz opcjonalna: pozostaje dla kompatybilności wstecznej i kontroli kolejności pluginów. Ustaw `routing.enableProxy: false`, aby go wyłączyć. Zobacz [informacje o wydaniu v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/releases/v9.md).

- [uwagi do wydania v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/releases/v9.md)

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { sveltekit } from "@sveltejs/kit/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    sveltekit(),
  ],
});
```

</Step>
<Step number={12} title="Konfiguracja edytora wizualnego i Intlayer Studio" isOptional={true}>

Aby skonfigurować edytor intlayer, należy postępować zgodnie z [dokumentacją edytora intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md).

- [dokumentacją edytora intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

Aby skonfigurować Studio intlayer, należy postępować zgodnie z [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md).

- [dokumentacją CMS intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

Aby móc wizualizować selektor edytora intlayer, musisz użyć składni komponentu w swojej zawartości intlayer.

```svelte fileName="Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("component");

  const Component = $derived($content.component);
</script>

<div>

  <!-- Renderuj zawartość jako prostą zawartość -->
  <h1>{$content.title}</h1>

  <!-- Renderuj zawartość jako komponent (wymagane przez edytor) -->
  <Component />
</div>
```

</Step>
<Step number={13} title="Wyodrębnij zawartość swoich komponentów" isOptional={true}>

Ręczne przekształcanie tysięcy istniejących plików zajmuje dużo czasu.

[Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) / [ekstraktor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md) Intlayer przekształca komponenty i wyodrębnia z nich treść.

- [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)
- [ekstraktor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

Aby go skonfigurować, możesz dodać sekcję `compiler` w pliku `intlayer.config.ts`:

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
 <Tab value='Polecenie wyodrębniania'>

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
 <Tab value='Kompilator Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Od wersji v9 kompilator `intlayerCompiler` jest zawarty w pluginie `intlayer`. Nie musisz więc dodawać go ręcznie.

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

Zbuduj aplikację, aby przekształcić komponenty i wyodrębnić treść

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

</Steps>

### Konfiguracja Git

Zaleca się ignorowanie plików generowanych przez Intlayer.

```plaintext fileName=".gitignore"
# Ignoruj pliki generowane przez Intlayer
.intlayer
```

### Idź dalej

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Jakie są różne rozwiązania dostępne do internacjonalizacji aplikacji SvelteKit?">

- **`svelte-i18n`** oraz **`typesafe-i18n`**: katalogi komunikatów oparte na store'ach, ręcznie podpinane do funkcji `load`.
- **`Paraglide`**: kompilowane komunikaty z mocnym typowaniem, skupione wyłącznie na warstwie komunikatów.
- **`Intlayer`**: najbardziej zaawansowane rozwiązanie. Treści deklarowane w dowolnym miejscu codebase ([obok każdego komponentu lub centralnie](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)) i kompilowane w czasie build, z routingiem uwzględniającym locale, wykrywaniem locale po stronie serwera, tłumaczeniem AI, edytorem wizualnym i Intlayer Studio.

W SvelteKit różnicę widać po stronie serwera: wykrywanie locale w hooks, lokalizowane linki i integracja z edytorem są częścią biblioteki, zamiast być składane w każdym projekcie. Zobacz [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md) oraz [benchmark i18n dla Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md).

- [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md)
- [Najlepsze rozwiązanie i18n dla Svelte w 2027 r. - raport z benchmarku](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md)

</Question>
<Question title="O ile i18n zwiększa rozmiar mojego bundle'a w SvelteKit?">

Znacznie mniej niż rozwiązania oparte na przestrzeniach nazw, ponieważ strona nigdy nie pobiera katalogu, którego nie renderuje. Markup renderowany na serwerze rozwiązuje swoją treść na serwerze. Kompilator czasu budowy zastępuje wywołania `useIntlayer` dokładnymi wpisami ze słownika, których używa komponent, dzięki czemu nieużywane klucze i nieużywane języki są usuwane, a [słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) dzielą resztę na poszczególne języki. Rozmiar biblioteki zmierzony w Svelte, gzip: 3,8 KiB dla `svelte-intlayer`, 16,6 KiB dla `svelte-i18n`, 1,8 KiB dla `paraglide-js`. Zobacz [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) oraz [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md).

- [słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [Najlepsze rozwiązanie i18n dla Svelte w 2027 r. - raport z benchmarku](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md)

</Question>
<Question title="Czy mogę zmigrować z svelte-i18n lub typesafe-i18n bez przepisywania moich komponentów?">

W znacznej mierze tak. Postępuj zgodnie z [przewodnikiem migracji z svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md). Możesz także migrować stopniowo: [wtyczka synchronizacji JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) utrzymuje Twoje istniejące pliki JSON jako źródło prawdy i generuje z nich słowniki Intlayer.

- [przewodnikiem migracji z svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md)
- [wtyczka synchronizacji JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. Wtyczka [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) utrzymuje Twoje pliki `/messages/{locale}/{namespace}.json` jako źródło prawdy i generuje z nich słowniki Intlayer w obu kierunkach. Wtyczka [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md) robi to samo dla katalogów gettext, a [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) pozwalają rozdzielić zawartość według języka zamiast grupować lokalizacje w jednym pliku.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md)
- [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. Uruchom `npx intlayer extract`, a Intlayer odczyta Twoje komponenty, wyodrębni ciągi widoczne dla użytkownika i utworzy plik `.content` obok każdego z nich, dzięki czemu przeglądasz diff zamiast ręcznie kopiować ciągi do katalogu pojedynczo.

W przypadku w pełni zautomatyzowanego procesu [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo w czasie budowania: skanuje kod JSX, TSX, Vue i Svelte przy każdej zmianie, generuje słowniki i utrzymuje je w synchronizacji za pośrednictwem hot module replacement, dzięki czemu nie trzeba w ogóle ręcznie utrzymywać kluczy.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

Warto pamiętać o dwóch ograniczeniach przed włączeniem kompilatora. Działa on w oparciu o analizę statyczną, więc ciągi tekstowe istniejące tylko w czasie wykonywania, takie jak kody błędów API czy pola z CMS, pozostają poza jego zasięgiem. Musi on także odróżnić tekst dla użytkownika od logiki aplikacji, takiej jak `className="active"` czy kod stanu, co w dużej bazie kodu wymaga kilku adnotacji. Polecenie [extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md) unika obu tych problemów, pozostawiając Ci pełną kontrolę.

- [extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

</Question>
<Question title="Jakie narzędzia dla edytora i agentów AI są dostępne?">

Pięć narzędzi, wszystkie opcjonalne:

- **[Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)**: przejście od klucza `useIntlayer` do pliku treści, który go deklaruje, wyodrębnianie treści z komponentu oraz uruchamianie build, fill, test, push i pull z palety poleceń lub dedykowanej karty Intlayer.
- **[Serwer LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**: taka sama świadomość w dowolnym edytorze obsługującym LSP, z funkcjami przejdź do definicji (go to definition), znajdź wszystkie referencje, podglądem przetłumaczonej wartości po najechaniu kursorem, autouzupełnianiem kluczy i pól oraz ostrzeżeniem, gdy klucz nie jest nigdzie zadeklarowany. Rozpoznaje również wywołania `i18next`, `react-i18next`, `next-intl` i `use-intl`, co ułatwia migrację.
- **[Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)**: udostępnia dokumentację i CLI Intlayer dla Cursor, VS Code, Claude Desktop, Claude Code i ChatGPT, dzięki czemu asystent odpowiada na podstawie aktualnej dokumentacji zamiast zgadywać i może samodzielnie wykonywać polecenia, takie jak `intlayer fill`.
- **[Umiejętności agenta (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**: wyspecjalizowane umiejętności, takie jak `intlayer-config`, `intlayer-cli` i `intlayer-content`, oraz po jednej dla każdego frameworka, które uczą agenta konfiguracji routingu i typów węzłów treści.
- **[Wtyczka ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)**: reguła `no-raw-text` oznacza zakodowane na stałe ciągi tekstowe, z dodatkowymi regułami dla statycznych kluczy słownika i nieużywanej zawartości.

</Question>
<Question title="Czy mogę destrukturyzować treść zwracaną przez `useIntlayer`?">

Tak, za pomocą `$derived`. `useIntlayer` zwraca store Svelte, więc `const { title } = useIntlayer("home")` daje `undefined`. Najpierw odczytaj store za pomocą `$`, a potem go zdestrukturyzuj:

```svelte
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
  const { title } = $derived($content);
</script>

<h1>{title}</h1>
```

`$derived` utrzymuje każde pole w synchronizacji z językiem. Bez niego `const { title } = $content` odczytuje treść tylko raz i nie aktualizuje się po zmianie języka.

</Question>
<Question title="Czy Intlayer działa z renderowaniem po stronie serwera (SSR) i prerenderowaniem w SvelteKit?">

Tak. Krok 8 opisuje wykrywanie locale po stronie serwera w `hooks.server.ts`, więc już pierwsza odpowiedź HTML ma właściwy język, a to ją czytają wyszukiwarki i crawlery mediów społecznościowych. Trasy prerenderowane rozwiązują swoje treści w czasie build.

</Question>
<Question title="Jak skonfigurować zlokalizowane trasy i międzynarodowe linki?">

Kroki 7 i 9 to opisują. Segment lokalizacji `[locale]` w drzewie tras oraz funkcja `localizeHref` dla linków utrzymują nawigację w aktywnym języku, a `routing.mode` decyduje, czy domyślna lokalizacja w ogóle otrzymuje prefiks. Zobacz [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentacja konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Question>
<Question title="Jak zbudować przełącznik języka w Svelte?">

Krok 10 przedstawia komponent. `useLocale` udostępnia aktywne locale, zadeklarowane locale oraz setter, który zapisuje wybór w cookie, a `getLocalizedUrl` przepisuje bieżącą ścieżkę, dzięki czemu po zmianie języka czytelnik pozostaje na tej samej stronie.

</Question>
<Question title="Jak automatycznie przetłumaczyć aplikację SvelteKit za pomocą AI?">

Uruchom `npx intlayer fill`, który uzupełnia brakujące tłumaczenia za pomocą wybranego modelu LLM, korzystając z Twojego dostawcy i klucza API. Flaga `--git-diff` ogranicza operację do treści zmienionych na bieżącej gałęzi. Zobacz [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md) oraz [integrację CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md).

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

Za pośrednictwem [edytora wizualnego](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md), który działa na Twojej własnej infrastrukturze i pozwala każdemu edytować tekst bezpośrednio w działającej aplikacji, lub systemu [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md), który wyodrębnia treść, dzięki czemu może być zmieniana bez konieczności ponownego wdrażania.

- [edytora wizualnego](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Question>
<Question title="Czy Intlayer jest darmowy i open source?">

Tak, na licencji MIT, włączając zastosowania komercyjne. Hostowany CMS to opcjonalna płatna usługa, którą można również [hostować samodzielnie (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

- [hostować samodzielnie (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

</Question>

</FAQ>

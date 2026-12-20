---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide przejęty przez GT: czy warto migrować w 2027 roku?"
description: "Paraglide JS jest teraz częścią General Translation. Jeśli wybrałeś go ze względu na małe bundle, oto jak przejść na Intlayer: przenieś komunikaty z powrotem do komponentów, pozwól kompilatorowi je wyodrębnić i wysyłaj tylko bieżącą lokalizację."
keywords:
  - Paraglide
  - Paraglide JS
  - Migracja
  - General Translation
  - Intlayer
  - Kompilator
  - TanStack Start
  - Internacjonalizacja
  - i18n
  - Rozmiar bundle'a
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Dlaczego warto rozważyć migrację z Paraglide JS w 2027 roku?

Paraglide JS był jedną z bibliotek i18n, które polecał TanStack. Zarówno oficjalny przewodnik i18n dla TanStack Router, jak i przykład `start-i18n-paraglide` są na nim oparte.

16 listopada 2026 roku Paraglide JS dołączył do General Translation (GT). Nadal jest objęty licencją MIT, a istniejące aplikacje dalej działają. Zmienił się jednak kierunek: [README Paraglide](https://github.com/opral/paraglide-js) poleca teraz General Translation do tłumaczenia plików z komunikatami, a GT proponuje własne SDK, [`gt-react` lub `gt-next`](https://github.com/generaltranslation/gt), jeśli chcesz przenieść teksty z powrotem do komponentów.

Istnieje ryzyko, że w nadchodzących miesiącach utrzymanie Paraglide się pogorszy. W ogłoszeniu napisano, że projektem zajmuje się teraz zespół GT, ale nie ma mowy o tym, że jego twórca dołącza do GT. Nikt z Inlang (firmy stojącej za Paraglide.js) nie dołączył do GT, ponieważ prawie wszyscy dawni główni programiści Paraglide pracują już w innych firmach.
Co więcej, GT ma już własne SDK do promowania, które w grudniu 2026 roku wciąż jest dalekie od dojrzałości (patrz niżej). Poprawki błędów i luk bezpieczeństwa są obiecane. Roadmapa wskazuje jednak na CLI do tłumaczeń, dashboard i inferencję GT. Widać to już po liczbie pobrań: tygodniowe pobrania [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) z npm spadły z 1,51 miliona (7–13 listopada) do 1,32 miliona (27 listopada – 3 grudnia), czyli o około 13%. Drugi okres obejmuje tydzień Święta Dziękczynienia w USA, więc część spadku jest sezonowa.

Ten przewodnik jest dla ciebie, jeśli wolisz nie zależeć od firmy, której biznesem jest sprzedawanie tłumaczeń. Intlayer generuje tłumaczenia za darmo, na twoim komputerze, z twoimi własnymi kluczami API (OpenAI, Anthropic, Mistral...) lub z lokalnym modelem uruchomionym w Ollama albo LM Studio.

<TOC/>

## Co Paraglide robi dobrze

Paraglide kompiluje każdy komunikat do osobnej funkcji JavaScript (`m.hero_title()`). Strona importuje tylko te funkcje, które wywołuje, więc bundler może odrzucić komunikaty z innych stron. W [benchmarku TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md) Paraglide ma 0% wycieku treści z innych stron, podczas gdy większość bibliotek wysyła jeden duży JSON na każdą lokalizację.

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)

## Ile to kosztuje

Każda funkcja komunikatu importuje tekst we wszystkich językach:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Francuski użytkownik pobiera angielską, hiszpańską, niemiecką... wersję każdego stringa na stronie. Przy 2 lokalizacjach połowa tłumaczeń to martwy balast. Przy 10 lokalizacjach 90% przetłumaczonej treści wysłanej na stronę nigdy nie jest wyświetlane. Paraglide nie ma trybu dynamicznego, który by to rozwiązał, a leniwe ładowanie jednej funkcji na komunikat oznaczałoby tysiące żądań.

Drugi koszt to `getLocale()`. Bez providera każde wywołanie `m.key()` od nowa ustala lokalizację (cookie, storage, URL). Strona z 200 stringami ustala ją 200 razy przy każdym renderze.

Więcej szczegółów w artykule [Czy Intlayer jest lżejszy niż Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/is_intlayer_lighter_than_paraglide.md).

- [Czy Intlayer jest lżejszy niż Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/is_intlayer_lighter_than_paraglide.md)

## Stworzony dla Svelte, mniej dla React

Paraglide to proste narzędzie: generuje zwykły JavaScript w twoim codebase, więc ten sam wynik działa w Svelte, Vue, czystym JS czy React. W szablonie Svelte zapis `{m.hero_title()}` jest idiomatyczny, a w benchmarku Svelte + Vite tree shaking działa najlepiej.

- W React wywołanie funkcji dla każdego stringa (`<>{m.hero_title()}</>`) można uznać za antywzorzec
- React nie wie, że wynik zależy od lokalizacji, więc po jej zmianie nic się nie renderuje ponownie. Domyślnie `setLocale()` z Paraglide przeładowuje całą stronę.
- Wywołanie wykonuje się ponownie przy każdym renderze każdego komponentu, łącznie z ustalaniem lokalizacji.
- Bogata treść (link lub `<strong>` wewnątrz zdania) nie mieści się w funkcji zwracającej string.

Intlayer również działa z wieloma frameworkami, ale z dedykowaną integracją dla każdego frameworka i meta-frameworka, dopasowaną do sposobu renderowania: React context i Server Components, refy Vue, store'y Svelte, sygnały Solid i Angular, a także Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro oraz frameworki serwerowe, takie jak Express czy Hono.

## A co z General Translation?

GT to młody framework, a jego biznesem jest tłumaczenie AI serwowane z własnego CDN. Rozłożyliśmy na części produkcyjną aplikację zbudowaną na `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/t3code_i18n_reverse_engineered.md)) i znaleźliśmy:

- runtime o rozmiarze **38 KB** po gzipie, około dwa razy większy niż `react-i18next`;
- jeden katalog na lokalizację dla całej aplikacji, więc **63%** tego, co ładuje francuski użytkownik, dotyczy ekranów, których nie otworzył;
- każdy string wysyłany **dwukrotnie**: angielski oryginał w kodzie i tłumaczenie w katalogu;
- kluczem stringa jest hash angielskiego tekstu, więc poprawienie literówki psuje klucz.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/t3code_i18n_reverse_engineered.md)

Jeśli wybrałeś Paraglide ze względu na rozmiar bundle'a, GT idzie w przeciwną stronę.

## Dlaczego Intlayer

Intlayer również importuje słowniki tam, gdzie są używane, więc inne strony też nie wyciekają. Z `importMode: "dynamic"` ładuje ponadto tylko bieżącą lokalizację, czego Paraglide nie potrafi. Provider odczytuje lokalizację raz na render, a nie raz na string, a kompilator pozwala pisać zwykły tekst w JSX i wyodrębnia go w czasie budowania.

TanStack Start, 10 stron, gzip:

| Konfiguracja                       | Średni JS strony | Ponad bazę  | Wyciek lokalizacji | Wyciek innych stron |
| ---------------------------------- | ---------------- | ----------- | ------------------ | ------------------- |
| Baza (bez i18n)                    | 111,0 KB         | -           | 0,0%               | 0,0%                |
| `paraglide` (dowolna strategia)    | 125,1 KB         | +14,1 KB    | 49,7%              | 0,0%                |
| `intlayer` (`importMode: dynamic`) | **118,6 KB**     | **+7,6 KB** | **0,0%**           | **0,0%**            |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Pełne dane: [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md), [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md).

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)
- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)

## Porównanie funkcji

| Funkcja                                  | Intlayer                                                                    | Paraglide JS                                      | General Translation (`gt-react`, `gt-next`)                   |
| ---------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------- |
| **Kto utrzymuje**                        | Zespół Intlayer (Apache-2.0)                                                | Zespół GT od listopada 2026 (MIT)                 | GT, firma sprzedająca tłumaczenia AI (SDK na MIT)             |
| **Tłumaczenia obok komponentów**         | ✅ Pliki treści obok komponentu lub zwykły tekst z kompilatorem             | ❌ Jeden plik JSON na lokalizację                 | ⚠️ Tekst źródłowy w kodzie, tłumaczenia w centralnym katalogu |
| **Integracja z TypeScript**              | ✅ Automatycznie generowane typy                                            | ✅ Typowane funkcje komunikatów                   | ⚠️ Brak kluczy do otypowania (zhashowany tekst źródłowy)      |
| **Wykrywanie brakujących tłumaczeń**     | ✅ Błędy typów, ostrzeżenia przy budowaniu, `npx intlayer test` w CI        | ⚠️ Fallback do bazowej lokalizacji                | ⚠️ Fallback do tekstu źródłowego                              |
| **Bogata treść (JSX, Markdown)**         | ✅ Bezpośrednie wsparcie                                                    | ⚠️ Tylko stringi                                  | ✅ JSX wewnątrz `<T>`                                         |
| **Liczba mnoga**                         | ✅ `plural()`, `enu()`                                                      | ✅ Warianty                                       | ✅ `<Plural>`, `<Branch>`                                     |
| **Zlokalizowany routing**                | ✅ Wbudowany, zlokalizowane ścieżki (Next.js, Vite)                         | ✅ `urlPatterns` + rewrite w routerze             | ✅ Przez middleware `gt-next`                                 |
| **Podział treści na strony**             | ✅ Według słownika                                                          | ✅ Według komunikatu (zależy od bundlera)         | ❌ Jeden katalog na lokalizację dla całej aplikacji           |
| **Ładowanie tylko bieżącej lokalizacji** | ✅ `importMode: "dynamic"` lub `"fetch"`                                    | ❌ Wszystkie lokalizacje w każdym komunikacie     | ⚠️ Jeden katalog plus angielski oryginał w kodzie             |
| **Ustalanie lokalizacji**                | ✅ Raz, z providera                                                         | ⚠️ Przy każdym wywołaniu komunikatu               | ✅ Raz, z providera                                           |
| **Rozmiar runtime (gzip)**               | ~5 KB                                                                       | 1,8 KB plus runtime generowany w twojej aplikacji | ~38 KB                                                        |
| **Tłumaczenie AI**                       | ✅ Za darmo, z własnym kluczem API lub lokalnym modelem (Ollama, LM Studio) | ⚠️ Niewbudowane, dokumentacja odsyła do usługi GT | ⚠️ Płatna usługa hostowana przez GT                           |
| **Edytor wizualny / CMS**                | ✅ Lokalny edytor + opcjonalny CMS                                          | ⚠️ Aplikacje inlang                               | ✅ Dashboard GT (hostowany)                                   |
| **Rozszerzenie VS Code**                 | ✅ Przejście do definicji, ekstrakcja, inlay hints, zmiana nazwy klucza     | ⚠️ Sherlock (inlang), przez plugin                | ❌ Nie znaleziono                                             |
| **LSP (Zed, Neovim, inne edytory)**      | ✅ `@intlayer/lsp`                                                          | ❌ Nie                                            | ❌ Nie                                                        |
| **Frameworki**                           | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backendy i więcej  | Dowolny framework JS                              | React, Next.js, React Native, TanStack Start, Vue             |

> Rozmiary runtime pochodzą z [benchmarku TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md) i [analizy T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/t3code_i18n_reverse_engineered.md). Zobacz też [rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md) i [konfigurację dostawcy AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)
- [Analiza T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/t3code_i18n_reverse_engineered.md)
- [Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [Konfiguracja dostawcy AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

## Mapowanie API

| Paraglide JS                           | Intlayer                                                   |
| -------------------------------------- | ---------------------------------------------------------- |
| `project.inlang/settings.json`         | `intlayer.config.ts`                                       |
| `messages/{locale}.json`               | Zwykły tekst w komponentach (kompilator) lub `.content.ts` |
| `m.hero_title()`                       | `Ship faster` w JSX lub `content.title`                    |
| `m.greeting({ name })`                 | `Hello {name}` w JSX lub `content.greeting({ name })`      |
| `getLocale()` / `setLocale()`          | `useLocale()` z `react-intlayer`                           |
| `localizeHref()`                       | `getLocalizedUrl()` z `intlayer`                           |
| `paraglideMiddleware` w `server.ts`    | Wbudowane w plugin Vite `intlayer()`                       |
| `rewrite` w routerze (`deLocalizeUrl`) | Segment trasy `{-$locale}`                                 |
| `urlPatterns` (zlokalizowane ścieżki)  | `routing.rewrite` w `intlayer.config.ts`                   |
| `paraglideVitePlugin`                  | `intlayer()` z `vite-intlayer`                             |

## Migracja krok po kroku

Poniższe przykłady używają TanStack Start z React. Te same kroki dotyczą Next.js, Svelte, Vue i Astro z odpowiednim pakietem Intlayer.

<Steps>
<Step number={1} title="Zainstaluj Intlayer">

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

Polecenie wykrywa twój framework, instaluje `intlayer`, `react-intlayer` i `vite-intlayer` oraz tworzy `intlayer.config.ts`. Gdy zostaniesz o to poproszony, wybierz **Compiler**.

</Step>
<Step number={2} title="Przenieś lokalizacje i włącz kompilator">

Skopiuj lokalizacje z `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Podmień plugin Vite i usuń middleware Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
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

Plugin `intlayer()` zawiera wykrywanie lokalizacji i przekierowania, które robił `paraglideMiddleware`, więc możesz usunąć `src/server.ts` (albo wywołanie middleware w tym pliku) oraz blok `rewrite` w `src/router.tsx`.

</Step>
<Step number={4} title="Przenieś trasy pod {-$locale}">

Paraglide usuwa prefiks lokalizacji za pomocą rewrite w routerze. Intlayer używa zamiast tego opcjonalnego segmentu trasy, dzięki czemu TanStack Router zna lokalizację, a typowane linki nadal działają:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

[Przewodnik po TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack.md) zawiera pełny `route.tsx`, główny layout, zlokalizowany link i przełącznik lokalizacji.

- [Przewodnik po TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Przenieś stringi z powrotem do komponentów">

Zastąp każde wywołanie `m.key()` angielskim tekstem, który zwraca:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

Komponent nie importuje już komunikatów ani nie odwołuje się do kluczy. W dużym codebase przekaż ten prompt swojemu agentowi programistycznemu:

```text
Usuń Paraglide JS z tego projektu. Każde wywołanie funkcji komunikatu
z "paraglide/messages" (m.key() lub m.key({ ... })) zastąp angielskim
tekstem z messages/en.json. Wpisz go bezpośrednio w JSX albo jako literał
stringowy w atrybutach. Zamień placeholdery {param} na wyrażenia JSX
({param}) lub template literals. Usuń nieużywane już importy.
Nie ruszaj jeszcze plików messages/*.json.
```

</Step>
<Step number={6} title="Pozwól kompilatorowi wyodrębnić treść">

Uruchom serwer deweloperski lub build. Kompilator wykrywa w komponentach teksty widoczne dla użytkownika (tekst JSX, `title`, `placeholder`, `alt`, `aria-label`...), zapisuje plik treści obok każdego komponentu i w wyniku builda podmienia tekst na wywołanie `useIntlayer()`. Twoje pliki źródłowe pozostają takie, jakie je napisałeś.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Aby wykluczyć string z ekstrakcji (nazwy marek, identyfikatory), użyj komentarza `intlayer-ignore-next-line`. Zobacz [dokumentację kompilatora](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md).

- [Dokumentacja kompilatora](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

</Step>
<Step number={7} title="Przywróć istniejące tłumaczenia">

Na tym etapie wyodrębnione pliki zawierają tylko angielski. Twoje tłumaczenia na francuski, hiszpański... nadal są w `messages/*.json`. Przenieś je, zanim cokolwiek usuniesz:

```text
Dla każdego pliku *.content.json wygenerowanego przez kompilator Intlayer
znajdź angielską wartość w messages/en.json, weź odpowiadający klucz
z messages/{locale}.json i dodaj go w "translation" dla każdej lokalizacji.
Zamień placeholdery {param} na {{param}}.
```

Następnie sprawdź, czy niczego nie brakuje, i przetłumacz resztę z własnym kluczem API lub lokalnym modelem:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Usuń Paraglide">

Usuń `project.inlang/`, `messages/`, `src/paraglide/` oraz zależność `@inlang/paraglide-js`. Potem otwórz wizualizator bundle'a: każda strona powinna teraz zawierać tylko własną treść, w jednej lokalizacji.

</Step>
</Steps>

## Wolisz jawne pliki treści?

Kompilator jest opcjonalny. Jeśli wolisz trzymać treść w plikach, które piszesz samodzielnie, zadeklaruj ją obok komponentu:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      pl: "Publikuj swoją aplikację w każdym języku",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        pl: "Cześć {{name}}, witaj ponownie",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Aby za jednym razem przekształcić istniejące komponenty w pliki treści, uruchom `npx intlayer extract`. Przeczytaj [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md), aby wybrać jedno z dwóch podejść.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="Czy Paraglide JS jest nadal utrzymywany?">

Tak. General Translation deklaruje, że Paraglide pozostaje darmowy i na licencji MIT oraz że nadal będzie naprawiać błędy i luki bezpieczeństwa. Nowe prace dotyczą CLI do tłumaczeń, dashboardu i inferencji GT.

</Question>

<Question title="Czy mogę zachować pliki messages/*.json zamiast je migrować?">

Częściowo. [Reguła treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "icu"` odczytuje `messages/{locale}.json` jako słowniki Intlayer, a proste komunikaty `{param}` działają bez zmian. Warianty liczby mnogiej Paraglide mają inny kształt i trzeba je przepisać za pomocą [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md). Zostaje Ci też jeden duży słownik, więc tracisz podział na strony.

- [Reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md)

</Question>

<Question title="Czy moje zlokalizowane adresy URL się zmienią?">

Nie, o ile zachowasz ten sam tryb routingu. `prefix-no-default` daje `/about` i `/fr/about`, tak jak domyślne wzorce strategii `url` w Paraglide. Zlokalizowane ścieżki (`/fr/a-propos`) definiuje się w `routing.rewrite`, zobacz [Niestandardowe przepisywanie URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_url_rewrites.md).

- [Niestandardowe przepisywanie URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_url_rewrites.md)

</Question>

<Question title="Czy mogę migrować stronę po stronie?">

Tak. Paraglide i Intlayer niczego nie współdzielą w czasie działania, więc oba mogą działać obok siebie, gdy przenosisz komponenty. Usuń Paraglide, gdy zniknie ostatni import `m.`.

</Question>

</FAQ>

## Dalsza lektura

- [Czy Intlayer jest lżejszy niż Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/is_intlayer_lighter_than_paraglide.md)
- [i18n w TanStack Start z Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_using_tanstack-start_paraglide.md)
- [Odtworzyliśmy i18n w T3 Code metodą inżynierii wstecznej](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/t3code_i18n_reverse_engineered.md)
- [Kompilator Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)
- [Optymalizacja bundle'a i `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)

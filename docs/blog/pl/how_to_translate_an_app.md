---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Jak przetłumaczyć aplikację: porównanie 5 rozwiązań (2027)"
description: "Jak przetłumaczyć aplikację na wiele języków: biblioteka i18n, kompilator, agent AI, widget na stronę czy platforma tłumaczeń. Zalety, ograniczenia i kroki."
keywords:
  - jak przetłumaczyć aplikację
  - przetłumaczyć moją aplikację
  - przetłumaczyć aplikację na wiele języków
  - wielojęzyczna aplikacja
  - przetłumaczyć stronę internetową
  - tłumaczenie aplikacji
  - tłumaczenie AI
  - React
  - Next.js
  - Vue
  - Intlayer
  - Internacjonalizacja
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Jak przetłumaczyć aplikację na wiele języków

Aby przetłumaczyć aplikację, przenieś teksty poza kod, przetłumacz je na każdy język i pokaż każdemu użytkownikowi właściwą wersję. W aplikacji webowej, którą utrzymujesz, użyj biblioteki i18n, a pierwsze tłumaczenia zostaw AI. Jeśli nie możesz zmienić kodu, użyj widgetu tłumaczącego.

Z Intlayer, biblioteką open source, którą rozwijam, istniejąca aplikacja JavaScript potrzebuje czterech poleceń:

```bash
npx intlayer init     # wykrywa framework i instaluje pakiety
npx intlayer extract  # przenosi zahardkodowane teksty do plików treści
npx intlayer fill     # tłumaczy z AI to, czego brakuje
npx intlayer test     # wypisuje tłumaczenia, których nadal brakuje
```

Jeśli Twoja aplikacja używa już `next-intl`, `i18next` lub innej biblioteki i18n, możesz [ją zostawić i dodać Intlayer na wierzch](#dodaj-intlayer-do-swojej-obecnej-biblioteki-i18n).

<TOC/>

## Które rozwiązanie pasuje do Twojej aplikacji?

| Rozwiązanie                | Przykłady                                                          | Dobre dla                                           | Główne ograniczenie                                      |
| :------------------------- | :----------------------------------------------------------------- | :-------------------------------------------------- | :------------------------------------------------------- |
| Biblioteka i18n            | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Aplikacje, które utrzymujesz                        | Teksty muszą wyjść z komponentów                         |
| Kompilator lub ekstraktor  | Intlayer, Lingo.dev, `i18next-cli`                                 | Istniejące aplikacje pełne zahardkodowanych tekstów | Wykrywanie jest heurystyczne, sprawdź wynik              |
| Agent AI do kodu           | Claude Code, Cursor, Codex                                         | Konfiguracja wykonana za Ciebie                     | Może pominąć stringi, jeśli nie ma testu do uruchomienia |
| Widget lub proxy na stronę | Weglot, Localize                                                   | Strony, których kodu nie możesz zmienić             | Subskrypcja, a tłumaczenia są poza Twoim repo            |
| Platforma tłumaczeń        | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Zespoły z tłumaczami                                | Nadal wymaga biblioteki i18n w aplikacji                 |

Możesz je łączyć. Częsty zestaw to biblioteka i18n, AI do pierwszej wersji i osoba, która sprawdza ważne strony.

Natywne aplikacje mobilne mają własne formaty: String Catalogs w Xcode, `strings.xml` na Androidzie i pliki ARB we Flutterze. W przypadku React Native skorzystaj z [przewodnika po React Native i Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_native+expo.md).

## Czy warto budować własne rozwiązanie i18n?

Polecam użyć gotowego. Plik JSON na język i funkcja `t()` to jedno popołudnie, a przy okazji ciekawy sposób, by poznać działanie i18n. Na produkcji trzeba jednak utrzymywać wszystko, co przychodzi potem:

- wykrywanie języka, cookies i przekierowania
- zlokalizowane adresy URL, `hreflang` i mapy witryny
- liczba mnoga, daty, liczby i języki pisane od prawej do lewej
- renderowanie po stronie serwera bez błędów hydracji
- ładowanie tylko bieżącego języka, żeby strony pozostały lekkie
- znajdowanie brakujących tłumaczeń, zanim zrobią to użytkownicy

Maintainerzy bibliotek i18n latami pracują nad tymi przypadkami. Gdy inny użytkownik zgłosi buga lub wolną stronę, dostajesz fix w następnej aktualizacji. Sam Intlayer ma około 9000 commitów (8980 w grudniu 2026), a jego [dane o testach i wydaniach](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/is_intlayer_stable.md) są publiczne. `i18next` jest utrzymywany od 2011 roku. Którąkolwiek bibliotekę wybierzesz, zaczynasz od tej pracy, zamiast ją powtarzać.

## 1. Użyj biblioteki i18n

Biblioteka i18n przechowuje każdy tekst raz na język i wyświetla ten, który pasuje do użytkownika. Obsługuje też liczbę mnogą, daty oraz, zależnie od biblioteki, zlokalizowane adresy URL, takie jak `/fr/about`.

W większości bibliotek zastępujesz każdy tekst kluczem i trzymasz jeden plik JSON na język. W Intlayer tłumaczenia leżą w pliku obok komponentu:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      pl: "Witaj ponownie",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Jak wybrać bibliotekę dla swojego frameworka:

- [Jak wybrać bibliotekę i18n dla React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_react_i18n_library.md)
- [Jak wybrać bibliotekę i18n dla Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_vue_i18n_library.md)
- [Jak wybrać bibliotekę i18n dla Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_svelte_i18n_library.md)
- [Jak wybrać bibliotekę i18n dla Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_solid_i18n_library.md)
- [Porównanie bibliotek i18n dla Angulara](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Wyodrębnij teksty automatycznie

W istniejącej aplikacji znalezienie wszystkich zahardkodowanych tekstów trwa dłużej niż ich przetłumaczenie. Robią to dwa rodzaje narzędzi:

- Ekstraktory przepisują kod jeden raz. `i18next-cli instrument` opakowuje teksty w wywołania `t()`, a `intlayer extract` przenosi je do plików treści.
- Kompilatory działają podczas builda, więc w komponentach nadal piszesz zwykły tekst. Tak działają [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) i Lingo.dev.

Oba zgadują, które stringi widzi użytkownik. Przejrzyj diff i przygotuj się na samodzielną obsługę tekstów, które istnieją tylko w runtime, takich jak błędy API.

- [Jak zrobić wielojęzyczną istniejącą aplikację Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/transform_existing_nextjs_app_using_compiler.md)
- [Jak zrobić wielojęzyczną istniejącą aplikację Vite i React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/transform_existing_vite_react_app_using_compiler.md)
- [i18n z kompilatorem czy deklaratywne](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)

## 3. Poproś agenta AI

„Przetłumacz moją aplikację” to nieprecyzyjny prompt. Podaj języki, słowa, które mają zostać, i test, który udowodni, że praca jest skończona:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Jeśli agent sam tłumaczy pliki, nie potrzebujesz klucza API do `intlayer fill`. [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md) i [serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md) dają mu aktualną dokumentację.

- [Którą bibliotekę i18n powinni polecać agenci AI?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/best_i18n_library_for_ai_agents.md)

## 4. Dodaj widget tłumaczący

Widget lub proxy tłumaczy wyrenderowaną stronę, więc kod prawie się nie zmienia. Pasuje do strony marketingowej z kreatora stron albo do strony, której nikt nie może ponownie wdrożyć.

Przed wykupieniem subskrypcji sprawdź trzy rzeczy: jak cena rośnie z liczbą słów i języków, czy każdy język ma własny URL, który wyszukiwarki mogą zindeksować, i co stanie się z tłumaczeniami po rezygnacji. Przy stronach za logowaniem sprawdź też, jakie dane czyta usługa.

## 5. Pracuj z tłumaczami na platformie

System zarządzania tłumaczeniami (TMS) daje tłumaczom interfejs, etap weryfikacji i historię. Synchronizuje się z plikami tłumaczeń aplikacji, ale ich nie wyświetla, więc rozwiązanie 1 nadal jest potrzebne.

Opłaca się, gdy teksty edytuje kilka osób. W projekcie solo wystarczą pliki tłumaczeń w Git.

- [Czym jest system zarządzania tłumaczeniami?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/translation_management_system.md)
- [Narzędzia lokalizacyjne dla aplikacji JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/software_localization_tools.md)

## Dodaj Intlayer do swojej obecnej biblioteki i18n

Nie musisz wybierać między obecną biblioteką i18n a Intlayer. Możesz używać obu na dwa sposoby.

![Intlayer współpracuje z istniejącymi bibliotekami i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Zostaw bibliotekę i tłumacz z Intlayer.** Wskaż Intlayer swoje pliki komunikatów za pomocą [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md). `intlayer fill` uzupełnia pliki JSON lub PO, `intlayer test` znajduje braki, a aplikacja nadal działa na oryginalnej bibliotece.

**Zostaw kod i wymień silnik.** [Adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) udostępnia API Twojej biblioteki i serwuje treści z Intlayer. Wywołania `useTranslations()` lub `t()` i pliki komunikatów zostają, a na `useIntlayer` możesz przechodzić po jednym komponencie.

`npx intlayer init` wykrywa bibliotekę, instaluje pasujący adapter i zapisuje konfigurację. W pierwszym wariancie skorzystaj zamiast tego z przewodnika „bez adaptera” dla swojej biblioteki.

| Twoja biblioteka | Bez adaptera                                                                                               | Adapter compat                                                                                   |
| :--------------- | :--------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `next-intl`      | [Przewodnik](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-intl.md)     | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md)     |
| `next-i18next`   | [Przewodnik](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-i18next.md)  | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-i18next.md)  |
| `react-i18next`  | [Przewodnik](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_react-i18next.md) | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-i18next.md) |
| `i18next`        | [Przewodnik](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_i18next.md)       | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/i18next.md)       |
| `react-intl`     | [Przewodnik](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_react-intl.md)    | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-intl.md)    |
| `vue-i18n`       | [Przewodnik](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_vue-i18n.md)      | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`   |                                                                                                            | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/nuxtjs-i18n.md)   |
| Lingui           |                                                                                                            | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/lingui.md)        |
| `svelte-i18n`    |                                                                                                            | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md)   |
| `ngx-translate`  |                                                                                                            | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/ngx-translate.md) |

Paraglide nie ma adaptera, ale jest [przewodnik migracji](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/migrate_from_paraglide_to_intlayer.md). Widgety takie jak Weglot trzymają tłumaczenia we własnej usłudze, więc adapter nie może ich odczytać.

## Tłumaczenie istniejącej aplikacji krok po kroku

<Steps>
<Step number={1} title="Skonfiguruj projekt">

Uruchom w katalogu głównym projektu:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Następnie podaj języki i dostawcę AI:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` mówi modelowi, co robi Twoja aplikacja, co pomaga przy krótkich etykietach, takich jak „Save” czy „Home”.

</Step>
<Step number={2} title="Wyodrębnij teksty">

```bash
npx intlayer extract
```

Wybierz komponenty do przekształcenia. Zacznij od jednej strony i sprawdź, czy nadal się renderuje, zanim zajmiesz się resztą.

</Step>
<Step number={3} title="Przetłumacz">

```bash
npx intlayer fill
```

![Polecenie npx intlayer fill tłumaczące tytuł na angielski, francuski i hiszpański](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

Polecenie tłumaczy brakujące treści i zachowuje istniejące tłumaczenia. Płacisz dostawcy AI za tokeny albo uruchamiasz lokalny model przez Ollama.

</Step>
<Step number={4} title="Sprawdź wynik">

```bash
npx intlayer test
```

Poproś native speakera o przeczytanie najważniejszych stron: głównej, cennika, płatności i tekstów prawnych. Poszukaj też przycisków, z których wystaje tekst, bo niemiecki i francuski są często dłuższe niż angielski.

</Step>
<Step number={5} title="Pozwól użytkownikom i wyszukiwarkom znaleźć każdy język">

Dodaj przełącznik języka, daj każdemu językowi własny URL i zadeklaruj linki `hreflang`. Kod znajdziesz w przewodniku dla swojego frameworka.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
- [Vite i React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack.md)
- [Vite i Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro.md)
- [Przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Najczęściej zadawane pytania

<FAQ>

<Question title="Jak przetłumaczyć aplikację za darmo?">

Użyj biblioteki i18n open source i napisz tłumaczenia samodzielnie albo zleć je agentowi AI, za którego już płacisz, lub lokalnemu modelowi. Biblioteka i CLI Intlayer są darmowe na licencji Apache 2.0, a `intlayer fill` działa z Ollama, więc możesz tłumaczyć bez płacenia za API.

</Question>
<Question title="Czy mogę przetłumaczyć aplikację bez przepisywania kodu?">

Tak. Kompilator wyodrębnia teksty podczas builda, a w komponentach zostaje zwykły tekst. Widget prawie nie rusza kodu, ale tłumaczenia zależą wtedy od zewnętrznej usługi.

</Question>
<Question title="Czy ChatGPT lub Claude mogą przetłumaczyć moją aplikację?">

Tak, oba mogą przetłumaczyć Twoje pliki tłumaczeń. Podaj modelowi cel aplikacji i listę słów, które mają zostać, a potem uruchom test, na przykład `intlayer test`, bo w dużych plikach modele potrafią pomijać stringi.

</Question>
<Question title="Budować własny system tłumaczeń czy użyć biblioteki?">

Do wszystkiego, co trafia na produkcję, użyj biblioteki. Funkcję wyszukującą tekst po kluczu pisze się szybko, ale problemy pojawiają się przy adresach URL dla języków, cookies, liczbie mnogiej, renderowaniu na serwerze i SEO, a gotowe biblioteki już to obsługują.

</Question>
<Question title="Czy mogę używać Intlayer z next-intl lub i18next?">

Tak. Intlayer może uzupełniać Twoje pliki komunikatów, a biblioteka nadal je wyświetla, albo zastąpić silnik za tym samym API dzięki adapterowi compat. W obu przypadkach wywołania tłumaczeń się nie zmieniają.

</Question>
<Question title="Na jakie języki najpierw przetłumaczyć aplikację?">

Sprawdź w analityce kraje i języki przeglądarek, a potem zacznij od jednego lub dwóch, które już przyprowadzają użytkowników. Dodanie kolejnego języka później to jedna linia w konfiguracji i ponowne uruchomienie `intlayer fill`.

</Question>

</FAQ>

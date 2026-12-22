<p align="center">
  <a href="https://intlayer.org" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Logo Intlayer" />
  </a>
</p>

<h1 align="center">
  <strong>i18n dla każdego komponentu</strong>
</h1>
<h2 align="center">
  <strong>Tłumaczenie oparte na AI. Edytor wizualny. Intlayer Studio.</strong>
</h2>

<br />

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md" rel="">Docs</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md" rel="">Next.js</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md" rel="">React + Vite</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">Discord</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="wersja npm" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="Gwiazdy GitHub" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="miesięczne pobrania" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="licencja"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="ostatni commit"/>
  </a>
</p>

![Obejrzyj wideo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/demo_video.gif)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Zacznij-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Czym jest Intlayer?

Większość bibliotek i18n jest albo zbyt skomplikowana, zbyt sztywna, albo nie została stworzona z myślą o nowoczesnych frameworkach.

Intlayer to **nowoczesne rozwiązanie i18n** dla aplikacji webowych i mobilnych.  
Intlayer działa z różnymi frameworkami i oferuje **tłumaczenie z użyciem AI** oraz bezpłatny **edytor wizualny**.

Dzięki **plikom z treścią dla każdego języka**, **autouzupełnianiu w TypeScript**, **słownikom możliwym do tree-shakingu** oraz **integracji CI/CD**, Intlayer sprawia, że internacjonalizacja jest **szybsza, czystsza i inteligentniejsza**.

## Kluczowe zalety Intlayer:

| Funkcja                                                                                                                                      | Opis                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/frameworks.svg" alt="Funkcja" width="1100">          | **Wsparcie dla wielu frameworków**<br><br>Intlayer jest kompatybilny ze wszystkimi głównymi frameworkami i bibliotekami, w tym Next.js, React, Solid, Remix, Vue.js, Nuxt, Preact, Express i wieloma innymi.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/content.svg" alt="Funkcja" width="1100">             | **Zarządzanie treścią oparte na JavaScript**<br><br>Wykorzystaj elastyczność JavaScript do efektywnego definiowania i zarządzania swoją treścią. <br><br> - [Deklaracja treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/compiler.svg" alt="Funkcja" width="1100">            | **Kompilator**<br><br>Kompilator Intlayer automatycznie wyodrębnia treść z komponentów i generuje pliki słowników.<br><br> - [Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/autocomplete.svg" alt="Funkcja" width="1100">        | **Środowisko z bezpiecznym typowaniem**<br><br>Wykorzystaj TypeScript, aby zapewnić, że definicje treści i kod są wolne od błędów, a także skorzystaj z autouzupełniania w IDE.<br><br> - [Konfiguracja TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                                                                          |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/config.svg" alt="Funkcja" width="1100">              | **Uproszczona konfiguracja**<br><br>Rozpocznij pracę szybko przy minimalnej konfiguracji. Łatwo dostosuj ustawienia dotyczące internacjonalizacji, routingu, AI, budowania oraz obsługi treści. <br><br> - [Poznaj integrację z Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                           |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/hook.svg" alt="Funkcja" width="1100">                | **Uproszczone pobieranie treści**<br><br>Nie musisz wywoływać funkcji `t` dla każdej części treści. Pobierz całą swoją zawartość bezpośrednio za pomocą jednego hooka.<br><br> - [Integracja z React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/server.svg" alt="Funkcja" width="1100">              | **Spójna implementacja komponentów serwerowych**<br><br>Idealnie dopasowana do komponentów serwerowych Next.js, używaj tej samej implementacji zarówno dla komponentów klienta, jak i serwera, bez potrzeby przekazywania funkcji `t` przez każdy komponent serwerowy. <br><br> - [Komponenty serwerowe](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/files.svg" alt="Funkcja" width="1100">               | **Zorganizowana baza kodu**<br><br>Utrzymuj swoją bazę kodu w lepszym porządku: 1 komponent = 1 słownik w tym samym folderze. Tłumaczenia blisko odpowiednich komponentów, co zwiększa łatwość utrzymania i przejrzystość. <br><br> - [Jak działa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/routing.svg" alt="Funkcja" width="1100">             | **Ulepszone routowanie**<br><br>Pełne wsparcie routingu aplikacji, płynnie dostosowujące się do złożonych struktur aplikacji, dla Next.js, React, Vite, Vue.js itp.<br><br> - [Poznaj integrację z Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/markdown.svg" alt="Funkcja" width="1100">            | **Wsparcie Markdown**<br><br>Importuj i interpretuj pliki lokalizacyjne oraz zdalne pliki Markdown dla wielojęzycznych treści, takich jak polityki prywatności, dokumentacja itp. Interpretuj i udostępniaj metadane Markdown w swoim kodzie.<br><br> - [Pliki treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                                                                     |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/editor.svg" alt="Feature" width="1100">              | **Bezpłatny edytor wizualny**<br><br>Kliknij tekst w aplikacji, aby edytować tłumaczenia w kontekście. Zapisz zmiany w plikach treści i przejrzyj je w Git.<br><br> - [Edytor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/studio.svg" alt="Intlayer Studio" width="1100">      | **Intlayer Studio**<br><br>Zarządzaj wielojęzyczną bazą danych, automatyzuj tłumaczenia, przeprowadzaj testy A/B i śledź konwersje według języka. Skorzystaj z hostowanej wersji Studio lub uruchom je u siebie.<br><br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) <br> - [Baza danych (wersja zapoznawcza)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md) <br> - [Testy A/B (wersja zapoznawcza)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md) <br> - [Analityka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md)                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/self-hosting.svg" alt="Własny hosting" width="1100"> | **Własny hosting**<br><br>Uruchom Studio i jego API na własnej infrastrukturze za pomocą Dockera lub Docker Compose. Konto Intlayer Cloud nie jest wymagane.<br><br> - [Instrukcja konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md) <br> - [`intlayer init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/infra.md)                                                                                                                                                                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/ai.svg" alt="Funkcja" width="1100">                  | **Tłumaczenie wspomagane AI**<br><br>Połącz wybranego agenta AI, aby tłumaczyć treści na 231 języków. Z własnym kluczem API płacisz tylko za tokeny według stawek dostawcy. Intlayer nie pobiera dodatkowej opłaty za tłumaczenie.<br><br> - [Integracja CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md) <br> - [Automatyczne wypełnianie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/autoFill.md)                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/mcp.svg" alt="Funkcja" width="1100">                 | **Z myślą o agentach AI**<br><br>Umiejętności Intlayer pomagają agentom takim jak Claude Code skonfigurować projekt. Za pomocą serwera MCP agenci mogą budować słowniki i uzupełniać brakujące tłumaczenia. Dzięki wtyczce LSP Claude Code znajduje definicje kluczy i miejsca ich użycia.<br><br> - [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md) <br> - [Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md) <br> - [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/vscode.svg" alt="Feature" width="1100">              | **Rozszerzenie VS Code**<br><br>Ustaw kursor na kluczu słownika lub polu i naciśnij `F12`, aby przejść do definicji w pliku `.content.ts`.<br><br> - [Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/interop.svg" alt="Feature" width="1100">             | **Interoperacyjność**<br><br>Umożliwia interoperacyjność z react-i18next, next-i18next, next-intl, react-intl, vue-i18n. <br><br> - [Intlayer i react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_react-intl.md) <br> - [Intlayer i next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-intl.md) <br> - [Intlayer i next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-i18next.md) <br> - [Intlayer i vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_vue-i18n.md) <br> - [Adaptery kompatybilności Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) |

| Lekkie pakiety                                                                                                                                                                                                                                                                                                                                  | Wydajność i benchmarki                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle.svg" alt="Next.js · Gzip (KiB)" width="1100">                                                                                                                                                                                                    | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark.svg" alt="Next.js · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-react.svg" alt="TanStack Start (React) · Gzip (KiB)" width="1100">                                                                                                                                                                               | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-react.svg" alt="TanStack Start (React) · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-vue.svg" alt="Vue · Gzip (KiB)" width="1100">                                                                                                                                                                                                    | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-vue.svg" alt="Vue · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-svelte.svg" alt="Svelte · Gzip (KiB)" width="1100">                                                                                                                                                                                              | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-svelte.svg" alt="Svelte · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Intlayer ładuje tłumaczenia dla każdego komponentu osobno i pomija nieużywane słowniki w pakiecie.<br><br> - [Optymalizacja buildu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md#optymalizacja-budowania-aplikacji) <br> - [intlayer-org/benchmark-i18n](https://github.com/intlayer-org/benchmark-i18n) | Dla każdego frameworka porównaj czas ładowania strony i zmiany języka w czterech bibliotekach i18n.<br><br> - [Wszystkie benchmarki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md) <br> - [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md) · [TanStack Start (React)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md) · [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md) · [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/solid.md) · [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md) |

## 📦 Instalacja

Rozpocznij swoją przygodę z Intlayer już dziś i doświadcz płynniejszego, bardziej zaawansowanego podejścia do internacjonalizacji.

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Zacznij-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

⚡ Szybki start (React)

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```ts fileName="app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home",
  content: {
    title: t({
      en: "Home",
      fr: "Accueil",
      es: "Inicio",
    }),
  },
} satisfies Dictionary;

export default content;
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "react-intlayer";

const HomePage = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md"> Pobierz pełny przewodnik → </a>

## 🎥 Tutorial na żywo na YouTube

[![Jak internacjonalizować swoją aplikację za pomocą Intlayer](https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/tutorial.svg)](https://youtu.be/e_PPG7PTqGU?si=GyU_KpVhr61razRw)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Zacznij-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Spis treści

Poznaj naszą obszerną dokumentację, aby rozpocząć pracę z Intlayer i dowiedzieć się, jak zintegrować go ze swoimi projektami.

<details open>
<summary style="font-size:16px; font-weight:bold;">📘 Zacznij</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md" rel=''>Dlaczego Intlayer?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/introduction.md" rel=''>Wprowadzenie</a></li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🧩 Produkty Intlayer</summary>
<ul>
  <li><a href="https://intlayer.org/pl/tms" rel=''>TMS</a></li>
  <li><a href="https://intlayer.org/pl/ab-testing" rel=''>Test A/B</a></li>
  <li><a href="https://intlayer.org/pl/database" rel=''>Baza danych</a></li>
  <li><a href="https://intlayer.org/pl" rel=''>Biblioteka i18n</a></li>
  <li><a href="https://intlayer.org/pl/translate" rel=''>CLI</a></li>
  <li><a href="https://intlayer.org/pl/markdown" rel=''>Markdown</a></li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">⚙️ Koncepcja</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md" rel=''>Jak działa Intlayer</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md" rel=''>Konfiguracja</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md" rel=''>Intlayer CLI</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md" rel=''>Kompilator</a></li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md" rel=''>Edytor Intlayer</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md" rel=''>Intlayer Studio</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md">Własny hosting</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md" rel=''>Słownik</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md" rel=''>Plik deklaracji treści na lokalizację</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md" rel=''>Tłumaczenie</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/enumeration.md" rel=''>Enumeracja</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/condition.md" rel=''>Warunek</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/nesting.md" rel=''>Zagnieżdżanie</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md" rel=''>Markdown</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/function_fetching.md" rel=''>Pobieranie funkcji</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md" rel=''>Wstawianie</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md" rel=''>Plik</a></li>
    </ul>
  </li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🌐 Środowisko</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md" rel=''>Intlayer z Next.js 16</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md" rel=''>Next.js 15</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_14.md" rel=''>Next.js 14 (App Router)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_page_router.md" rel=''>Next.js Page Router</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md" rel=''>Next.js używając kompilatora</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md" rel=''>React CRA</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md" rel=''>Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md" rel=''>Vite + React używając kompilatora</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_router_v7.md" rel=''>React-router-v7</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_remix_3.md" rel=''>Remix 3</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack.md" rel=''>Tanstack start</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack+solid.md" rel=''>Solid</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro.md" rel=''>Astro</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_react.md" rel=''>React</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_vue.md" rel=''>Vue</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_svelte.md" rel=''>Svelte</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_solid.md" rel=''>Solid</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_lit.md" rel=''>Lit</a></li>
    </ul>
  </li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_native+expo.md" rel=''>React Native</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+svelte.md" rel=''>Vite + Svelte</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_svelte_kit.md" rel=''>SvelteKit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+preact.md" rel=''>Vite + Preact</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+vue.md" rel=''>Vite + Vue</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nuxt.md" rel=''>Vite + Nuxt</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+solid.md" rel=''>Vite + Solid</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_solid_start.md" rel=''>Solid Start</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_angular_21.md" rel=''>Angular</a></li>  <li>
     <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_express.md" rel=''>Backend</a>
     <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_express.md" rel=''>Express</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nestjs.md" rel=''>NestJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_fastify.md" rel=''>Fastify</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_adonisjs.md" rel=''>AdonisJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_hono.md" rel=''>Hono</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_elysia.md" rel=''>Elysia</a></li>
    </ul>
  </li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📊 Benchmark</summary>
<table>
  <tr>
    <th width="50%">Lekkie pakiety</th>
    <th width="50%">Wydajność i benchmarki</th>
  </tr>
  <tr>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md#optymalizacja-budowania-aplikacji">Optymalizacja buildu</a><br><a href="https://github.com/intlayer-org/benchmark-i18n">intlayer-org/benchmark-i18n</a></td>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md">Wszystkie benchmarki</a><br><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md">Next.js</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md">TanStack Start (React)</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md">Vue</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/solid.md">Solid</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md">Svelte</a></td>
  </tr>
</table>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📰 Blog</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/what_is_internationalization.md" rel=''>Czym jest i18n ?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/internationalization_and_SEO.md" rel=''>i18n i SEO</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-i18next.md" rel=''>Intlayer i i18next</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_react-i18next.md" rel=''>Intlayer i react-intl</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-intl.md" rel=''>Intlayer i next-intl</a></li>
</ul>
</details>

## Intlayer Studio

Zarządzaj treścią i flagami funkcji w jednym miejscu. Automatycznie tłumacz opisy produktów i testuj dwa nagłówki, aby sprawdzić, który generuje więcej konwersji w każdym języku.

[Intlayer Studio](https://studio.intlayer.org) · [Wielojęzyczny system zarządzania treścią](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

![Studio Preview](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

### Własny hosting

Do wypróbowania Studio wystarczy jeden kontener Dockera. Aby uruchomić każdą usługę osobno, użyj Docker Compose. Uruchom kreator konfiguracji i wybierz jedną z opcji Dockera.

```bash
npx intlayer init infra
```

Podaj w kreatorze własną domenę. Jeśli wpiszesz `example.com`, kreator zaproponuje dla Studio adres `studio.example.com`.

[Instrukcja konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

## 🌐 Readme w innych językach

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/README.md">English</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/readme.md">简体中文</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/readme.md">Русский</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/readme.md">日本語</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/readme.md">Français</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/readme.md">한국어</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/readme.md">Español</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/readme.md">Deutsch</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/readme.md">العربية</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/readme.md">Italiano</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/readme.md">English (UK)</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/readme.md">Português</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/readme.md">हिन्दी</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/readme.md">Türkçe</a>
</p>

## 🤝 Społeczność

Intlayer jest tworzony z myślą o społeczności i dla niej, dlatego bardzo cenimy Twoje uwagi!

- Masz sugestię? [Otwórz zgłoszenie](https://github.com/aymericzip/intlayer/issues)
- Znalazłeś błąd lub masz propozycję ulepszenia? [Prześlij PR](https://github.com/aymericzip/intlayer/pulls)
- Potrzebujesz pomocy lub chcesz się połączyć? [Dołącz do naszego Discorda](https://discord.gg/7uxamYVeCk)

Możesz także śledzić nas na:

  <div>
    <br/>
    <p align="center">
      <a href="https://discord.gg/528mBV4N" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/discord-5865F2.svg?style=for-the-badge&logo=discord&logoColor=white"
         alt="Intlayer Discord" height="30"/></a>
      <a href="https://www.linkedin.com/company/intlayerorg" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/linkedin-%231DA1F2.svg?style=for-the-badge&logo=linkedin&logoColor=white"
         alt="Intlayer LinkedIn" height="30"/></a>
      <a href="https://www.instagram.com/intlayer/" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/instagram-%23E4405F.svg?style=for-the-badge&logo=Instagram&logoColor=white"
         alt="Intlayer Instagram" height="30"/></a>
      <a href="https://x.com/Intlayer183096" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/x-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white"
         alt="Intlayer X" height="30"/></a>
      <a href="https://www.youtube.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/youtube-FF0000.svg?style=for-the-badge&logo=youtube&logoColor=white"
         alt="Intlayer YouTube" height="30"/></a>
      <a href="https://www.tiktok.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/tiktok-000000.svg?style=for-the-badge&logo=tiktok&logoColor=white"
         alt="Intlayer TikTok" height="30"/></a>
      <br>
    </p>
</div>

### Wkład w projekt

Aby uzyskać bardziej szczegółowe wytyczne dotyczące wkładu w ten projekt, prosimy o zapoznanie się z plikiem [`CONTRIBUTING.md`](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md). Zawiera on istotne informacje na temat naszego procesu rozwoju, konwencji komunikatów commitów oraz procedur wydawniczych. Twoje wkłady są dla nas cenne i doceniamy Twoje starania w ulepszaniu tego projektu!

Współtwórz na [GitHub](https://github.com/aymericzip/intlayer), [GitLab](https://gitlab.com/ay.pineau/intlayer) lub [Bitbucket](https://bitbucket.org/intlayer/intlayer/).

### Dziękujemy za wsparcie

Jeśli podoba Ci się Intlayer, daj nam ⭐ na GitHub. To pomaga innym odkryć projekt! [Dowiedz się, dlaczego gwiazdy na GitHubie są ważne](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md#why-github-stars-matter-).

[![Star History Chart](https://api.star-history.com/svg?repos=aymericzip/intlayer&type=Date)](https://star-history.com/#aymericzip/intlayer&Date)

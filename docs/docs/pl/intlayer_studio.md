---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Tłumaczenia, bazy danych i analityka"
description: "Zarządzaj tłumaczeniami i bazami danych oraz śledź statystyki projektów w Intlayer Studio."
keywords:
  - Intlayer Studio
  - CMS
  - Edytor Wizualny
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "Przeniesiono sekcję „Synchronizacja na żywo” na osobną stronę (live-sync.md), pozostawiając tu krótkie wprowadzenie i link. Dodano sekcję samodzielnego hostowania"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Dodano dokumentację synchronizacji na żywo"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Zastąpiono pole `hotReload` polem `liveSync`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Intlayer Studio

<iframe title="Edytor wizualny + Studio dla Twojej aplikacji internetowej: Intlayer wyjaśniony" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Edytuj tłumaczenia w wielojęzycznym systemie CMS w [Intlayer Studio](https://studio.intlayer.org), zarządzaj rekordami w bazie danych i analizuj ruch na stronie.

![Interfejs Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## Spis treści

<TOC/>

## Jak poruszać się po Studio

| Przewodnik                                                                                            | Zakres                                                              |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [Nawigacja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/navigation.md)       | Który URL otworzyć dla danego zadania                               |
| [Klucze dostępu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md) | Tworzenie, odświeżanie i usuwanie client ID i client secret         |
| [Członkowie i role](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md)  | Zapraszanie zespołu, wybór ról, ograniczanie dostępu                |
| [Projekty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md)          | Konfiguracja, środowiska, repozytorium Git, ustawienia AI, usuwanie |
| [Treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/content.md)             | Słowniki, tłumaczenia, edytor wizualny, tagi, obrazy                |
| [Organizacja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/organization.md)   | Plan, faktury, kredyty AI, SSO, usuwanie                            |
| [Konto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/account.md)              | Hasło, 2FA, passkeys, usuwanie konta                                |

<StudioView page="overview" />

## Steruj Studio za pomocą agenta AI

Pracę w Studio możesz zlecić agentowi AI, zamiast przechodzić ze strony na stronę. Słownikami, tagami, feature flagami, testami A/B i rekordami bazy danych można zarządzać na dwa sposoby:

- **W Studio**: otwórz asystenta AI na górnym pasku. Najpierw pokazuje każdą zmianę, a wprowadza ją po twoim zatwierdzeniu.
- **W edytorze kodu**: połącz [serwer MCP Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md) z Claude Code, Cursor, VS Code lub innym klientem MCP. Twój agent kodujący może też tworzyć projekty, środowiska i klucze dostępu oraz odczytywać analitykę.

Oba są ograniczone do twoich uprawnień. Zarządzanie członkami, zmiana planu oraz usuwanie projektu lub organizacji pozostają w dashboardzie. Serwer MCP przygotowuje testy A/B jako wersje robocze: uruchom je w Studio. Asystent AI może dodawać rekordy do bazy danych, ale nie może ich edytować ani usuwać.

<StudioView page="assistant" />

## Zrozumienie zdalnych słowników

Intlayer rozróżnia „lokalne” i „zdalne” słowniki.

- „Lokalny” słownik to słownik zadeklarowany w Twoim projekcie Intlayer. Na przykład plik deklaracji przycisku lub pasek nawigacyjny. Zewnętrzne zarządzanie taką treścią nie ma sensu, ponieważ ta zawartość nie powinna się często zmieniać.

- „Zdalny” słownik to słownik zarządzany za pomocą Intlayer Studio. Może być przydatny, aby umożliwić Twojemu zespołowi bezpośrednie zarządzanie treścią na Twojej stronie internetowej, a także ma na celu wykorzystanie funkcji testów A/B oraz automatycznej optymalizacji SEO.

## Edytor wizualny a CMS

[Edytor Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) to narzędzie, które pozwala zarządzać treścią w edytorze wizualnym dla lokalnych słowników. Po wprowadzeniu zmiany, zawartość zostanie zastąpiona w bazie kodu. Oznacza to, że aplikacja zostanie przebudowana, a strona przeładowana, aby wyświetlić nową treść.

- [Edytor Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

Z kolei Intlayer Studio zarządza zdalnymi słownikami w edytorze wizualnym. Zmiany **nie** dotykają bazy kodu, a przy włączonym [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) strona wyświetla je automatycznie.

## Integracja

Aby uzyskać więcej szczegółów na temat instalacji pakietu, zobacz odpowiednią sekcję poniżej:

### Integracja z Next.js

Aby zintegrować z Next.js, zapoznaj się z [przewodnikiem instalacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Kompletny przewodnik po tłumaczeniu swojej aplikacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)

### Integracja z Create React App

Aby zintegrować z Create React App, zapoznaj się z [przewodnikiem instalacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md).

- [i18n w Create React App: pełny przewodnik po tłumaczeniu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)

### Integracja z Vite + React

Aby zintegrować z Vite + React, zapoznaj się z [przewodnikiem instalacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md).

- [Vite + React i18n - Kompletny przewodnik po tłumaczeniu swojej aplikacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)

## Instalacja pakietów edytora i analityki

Aby Studio działał w pełni, Twoja aplikacja potrzebuje dwóch pakietów:

- **`@intlayer/editor`** pozwala CMS otworzyć Twoją aplikację w edytorze wizualnym, dzięki czemu edytujesz treść bezpośrednio na swoich stronach.
- **`@intlayer/analytics`** zapisuje, jakie treści i jakie warianty widzą Twoi odwiedzający. Zasila raporty o odbiorcach i testy A/B w Studio.

Oba są opcjonalnymi zależnościami pakietów frameworków (`react-intlayer`, `vue-intlayer`…), więc często są już zainstalowane. Zainstaluj je jawnie, jeśli Twój menedżer pakietów pomija opcjonalne zależności (na przykład `npm install --omit=optional`):

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

Następnie ustaw `editor.enabled` na `true` w swojej konfiguracji, jak pokazano poniżej. Analityka uruchamia się sama, gdy pakiet jest zainstalowany, a `auth.clientId` ustawione.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md)
- [Testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md)

## Konfiguracja

Uruchom następujące polecenie, aby zalogować się do Intlayer Studio:

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

Spowoduje to otwarcie domyślnej przeglądarki w celu ukończenia procesu uwierzytelniania i otrzymania niezbędnych poświadczeń (Client ID i Client Secret) do korzystania z usług Intlayer.

W pliku konfiguracyjnym Intlayer możesz dostosować ustawienia CMS:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... inne ustawienia konfiguracyjne
  auth: {
    /**
     * Wymagane
     *
     * URL aplikacji.
     * To jest URL, na który wskazuje edytor wizualny.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Wymagane
     *
     * Client ID oraz client secret są wymagane do włączenia edytora.
     * Pozwalają one zidentyfikować użytkownika, który edytuje zawartość.
     * Można je uzyskać tworząc nowego klienta w Intlayer Studio - Projects (https://studio.intlayer.org/projects).
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Wymagane, aby edytować aplikację z poziomu Studio
     *
     * Pozwala edytorowi wizualnemu Studio komunikować się z Twoją aplikacją.
     * Domyślnie: `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Opcjonalne
     *
     * W przypadku, gdy hostujesz Intlayer Studio samodzielnie, możesz ustawić URL Studio.
     *
     * URL Intlayer Studio.
     * Domyślnie ustawiony jest na https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Opcjonalne
     *
     * W przypadku, gdy hostujesz Intlayer Studio samodzielnie, możesz ustawić URL backendu.
     *
     * URL backendu.
     * Domyślnie ustawiony jest na https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> Jeśli nie masz client ID i client secret, możesz je uzyskać, tworząc nowego klienta w [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

<StudioView page="projects#access-keys" highlight="create" />

> Aby zobaczyć wszystkie dostępne parametry, zapoznaj się z [dokumentacją konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentacją konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

## Korzystanie z Studio

### Wypchnij swoją konfigurację

Aby skonfigurować Intlayer Studio, możesz użyć poleceń [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> Jeśli używasz zmiennych środowiskowych w pliku konfiguracyjnym `intlayer.config.ts`, możesz określić żądane środowisko za pomocą argumentu `--env`:

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

To polecenie przesyła Twoją konfigurację do Intlayer Studio.

### Wypchnij słownik

Aby przekształcić swoje słowniki lokalizacyjne w zdalny słownik, możesz użyć poleceń [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> Jeśli używasz zmiennych środowiskowych w pliku konfiguracyjnym `intlayer.config.ts`, możesz określić żądane środowisko za pomocą argumentu `--env`:

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

To polecenie przesyła Twoje początkowe słowniki treści, udostępniając je do asynchronicznego pobierania i edycji za pośrednictwem platformy Intlayer.

### Edytuj słownik

Następnie będziesz mógł zobaczyć i zarządzać swoim słownikiem w [Intlayer Studio](https://studio.intlayer.org/dictionary).

<StudioView page="dictionary" />

## Programmatyczny dostęp za pomocą SDK `@intlayer/api`

Oprócz CLI i edytora wizualnego, Intlayer dostarcza typizowany SDK w pakiecie [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api). Umożliwia traktowanie Studio jako **headless'owej bazy zawartości**: możesz pobierać projekty, pobierać słowniki oraz wypychać lub aktualizować je bezpośrednio z własnej aplikacji, skryptów lub pipeline'u CI.

SDK obsługuje uwierzytelnianie za Ciebie. Dopóki Twoje `clientId` i `clientSecret` są dostępne (w konfiguracji Intlayer lub zmiennych środowiskowych), automatycznie uzyskuje i odświeża token dostępu OAuth2 oraz podpisuje każde żądanie.

### Instalacja

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### Jak to działa: authenticator + endpoints

SDK jest podzielony na **dwa odrębne importy** celowo, aby utrzymać rozmiar bundla na małym poziomie:

1. `createIntlayerCMS`: tworzy lekki **authenticator**. Zawiera tylko poświadczenia i zarządzany token dostępu; nic nie wie o żadnej konkretnej domenie.
2. `dictionaryEndpoint`, `projectEndpoint`, …, bindery **endpoint'ów** dla poszczególnych domen, każdy importowany z własnej ścieżki (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Przekazujesz authenticator do potrzebnego Ci endpoint'u.

Ponieważ każdy endpoint jest importowany oddzielnie, Twój bundle zawiera tylko domeny, których faktycznie używasz, importowanie `dictionaryEndpoint` nigdy nie ściąga projektu, AI lub żadnego innego klienta domeny.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// Konfiguracja jest opcjonalna: gdy jest pominięta, poświadczenia są odczytywane z
// `@intlayer/config/built`, które rozwiązuje zmienne środowiskowe INTLAYER_CLIENT_ID i
// INTLAYER_CLIENT_SECRET.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Poświadczenia CMS (`clientId` / `clientSecret`) przyznają **dostęp do zapisu** do Twojej zawartości. Zawsze twórz authenticator wyłącznie po **stronie serwera** (server actions, route handlers, skrypty, CI). Nigdy nie importuj go do kodu po stronie klienta ani nie ujawniaj swoich poświadczeń przeglądarce.

Jeśli wolisz nie polegać na konfiguracji w czasie budowania, przekaż poświadczenia jawnie:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // Opcjonalnie, dla backendów self-hosted:
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> Pobierz swoje poświadczenia, tworząc nowy klucz dostępu w [Intlayer Studio - Projekty](https://studio.intlayer.org/projects).

### Pobierz projekty

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// Wylistuj projekty dostępne z twoimi danymi uwierzytelniającymi
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Przeczytaj zagregowane spostrzeżenia lokalizacyjne wybranego projektu
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Pobieranie słowników

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Wyświetl listę wszystkich zdalnych słowników projektu
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Lub pobierz pojedynczy słownik według klucza
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Wysyłanie i aktualizowanie słowników

Użyj Studio jako bazy danych do zapisywania zawartości:

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Utwórz nowy słownik
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Upsert partii słowników (utwórz lub zaktualizuj je w jednym wywołaniu)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Zaktualizuj istniejący słownik
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> Wskazówka: ponownie użyj powiązanego punktu końcowego, aby uniknąć powtórzeń:
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Wyodrębnianie pojedynczej metody

Każda metoda endpointu jest już uwierzytelniona i niezależna (obsługuje własne zarządzanie tokenami), więc możesz wyodrębnić jedną i przekazywać ją, na przykład aby wstrzyknąć ją jako zależność:

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Już uwierzytelnione, automatycznie odświeża token przy każdym wywołaniu
export const pushDictionaries = dictionary.pushDictionaries;

// Użycie
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

Synchronizacja na żywo pozwala Twojej aplikacji odzwierciedlać zmiany treści Studio w czasie rzeczywistym. Nie jest wymagane ponowne budowanie ani wdrażanie. Po włączeniu aktualizacje są przesyłane do serwera synchronizacji na żywo, który odświeża słowniki odczytywane przez Twoją aplikację.

Pełny przewodnik po konfiguracji (włączanie, uruchamianie serwera Live Content, lokalny przepływ pracy programistycznej i ograniczenia) znajdziesz w [dokumentacji Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md).

- [dokumentacji Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md)

## Samodzielne hostowanie (Self-Hosting)

Intlayer może działać w całości na Twojej własnej infrastrukturze. Ta komenda przygotowuje stack Docker Compose (panel, API, baza danych i magazyn obiektów), a e-maile są wysyłane przez Twój klucz Resend lub przekaźnik SMTP:

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Pełny przewodnik konfiguracji, dokumentację zmiennych środowiskowych, instrukcje aktualizacji oraz procedury tworzenia kopii zapasowych i przywracania znajdziesz w [Przewodniku po samodzielnym hostowaniu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

- [Przewodniku po samodzielnym hostowaniu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

## Debug

Jeśli napotkasz jakiekolwiek problemy z Studio, sprawdź następujące kwestie:

- Aplikacja jest uruchomiona.

- Konfiguracja [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#auth-configuration) jest poprawnie ustawiona w pliku konfiguracyjnym Intlayer.
  - Wymagane pola:
    - `auth.applicationURL` odpowiada URL Twojej aplikacji.
    - URL Studio (`studio.url`), jeśli hostujesz Studio samodzielnie.

- Upewnij się, że konfiguracja projektu została przesłana do Intlayer Studio.

- Pakiet `@intlayer/editor` jest zainstalowany w Twojej aplikacji, a `editor.enabled` ma wartość `true`.

- Edytor wizualny używa iframe do wyświetlania Twojej strony internetowej. Upewnij się, że Polityka Bezpieczeństwa Treści (CSP) Twojej strony pozwala na URL Studio jako `frame-ancestors` (domyślnie 'https://studio.intlayer.org'). Sprawdź konsolę edytora pod kątem błędów.

## Często Zadawane Pytania

<FAQ>

<Question title="Jaka jest różnica między Intlayer Studio a edytorem wizualnym?">

[Edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) edytuje lokalne słowniki i zapisuje zmiany w bazie kodu: aplikacja jest przebudowywana, a zmiana przechodzi zwykły przegląd i wdrożenie. Studio edytuje zdalne słowniki: baza kodu pozostaje nietknięta, a przy włączonym Live Content działająca strona przejmuje zmianę bez wdrożenia. Zespoły często używają obu: edytora do treści należących do programistów, a Studio do treści, które marketing zmienia co tydzień.

- [Edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

</Question>
<Question title="O ile i18n zwiększa rozmiar mojego bundle'a?">

Znacznie mniej niż rozwiązania oparte na przestrzeniach nazw, ponieważ strona nigdy nie pobiera katalogu, którego nie renderuje. Znaczniki renderowane po stronie serwera rozwiązują treść na serwerze, a kompilator czasu budowy zastępuje wywołania `useIntlayer` dokładnymi wpisami, których używa komponent, dzięki czemu nieużywane klucze i nieużywane języki są usuwane. [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) dzielą resztę na poszczególne języki. W porównaniu z typowymi alternatywami, Intlayer zmniejsza rozmiar bundle'a i strony nawet o 50%. Zobacz [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) oraz [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md).

- [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

</Question>
<Question title="Czy mogę zmigrować z i18next, next-intl lub react-i18next bez przepisywania moich komponentów?">

Tak, i są dwie drogi. Możesz migrować treść stopniowo za pomocą [przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md) lub [przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md). Możesz także zachować obecne API w całości: [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) udostępniają dokładnie to samo API co `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` i `Lingui`, ale zasilane słownikami Intlayer, więc zmieniają się importy, a kod komponentów pozostaje nienaruszony.

- [przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md)
- [przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md)
- [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. Wtyczka [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) utrzymuje Twoje pliki `/messages/{locale}/{namespace}.json` jako źródło prawdy i generuje z nich słowniki Intlayer w obu kierunkach. Wtyczka [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md) robi to samo dla katalogów gettext, a [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) pozwalają rozdzielić zawartość według języka zamiast grupować lokalizacje w jednym pliku.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md)
- [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. Uruchom `npx intlayer extract`, a Intlayer odczyta Twoje pliki źródłowe, wyodrębni ciągi widoczne dla użytkownika i utworzy plik `.content` obok każdego z nich, dzięki czemu przeglądasz diff zamiast ręcznie kopiować ciągi do katalogu pojedynczo. Zobacz [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md).

- [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

W przypadku w pełni zautomatyzowanego procesu [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo w czasie budowania w kodzie JSX, TSX, Vue i Svelte, generując słowniki przy każdej zmianie, dzięki czemu nie ma potrzeby ręcznego zarządzania kluczami. Działa on w oparciu o analizę statyczną, więc ciągi istniejące tylko w czasie wykonywania pozostają poza jego zasięgiem i wymaga kilku adnotacji do odróżnienia tekstu dla użytkownika od logiki aplikacji.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

</Question>
<Question title="Jakie narzędzia dla edytora i agentów AI są dostępne?">

Pięć narzędzi, wszystkie opcjonalne:

- **[Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)**: przejście od klucza `useIntlayer` do pliku treści, który go deklaruje, wyodrębnianie treści z komponentu oraz uruchamianie build, fill, test, push i pull z palety poleceń lub dedykowanej karty Intlayer.
- **[Serwer LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**: taka sama świadomość w dowolnym edytorze obsługującym LSP, z funkcjami przejdź do definicji (go to definition), znajdź wszystkie referencje, podglądem przetłumaczonej wartości po najechaniu kursorem, autouzupełnianiem kluczy i pól oraz ostrzeżeniem, gdy klucz nie jest nigdzie zadeklarowany. Rozpoznaje również wywołania `i18next`, `react-i18next`, `next-intl` i `use-intl`, co ułatwia migrację.
- **[Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)**: udostępnia dokumentację i CLI Intlayer dla Cursor, VS Code, Claude Desktop, Claude Code i ChatGPT, dzięki czemu asystent odpowiada na podstawie aktualnej dokumentacji zamiast zgadywać i może samodzielnie wykonywać polecenia, takie jak `intlayer fill`.
- **[Umiejętności agenta (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**: wyspecjalizowane umiejętności, takie jak `intlayer-config`, `intlayer-cli` i `intlayer-content`, oraz po jednej dla każdego frameworka, które uczą agenta konfiguracji routingu i typów węzłów treści.
- **[Wtyczka ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)**: reguła `no-raw-text` oznacza zakodowane na stałe ciągi tekstowe, z dodatkowymi regułami dla statycznych kluczy słownika i nieużywanej zawartości.

</Question>
<Question title="Które treści powinny trafić do Studio?">

Treści, które często się zmieniają i nie są ściśle powiązane z cyklem wydań kodu: teksty na landing page'ach, cenniki, ogłoszenia, banery promocyjne oraz artykuły blogowe.

</Question>
<Question title="Co się stanie, jeśli Studio będzie nieosiągalny?">

Aplikacja automatycznie powraca do lokalnej deklaracji słownika w bazie kodu, dzięki czemu awaria sieci lub serwera CMS nie powoduje wyświetlenia pustej strony użytkownikowi.

</Question>
<Question title="Czy mogę hostować Studio samodzielnie?">

Tak. Studio może działać na Twojej własnej infrastrukturze, co jest idealnym rozwiązaniem, gdy dane nie mogą opuszczać Twojej sieci. Zobacz [przewodnik po self-hostingu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

- [przewodnik po self-hostingu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

</Question>
<Question title="Czy edytorzy treści potrzebują programisty do publikacji zmian?">

Nie, taki jest cel zdalnych słowników: edytor zmienia tekst w Studio, a przy włączonym [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md) działająca strona pokazuje go bez czekania na build.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md)

</Question>
<Question title="Czy mogę zautomatyzować Studio zamiast korzystać z interfejsu?">

Tak. Pakiet `@intlayer/api` SDK udostępnia te same punkty końcowe co interfejs, umożliwiając pobieranie projektów, odczytywanie słowników i automatyzację publikacji z poziomu skryptów.

</Question>
<Question title="Czy Studio obsługuje testy A/B tłumaczeń?">

Tak. Zdalne słowniki obsługują [warianty treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md), a [analityka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md) pokazuje, jak wyświetlany jest każdy wariant, dzięki czemu zmianę sformułowania można zmierzyć, zamiast się o nią spierać.

- [warianty treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md)
- [analityka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md)

</Question>
<Question title="Czy Studio jest darmowy?">

Biblioteka Intlayer, CLI, kompilator i edytor wizualny są bezpłatne i open source na licencji Apache 2.0. Hostowany CMS to opcjonalna płatna usługa, którą można zamiast tego [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

- [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

</Question>

</FAQ>

---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics: ekspozycja treści i testy A/B"
description: Dowiedz się, w jaki sposób @intlayer/analytics śledzi wyświetlenia stron/języków i ekspozycję treści oraz jak z niego korzystać do przeprowadzania testów A/B zawartości Intlayer.
keywords:
  - Analytics (Analityka)
  - Testy A/B
  - Odbiorcy (Audience)
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "Zalogowani użytkownicy i ich atrybuty z `identify()`, filtry według języka, tożsamości i atrybutu w Studio, wizyty zespołu pominięte w raportach, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` zastępuje `useConversion()` i `useExperiment()`: eksperymenty pochodzą z flag, cele są przypisywane automatycznie. Eksporty Analytics przeniesione do punktu wejścia `/analytics` (np. `react-intlayer/analytics`) i usunięte z głównego modułu pakietu"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Domyślne włączenie analityki, gdy zainstalowano `@intlayer/analytics`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, pakiet @intlayer/analytics, śledzenie na poziomie dostawcy (provider)/węzła (node), testy A/B, dashboard"
author: aymericzip
---

# Dokumentacja Intlayer Analytics

`@intlayer/analytics` to opcjonalny pakiet dodatkowy, który podpowiada ci **jakie treści są faktycznie wyświetlane** twoim odwiedzającym (jaka strona, w jakiej lokalizacji (języku) oraz jaki konkretny fragment przetłumaczonej treści) co pozwala ci lepiej zrozumieć odbiorców i przeprowadzać **testy A/B zawartości**.

## Spis treści

<TOC/>

## Co jest śledzone

`@intlayer/analytics` gromadzi i wysyła (batch) trzy rodzaje anonimowych zdarzeń:

| Zdarzenie          | Gdzie przechwytywane                             | Co mówi                                                                                                                                   |
| ------------------ | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Na poziomie Providera (`IntlayerProvider`)       | Jaką stronę i lokalizację (locale) przeglądała sesja podczas pierwszego ładowania, zmiany trasy lub zmiany lokalizacji.                   |
| `content_exposure` | Na poziomie Węzła (`useIntlayer` / interpretery) | Jaki klucz słownika / ścieżka klucza został faktycznie rozwiązany i wyświetlony, oraz, jeśli jest częścią eksperymentu, jaki **wariant**. |
| `conversion`       | Wszędzie tam, gdzie wywołujesz `track()`         | Osiągnięty cel (rejestracja, kliknięcie, zakup…), liczony też dla ramienia każdego trwającego eksperymentu.                               |

Zdarzenia są zbierane w pamięci i wysyłane jako **jedno żądanie wsadowe (batch request) w przybliżeniu co 20 sekund**, nigdy po każdym wciśnięciu klawisza czy renderowaniu, więc analityka nigdy nie wpływa na czas pierwszego wyrenderowania. Wyjątkiem jest cel `track()`: jest wysyłany od razu.

## Jak napędza to testy A/B treści

[Eksperymenty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md) decydują, jaką wartość flagi, a więc jaki [wariant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md) treści, dostaje każdy odwiedzający. Analytics zamyka pętlę bez dodatkowego kodu:

1. Każde wyświetlenie strony zapisuje ramię każdego eksperymentu, w którym bierze udział odwiedzający.
2. Każdy odwiedzający, który osiągnie cel `track()`, liczy się raz dla tych ramion, niezależnie od strony.
3. Strona eksperymentu w dashboardzie porównuje ramiona i mówi, kiedy któreś wygrywa.

- [Testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md)

## Dlaczego Intlayer Analytics zamiast Google Analytics?

Google Analytics liczy ruch. Intlayer Analytics pokazuje też, jaką treść i jakie tłumaczenie zobaczył każdy odwiedzający, na tej samej platformie, na której edytujesz tę treść.

<AccordionGroup>
<Accordion header="Lekkość">

Klient waży **około 4 KB po gzip**, jest ładowany lazy z twojego własnego bundla i wysyła **jedno zbiorcze żądanie co ~20 sekund**. Google Analytics ładuje `gtag.js` z zewnętrznej domeny: około 150 KB po kompresji, 450 KB JavaScriptu do sparsowania (pomiar z grudnia 2026).

</Accordion>
<Accordion header="Platforma all-in-one">

Treści, tłumaczenia, warianty, testy A/B, konwersje i analityka są w **jednym dashboardzie i jednym API**. Google Analytics nie ma testów A/B od zamknięcia Google Optimize we wrześniu 2023, więc potrzebujesz drugiego narzędzia i kodu, który je połączy.

</Accordion>
<Accordion header="Stworzone dla aplikacji wielojęzycznych">

Intlayer zapisuje **locale, które twoja aplikacja faktycznie wyświetliła**, a wymiar Język w Google Analytics odzwierciedla ustawienie przeglądarki. Locale i kraj to osobne raporty, bo nie wszyscy francuskojęzyczni mieszkają we Francji. Każda ekspozycja podaje klucz słownika, locale i wyświetlony wariant, więc widzisz, które tłumaczenie działa.

</Accordion>
<Accordion header="Prywatność">

**Bez cookies**, podczas gdy Google Analytics ustawia cookies `_ga` ważne dwa lata. ID sesji jest osobne dla każdej karty i rotowane; backend przechowuje tylko jego hash SHA-256 i nigdy adresu IP. Statystyki dzienne zachowują tylko kraj, a widok na żywo przez godzinę zachowuje też miasto i współrzędne zaokrąglone do około 1 km. Nic nie trafia do Google, a backend możesz [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md), aby trzymać dane na własnej infrastrukturze. Rollouty flag i eksperymenty dodają jeden anonimowy cookie, `INTLAYER_VISITOR`, który utrzymuje odwiedzającego w tym samym ramieniu. Opcja [`crossDomain`](#wizyty-miedzy-subdomenami), domyślnie wyłączona, dodaje cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Bez tagu script, bez tag managera, bez kodu zdarzeń. Zainstaluj `@intlayer/analytics`: provider Intlayer, który już montujesz, zapisuje odsłony, zmiany locale i ekspozycje treści, korzystając z twoich istniejących konfiguracji `auth` i `studio`.

</Accordion>
<Accordion header="Długa historia">

Dzienne sumy odsłon, ekspozycji treści i konwersji **nigdy nie wygasają**, więc możesz porównywać rok do roku. Aktywni użytkownicy obejmują ostatnie 400 dni. W standardowych usługach Google Analytics 4 dane na poziomie zdarzeń używane w eksploracjach są przechowywane maksymalnie 14 miesięcy.

</Accordion>
<Accordion header="Agenci AI">

Z kluczem dostępu [serwer MCP Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md) daje twojemu agentowi AI zarówno analitykę, jak i słowniki. Agent może znaleźć locale, które radzi sobie najgorzej, przepisać jego tłumaczenie lub call to action, a potem odczytać wyniki testu A/B.

</Accordion>
</AccordionGroup>

## Instalacja

`@intlayer/analytics` jest **opcjonalną zależnością** każdego pakietu frameworka (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), więc większość projektów już go ma. Zainstaluj go jawnie, jeśli Twoja konfiguracja pomija zależności opcjonalne (`npm install --no-optional`, instalacje z `NODE_ENV=production` w niektórych menedżerach pakietów, …):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Instalacja pakietu włącza analitykę, gdy ustawisz `auth.clientId`: `analytics.enabled` domyślnie wynosi `true`, a `@intlayer/config` ustawia je na `false`, gdy pakietu nie da się znaleźć w projekcie. Jeśli nie ją zainstalujesz, każdy punkt integracyjny sprowadza się do pustej operacji (no-op), zobacz [Zerowy koszt, gdy nie zainstalowano](#zerowy-koszt,-gdy-nie-zainstalowano) poniżej.

## Konfiguracja

Analityka nie wymaga żadnej konfiguracji, aby ruszyć: jest **włączona domyślnie** i **wykorzystuje istniejące bloki konfiguracji `auth` i `studio`** jako endpoint i klucz projektu.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Tylko domeny projektu mogą wysyłać zdarzenia
    clientId: "your-client-id", // Wykorzystywane również jako klucz projektu analityki
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Wykorzystywane również jako punkt końcowy przyswajania analityki
  },
};

export default config;
```

- `auth.backendURL`: podstawowy URL, do którego przesyłane są zdarzenia analityki (`POST {backendURL}/api/public/events`).
- `auth.clientId`: **publiczny** klucz projektu. Identyfikuje projekt, gdy SDK prosi o token do przyjmowania zdarzeń, i działa jako **przełącznik aktywacji**: analityka pozostaje całkowicie wyłączona (i usuwana przez tree-shaking, patrz niżej), dopóki `clientId` nie zostanie skonfigurowany.
- `auth.clientSecret`: **analityka nigdy go nie używa i nigdy nie trafia on do przeglądarki.** To poświadczenie wyłącznie po stronie serwera.

Klucz dostępu nie potrzebuje żadnego szczególnego uprawnienia, aby wysyłać zdarzenia. Uprawnienie `analytics:read` obejmuje tylko odczyt raportów, na przykład z serwera MCP.

`auth.applicationURL` jest wymagane i wysyłane do projektu poleceniem `npx intlayer config push`. Zapisywane są tylko zdarzenia wysłane z tej domeny i jej subdomen albo z [innych domen projektu](#witryny-w-kilku-domenach). Dla `https://example.com` akceptowane są `www.example.com` i `fr.example.com`. Zdarzenia z `localhost`, z wdrożeń preview w innej domenie oraz żądania bez nagłówka `Origin`, na przykład z aplikacji natywnych, są ignorowane. Jeśli w stagingu aplikacja działa w innej domenie, utwórz [środowisko](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md#use-environments) i wyślij jego URL poleceniem `npx intlayer config push --env staging`. Jego zdarzenia są wtedy akceptowane i liczą się w tych samych raportach.

Używaj jednego projektu na aplikację: raporty projektu opisują wtedy jedną grupę odbiorców, a jego flagi i klucze dostępu dotyczą tylko tej aplikacji. Projekty mogą [współdzielić słowniki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#projectids-string), więc kilka aplikacji może korzystać z tych samych treści.

Jeśli klucz dostępu zostanie odrzucony, SDK zapisuje błąd w konsoli przeglądarki. Albo klucz nie istnieje (sprawdź `auth.clientId`), albo strona nie jest w [domenie projektu](#witryny-w-kilku-domenach).

Jeśli hostujesz sam Intlayer (self-host), analityka automatycznie wskazuje na twoją własną instancję, jako że współdzieli parametr `auth.backendURL`.

### Rezygnacja (opt-out)

Opcjonalny blok `analytics` pozwala dostroić, lub wyłączyć, zbieranie danych:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Domyślnie: true, usuwa całą integrację z pakietu aplikacji
    flushInterval: 20_000, // Milisekundy między dwoma zbiorczymi wysyłkami
    sampleRate: 1, // Ułamek rejestrowanych sesji, od 0 (żadnej) do 1 (wszystkie)
  },
};

export default config;
```

Odinstalowanie `@intlayer/analytics` daje ten sam efekt co `enabled: false`. Pełną listę pól znajdziesz w [dokumentacji konfiguracji](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#konfiguracja-analityki-(analytics)>).

- [Dokumentacja konfiguracji](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#konfiguracja-analityki-(analytics)>)

## Użycie

### Automatyczne śledzenie na poziomie providera

Brak konieczności modyfikowania kodu. Po zainstalowaniu pakietu `@intlayer/analytics` oraz po skonfigurowaniu `auth.clientId`, `IntlayerProvider` będzie automatycznie:

- inicjalizować klienta analityki po zamontowaniu (mount),
- rejestrować `page_view` po pierwszym załadowaniu,
- rejestrować `page_view` przy każdej zmianie trasy lub locale,
- uruchamiać cykl „wypychania” (flush) zdarzeń po około 20 sekundach oraz natychmiast, gdy zakładka zostanie zamknięta (za pośrednictwem `fetch(..., { keepalive: true })`, z trybem zapasowym (fallback) do `navigator.sendBeacon`).

Punkt wejścia różni się w zależności od frameworka, ale w każdym przypadku jest to to samo miejsce, którego już używasz do skonfigurowania Intlayer, więc nie ma nic więcej do dodania:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` montuje dostawcę analityki wewnętrznie.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` eksportuje ponownie `IntlayerProvider` z React, więc analityka jest podłączona w ten sam sposób.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    Wtyczka `intlayer` rejestruje hooki analityki w cyklu życia komponentu głównego.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Przy Nuxt, `nuxt-intlayer` instaluje wtyczkę za ciebie: nie musisz nic robić.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` uruchamia analitykę z komponentu, który konfiguruje Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Synchronizuje locale podczas nawigacji między wersjami językowymi
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` montuje dostawcę analityki wewnętrznie.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` montuje dostawcę analityki leniwie (lazy), dzięki czemu ten fragment kodu (chunk) pozostaje poza krytyczną ścieżką.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` zawiera już `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Używaj `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) samodzielnie tylko wtedy, gdy zarządzasz providerami indywidualnie.

  </Tab>
</Tabs>

### Automatyczne śledzenie na poziomie węzła

Za każdym razem, gdy `useIntlayer` rozwiązuje fragment treści do wyświetlenia, interpreter zgłasza zdarzenie `content_exposure` dla dokładnie tego `dictionaryKey` + ścieżki klucza + locale, bez zmian w kodzie. Każdy węzeł liczy się raz na odsłonę strony, więc lista renderowana ponownie 50 razy wysyła jedno zdarzenie, a nie 50.

### Śledzenie celów

Wywołaj `track()` tam, gdzie odwiedzający osiąga cel: rejestracja, kliknięcie w call to action, zakup. `useTracker()` ma tę samą sygnaturę w każdym z tych pakietów frameworków:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Przekaż wartość, aby sumować ją dla celu, np. przychód: `track("purchase", { value: 49 })`.

Każdy cel pojawia się w sekcji **Sygnały** strony Analytics. Gdy odwiedzający bierze udział w [eksperymencie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md), cel jest też liczony dla ramienia, które otrzymał: nie trzeba nic przekazywać.

- [Testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md)

### Zalogowani użytkownicy

`identify()` informuje Intlayer, który użytkownik odwiedza aplikację, na podstawie JWT, który twoja aplikacja już mu wydaje. Użytkownik liczy się wtedy raz dziennie, nawet na kilku urządzeniach. Możesz też opisać użytkownika, aby porównywać grupy w raportach.

Wskaż, kto podpisuje tokeny, a potem uruchom `npx intlayer config push`. Pomiń ten krok, jeśli masz już ustawione `database.auth.jwt` dla [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md): analytics domyślnie używa tych samych wystawców.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Wywołaj `identify()`, gdy użytkownik się loguje, i `identify(null)`, gdy się wylogowuje:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Twoja biblioteka uwierzytelniania

  const token: string = getToken(); // JWT użytkownika

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Opcjonalnie: co wiesz o użytkowniku
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` zwraca `identify` w pakiecie każdego frameworka. Wywołaj je ponownie, gdy biblioteka uwierzytelniania odnowi token, tak jak robi to efekt powyżej. Przy wygasłym tokenie kolejne zdarzenia są liczone bez użytkownika.

- Serwer Intlayer weryfikuje podpis tokena. Odrzucony token niczego nie blokuje: wizyta jest liczona jako anonimowa.
- `session` przyjmuje dowolny atrybut znany twojej aplikacji, na przykład `plan` lub `company_size`. Żaden nie jest wymagany: pomiń te, których nie masz, nawet tylko dla części użytkowników.
- Zachowywanych jest najwyżej 20 atrybutów, łącznie 2 KB. Nazwa zaczyna się od litery i zawiera litery, cyfry, `_` lub `-`. Wartości to tekst, liczby lub wartości logiczne. Nazwy i wartości mają najwyżej 64 znaki. Pozostałe są ignorowane.
- Serwer zamienia `age` na przedział, na przykład `25-34`, i nie przechowuje dokładnego wieku.
- Wartość `company_size` podana jako liczba też staje się przedziałem, na przykład `11-50`. Podaj `country` jako kod ISO, na przykład `FR`: Studio pokazuje nazwę kraju.
- Atrybuty pojawiają się w widoku odbiorców, w sekcji **Zalogowani użytkownicy**, w sekcji **Porównanie** [lejków](#lejki) oraz w [filtrach](#filtrowanie-odwiedzajacych).
- Dotyczą tylko nowych wizyt. Wcześniejsze statystyki się nie zmieniają.

> Nigdy nie wysyłaj atrybutu, który identyfikuje osobę, na przykład adresu e-mail lub imienia i nazwiska. Wiek i płeć to dane osobowe: poinformuj odwiedzających, że je zbierasz.

### Twój zespół

Wizyty członków projektu mają profil `team`, który raporty pomijają, chyba że go wybierzesz. Są też pomijane w wynikach eksperymentów. Wizyta należy do zespołu w jednym z tych przypadków:

- **To samo urządzenie co w Studio**: członek zespołu otworzył Studio w tej samej sieci i w tej samej przeglądarce w ciągu ostatnich 30 dni.
- **Ten sam e-mail**: JWT przekazany do `identify()` zawiera e-mail członka zespołu, z claimem `email_verified` ustawionym na `true`.

Członek zespołu, który odwiedza witrynę z sieci, w której nigdy nie otworzył Studio, jest liczony jako odwiedzający. Z kolei odwiedzający, który korzysta z tej samej sieci i dokładnie tej samej wersji przeglądarki co członek zespołu, na przykład w tym samym biurze, jest zaliczany do zespołu. Włącz `deviceSignature`, aby ich odróżnić:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Domyślnie: false
  },
};

export default config;
```

SDK porównuje wtedy także rozmiar ekranu, liczbę rdzeni procesora, platformę, punkty dotyku, strefę czasową i języki urządzenia. Raport liczy wtedy także rozmiary ekranów odwiedzających i odróżnia iPady od komputerów Mac.

> Odczyt tych cech to forma fingerprintingu, która w Unii Europejskiej wymaga zgody odwiedzającego. SDK nie odczytuje ich, dopóki opcja `isCookieEnabled` providera Intlayer ma wartość `false`. Ta opcja domyślnie ma wartość `true`: jeśli witryna ma baner zgody, przekazuj `false`, dopóki odwiedzający jej nie wyrazi.

## Witryny w kilku domenach

Aplikacja może udostępniać języki w subdomenach (`fr.example.com`) lub w innych domenach (`example.cn`). Używaj wszędzie tego samego klucza dostępu: wizyty liczą się wtedy w tych samych raportach.

- **Subdomeny** `auth.applicationURL` są zawsze akceptowane.
- **Domeny locale**, ustawione w [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#konfiguracja-routingu-(routing)>), również są akceptowane.
- **Każda inna domena**, na przykład mirror witryny, trafia do `auth.applicationURL`, które przyjmuje listę. Studio i edytor wizualny domyślnie otwierają pierwszy URL. Inny wybierzesz na górnym pasku.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Po zmianie tych domen uruchom `npx intlayer config push`: backend odczytuje je z projektu. Każda domena akceptuje też swoje subdomeny. Wizyty z każdej innej domeny są odrzucane, nawet z Twoim kluczem dostępu.

Aby zobaczyć wizyty jednej domeny, [filtruj raporty](#filtrowanie-odwiedzajacych) według domeny. Domena jest zapisywana tylko dla nowych wizyt.

## Wizyty między subdomenami

Domyślnie odwiedzający, który przechodzi z `example.com` do `app.example.com`, zaczyna nową wizytę. Włącz `crossDomain` w konfiguracji każdej aplikacji, aby zachować ten sam identyfikator wizyty:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Domyślnie: false
  },
};

export default config;
```

SDK zapisuje identyfikator wizyty w cookie `INTLAYER_SESSION`, na najszerszej domenie akceptowanej przez przeglądarkę, więc nie trzeba podawać domeny. Cookie jest usuwane po 30 minutach bez odsłony strony i bez celu. Karty otwarte w witrynie liczą się wtedy jako jedna wizyta.

- Różne domeny (`example.com` i `example.app`) zachowują osobne wizyty.
- Raporty i lejki nadal odczytują jeden projekt naraz.

> To cookie może wymagać zgody odwiedzającego, zwłaszcza w Unii Europejskiej. SDK go nie zapisuje i usuwa je, dopóki opcja `isCookieEnabled` providera Intlayer ma wartość `false`.

## Prywatność & Wydajność

- **Anonimowość z założenia**: sesje są identyfikowane przez rotowany id; backend przechowuje tylko **hash SHA-256** tego id, nigdy sam id ani adres IP.
- **Zalogowani użytkownicy**: z [`identify()`](#zalogowani-uzytkownicy) dane stają się pseudonimowe. Backend przechowuje hash id użytkownika z kluczem, inny w każdym projekcie, oraz atrybuty z `session`. Nigdy nie przechowuje tokena ani adresu e-mail. Wspomnij o tym w polityce prywatności.
- **Urządzenia zespołu**: przechowywane są tylko urządzenia członków, którzy otwierają Studio, jako hashe z kluczem, przez 30 dni. Hash odwiedzającego jest z nimi porównywany, a potem odrzucany.
- **Eksperymenty**: id `INTLAYER_VISITOR` jest wysyłany tylko z wyświetleniami i celami eksperymentów, więc każdy odwiedzający liczy się raz.
- **Wizyty**: aby obliczyć [lejki](#lejki), strony i cele każdej sesji są przechowywane w kolejności przez 91 dni, razem z hashem id sesji, locale i kodem kraju.
- **Lokalizacja**: statystyki dzienne i wizyty zachowują tylko kod kraju. Widok na żywo przez godzinę zachowuje też miasto i współrzędne zaokrąglone do około 1 km. Dane pochodzą z nagłówków geolokalizacji CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Jeśli nie ma w nich współrzędnych, backend wyszukuje IP w lokalnej bazie, a potem je odrzuca (`GEOIP_DISABLED=true` wyłącza to przy self-hostingu).
- **Urządzenia**: statystyki dzienne zachowują typ urządzenia, system operacyjny i przeglądarkę, bez ich wersji. Backend odczytuje je z nagłówka `User-Agent`, którego nie zapisuje. Rozmiar ekranu jest dodawany tylko z `deviceSignature`.
- **URL-e nie zawierają search params** domyślnie, więc query stringi nigdy nie są przechwytywane.
- **Sampling**: `sampleRate` rejestruje tylko część sesji w aplikacjach o dużym ruchu. Cele i ekspozycje eksperymentów są rejestrowane zawsze. Przy wartości poniżej `1` lejek łączący strony i cele nie uwzględnia pominiętych wizyt.
- **Wysyłka wsadowa (batched)**: jedno żądanie mniej więcej co 20 sekund (`flushInterval`) lub wcześniej, gdy w buforze jest 500 zdarzeń. Tylko cel `track()` jest wysyłany od razu.

### Zerowy koszt, gdy nie zainstalowano

Bez zainstalowanego `@intlayer/analytics`, z `analytics.enabled: false` lub bez `auth.clientId` integracja jest usuwana z bundle podczas buildu: bez dodatkowego kodu, bez żądań, bez błędów.

Sesje w edytorze wizualnym Intlayer nigdy nie są liczone.

## Sprawdzanie, czy działa

Nowe zdarzenia pojawiają się w Studio po chwili. Aby przetestować konfigurację bez czekania, użyj jednej z tych opcji:

- **Ze Studio**: dopóki strona **Analytics** nie ma jeszcze danych, wyświetla przycisk, który testuje konfigurację.
- **Ze swojej strony**: otwórz [rozszerzenie Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/chrome_extension.md#testowanie-funkcji-intlayer-twojej-strony), kliknij **Przetestuj funkcje Intlayer**, zaloguj się, a następnie kliknij **Sprawdź analitykę**.

Żadna z nich nie wymaga route'a w Twojej aplikacji. Serwer Intlayer odwiedza Twój `auth.applicationURL` jak zwykły odwiedzający i patrzy, co wysyła SDK. Sprawdza, czy:

1. SDK jest na stronie: `@intlayer/analytics` jest zainstalowany, a `auth.clientId` był ustawiony w czasie buildu.
2. Klucz dostępu istnieje i należy do Twojego projektu.
3. Strona znajduje się w [domenie projektu](#witryny-w-kilku-domenach).

Ta wizyta nie jest liczona w statystykach. Strona musi być publiczna: `localhost` nie da się przetestować.

## Dashboard: Strona Analityki

Gdy projekt zbierze zdarzenia, strona **Analytics** w [Intlayer Studio](https://studio.intlayer.org/analytics) (widoczna w panelu bocznym po wybraniu projektu) pokazuje:

- **Aktywni użytkownicy**: unikalni odwiedzający w wybranym oknie, od widoku na żywo i ostatniej godziny do 3 lat, albo cały okres. Okna dłuższe niż 30 dni pojawiają się, gdy historia jest wystarczająca.
- **Użytkownicy dzisiaj** i **użytkownicy z ostatnich 7 dni**.
- **Odsłony** w wybranym oknie.
- **Wykres zmian** dziennej liczby unikalnych odwiedzających.
- Zakładki z podziałem na **Locale**, **Lokalizację** i **Strony**, które porządkują odbiorców według locale, kraju i strony.
- **Urządzenia**: odwiedzający według typu urządzenia (komputer, telefon, tablet, telewizor), systemu operacyjnego, przeglądarki i rozmiaru ekranu. Rozmiar ekranu wymaga `deviceSignature`. Liczone są tylko nowe wizyty.
- **Sygnały**: jeden wykres na każdy cel wysłany przez `track()`, według dni, z eksperymentami, które go policzyły.
- **Lejki**: odsetek wizyt, które przechodzą z jednego kroku do następnego, według locale i kraju.

Domyślnie liczeni są wszyscy odwiedzający oprócz [twojego zespołu](#twoj-zespoł).

<StudioView page="analytics" />

### Filtrowanie odwiedzających

Odbiorcy, sygnały i lejki mają wspólny filtr: wybór w jednej sekcji obowiązuje też w dwóch pozostałych, a Studio zapamiętuje go dla każdego projektu. Wybierz, których odwiedzających liczyć:

- **Język**: języki twojego projektu. Lejek zostawia wizyty, których pierwszy krok jest w jednym z nich.
- **Domena**: pojawia się, gdy aplikacja jest odwiedzana w kilku domenach. Podobnie jak tożsamość, ten filtr obejmuje najwyżej ostatnie 90 dni.
- **Tożsamość**: wszyscy odwiedzający, [zalogowani użytkownicy](#zalogowani-uzytkownicy) lub anonimowi odwiedzający.
- **Mój zespół**: [twój zespół](#twoj-zespoł) jest domyślnie wykluczony. Uwzględnij go razem z innymi odwiedzającymi albo pokaż tylko swój zespół.
- **Atrybuty**: jedna sekcja na każdy atrybut wysłany przez aplikację do `identify()` w ciągu ostatnich 90 dni, z 50 najczęstszymi wartościami. **Nie podano** wybiera zalogowanych użytkowników bez tego atrybutu. `age` i `company_size` filtruje się między minimum a maksimum.

Kilka wartości jednego atrybutu sumuje się. Kilka atrybutów zawęża wybór: `plan: pro` i `region: Brittany` zostawiają użytkowników, którzy spełniają oba warunki.

Sam język zachowuje wszystkie zakresy, ale przepływ użytkowników obejmuje wtedy najwyżej ostatnie 90 dni. Raport filtrowany według tożsamości lub atrybutu jest obliczany z wizyt, które są przechowywane przez 91 dni:

- Zakresy dłuższe niż 90 dni są niedostępne.
- `/fr/pricing` liczy się jako `/pricing`, a strona przeładowana kilka razy z rzędu liczy się raz, więc odsłon może być mniej niż bez filtra.
- Sygnały nie pokazują eksperymentów, które je zliczyły.

### Lejki

Lejek to uporządkowana lista kroków, na przykład strona główna, cennik, rejestracja, zakup. Otwórz [sekcję Lejki](https://studio.intlayer.org/analytics#funnels), która pokazuje wszystkie Twoje lejki w siatce. Kliknij **Utwórz**, aby dodać kolejny.

- Wyszukaj lejek po nazwie albo po stronie lub celu z jego kroków. W filtrach **Sygnały** i **Strony** zostawiają lejki, które używają wybranych elementów.
- Przeciągnij kartę za uchwyt, aby ułożyć siatkę, albo ustaw fokus na uchwycie i naciśnij klawisze strzałek. Kolejność jest zapisywana w Twojej przeglądarce.
- Kliknij **Powiększ** na karcie, aby zobaczyć szczegóły, albo przełącz na listę, aby wyświetlić każdy lejek na pełną szerokość.

Otwarty lejek przełącza się między widokami **Wyniki** i **Edytuj**. Jego nazwę zmienisz w widoku **Edytuj**. Lejek bez nazwy przyjmuje nazwę pierwszego i ostatniego kroku, na przykład `/pricing → signup`.

W widoku **Edytuj** zbuduj kroki:

- Przeciągnij stronę lub cel między dwa kroki, aby je wstawić, albo kliknij, aby dodać na końcu.
- Upuść na kroku, aby akceptował jedno lub drugie. Przydaje się to przy przetłumaczonych ścieżkach, takich jak `/pricing` lub `/tarifs`.
- Przeciągnij krok, aby zmienić kolejność, albo ustaw focus na jego uchwycie i naciśnij strzałki w górę i w dół.
- Wpisz ścieżkę z `*` w polu wyszukiwania, aby objąć kilka stron, na przykład `/blog/*`.

**Wyniki** rysują lejek: zwęża się wraz z utratą wizyt. Pod każdym krokiem widać, ile wizyt utracono, dokąd przeszły i medianę czasu do następnego kroku. Rozwiń **Porównanie**, aby uszeregować locale, kraje lub atrybuty twoich [zalogowanych użytkowników](#zalogowani-uzytkownicy) i zobaczyć kroki, w których któreś wypada wyraźnie poniżej pozostałych.

Jak liczone są wizyty:

- Jedna wizyta to jedna karta przeglądarki. Odwiedzający mogą otwierać inne strony między dwoma krokami.
- Prefiksy locale są ignorowane: `/fr/pricing` liczy się jako `/pricing`.
- Zakresy to 7, 30 lub 90 dni. Wizyty sprzed wprowadzenia lejków nie są uwzględniane.

Członkowie projektu mogą zapisywać lejki. Reviewerzy mogą zbudować lejek i go przeglądać, ale nie mogą go zapisać.

### Usuwanie danych

Administratorzy projektu mogą usunąć zebrane dane w [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone), na przykład aby pozbyć się wizyt z okresu testów:

- **Usuń dane odbiorców**: odsłony, odwiedzający, lokalizacje i nawigacja. Lejki zaczynają się od zera.
- **Usuń dane sygnałów**: cele wysłane za pomocą `track()`.
- **Usuń dane wyświetleń treści**: ile razy wyświetlono każdą treść.
- **Usuń wyniki wszystkich eksperymentów**: uczestnicy i konwersje testów A/B.
- **Usuń wszystkie dane analityczne**: wszystko powyższe.

Usunięcie obejmuje wszystkie środowiska projektu i nie można go cofnąć. Zapisane lejki, eksperymenty i treści pozostają, a nowe wizyty są nadal rejestrowane.

## Często Zadawane Pytania

<FAQ>

<Question title="Dlaczego Intlayer Analytics nie pokazuje danych na localhost?">

Zdarzenia są zapisywane tylko wtedy, gdy pochodzą z domeny `auth.applicationURL`, jednej z jej subdomen lub [innej domeny projektu](#witryny-w-kilku-domenach). Intlayer ignoruje zdarzenia z `localhost`, z preview deploymentów na innej domenie oraz żądania bez nagłówka `Origin`. Dla domeny stagingowej utwórz środowisko i wyślij jego URL poleceniem `npx intlayer config push --env staging`. Aby sprawdzić publiczną stronę, użyj testu instalacji w Studio lub w rozszerzeniu przeglądarki Intlayer.

</Question>

<Question title="Jak sprawdzić, w jakich językach użytkownicy przeglądają moją aplikację React lub Next.js?">

Zainstaluj `@intlayer/analytics`, ustaw `auth.clientId` i pozostaw zamontowany `IntlayerProvider`. Każde wyświetlenie strony zapisuje locale, w którym aplikacja ją serwowała: przy pierwszym załadowaniu, zmianie trasy i przełączeniu języka. Otwórz stronę Analytics w Intlayer Studio, a następnie zakładkę **Locales**, aby zobaczyć ranking odbiorców według języka. **Location** to osobna zakładka, więc możesz porównać serwowany język z krajem odwiedzającego.

</Question>

<Question title="Czy mogę śledzić, które tłumaczenia wyświetlają się użytkownikom, bez dodawania kodu zdarzeń?">

Tak. Gdy `useIntlayer` rozwiązuje treść do wyświetlenia, interpreter wysyła zdarzenie `content_exposure` z kluczem słownika, ścieżką klucza i locale. Dodaje wariant, gdy treść należy do eksperymentu. Każdy węzeł liczy się raz na wyświetlenie strony, więc ponowne renderowanie nie zawyża liczb. Wywołania `track()` piszesz tylko dla celów takich jak rejestracja lub zakup.

</Question>

</FAQ>

## Przydatne linki

- [Słowniki dynamiczne – Kolekcje & Warianty (Dynamic Dictionaries)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Odwołanie konfiguracyjne (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)
- [Poradnik hostingu samodzielnego (Self-Hosting Guide)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

---
createdAt: 2026-07-08
updatedAt: 2026-12-20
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
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` zastępuje `useConversion()` i `useExperiment()`: eksperymenty pochodzą z flag, cele są przypisywane automatycznie"
  - version: 10.0.0
    date: 2026-12-13
    changes: "Eksporty Analytics przeniesione do punktu wejścia `/analytics` (np. `react-intlayer/analytics`) i usunięte z głównego modułu pakietu"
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

Zdarzenia są zbierane w pamięci i wysyłane jako **jedno żądanie wsadowe (batch request) w przybliżeniu co 20 sekund**, nigdy po każdym wciśnięciu klawisza czy renderowaniu, więc analityka nigdy nie wpływa na czas pierwszego wyrenderowania ani nie dodaje żądań dla każdej interakcji.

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

Klient waży **około 3,5 KB po gzip**, jest ładowany lazy z twojego własnego bundla i wysyła **jedno zbiorcze żądanie co ~20 sekund**. Google Analytics ładuje `gtag.js` z zewnętrznej domeny: około 150 KB po kompresji, 450 KB JavaScriptu do sparsowania (pomiar z grudnia 2026).

</Accordion>
<Accordion header="Platforma all-in-one">

Treści, tłumaczenia, warianty, testy A/B, konwersje i analityka są w **jednym dashboardzie i jednym API**. Google Analytics nie ma testów A/B od zamknięcia Google Optimize we wrześniu 2023, więc potrzebujesz drugiego narzędzia i kodu, który je połączy.

</Accordion>
<Accordion header="Stworzone dla aplikacji wielojęzycznych">

Intlayer zapisuje **locale, które twoja aplikacja faktycznie wyświetliła**, a wymiar Język w Google Analytics odzwierciedla ustawienie przeglądarki. Locale i kraj to osobne raporty, bo nie wszyscy francuskojęzyczni mieszkają we Francji. Każda ekspozycja podaje klucz słownika, locale i wyświetlony wariant, więc widzisz, które tłumaczenie działa.

</Accordion>
<Accordion header="Prywatność">

**Bez cookies**, podczas gdy Google Analytics ustawia cookies `_ga` ważne dwa lata. ID sesji jest osobne dla każdej karty i rotowane; backend przechowuje tylko jego hash SHA-256, nigdy adresu IP, i lokalizuje odwiedzających tylko na poziomie kraju. Nic nie trafia do Google, a backend możesz [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md), aby trzymać dane na własnej infrastrukturze. Rollouty flag i eksperymenty dodają jeden anonimowy cookie, `INTLAYER_VISITOR`, który utrzymuje odwiedzającego w tym samym ramieniu.

</Accordion>
<Accordion header="Plug and play">

Bez tagu script, bez tag managera, bez kodu zdarzeń. Zainstaluj `@intlayer/analytics`: provider Intlayer, który już montujesz, zapisuje odsłony, zmiany locale i ekspozycje treści, korzystając z twojej istniejącej konfiguracji `editor`.

</Accordion>
<Accordion header="Długa historia">

Dzienne sumy odsłon, ekspozycji treści i konwersji **nigdy nie wygasają**, więc możesz porównywać rok do roku. Aktywni użytkownicy obejmują ostatnie 400 dni. W standardowych usługach Google Analytics 4 dane na poziomie zdarzeń używane w eksploracjach są przechowywane maksymalnie 14 miesięcy.

</Accordion>
<Accordion header="Agenci AI">

Z kluczem dostępu [serwer MCP Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md) daje twojemu agentowi AI zarówno analitykę, jak i słowniki. Agent może znaleźć locale, które radzi sobie najgorzej, przepisać jego tłumaczenie lub call to action, a potem odczytać wyniki testu A/B.

</Accordion>
</AccordionGroup>

## Instalacja

`@intlayer/analytics` jest **opcjonalną zależnością** każdego pakietu frameworka (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), więc większość projektów już go ma. Zainstaluj go jawnie, jeśli Twoja konfiguracja pomija zależności opcjonalne (`npm install --no-optional`, …):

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

Instalacja pakietu to wszystko, czego potrzeba, aby włączyć analitykę: `analytics.enabled` domyślnie wynosi `true`, a `@intlayer/config` ustawia je na `false`, gdy pakietu nie da się znaleźć w projekcie. Jeśli nie ją zainstalujesz, każdy punkt integracyjny sprowadza się do pustej operacji (no-op), zobacz [Zerowy koszt, gdy nie zainstalowano](#zerowy-koszt-gdy-nie-zainstalowano) poniżej.

## Konfiguracja

Analityka nie wymaga żadnej konfiguracji, aby ruszyć: jest **włączona domyślnie** i **wykorzystuje istniejący blok konfiguracji `editor`** jako endpoint i klucz projektu.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: "your-client-id", // Wykorzystywane również jako klucz projektu analityki
    clientSecret: "your-client-secret",
  },
  studio: {
    backendURL: "https://back.intlayer.org", // Wykorzystywane również jako punkt końcowy przyswajania analityki
  },
};

export default config;
```

- `studio.backendURL`: podstawowy URL, do którego przesyłane są zdarzenia analityki (`POST {backendURL}/api/analytics/events`).
- `auth.clientId`: publiczny klucz projektu przypisany do każdego przetworzonego zdarzenia. Służy również jako **przełącznik aktywacji**: analityka pozostaje całkowicie wyłączona (oraz usunięta podczas tree-shakingu, patrz niżej), dopóki `clientId` nie zostanie skonfigurowany.

Jeśli hostujesz sam Intlayer (self-host), analityka automatycznie wskazuje na twoją własną instancję, jako że współdzieli parametr `studio.backendURL`.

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

Odinstalowanie `@intlayer/analytics` daje ten sam efekt co `enabled: false`. Pełną listę pól znajdziesz w [dokumentacji konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#analytics-configuration).

- [Dokumentacja konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#analytics-configuration)

## Użycie

### Automatyczne śledzenie na poziomie providera

Brak konieczności modyfikowania kodu. Po zainstalowaniu pakietu `@intlayer/analytics` oraz po skonfigurowaniu `auth.clientId`, `IntlayerProvider` będzie automatycznie:

- inicjalizować klienta analityki po zamontowaniu (mount),
- rejestrować `page_view` po pierwszym załadowaniu,
- rejestrować `page_view` za każdą zmianą lokalizacji,
- uruchamiać cykl „wypychania” (flush) zdarzeń po około 20 sekundach oraz natychmiast, gdy zakładka zostanie zamknięta (za pośrednictwem `navigator.sendBeacon`, z trybem zapasowym (fallback) do `fetch(..., { keepalive: true })`).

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
      import type { Snippet } from "svelte";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      $effect(() => {
        setupIntlayer(data.locale);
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

Za każdym razem, gdy `useIntlayer` rozwiąże jakiś fragment treści do wyświetlenia, interpreter raportuje zdarzenie typu `content_exposure` dla odpowiedniego elementu tj. zbiór `dictionaryKey` + lokalizacja (locale) + precyzyjna ścieżka klucza (key path), ponownie, nie ma potrzeby zmieniania kodu. Powielone zdarzenia tego samego węzła pojawiające się w cyklu wypychania zostają zgrupowane do 1 zapytania razem z właściwością `count`, dzięki czemu lista z renderowaniem wykonywanym po 50 razy nie wypycha 50 razy osobnego zapytania.

### Śledzenie celów

Wywołaj `track()` tam, gdzie odwiedzający osiąga cel: rejestracja, kliknięcie w call to action, zakup. `useTracker()` jest eksportowany przez każdy pakiet frameworka, z tą samą sygnaturą:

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

## Prywatność & Wydajność

- **Z założenia anonimowe (Anonymous by design)**: sesje definiowane są losowymi unikalnymi indentyfikatorami (rotating ids), i backend nie przetwarza danych tak mocno, by przetrzymywać oryginał i nigdy IP urządzenia; pozostawia jedynie odcienie, zjawisko **SHA-256 hash**.
- **Eksperymenty**: id `INTLAYER_VISITOR` jest wysyłany tylko z wyświetleniami i celami eksperymentów, więc każdy odwiedzający liczy się raz.
- **Dokładność pozycjonowania ogólna (coarse)**: pozostaje do dyspozycji jedynie unikalny fragment kraju.
- **Odnośniki odrzucają query string (search params)** z definicji.
- **Losowanie pul (Sampling)**: opcja `sampleRate` umożliwia selekcjonowanie wyświetlanej treści.
- **Zbiorcze transakcje (Batched)**: 1 transakcja średnio na 20 sec (`flushInterval`), w skrajnych momentach częściej, np. by wyzerować zapętlające procesy, jeżeli dojdzie do uzupełniania bufru (`maxBufferSize`).

### Zerowy koszt, gdy nie zainstalowano

Bez zainstalowanego `@intlayer/analytics`, z `analytics.enabled: false` lub bez `auth.clientId` integracja jest usuwana z bundle podczas buildu: bez dodatkowego kodu, bez żądań, bez błędów.

Sesje w edytorze wizualnym Intlayer nigdy nie są liczone.

## Dashboard: Strona Analityki

Jak tylko system zdobędzie niezbędne detale na start z Twojego portalu (podpiętego pod projekt), sekcja **Analytics** (pod panelem) ukaże widok:

- Ilość użytkowników „Aktywnych”.
- Sumę w danym przedziale do ok 7 dni.
- Widok wyświetleń z perspektywy danej grupy stron (Page views).
- Pełen zakres podziału z punktu widzenia specyficznych preferencji odwiedzającego – w oparciu o sekcje państw z dodatkiem preferowanych ustawień językowych na zakładce podziału.
- **Sygnały**: każdy cel wysłany przez `track()`, dziennie, oraz eksperymenty, które go policzyły.

## Przydatne linki

- [Słowniki dynamiczne – Kolekcje & Warianty (Dynamic Dictionaries)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Odwołanie konfiguracyjne (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)
- [Poradnik hostingu samodzielnego (Self-Hosting Guide)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

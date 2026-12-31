---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "Testy A/B: eksperymenty na treści z feature flagami"
description: "Uruchamiaj testy A/B treści z Intlayer: zadeklaruj eksperyment w intlayer.config.ts i serwuj osobny wariant słownika dla każdego ramienia w React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit lub vanilla JS, bez migotania i niezgodności hydratacji."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` reguły domyślnie przyjmuje klucz jej eksperymentu; wyniki liczą każdego odwiedzającego raz"
author: aymericzip
---

# Testy A/B z Intlayer

W Intlayer eksperyment to reguła [feature flagi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md): flaga dzieli odwiedzających na ramiona, a każde ramię może serwować własny wariant słownika. Komponenty nadal odczytują treść jak zwykle.

> Testy A/B są w wersji preview: ich API może się jeszcze zmienić.

## Spis treści

<TOC />

## Jak to działa

<AccordionGroup>
<Accordion header="Przypisanie w przeglądarce, bez requestu">

Każdy odwiedzający dostaje anonimowe id, zapisane w cookie `INTLAYER_VISITOR`. Ramię jest obliczane z tego id i nazwy eksperymentu: bez wywołania serwera, bez zapisywania danych dla każdego eksperymentu i z tym samym ramieniem przy każdej wizycie. Analytics wysyła ten id razem z wyświetleniami i celami, więc każdy odwiedzający liczy się raz. Backend przechowuje tylko jego hash SHA-256.

</Accordion>
<Accordion header="Typowane i przetłumaczone">

Ramiona to wartości typowanej flagi, więc literówka w ramieniu powoduje błąd sprawdzania typów w kodzie, a walidacja konfiguracji zgłasza wartość reguły, której brakuje w `values`. Każde ramię może być wariantem słownika, przetłumaczonym na wszystkie locale jak reszta treści.

</Accordion>
<Accordion header="Bez kosztów, gdy nieużywane">

Projekt bez eksperymentów nie dołącza tego kodu do bundla. Jeden eksperyment dodaje około 2 KB gzip.

</Accordion>
</AccordionGroup>

## Konfiguracja

<Steps>
<Step number={1} title="Zadeklaruj eksperyment">

Zadeklaruj flagę typu string, której wartościami są ramiona, a potem eksperyment na tej fladze. `dictionaries` i `database` zawierają słowniki i tabele, których wariant podąża za flagą.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... inne ustawienia konfiguracji
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // słowniki, które podążają za flagą
      database: ["blog"], // tabele bazy danych, które podążają za flagą
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

Pierwsze ramię to kontrola. Bez `weight` ramiona dzielą odwiedzających po równo.

Wyniki są zapisywane pod kluczem eksperymentu (`cta-copy`). Ustaw `experiment` w regule, aby użyć innej nazwy, na przykład by ten sam podział obejmował kilka flag.

</Step>
<Step number={2} title="Napisz jeden wariant na ramię">

Wpis domyślny obsługuje ramię `"default"`. Każde inne ramię odczytuje wariant nazwany tak jak jego wartość.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      pl: "Rozpocznij darmowy okres próbny",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      pl: "Zostały tylko 3 miejsca, zacznij teraz",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Sposób deklarowania wariantów opisują [Warianty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md).

Tabele wymienione w `database` działają tak samo: `db.<table>.get()` i `list()` zwracają wariant rekordu nazwany tak jak ramię albo rekord bazowy dla `"default"`. `variant` przekazany w wywołaniu zawsze ma pierwszeństwo.

</Step>
<Step number={3} title="Odczytaj treść">

W komponentach nic się nie zmienia: każdy odwiedzający dostaje wariant swojego ramienia.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

To samo dotyczy wszystkich pakietów frameworków, w tym Next.js, Solid, Preact, Angular, Lit i vanilla JS.

</Step>
</Steps>

## Testowanie kodu zamiast treści

Gdy ramiona zmieniają zachowanie, a nie tekst, pomiń `dictionaries` i odczytaj flagę:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Przykłady dla każdego frameworka znajdziesz w sekcji [Odczytywanie flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md#odczytywanie-flag).

## Wybór uczestników

| Pole         | Efekt                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------- |
| `allocation` | Procent odwiedzających, którzy biorą udział (domyślnie 100). Pozostali dostają wartość środowiska.            |
| `arms`       | Porównywane wartości, każda z opcjonalnym `weight`. `[{ weight: 1 }, { weight: 3 }]` dzieli ruch 25 % / 75 %. |
| `when`       | Ogranicza eksperyment do wybranych `locales`, `countries`, `urlPatterns` lub `devices`.                       |

Te pola należą do reguły typu `experiment` w `rules` eksperymentu:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % odwiedzających mobilnych we Francji
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Reguły działają po kolei: wcześniejsza reguła `target` lub `rollout` wyłącza swoich odwiedzających z testu. Wszystkie reguły opisuje sekcja [Targetowanie i eksperymenty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md#targetowanie-i-eksperymenty).

## Sprawdzanie każdego ramienia

Wymuś ramię przez URL. Pozostaje wymuszone do końca wizyty:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Kilka flag oddziel przecinkiem: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

[Rozszerzenie przeglądarki Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/chrome_extension.md#testy-a/b) wyświetla ramiona Twoich eksperymentów i wymusza wybrane jednym kliknięciem.

## Mierzenie wyników

Z [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md) każde wyświetlenie strony zapisuje ramię pokazane odwiedzającemu. Wywołaj `track()` tam, gdzie odwiedzający osiąga cel:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Wyniki liczą odwiedzających, a nie odsłony: odwiedzający, który ogląda pięć stron lub klika dwa razy, liczy się raz. Cel liczy się dla każdego eksperymentu, do którego odwiedzający wszedł przed jego osiągnięciem, na dowolnej stronie. Wymuszone ramiona i odwiedzający spoza eksperymentu są pomijani. Wyniki pojawiają się na stronie eksperymentu w dashboardzie.

<StudioView page="experiments" />

Aby użyć innego narzędzia analitycznego, odczytaj ramię przez `getFlagDecision` i wyślij je ze swoimi zdarzeniami:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Odwiedzający spoza eksperymentu nie ma pola `experiment`, a wymuszone ramię ma `isForced: true`: pomiń oba przypadki w wynikach.

## Zmiana trwającego eksperymentu

Odwiedzający zachowuje swoje ramię, dopóki eksperyment zachowuje nazwę, ramiona i ich wagi.

- **Zwiększenie `allocation`** zachowuje odwiedzających, którzy są już w eksperymencie, i dodaje nowych.
- **Zmiana wag** przenosi część odwiedzających do innego ramienia.
- **Zmiana nazwy `experiment`** losuje wszystkie ramiona od nowa: rób to tylko, żeby zacząć od zera.
- **Dwie flagi z tą samą nazwą `experiment`** i tymi samymi ramionami umieszczają odwiedzającego w tym samym ramieniu obu. Użyj tego, aby przetestować zmianę obejmującą kilka flag.

Eksperymenty zadeklarowane w `intlayer.config.ts` zmieniają się z rebuildem. Eksperymenty uruchomione z dashboardu trafiają do aplikacji przez [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) bez rebuilda, a następny `intlayer build` z kluczem dostępu je uwzględnia.

Aby zacząć liczyć od zera, administrator projektu może kliknąć **Usuń dane** na dole karty **Konfiguracja**. Usuwa to uczestników i konwersje w każdym środowisku, w którym używany jest klucz eksperymentu. Tej operacji nie można cofnąć.

## Kończenie eksperymentu

1. Ustaw `default` flagi na zwycięską wartość (wartość ustawiona w Studio lub `flags.json` ją nadpisuje: zaktualizuj ją także tam). Dostają ją wszyscy odwiedzający spoza testu.
2. Usuń eksperyment z `experiments`. Teraz zwycięzcę dostają wszyscy odwiedzający.
3. Po wdrożeniu przenieś zwycięską treść do domyślnego wpisu słownika, usuń pozostałe warianty, a potem flagę.

## Renderowanie po stronie serwera

Serwer nie zna jeszcze odwiedzającego. Renderuje wartość środowiska, przeglądarka wykonuje hydratację z tym samym wynikiem, a ramię odwiedzającego zaczyna obowiązywać zaraz po niej. Aplikacja single-page pokazuje właściwe ramię od pierwszego renderu.

Aby odczytać ramię odwiedzającego na serwerze (`getFlag`, server components), wskaż Intlayer, kto wysłał request. Client components nadal renderują wartość środowiska aż do hydratacji. Zobacz [Renderowanie po stronie serwera](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md#renderowanie-po-stronie-serwera).

## FAQ

<FAQ>

<Question title="Czy odwiedzający widzi kontrolę przed swoim ramieniem?">

W aplikacji single-page nie: ramię jest znane przed pierwszym renderem. Przy renderowaniu po stronie serwera client components renderują wartość środowiska aż do hydratacji. Odczyty po stronie serwera dostają ramię odwiedzającego, gdy podasz go przez `setFlagContextResolver`.

</Question>
<Question title="Co się dzieje po wyczyszczeniu cookies?">

Odwiedzający dostaje nowe id, więc może trafić do innego ramienia. To samo dotyczy różnych przeglądarek i urządzeń.

</Question>
<Question title="Czy mogę prowadzić kilka eksperymentów jednocześnie?">

Tak. Każdy eksperyment dzieli odwiedzających niezależnie, więc ramię w jednym eksperymencie nic nie mówi o ramieniu w innym.

</Question>
<Question title="Czy mogę uruchomić lub zatrzymać eksperyment z Studio?">

Tak, na stronie **Testy A/B** w dashboardzie. Aplikacja dostaje zmianę przez [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) (`intlayer live`), bez rebuilda. Eksperyment z dashboardu jest stosowany przed regułami z `intlayer.config.ts`. Bez `intlayer live` zmianę zastosuje następny `intlayer build` z kluczem dostępu.

</Question>
<Question title="Czy celem może być strona zamiast kliknięcia?">

Tak. W dashboardzie wybierz cel typu **page** i podaj jego ścieżkę, na przykład `/thank-you` lub `/checkout/*`. Każde wyświetlenie pasującej strony liczy się dla ramienia odwiedzającego, bez wywołania `track()`.

</Question>
<Question title="Jak zmierzyć cel?">

Wywołaj `track("goal")` z `useTracker()`. Intlayer liczy go dla ramienia każdego trwającego eksperymentu, w którym bierze udział odwiedzający. Zobacz [Śledzenie celów](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md#sledzenie-celow).

</Question>

</FAQ>

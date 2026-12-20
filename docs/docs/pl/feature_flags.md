---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flagi: typowane flagi przełączane z Studio, bez rebuildu"
description: "Deklaruj boolean i typowane string feature flagi w intlayer.config.ts, odczytuj je przez useFlag w React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit lub vanilla JS i przełączaj z Intlayer Studio bez rebuildu."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` reguły domyślnie przyjmuje klucz jej eksperymentu; `intlayer build` z kluczem dostępu uwzględnia wartości i reguły z CMS"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Dodano `experiments`: reguły targetowania, stopniowe rollouty i testy A/B na fladze oraz słowniki i tabele, których wariant za nią podąża"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Dodano useFlag dla Next.js, Vue, Svelte, Solid, Preact, Angular, Lit i vanilla JS; wartości zapisywane w module JS; flags.json zawiera tylko ustawione przez Ciebie wartości"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Początkowa historia"
author: aymericzip
---

# Feature flagi Intlayer

Feature flagi pozwalają włączać i wyłączać funkcję albo wybierać wariant bez zmiany kodu. Każdą flagę deklarujesz w `intlayer.config.ts`, odczytujesz przez `useFlag` i przełączasz z [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md). Działające aplikacje otrzymują nową wartość w ciągu kilku sekund dzięki [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md).

> Feature flagi są w wersji zapoznawczej: ich API może się jeszcze zmienić.

## Spis treści

<TOC />

## Dlaczego warto używać feature flag Intlayer?

<AccordionGroup>
<Accordion header="Typowane na podstawie konfiguracji">

Flaga boolean zwraca `boolean`. Flaga string zwraca unię zadeklarowanych wartości, więc `useFlag("pricing-layout")` ma typ `"grid" | "list"`. Literówka w kluczu lub wartości powoduje błąd w czasie kompilacji.

</Accordion>
<Accordion header="Przełączane bez rebuildu">

Zmień wartość w Studio, a każda aplikacja uruchomiona z `intlayer live` zastosuje ją w ciągu kilku sekund. Użyj tego, aby stopniowo wdrażać funkcję lub wyłączyć zepsutą na produkcji.

</Accordion>
<Accordion header="Działają bez Studio">

Wartości znajdują się w pliku JSON w Twoim projekcie. Bez klucza dostępu edytuj ten plik, a aplikacja go odczyta. Studio dodaje tylko zdalną edycję i aktualizacje na żywo.

</Accordion>
</AccordionGroup>

## Konfiguracja

<Steps>
<Step number={1} title="Zadeklaruj flagi">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Zrestartuj serwer deweloperski albo uruchom `npx intlayer build`. Intlayer generuje typy flag i tworzy pusty `.intlayer/flag/flags.json`, w którym możesz lokalnie nadpisać wartość.

</Step>
<Step number={2} title="Odczytaj flagę">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Wywołaj `useFlag` w kontekście wstrzykiwania: w inicjalizatorze pola lub konstruktorze.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

W island użyj `useFlag` jego frameworka.

  </Tab>
</Tabs>

Komponenty używające `useFlag` renderują się ponownie, gdy wartość się zmieni.

</Step>
<Step number={3} title="Wyślij flagi do Studio">

Utwórz klucz dostępu w [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (nowe klucze domyślnie mogą odczytywać i zapisywać flagi), dodaj go do `.env`, a następnie wyślij konfigurację:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Flagi pojawią się na stronie **Feature flags** w Studio wraz z wartością domyślną. Każde środowisko Studio ma własne wartości.

</Step>
<Step number={4} title="Stosuj zmiany na żywo">

Włącz Live Content, a następnie uruchom aplikację obok `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Przełącz flagę w Studio: strona zaktualizuje się bez przeładowania.

`intlayer live 3000:4143` serwuje Twoją aplikację na porcie `3000` oraz trasy live pod `/_intlayer`. Zobacz [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) dla Next.js i innych serwerów.

</Step>
</Steps>

## Deklarowanie flag

Każdy klucz `flags` jest flagą. Klucze składają się z liter, cyfr, `.`, `_` i `-`, do 100 znaków.

| Pole          | Typ                     | Opis                                                                                             |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| `type`        | `"boolean" \| "string"` | Wymagane.                                                                                        |
| `values`      | `string[]`              | Wymagane dla flagi `string`: wartości, które może przyjmować, co najmniej jedna, bez duplikatów. |
| `default`     | `boolean \| string`     | Wartość używana, dopóki ktoś jej nie zmieni. Domyślnie `false` lub pierwsza z `values`.          |
| `description` | `string`                | Wyświetlany w Studio.                                                                            |

Flaga string przyjmuje tylko zadeklarowane wartości: dowolny tekst nie jest obsługiwany, więc każda wartość obsługiwana przez Twój kod jest znana z góry.

## Odczytywanie flag

Poza komponentem (server components, loadery, middleware, trasy API, strony Astro, skrypty Node) odczytaj bieżącą wartość przez `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Każdy pakiet frameworka reeksportuje `getFlag`, `getFlags` i `subscribeFlags`. `subscribeFlags` wywołuje Cię przy każdej zmianie.

## Targetowanie i eksperymenty

Domyślnie każdy odwiedzający dostaje wartość środowiska. `experiments` serwują niektórym odwiedzającym inną wartość i mogą wybierać treść, która podąża za flagą. Flaga deklaruje tylko swoje wartości: cała reszta znajduje się w jej eksperymentach.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Wszyscy odwiedzający francuskojęzyczni
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Potem 10 % odwiedzających mobilnych
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % odwiedzających bierze udział
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Pole           | Opis                                                                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `flag`         | Wymagane. Klucz flagi, którą obsługuje eksperyment.                                                              |
| `rules`        | Reguły decydujące, który odwiedzający dostaje którą wartość.                                                     |
| `dictionaries` | Słowniki, których wariant podąża za flagą. Zobacz [Flagi, które wybierają treść](#flagi,-ktore-wybieraja-tresc). |
| `database`     | Tabele bazy danych, których wariant podąża za flagą.                                                             |
| `description`  | Cel eksperymentu.                                                                                                |

Intlayer czyta reguły po kolei, najpierw te z pierwszego eksperymentu flagi, potem z następnego. Decyduje pierwsza pasująca reguła, a odwiedzający, do którego nie pasuje żadna, dostaje wartość środowiska.

| Reguła       | Dotyczy                                                                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | Wszystkich odwiedzających pasujących do `when`.                                                                                                    |
| `rollout`    | `percentage` % odwiedzających pasujących do `when`. Zwiększenie procentu zachowuje odwiedzających już objętych regułą.                             |
| `experiment` | `allocation` % odwiedzających pasujących do `when` (domyślnie wszystkich), podzielonych między `arms` według `weight`. Pierwsze ramię to kontrola. |

`when` zawęża regułę do grupy odbiorców. Wszystkie ustawione pola muszą pasować:

| Pole          | Pasuje do                                                     |
| ------------- | ------------------------------------------------------------- |
| `locales`     | Locale odwiedzającego. `"fr"` pasuje też do `"fr-CA"`.        |
| `countries`   | Kraj odwiedzającego (kod ISO), jeśli podaje go Twój serwer.   |
| `urlPatterns` | Pathname strony. `*` pasuje do dowolnych znaków: `"/blog/*"`. |
| `devices`     | `"mobile"`, `"tablet"` lub `"desktop"`.                       |

Odwiedzający zachowuje tę samą wartość przy każdej wizycie. Intlayer zapisuje anonimowe id w cookie `INTLAYER_VISITOR` i wylicza z niego wartość: bez requestu i bez zapisywania danych dla każdej flagi. Rollouty i eksperymenty potrzebują tego id, więc odczyt bez odwiedzającego (build, skrypt) stosuje tylko reguły `target`.

Aby sprawdzić wartość, wymuś ją przez URL. Pozostaje wymuszona do końca wizyty:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` i `getFlag` zwracają wartość pokazaną odwiedzającemu. `getFlagDecision` mówi też, która reguła lub który eksperyment ją wybrał:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Test A/B krok po kroku, od deklaracji do wyników, opisują [Testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md).

> Reguły ustawione w Studio działają przed regułami z `intlayer.config.ts`. Trafiają do aplikacji przez `intlayer live` albo z następnym `intlayer build`, który ma klucz dostępu.

## Flagi, które wybierają treść

Eksperyment może sprawić, że słownik podąża za jego flagą. Komponenty odczytują słownik jak zwykle: nigdy nie odczytują flagi.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      pl: "Zostały tylko 3 miejsca",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // wariant ramienia odwiedzającego
```

- Flaga typu string serwuje wariant nazwany tak jak jej wartość. `"default"` serwuje wpis domyślny, więc flaga wybierająca treść musi deklarować `"default"` wśród swoich `values`.
- Flaga typu boolean serwuje wariant nazwany tak jak flaga przy `true`, a wpis domyślny przy `false`.
- Jeśli słownik nie deklaruje wariantu, używany jest wariant providera, a potem wpis domyślny.
- Wariant przekazany w wywołaniu (`useIntlayer("cta", { variant: "urgent" })`) zawsze ma pierwszeństwo.
- Słownik może podążać tylko za jedną flagą.
- `intlayer build` ostrzega, gdy słownikowi brakuje wariantu dla wartości jego flagi: odwiedzający z tą wartością zobaczyliby domyślny wpis.

### Renderowanie po stronie serwera

Serwer nie zna jeszcze odwiedzającego: renderuje wartość, którą dostaje odwiedzający bez id, a przeglądarka wykonuje hydratację z tym samym wynikiem. Wartość odwiedzającego zaczyna obowiązywać zaraz po hydratacji. Aplikacja single-page pokazuje ją od pierwszego renderu.

Aby renderować wartość odwiedzającego na serwerze, wskaż Intlayer, kto wysłał request:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Aplikacja płaci za te funkcje tylko wtedy, gdy ich używa: projekt bez `experiments` nie dołącza tego kodu do bundla.

## Skąd pochodzą wartości

Intlayer wybiera pierwszą poprawną wartość w tej kolejności:

1. Wartość z Studio dla środowiska, gdy `intlayer live` działa z kluczem dostępu, albo pobrana przez `intlayer build` z kluczem dostępu.
2. `.intlayer/flag/flags.json`, który możesz edytować ręcznie.
3. `default` z deklaracji.

`flags.json` zawiera tylko ustawione przez Ciebie wartości. Intlayer nigdy nie zapisuje w nim wartości, więc `default` zmieniony w `intlayer.config.ts` dotyczy każdej flagi, której plik nie ustawia. Usuń klucz z pliku, aby wrócić do wartości domyślnej:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Bez klucza dostępu `intlayer build` czyta tylko plik i wartości domyślne. Z kluczem pobiera też wartości i reguły ustawione w Studio i zapisuje je w buildzie, nigdy w `flags.json`. Wartość niezgodna z deklaracją (literówka w JSON, usunięta wartość string) jest pomijana z ostrzeżeniem w terminalu i obowiązuje wartość domyślna. Sam plik pozostaje taki, jak go napisano.

Zacommituj `flags.json`, jeśli zespół ma współdzielić te same wartości lokalne, albo zignoruj go, aby każdy deweloper miał własne. `npx intlayer build --clean` go zachowuje.

## Na produkcji

W czasie builda Intlayer zapisuje wartości w `.intlayer/main/flags.mjs`, zwykłym module JavaScript dołączonym do Twojej aplikacji. `flags.json` nigdy nie jest importowany, a wdrożona aplikacja nie potrzebuje folderu `.intlayer`.

> Zachowaj `.intlayer` nietknięty do czasu zbudowania aplikacji: bundler rozwiązuje flagi przez niego. Nie usuwaj go ani nie wykluczaj z kontekstu builda (`.dockerignore`, cache CI) między `intlayer build` a buildem aplikacji.

Zbundlowana aplikacja zachowuje wartości swojego builda. Aby przełączać flagi bez rebuildu, uruchom ją z `intlayer live` i włączonym Live Content ([krok 4](#konfiguracja)):

- **Przeglądarki** nasłuchują `intlayer live` i aktualizują otwarte strony.
- **Twój serwer** (renderowanie na serwerze, trasy API) odświeża wartości w tle, najwyżej raz na sekundę.
- **Zwykły serwer Node** (bez bundlera) odczytuje wartości wygenerowane w `.intlayer/main`: wdróż ten folder razem z nim.

W trybie proxy (`intlayer live 3000:4143`) Twoja aplikacja i Live Content współdzielą jeden port: nie potrzeba subdomeny ani dodatkowej trasy. Zobacz [Wdrażanie Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md#wdrazanie-live-content).

## Przełączanie flag z Studio

Strona **Feature flags** w Studio wyświetla flagi wybranego środowiska. Zmień środowisko na górnym pasku.

- Przełącznik zmienia flagę boolean, lista zmienia flagę string.
- Zmiana na produkcji najpierw prosi o potwierdzenie.
- **Przywróć domyślną** pojawia się, gdy wartość różni się od domyślnej.
- Flaga usunięta z `intlayer.config.ts` trafia do **Już niezadeklarowane**. Aplikacja ją ignoruje. Usuń ją, gdy żaden branch już jej nie używa.

Administratorzy i członkowie projektu mogą przełączać flagi. Recenzenci mogą je tylko przeglądać.

## FAQ

<FAQ>

<Question title="Czy potrzebuję Intlayer Studio?">

Nie. Bez klucza dostępu edytuj `.intlayer/flag/flags.json`, a aplikacja go odczyta. Przy włączonym Live Content i uruchomionym `npx intlayer live` edycja pliku aktualizuje także otwarte strony.

</Question>
<Question title="Czy mogę targetować użytkownika, locale lub procent odwiedzających?">

Tak, dzięki `experiments`: locale, kraj, URL, urządzenie, procent odwiedzających albo test A/B. Zobacz [Targetowanie i eksperymenty](#targetowanie-i-eksperymenty). Test A/B możesz też uruchomić z Studio: zobacz [Testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md).

</Question>
<Question title="Czy zmiana flagi dotyczy już wdrożonej aplikacji?">

Tak, jeśli aplikacja działa z `intlayer live` i Live Content jest włączony: otwarte strony i renderowanie na serwerze podążają za zmianą. Aplikacja uruchomiona bez niego zachowuje wartości swojego builda do następnego builda. Zobacz [Na produkcji](#na-produkcji).

</Question>
<Question title="Czy flagi powiększają mój bundle?">

Prawie wcale. Wartości to mały obiekt zapisany w wygenerowanym module. Połączenie live otwiera się tylko wtedy, gdy komponent odczytuje flagę i Live Content jest włączony.

</Question>
<Question title="Co dzieje się przy renderowaniu na serwerze?">

Komponenty renderują się bez niezgodności hydratacji. W Next.js serwer renderuje wartości live i wysyła je razem z HTML. W innych frameworkach komponenty renderują wartości builda na serwerze i podczas hydratacji, a potem pokazują wartości live. `getFlag` poza komponentami zawsze zwraca wartość live.

</Question>

</FAQ>

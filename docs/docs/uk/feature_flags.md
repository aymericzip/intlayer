---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags: типізовані прапорці, які ви перемикаєте з Studio без rebuild"
description: "Оголошуйте boolean- та string-feature flags в intlayer.config.ts, читайте їх через useFlag у React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit або vanilla JS і перемикайте з Intlayer Studio без rebuild."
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
    changes: "`experiment` правила за замовчуванням дорівнює ключу його експерименту; `intlayer build` з ключем доступу включає значення й правила CMS"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Додано `experiments`: правила таргетингу, поступові розгортання та A/B-тести на прапорці, а також словники й таблиці, варіант яких іде за ним"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Додано useFlag для Next.js, Vue, Svelte, Solid, Preact, Angular, Lit і vanilla JS; значення записуються в JS-модуль; flags.json містить лише задані вами значення"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Початкова історія"
author: aymericzip
---

# Feature flags Intlayer

Feature flags дають змогу вмикати й вимикати функцію або вибирати варіант, не змінюючи код. Ви оголошуєте кожен прапорець в `intlayer.config.ts`, читаєте його через `useFlag` і перемикаєте з [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md). Запущені застосунки отримують нове значення за кілька секунд через [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md).

> Feature flags перебувають у прев'ю: їхній API ще може змінитися.

## Зміст

<TOC />

## Навіщо використовувати feature flags Intlayer?

<AccordionGroup>
<Accordion header="Типізація з вашої конфігурації">

Boolean-прапорець повертає `boolean`. String-прапорець повертає union оголошених значень, тому `useFlag("pricing-layout")` має тип `"grid" | "list"`. Помилка в ключі або значенні призводить до помилки під час компіляції.

</Accordion>
<Accordion header="Перемикання без rebuild">

Змініть значення в Studio, і кожен застосунок, запущений з `intlayer live`, застосує його за кілька секунд. Використовуйте це, щоб поступово випускати функцію або вимикати зламану в production.

</Accordion>
<Accordion header="Працює без Studio">

Значення зберігаються в JSON-файлі вашого проєкту. Без ключа доступу редагуйте цей файл, і застосунок його прочитає. Studio лише додає віддалене редагування та оновлення в реальному часі.

</Accordion>
</AccordionGroup>

## Налаштування

<Steps>
<Step number={1} title="Оголосіть прапорці">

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

Перезапустіть dev-сервер або виконайте `npx intlayer build`. Intlayer генерує типи прапорців і створює порожній `.intlayer/flag/flags.json`, де можна локально перевизначити значення.

</Step>
<Step number={2} title="Прочитайте прапорець">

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

Викликайте `useFlag` у контексті ін'єкції: в ініціалізаторі поля або конструкторі.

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

В island використовуйте `useFlag` його фреймворка.

  </Tab>
</Tabs>

Компоненти, що використовують `useFlag`, рендеряться знову, коли значення змінюється.

</Step>
<Step number={3} title="Надішліть прапорці в Studio">

Створіть ключ доступу в [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (нові ключі за замовчуванням можуть читати й записувати прапорці), додайте його до `.env`, потім надішліть конфігурацію:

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

Прапорці з'являться на сторінці **Feature flags** у Studio зі значенням за замовчуванням. Кожне середовище Studio має власні значення.

</Step>
<Step number={4} title="Застосовуйте зміни наживо">

Увімкніть Live Content, потім запустіть застосунок поруч з `intlayer live`:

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

Перемкніть прапорець у Studio: сторінка оновиться без перезавантаження.

`intlayer live 3000:4143` віддає ваш застосунок на порту `3000` і live-маршрути під `/_intlayer`. Див. [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md) для Next.js та інших серверів.

</Step>
</Steps>

## Оголошення прапорців

Кожен ключ `flags` є прапорцем. Ключі складаються з літер, цифр, `.`, `_` та `-`, до 100 символів.

| Поле          | Тип                     | Опис                                                                                    |
| ------------- | ----------------------- | --------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Обов'язково.                                                                            |
| `values`      | `string[]`              | Обов'язково для прапорця `string`: допустимі значення, щонайменше одне, без дублікатів. |
| `default`     | `boolean \| string`     | Значення, доки його ніхто не змінить. За замовчуванням `false` або перше з `values`.    |
| `description` | `string`                | Показується в Studio.                                                                   |

String-прапорець приймає лише оголошені значення: довільний текст не підтримується, тому кожне значення, яке обробляє ваш код, відоме заздалегідь.

## Читання прапорців

Поза компонентом (server components, loaders, middleware, API-маршрути, сторінки Astro, скрипти Node) читайте поточне значення через `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Кожен пакет фреймворка реекспортує `getFlag`, `getFlags` і `subscribeFlags`. `subscribeFlags` викликає вас при кожній зміні.

## Таргетинг та експерименти

За замовчуванням кожен відвідувач отримує значення середовища. `experiments` віддають деяким відвідувачам інше значення й можуть вибирати контент, який іде за прапорцем. Прапорець оголошує лише свої значення: усе інше міститься в його експериментах.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Усі франкомовні відвідувачі
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Потім 10 % мобільних відвідувачів
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // беруть участь 20 % відвідувачів
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Поле           | Опис                                                                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `flag`         | Обов'язково. Ключ прапорця, який обслуговує експеримент.                                                         |
| `rules`        | Правила, що визначають, який відвідувач отримує яке значення.                                                    |
| `dictionaries` | Словники, варіант яких іде за прапорцем. Див. [Прапорці, що вибирають контент](#прапорці,-що-вибирають-контент). |
| `database`     | Таблиці бази даних, варіант яких іде за прапорцем.                                                               |
| `description`  | Призначення експерименту.                                                                                        |

Intlayer читає правила по черзі: спочатку правила першого експерименту прапорця, потім наступного. Вирішує перше відповідне правило, а відвідувач, якому не підходить жодне, отримує значення середовища.

| Правило      | Застосовується до                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | Усіх відвідувачів, що відповідають `when`.                                                                                                  |
| `rollout`    | `percentage` % відвідувачів, що відповідають `when`. Після збільшення відсотка вже включені відвідувачі залишаються.                        |
| `experiment` | `allocation` % відвідувачів, що відповідають `when` (за замовчуванням усі), розподілених між `arms` за `weight`. Перша гілка є контрольною. |

`when` звужує правило до певної аудиторії. Мають збігтися всі задані поля:

| Поле          | З чим збігається                                                   |
| ------------- | ------------------------------------------------------------------ |
| `locales`     | Локаль відвідувача. `"fr"` збігається і з `"fr-CA"`.               |
| `countries`   | Країна відвідувача (код ISO), якщо її передає ваш сервер.          |
| `urlPatterns` | Pathname сторінки. `*` відповідає будь-яким символам: `"/blog/*"`. |
| `devices`     | `"mobile"`, `"tablet"` або `"desktop"`.                            |

Відвідувач отримує те саме значення під час кожного візиту. Intlayer зберігає анонімний id у cookie `INTLAYER_VISITOR` й обчислює значення з нього: без запитів і без зберігання даних для кожного прапорця. Розгортанням та експериментам потрібен цей id, тому читання без відвідувача (збірка, скрипт) застосовує лише правила `target`.

Щоб перевірити значення, задайте його примусово через URL. Воно збережеться до кінця візиту:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` і `getFlag` повертають значення, показане відвідувачу. `getFlagDecision` також повідомляє, яке правило чи який експеримент його вибрав:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Покроковий A/B-тест, від оголошення до результатів, описано в розділі [A/B-тестування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md).

> Правила з Studio застосовуються раніше за правила з `intlayer.config.ts`. Вони потрапляють у застосунок через `intlayer live` або з наступним `intlayer build`, що має ключ доступу.

## Прапорці, що вибирають контент

Експеримент може прив'язати словник до свого прапорця. Компоненти читають словник як завжди: сам прапорець вони не читають.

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
      uk: "Залишилося 3 місця",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // варіант гілки відвідувача
```

- Рядковий прапорець віддає варіант, названий як його значення. `"default"` віддає запис за замовчуванням, тому прапорець, що вибирає контент, має оголошувати `"default"` серед своїх `values`.
- Булевий прапорець віддає варіант, названий як сам прапорець, за `true` і запис за замовчуванням за `false`.
- Якщо словник не оголошує варіант, використовується варіант провайдера, а потім запис за замовчуванням.
- Варіант, переданий у виклик (`useIntlayer("cta", { variant: "urgent" })`), завжди має пріоритет.
- Словник може йти лише за одним прапорцем.
- `intlayer build` попереджає, якщо в словнику немає варіанта для значення його прапорця: відвідувачі з цим значенням побачили б запис за замовчуванням.

### Серверний рендеринг

Сервер ще не знає відвідувача: він рендерить значення для відвідувача без id, і браузер виконує гідратацію з тим самим результатом. Значення відвідувача застосовується одразу після гідратації. Односторінковий застосунок показує його з першого рендеру.

Щоб рендерити значення відвідувача на сервері, повідомте Intlayer, хто зробив запит:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Застосунок платить за ці можливості, лише коли використовує їх: проєкт без `experiments` не додає цей код у бандл.

## Звідки беруться значення

Intlayer вибирає перше допустиме значення в такому порядку:

1. Значення з Studio для середовища, доки `intlayer live` працює з ключем доступу, або отримане `intlayer build` з ключем доступу.
2. `.intlayer/flag/flags.json`, який можна редагувати вручну.
3. `default` з оголошення.

`flags.json` містить лише задані вами значення. Intlayer ніколи не записує в нього значення, тому змінений в `intlayer.config.ts` `default` діє для кожного прапорця, якого немає у файлі. Видаліть ключ із файлу, щоб повернутися до значення за замовчуванням:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Без ключа доступу `intlayer build` читає лише файл і значення за замовчуванням. З ключем він також отримує значення й правила з Studio і записує їх у збірку, але ніколи в `flags.json`. Значення, що не відповідає оголошенню (помилка в JSON, видалене string-значення), ігнорується з попередженням у терміналі, і застосовується значення за замовчуванням. Сам файл залишається таким, яким ви його написали.

Комітьте `flags.json`, якщо команді потрібні однакові локальні значення, або додайте його до ігнору, щоб кожен розробник мав власні. `npx intlayer build --clean` його зберігає.

## У production

Під час збірки Intlayer записує значення в `.intlayer/main/flags.mjs`, звичайний JavaScript-модуль, що входить до вашого застосунку. `flags.json` ніколи не імпортується, і розгорнутому застосунку тека `.intlayer` не потрібна.

> Не чіпайте `.intlayer`, доки застосунок не зібрано: бандлер розв'язує прапорці через неї. Не видаляйте її й не виключайте з контексту збірки (`.dockerignore`, кеш CI) між `intlayer build` і збіркою вашого застосунку.

Зібраний застосунок зберігає значення своєї збірки. Щоб перемикати прапорці без rebuild, запускайте його з `intlayer live` і ввімкненим Live Content ([крок 4](#налаштування)):

- **Браузери** слухають `intlayer live` і оновлюють відкриті сторінки.
- **Ваш сервер** (серверний рендеринг, API-маршрути) оновлює значення у фоні, щонайбільше раз на секунду.
- **Звичайний сервер Node** (без бандлера) читає значення, згенеровані в `.intlayer/main`: розгорніть цю теку разом із ним.

У режимі проксі (`intlayer live 3000:4143`) ваш застосунок і Live Content використовують один порт: піддомен і додатковий маршрут не потрібні. Див. [Деплой Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md#деплои-live-content).

## Перемикання прапорців із Studio

Сторінка **Feature flags** у Studio перелічує прапорці вибраного середовища. Змінюйте середовище на верхній панелі.

- Перемикач змінює boolean-прапорець, список змінює string-прапорець.
- Зміна в production спершу запитує підтвердження.
- **Скинути до значення за замовчуванням** з'являється, коли значення відрізняється від значення за замовчуванням.
- Прапорець, вилучений з `intlayer.config.ts`, переміщується до **Більше не оголошені**. Ваш застосунок його ігнорує. Видаліть його, коли жодна гілка його вже не використовує.

Адміністратори та учасники проєкту можуть перемикати прапорці. Рев'юери можуть лише переглядати їх.

## FAQ

<FAQ>

<Question title="Чи потрібен мені Intlayer Studio?">

Ні. Без ключа доступу редагуйте `.intlayer/flag/flags.json`, і застосунок його прочитає. З увімкненим Live Content і запущеним `npx intlayer live` редагування файлу також оновлює відкриті сторінки.

</Question>
<Question title="Чи можна націлюватися на користувача, локаль або відсоток відвідувачів?">

Так, за допомогою `experiments`: локаль, країна, URL, пристрій, відсоток відвідувачів або A/B-тест. Див. [Таргетинг та експерименти](#таргетинг-та-експерименти). A/B-тест також можна запустити з Studio: див. [A/B-тестування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md).

</Question>
<Question title="Чи застосовується зміна прапорця до вже розгорнутого застосунку?">

Так, якщо застосунок запущено з `intlayer live` і Live Content увімкнено: відкриті сторінки та серверний рендеринг слідують за зміною. Застосунок, запущений без нього, зберігає значення своєї збірки до наступної збірки. Див. [У production](#у-production).

</Question>
<Question title="Чи роблять прапорці мій бандл важчим?">

Майже ні. Значення становлять невеликий об'єкт у згенерованому модулі. Live-з'єднання відкривається лише тоді, коли компонент читає прапорець і Live Content увімкнено.

</Question>
<Question title="Що відбувається під час серверного рендерингу?">

Компоненти рендеряться без помилок гідратації. У Next.js сервер рендерить live-значення й надсилає їх разом з HTML. В інших фреймворках компоненти рендерять значення збірки на сервері та під час гідратації, а потім показують live-значення. `getFlag` поза компонентами завжди повертає live-значення.

</Question>

</FAQ>

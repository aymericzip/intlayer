---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags: типизированные флаги, которые вы переключаете из Studio без rebuild"
description: "Объявляйте boolean- и string-feature flags в intlayer.config.ts, читайте их через useFlag в React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit или vanilla JS и переключайте из Intlayer Studio без rebuild."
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
    changes: "`experiment` правила по умолчанию равен ключу его эксперимента; `intlayer build` с ключом доступа включает значения и правила CMS"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Добавлены `experiments`: правила таргетинга, постепенные раскатки и A/B-тесты на флаге, а также словари и таблицы, вариант которых следует за ним"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Добавлен useFlag для Next.js, Vue, Svelte, Solid, Preact, Angular, Lit и vanilla JS; значения записываются в JS-модуль; flags.json содержит только заданные вами значения"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Начальная история"
author: aymericzip
---

# Feature flags Intlayer

Feature flags позволяют включать и отключать функцию или выбирать вариант, не меняя код. Вы объявляете каждый флаг в `intlayer.config.ts`, читаете его через `useFlag` и переключаете из [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md). Запущенные приложения получают новое значение в течение нескольких секунд через [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md).

> Feature flags находятся в превью: их API ещё может измениться.

## Содержание

<TOC />

## Зачем использовать feature flags Intlayer?

<AccordionGroup>
<Accordion header="Типизация из вашей конфигурации">

Boolean-флаг возвращает `boolean`. String-флаг возвращает union объявленных значений, поэтому `useFlag("pricing-layout")` имеет тип `"grid" | "list"`. Опечатка в ключе или значении приводит к ошибке при компиляции.

</Accordion>
<Accordion header="Переключение без rebuild">

Измените значение в Studio, и каждое приложение, запущенное с `intlayer live`, применит его в течение нескольких секунд. Используйте это, чтобы постепенно выкатывать функцию или отключать сломанную в production.

</Accordion>
<Accordion header="Работает без Studio">

Значения хранятся в JSON-файле вашего проекта. Без ключа доступа редактируйте этот файл, и приложение его прочитает. Studio лишь добавляет удалённое редактирование и обновления в реальном времени.

</Accordion>
</AccordionGroup>

## Настройка

<Steps>
<Step number={1} title="Объявите флаги">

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

Перезапустите dev-сервер или выполните `npx intlayer build`. Intlayer генерирует типы флагов и создаёт пустой `.intlayer/flag/flags.json`, где можно локально переопределить значение.

</Step>
<Step number={2} title="Прочитайте флаг">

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

Вызывайте `useFlag` в контексте внедрения: в инициализаторе поля или конструкторе.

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

В island используйте `useFlag` его фреймворка.

  </Tab>
</Tabs>

Компоненты, использующие `useFlag`, рендерятся заново при изменении значения.

</Step>
<Step number={3} title="Отправьте флаги в Studio">

Создайте ключ доступа в [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (новые ключи по умолчанию могут читать и записывать флаги), добавьте его в `.env`, затем отправьте конфигурацию:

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

Флаги появятся на странице **Feature flags** в Studio со значением по умолчанию. У каждого окружения Studio свои значения.

</Step>
<Step number={4} title="Применяйте изменения в реальном времени">

Включите Live Content, затем запустите приложение рядом с `intlayer live`:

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

Переключите флаг в Studio: страница обновится без перезагрузки.

`intlayer live 3000:4143` отдаёт ваше приложение на порту `3000` и live-маршруты под `/_intlayer`. См. [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md) для Next.js и других серверов.

</Step>
</Steps>

## Объявление флагов

Каждый ключ `flags` является флагом. Ключи состоят из букв, цифр, `.`, `_` и `-`, до 100 символов.

| Поле          | Тип                     | Описание                                                                           |
| ------------- | ----------------------- | ---------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Обязательно.                                                                       |
| `values`      | `string[]`              | Обязательно для флага `string`: допустимые значения, минимум одно, без дубликатов. |
| `default`     | `boolean \| string`     | Значение, пока его никто не изменил. По умолчанию `false` или первое из `values`.  |
| `description` | `string`                | Отображается в Studio.                                                             |

String-флаг принимает только объявленные значения: произвольный текст не поддерживается, поэтому каждое значение, которое обрабатывает ваш код, известно заранее.

## Чтение флагов

Вне компонента (server components, loaders, middleware, API-маршруты, страницы Astro, скрипты Node) читайте текущее значение через `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Каждый пакет фреймворка реэкспортирует `getFlag`, `getFlags` и `subscribeFlags`. `subscribeFlags` вызывает вас при каждом изменении.

## Таргетинг и эксперименты

По умолчанию каждый посетитель получает значение окружения. `experiments` отдают некоторым посетителям другое значение и могут выбирать контент, который следует за флагом. Флаг объявляет только свои значения: всё остальное находится в его экспериментах.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Все франкоязычные посетители
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Затем 10 % мобильных посетителей
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // участвуют 20 % посетителей
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Поле           | Описание                                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| `flag`         | Обязательно. Ключ флага, который обслуживает эксперимент.                                                            |
| `rules`        | Правила, определяющие, какой посетитель получает какое значение.                                                     |
| `dictionaries` | Словари, вариант которых следует за флагом. См. [Флаги, которые выбирают контент](#флаги,-которые-выбирают-контент). |
| `database`     | Таблицы базы данных, вариант которых следует за флагом.                                                              |
| `description`  | Назначение эксперимента.                                                                                             |

Intlayer читает правила по порядку: сначала правила первого эксперимента флага, затем следующего. Решает первое подходящее правило, а посетитель, к которому не подходит ни одно, получает значение окружения.

| Правило      | Применяется к                                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | Всем посетителям, подходящим под `when`.                                                                                                          |
| `rollout`    | `percentage` % посетителей, подходящих под `when`. При увеличении процента уже включённые посетители остаются.                                    |
| `experiment` | `allocation` % посетителей, подходящих под `when` (по умолчанию все), распределённых между `arms` по `weight`. Первая ветка является контрольной. |

`when` сужает правило до определённой аудитории. Должны совпасть все заданные поля:

| Поле          | С чем совпадает                                                   |
| ------------- | ----------------------------------------------------------------- |
| `locales`     | Локаль посетителя. `"fr"` совпадает и с `"fr-CA"`.                |
| `countries`   | Страна посетителя (код ISO), если её передаёт ваш сервер.         |
| `urlPatterns` | Pathname страницы. `*` соответствует любым символам: `"/blog/*"`. |
| `devices`     | `"mobile"`, `"tablet"` или `"desktop"`.                           |

Посетитель получает одно и то же значение при каждом визите. Intlayer хранит анонимный id в cookie `INTLAYER_VISITOR` и вычисляет значение из него: без запросов и без хранения данных по каждому флагу. Раскаткам и экспериментам нужен этот id, поэтому чтение без посетителя (сборка, скрипт) применяет только правила `target`.

Чтобы проверить значение, задайте его принудительно через URL. Оно сохранится до конца визита:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` и `getFlag` возвращают значение, показанное посетителю. `getFlagDecision` также сообщает, какое правило или какой эксперимент его выбрал:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Пошаговый A/B-тест, от объявления до результатов, описан в разделе [A/B-тестирование](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md).

> Правила из Studio применяются раньше правил из `intlayer.config.ts`. Они попадают в приложение через `intlayer live` или при следующем `intlayer build` с ключом доступа.

## Флаги, которые выбирают контент

Эксперимент может привязать словарь к своему флагу. Компоненты читают словарь как обычно: сам флаг они не читают.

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
      ru: "Осталось 3 места",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // вариант ветки посетителя
```

- Строковый флаг отдаёт вариант, названный как его значение. `"default"` отдаёт запись по умолчанию, поэтому флаг, выбирающий контент, должен объявлять `"default"` среди своих `values`.
- Булев флаг отдаёт вариант, названный как сам флаг, при `true` и запись по умолчанию при `false`.
- Если словарь не объявляет вариант, используется вариант провайдера, а затем запись по умолчанию.
- Вариант, переданный в вызов (`useIntlayer("cta", { variant: "urgent" })`), всегда имеет приоритет.
- Словарь может следовать только за одним флагом.
- `intlayer build` предупреждает, если у словаря нет варианта для значения его флага: посетители с этим значением увидели бы запись по умолчанию.

### Серверный рендеринг

Сервер ещё не знает посетителя: он рендерит значение для посетителя без id, и браузер выполняет гидратацию с тем же результатом. Значение посетителя применяется сразу после гидратации. Одностраничное приложение показывает его с первого рендера.

Чтобы рендерить значение посетителя на сервере, сообщите Intlayer, кто сделал запрос:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Приложение платит за эти возможности, только когда использует их: проект без `experiments` не включает этот код в бандл.

## Откуда берутся значения

Intlayer выбирает первое допустимое значение в таком порядке:

1. Значение из Studio для окружения, пока `intlayer live` запущен с ключом доступа, или полученное `intlayer build` с ключом доступа.
2. `.intlayer/flag/flags.json`, который можно редактировать вручную.
3. `default` из объявления.

`flags.json` содержит только заданные вами значения. Intlayer никогда не записывает в него значения, поэтому изменённый в `intlayer.config.ts` `default` действует для каждого флага, которого нет в файле. Удалите ключ из файла, чтобы вернуться к значению по умолчанию:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Без ключа доступа `intlayer build` читает только файл и значения по умолчанию. С ключом он также получает значения и правила из Studio и записывает их в сборку, но никогда в `flags.json`. Значение, не соответствующее объявлению (опечатка в JSON, удалённое string-значение), игнорируется с предупреждением в терминале, и применяется значение по умолчанию. Сам файл остаётся таким, каким вы его написали.

Коммитьте `flags.json`, если команде нужны одинаковые локальные значения, или добавьте его в игнор, чтобы у каждого разработчика были свои. `npx intlayer build --clean` его сохраняет.

## В production

При сборке Intlayer записывает значения в `.intlayer/main/flags.mjs`, обычный JavaScript-модуль, включаемый в ваше приложение. `flags.json` никогда не импортируется, и развёрнутому приложению папка `.intlayer` не нужна.

> Не трогайте `.intlayer`, пока приложение не собрано: бандлер разрешает флаги через неё. Не удаляйте её и не исключайте из контекста сборки (`.dockerignore`, кэш CI) между `intlayer build` и сборкой вашего приложения.

Собранное приложение хранит значения своей сборки. Чтобы переключать флаги без rebuild, запускайте его с `intlayer live` и включённым Live Content ([шаг 4](#настроика)):

- **Браузеры** слушают `intlayer live` и обновляют открытые страницы.
- **Ваш сервер** (серверный рендеринг, API-маршруты) обновляет значения в фоне, не чаще раза в секунду.
- **Обычный сервер Node** (без бандлера) читает значения, сгенерированные в `.intlayer/main`: разверните эту папку вместе с ним.

В режиме прокси (`intlayer live 3000:4143`) ваше приложение и Live Content используют один порт: поддомен и дополнительный маршрут не нужны. См. [Деплой Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md#деплои-live-content).

## Переключение флагов из Studio

Страница **Feature flags** в Studio перечисляет флаги выбранного окружения. Меняйте окружение в верхней панели.

- Переключатель меняет boolean-флаг, список меняет string-флаг.
- Изменение в production сначала запрашивает подтверждение.
- **Сбросить к значению по умолчанию** появляется, когда значение отличается от значения по умолчанию.
- Флаг, удалённый из `intlayer.config.ts`, перемещается в **Больше не объявлены**. Ваше приложение его игнорирует. Удалите его, когда ни одна ветка его не использует.

Администраторы и участники проекта могут переключать флаги. Ревьюеры могут только просматривать их.

## FAQ

<FAQ>

<Question title="Нужен ли мне Intlayer Studio?">

Нет. Без ключа доступа редактируйте `.intlayer/flag/flags.json`, и приложение его прочитает. При включённом Live Content и запущенном `npx intlayer live` редактирование файла также обновляет открытые страницы.

</Question>
<Question title="Можно ли таргетировать пользователя, локаль или процент посетителей?">

Да, с помощью `experiments`: локаль, страна, URL, устройство, процент посетителей или A/B-тест. См. [Таргетинг и эксперименты](#таргетинг-и-эксперименты). A/B-тест можно запустить и из Studio: см. [A/B-тестирование](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md).

</Question>
<Question title="Применяется ли изменение флага к уже развёрнутому приложению?">

Да, если приложение запущено с `intlayer live` и включён Live Content: открытые страницы и серверный рендеринг следуют за изменением. Приложение, запущенное без него, хранит значения своей сборки до следующей сборки. См. [В production](#в-production).

</Question>
<Question title="Увеличивают ли флаги мой бандл?">

Почти нет. Значения представляют собой небольшой объект в сгенерированном модуле. Live-соединение открывается только тогда, когда компонент читает флаг и включён Live Content.

</Question>
<Question title="Что происходит при серверном рендеринге?">

Компоненты рендерятся без ошибок гидратации. В Next.js сервер рендерит live-значения и отправляет их вместе с HTML. В других фреймворках компоненты рендерят значения сборки на сервере и во время гидратации, а затем показывают live-значения. `getFlag` вне компонентов всегда возвращает live-значение.

</Question>

</FAQ>

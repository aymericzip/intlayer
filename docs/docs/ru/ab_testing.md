---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B-тестирование: эксперименты с контентом на feature flags"
description: "Запускайте A/B-тесты контента с Intlayer: объявите эксперимент в intlayer.config.ts и показывайте свой вариант словаря в каждой ветке в React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit или vanilla JS, без мерцания и ошибок гидратации."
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
    changes: "`experiment` правила по умолчанию равен ключу его эксперимента; результаты учитывают каждого посетителя один раз"
author: aymericzip
---

# A/B-тестирование с Intlayer

В Intlayer эксперимент является правилом [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/feature_flags.md): флаг распределяет посетителей по веткам, и каждая ветка может отдавать свой вариант словаря. Компоненты читают контент как обычно.

> A/B-тесты находятся в стадии preview: их API ещё может измениться.

## Содержание

<TOC />

## Как это работает

<AccordionGroup>
<Accordion header="Назначается в браузере, без запросов">

Каждый посетитель получает анонимный id, который хранится в cookie `INTLAYER_VISITOR`. Ветка вычисляется из этого id и имени эксперимента: без обращений к серверу, без хранения данных по каждому эксперименту и с одной и той же веткой при каждом визите. Analytics отправляет этот id вместе с показами и целями, поэтому каждый посетитель учитывается один раз. Backend хранит только его хеш SHA-256.

</Accordion>
<Accordion header="Типизировано и переведено">

Ветки являются значениями типизированного флага, поэтому опечатка в ветке вызывает ошибку проверки типов в коде, а проверка конфигурации сообщает о значении правила, которого нет в `values`. Каждая ветка может быть вариантом словаря, переведённым на все локали, как и остальной контент.

</Accordion>
<Accordion header="Ничего не стоит, если не используется">

Проект без экспериментов не включает этот код в бандл. Один эксперимент добавляет около 2 КБ gzip.

</Accordion>
</AccordionGroup>

## Настройка

<Steps>
<Step number={1} title="Объявите эксперимент">

Объявите строковый флаг, значения которого будут вашими ветками, а затем эксперимент на нём. В `dictionaries` и `database` перечислены словари и таблицы, вариант которых следует за флагом.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... другие настройки конфигурации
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
      dictionaries: ["cta"], // словари, которые следуют за флагом
      database: ["blog"], // таблицы базы данных, которые следуют за флагом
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

Первая ветка является контрольной. Без `weight` посетители делятся между ветками поровну.

Результаты записываются под ключом эксперимента (`cta-copy`). Укажите `experiment` в правиле, чтобы использовать другое имя, например чтобы одно и то же разбиение действовало для нескольких флагов.

</Step>
<Step number={2} title="Напишите по варианту на ветку">

Запись по умолчанию обслуживает ветку `"default"`. Остальные ветки читают вариант, названный как их значение.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      ru: "Начать бесплатный период",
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
      ru: "Осталось 3 места, начните сейчас",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Как объявлять варианты, читайте в разделе [Варианты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md).

Таблицы из `database` работают так же: `db.<table>.get()` и `list()` возвращают вариант записи, названный как ветка, или базовую запись для `"default"`. Переданный в вызов `variant` всегда имеет приоритет.

</Step>
<Step number={3} title="Читайте контент">

В компонентах ничего не меняется: каждый посетитель получает вариант своей ветки.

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

То же самое относится ко всем пакетам для фреймворков, включая Next.js, Solid, Preact, Angular, Lit и vanilla JS.

</Step>
</Steps>

## Тестирование кода вместо контента

Если ветки меняют поведение, а не текст, не указывайте `dictionaries` и читайте флаг:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Примеры для каждого фреймворка есть в разделе [Чтение флагов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/feature_flags.md#чтение-флагов).

## Выбор участников

| Поле         | Действие                                                                                                         |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `allocation` | Процент посетителей, которые участвуют (по умолчанию 100). Остальные получают значение окружения.                |
| `arms`       | Сравниваемые значения, у каждого может быть `weight`. `[{ weight: 1 }, { weight: 3 }]` делит трафик 25 % / 75 %. |
| `when`       | Ограничивает эксперимент определёнными `locales`, `countries`, `urlPatterns` или `devices`.                      |

Эти поля принадлежат правилу типа `experiment` в `rules` эксперимента:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % мобильных посетителей во Франции
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Правила применяются по порядку: правило `target` или `rollout`, стоящее раньше, выводит своих посетителей из теста. Все правила описаны в разделе [Таргетинг и эксперименты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/feature_flags.md#таргетинг-и-эксперименты).

## Проверка каждой ветки

Включите ветку принудительно через URL. Она сохранится до конца визита:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Несколько флагов разделяются запятой: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

[Расширение Intlayer для браузера](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/chrome_extension.md#a/b-тесты) показывает ветки ваших экспериментов и включает нужную одним кликом.

## Измерение результатов

С [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md) каждый просмотр страницы записывает ветку, показанную посетителю. Вызовите `track()` там, где посетитель достигает цели:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Результаты считают посетителей, а не просмотры страниц: посетитель, который видит пять страниц или кликает дважды, учитывается один раз. Цель засчитывается каждому эксперименту, в который посетитель вошёл до её достижения, на любой странице. Принудительные ветки и посетители вне эксперимента не учитываются. Результаты появляются на странице эксперимента в дашборде.

<StudioView page="experiments" />

Чтобы использовать другой инструмент аналитики, прочитайте ветку через `getFlagDecision` и отправьте её вместе со своими событиями:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

У посетителя вне эксперимента нет поля `experiment`, а у принудительной ветки есть `isForced: true`: исключите и то и другое из результатов.

## Изменение запущенного эксперимента

Посетитель остаётся в своей ветке, пока у эксперимента не меняются имя, ветки и их веса.

- **Увеличение `allocation`** сохраняет посетителей, уже участвующих в эксперименте, и добавляет новых.
- **Изменение весов** переводит часть посетителей в другую ветку.
- **Переименование `experiment`** заново распределяет все ветки: делайте это, только чтобы начать с нуля.
- **Два флага с одинаковым именем `experiment`** и одинаковыми ветками помещают посетителя в одну и ту же ветку обоих. Так можно протестировать изменение, затрагивающее несколько флагов.

Эксперименты из `intlayer.config.ts` меняются при пересборке. Эксперименты, запущенные из дашборда, попадают в приложение через [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md) без пересборки, а следующий `intlayer build` с ключом доступа включает их.

Чтобы начать подсчёт с нуля, администратор проекта может нажать **Удалить данные** внизу вкладки **Настройка**. Участники и конверсии удаляются во всех окружениях, где используется ключ эксперимента. Это действие нельзя отменить.

## Завершение эксперимента

1. Укажите выигравшее значение в `default` флага (значение, заданное в Studio или `flags.json`, переопределяет его: обновите и там). Его получат все посетители вне теста.
2. Удалите эксперимент из `experiments`. Теперь победителя получают все посетители.
3. После деплоя перенесите выигравший контент в запись словаря по умолчанию, удалите остальные варианты, а затем и флаг.

## Серверный рендеринг

Сервер ещё не знает посетителя. Он рендерит значение окружения, браузер выполняет гидратацию с тем же результатом, и сразу после неё применяется ветка посетителя. Одностраничное приложение показывает нужную ветку с первого рендера.

Чтобы читать ветку посетителя на сервере (`getFlag`, server components), сообщите Intlayer, кто отправил запрос. Client components по-прежнему рендерят значение окружения до гидратации. См. [Серверный рендеринг](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/feature_flags.md#серверныи-рендеринг).

## FAQ

<FAQ>

<Question title="Видит ли посетитель контрольную версию до своей ветки?">

В одностраничном приложении нет: ветка известна до первого рендера. При серверном рендеринге client components рендерят значение окружения до гидратации. Чтения на сервере получают ветку посетителя, когда вы передаёте посетителя через `setFlagContextResolver`.

</Question>
<Question title="Что происходит при очистке cookies?">

Посетитель получает новый id и может попасть в другую ветку. То же самое происходит в разных браузерах и на разных устройствах.

</Question>
<Question title="Можно ли запускать несколько экспериментов одновременно?">

Да. Каждый эксперимент распределяет посетителей независимо, поэтому ветка в одном эксперименте ничего не говорит о ветке в другом.

</Question>
<Question title="Можно ли запустить или остановить эксперимент из Studio?">

Да, на странице **A/B-тесты** дашборда. Приложение получает изменение через [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md) (`intlayer live`), без пересборки. Эксперимент из дашборда применяется раньше правил из `intlayer.config.ts`. Без `intlayer live` изменение применит следующий `intlayer build` с ключом доступа.

</Question>
<Question title="Может ли целью быть страница, а не клик?">

Да. В дашборде выберите цель типа **page** и укажите путь, например `/thank-you` или `/checkout/*`. Каждый просмотр подходящей страницы засчитывается ветке посетителя, без вызова `track()`.

</Question>
<Question title="Как измерить цель?">

Вызовите `track("goal")` из `useTracker()`. Intlayer засчитает её ветке каждого запущенного эксперимента, в котором участвует посетитель. См. [Отслеживание целей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md#отслеживание-целеи).

</Question>

</FAQ>

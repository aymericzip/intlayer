---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B-тестування: експерименти з контентом на feature flags"
description: "Запускайте A/B-тести контенту з Intlayer: оголосіть експеримент в intlayer.config.ts і показуйте свій варіант словника в кожній гілці в React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit або vanilla JS, без мерехтіння й помилок гідратації."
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
    changes: "`experiment` правила за замовчуванням дорівнює ключу його експерименту; результати враховують кожного відвідувача один раз"
author: aymericzip
---

# A/B-тестування з Intlayer

В Intlayer експеримент є правилом [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/feature_flags.md): прапорець розподіляє відвідувачів між гілками, і кожна гілка може віддавати власний варіант словника. Компоненти читають контент як завжди.

> A/B-тести перебувають у стадії preview: їхній API ще може змінитися.

## Зміст

<TOC />

## Як це працює

<AccordionGroup>
<Accordion header="Призначається в браузері, без запитів">

Кожен відвідувач отримує анонімний id, який зберігається в cookie `INTLAYER_VISITOR`. Гілка обчислюється з цього id та імені експерименту: без звернень до сервера, без зберігання даних для кожного експерименту й з тією самою гілкою під час кожного візиту. Analytics надсилає цей id разом із показами та цілями, тож кожен відвідувач враховується один раз. Backend зберігає лише його хеш SHA-256.

</Accordion>
<Accordion header="Типізовано й перекладено">

Гілки є значеннями типізованого прапорця, тому описка в гілці спричиняє помилку перевірки типів у коді, а перевірка конфігурації повідомляє про значення правила, якого немає в `values`. Кожна гілка може бути варіантом словника, перекладеним усіма локалями, як і решта контенту.

</Accordion>
<Accordion header="Нічого не коштує, якщо не використовується">

Проєкт без експериментів не додає цей код у бандл. Один експеримент додає близько 2 КБ gzip.

</Accordion>
</AccordionGroup>

## Налаштування

<Steps>
<Step number={1} title="Оголосіть експеримент">

Оголосіть рядковий прапорець, значення якого будуть вашими гілками, а потім експеримент на ньому. У `dictionaries` і `database` перелічено словники й таблиці, варіант яких іде за прапорцем.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... інші налаштування конфігурації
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
      dictionaries: ["cta"], // словники, які йдуть за прапорцем
      database: ["blog"], // таблиці бази даних, які йдуть за прапорцем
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

Перша гілка є контрольною. Без `weight` відвідувачі діляться між гілками порівну.

Результати записуються під ключем експерименту (`cta-copy`). Вкажіть `experiment` у правилі, щоб використати іншу назву, наприклад щоб один розподіл діяв для кількох прапорців.

</Step>
<Step number={2} title="Напишіть по варіанту на гілку">

Запис за замовчуванням обслуговує гілку `"default"`. Решта гілок читають варіант, названий як їхнє значення.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      uk: "Почати безкоштовний період",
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
      uk: "Залишилося 3 місця, почніть зараз",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Як оголошувати варіанти, читайте в розділі [Варіанти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md).

Таблиці з `database` працюють так само: `db.<table>.get()` і `list()` повертають варіант запису, названий як гілка, або базовий запис для `"default"`. Переданий у виклик `variant` завжди має пріоритет.

</Step>
<Step number={3} title="Читайте контент">

У компонентах нічого не змінюється: кожен відвідувач отримує варіант своєї гілки.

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

Те саме стосується всіх пакетів для фреймворків, зокрема Next.js, Solid, Preact, Angular, Lit і vanilla JS.

</Step>
</Steps>

## Тестування коду замість контенту

Якщо гілки змінюють поведінку, а не текст, не вказуйте `dictionaries` і читайте прапорець:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Приклади для кожного фреймворку є в розділі [Читання прапорців](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/feature_flags.md#читання-прапорців).

## Вибір учасників

| Поле         | Дія                                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| `allocation` | Відсоток відвідувачів, які беруть участь (за замовчуванням 100). Решта отримує значення середовища.            |
| `arms`       | Значення для порівняння, кожне може мати `weight`. `[{ weight: 1 }, { weight: 3 }]` ділить трафік 25 % / 75 %. |
| `when`       | Обмежує експеримент певними `locales`, `countries`, `urlPatterns` або `devices`.                               |

Ці поля належать правилу типу `experiment` у `rules` експерименту:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % мобільних відвідувачів у Франції
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Правила застосовуються по черзі: правило `target` або `rollout`, розміщене раніше, виводить своїх відвідувачів із тесту. Усі правила описано в розділі [Таргетинг та експерименти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/feature_flags.md#таргетинг-та-експерименти).

## Перевірка кожної гілки

Увімкніть гілку примусово через URL. Вона збережеться до кінця візиту:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Кілька прапорців розділяються комою: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

[Розширення Intlayer для браузера](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/chrome_extension.md#a/b-тести) показує гілки ваших експериментів і вмикає потрібну одним кліком.

## Вимірювання результатів

З [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/analytics.md) кожен перегляд сторінки записує гілку, показану відвідувачу. Викличте `track()` там, де відвідувач досягає цілі:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Результати рахують відвідувачів, а не перегляди сторінок: відвідувач, який бачить п'ять сторінок або клікає двічі, враховується один раз. Ціль зараховується кожному експерименту, в який відвідувач увійшов до її досягнення, на будь-якій сторінці. Примусові гілки й відвідувачі поза експериментом не враховуються. Результати з'являються на сторінці експерименту в дашборді.

<StudioView page="experiments" />

Щоб використати інший інструмент аналітики, прочитайте гілку через `getFlagDecision` і надішліть її разом зі своїми подіями:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Відвідувач поза експериментом не має поля `experiment`, а примусова гілка має `isForced: true`: вилучіть і те й інше з результатів.

## Зміна запущеного експерименту

Відвідувач залишається у своїй гілці, доки в експерименту не змінюються ім'я, гілки та їхні ваги.

- **Збільшення `allocation`** зберігає відвідувачів, які вже беруть участь в експерименті, і додає нових.
- **Зміна ваг** переводить частину відвідувачів до іншої гілки.
- **Перейменування `experiment`** заново розподіляє всі гілки: робіть це, лише щоб почати з нуля.
- **Два прапорці з однаковим ім'ям `experiment`** та однаковими гілками поміщають відвідувача в ту саму гілку обох. Так можна протестувати зміну, що охоплює кілька прапорців.

Експерименти з `intlayer.config.ts` змінюються під час перезбірки. Експерименти, запущені з дашборду, потрапляють у застосунок через [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md) без перезбірки, а наступний `intlayer build` з ключем доступу включає їх.

Щоб почати підрахунок з нуля, адміністратор проєкту може натиснути **Видалити дані** унизу вкладки **Налаштування**. Учасники й конверсії видаляються в усіх середовищах, де використовується ключ експерименту. Цю дію не можна скасувати.

## Завершення експерименту

1. Укажіть переможне значення в `default` прапорця (значення, задане в Studio або `flags.json`, перевизначає його: оновіть і там). Його отримають усі відвідувачі поза тестом.
2. Видаліть експеримент з `experiments`. Тепер переможця отримують усі відвідувачі.
3. Після деплою перенесіть переможний контент у запис словника за замовчуванням, видаліть решту варіантів, а потім і прапорець.

## Серверний рендеринг

Сервер ще не знає відвідувача. Він рендерить значення середовища, браузер виконує гідратацію з тим самим результатом, і одразу після неї застосовується гілка відвідувача. Односторінковий застосунок показує потрібну гілку з першого рендеру.

Щоб читати гілку відвідувача на сервері (`getFlag`, server components), повідомте Intlayer, хто надіслав запит. Client components і далі рендерять значення середовища до гідратації. Див. [Серверний рендеринг](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/feature_flags.md#сервернии-рендеринг).

## FAQ

<FAQ>

<Question title="Чи бачить відвідувач контрольну версію перед своєю гілкою?">

В односторінковому застосунку ні: гілка відома до першого рендеру. За серверного рендерингу client components рендерять значення середовища до гідратації. Читання на сервері отримують гілку відвідувача, коли ви передаєте відвідувача через `setFlagContextResolver`.

</Question>
<Question title="Що відбувається після очищення cookies?">

Відвідувач отримує новий id і може потрапити до іншої гілки. Те саме відбувається в різних браузерах і на різних пристроях.

</Question>
<Question title="Чи можна запускати кілька експериментів одночасно?">

Так. Кожен експеримент розподіляє відвідувачів незалежно, тому гілка в одному експерименті нічого не говорить про гілку в іншому.

</Question>
<Question title="Чи можна запустити або зупинити експеримент із Studio?">

Так, на сторінці **A/B-тести** дашборду. Застосунок отримує зміну через [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md) (`intlayer live`), без перезбірки. Експеримент із дашборду застосовується раніше за правила з `intlayer.config.ts`. Без `intlayer live` зміну застосує наступний `intlayer build` з ключем доступу.

</Question>
<Question title="Чи може ціллю бути сторінка, а не клік?">

Так. У дашборді виберіть ціль типу **page** і вкажіть шлях, наприклад `/thank-you` або `/checkout/*`. Кожен перегляд відповідної сторінки зараховується гілці відвідувача, без виклику `track()`.

</Question>
<Question title="Як виміряти ціль?">

Викличте `track("goal")` з `useTracker()`. Intlayer зарахує її гілці кожного запущеного експерименту, у якому бере участь відвідувач. Див. [Відстеження цілей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/analytics.md#відстеження-цілеи).

</Question>

</FAQ>

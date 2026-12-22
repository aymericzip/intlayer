---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Vue i18n и Nuxt i18n: лучшая библиотека в 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide и Intlayer в сравнении для Vue 3 и Nuxt: размер bundle, типы ключей и SSR, с данными бенчмарка."
keywords:
  - лучшая i18n библиотека для vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - интернационализация vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - сравнение i18n библиотек vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Лучшая библиотека для Vue i18n и Nuxt i18n: как выбрать в 2027 году

"Vue i18n" это одновременно общий термин и название библиотеки, которую устанавливают почти все. `vue-i18n` хороший вариант по умолчанию, но не единственный, а вопросы, которые должны определять выбор (нужен ли SSR, сколько страниц, кто пишет переводы), редко задают до `npm install`.

Это руководство охватывает Vite + Vue 3 и Nuxt. Цифры взяты из [бенчмарка Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md), запущенного 5 декабря 2026 года: одно и то же приложение Vite + Vue на 10 страниц, собранное с каждой библиотекой.

- [Бенчмарк Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md)

## Короткий ответ

Эти варианты по умолчанию покрывают большинство проектов на Vue и Nuxt.

- **Приложение Vite + Vue 3 с несколькими локалями**: `vue-i18n` в режиме Composition API с `@intlify/unplugin-vue-i18n` для runtime-only сборки. У него самая большая экосистема, а ленивой загрузки каждой локали через `import()` на таком масштабе достаточно.
- **Приложение на Nuxt, которому нужны локализованные маршруты, `hreflang` и SEO-теги**: `@nuxtjs/i18n`. Он оборачивает `vue-i18n` и берёт на себя роутинг, определение языка и теги head без кода.
- **Переводы приходят в ICU из TMS или от агентства**: Tolgee читает ICU нативно. `vue-i18n` использует собственный синтаксис множественных форм, и для ICU ему нужен кастомный компилятор сообщений.
- **Вам нужны типизированные ключи без поддержки схемы**: Paraglide или Intlayer. Обе генерируют типы из контента.
- **Ваш контент не ограничивается UI-метками (markdown, ссылки внутри предложений) или переводится ИИ**: Intlayer. Его узлы контента принимают markdown и HTML, а `intlayer fill` переводит недостающие локали с вашим собственным API-ключом.

## Содержание

<TOC/>

## Шесть вопросов перед сравнением библиотек

1. **Vite + Vue 3 SPA или Nuxt?** В SPA стоимость каталога это проблема JS bundle. В Nuxt это ещё и проблема HTML payload, потому что сообщения сериализуются в SSR-состояние и гидратируются. Именно поэтому большинство жалоб "vue-i18n тормозит" приходит от приложений на Nuxt.
2. **Кто пишет переводы?** Разработчики, TMS, агентство с ICU-строками или AI-пайплайн. `vue-i18n` использует собственный синтаксис множественных форм через вертикальную черту (pipe), а не ICU. Это важно, если строки приходят извне.
3. **Сколько локалей и страниц?** Две локали и пять страниц могут позволить себе отправлять всё сразу. Десять локалей и сорок маршрутов не могут, и стратегия загрузки становится главной статьёй расходов.
4. **Нужна ли типизация ключей?** `t("cart.totl")` компилируется в `vue-i18n`, если не передать generic схемы сообщений, а эта схема конфликтует с лениво загружаемыми каталогами.
5. **Что содержит контент?** Только UI-метки или ещё markdown, ссылки внутри предложений и блоки под конкретные локали. Rich-контент это то место, где `t()`, возвращающий строку, становится неудобным.
6. **Есть ли ограничения CSP?** Сборка `vue-i18n` по умолчанию компилирует сообщения в браузере через `new Function`. Runtime-only сборкам нужен `@intlify/unplugin-vue-i18n`, чтобы предкомпилировать сообщения во время сборки.

Запишите ответы. Всё, что ниже, опирается на них.

## Общая картина

В экосистеме Vue меньше i18n-библиотек, чем в React, и они относятся к разным архитектурным волнам.

![История библиотек i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Словари во время выполнения (2015–2019): vue-i18n, @nuxt/i18n">

`vue-i18n` появился в 2015 году и с тех пор остаётся вариантом по умолчанию. `@nuxt/i18n` оборачивает его, добавляя роутинг по локалям, SEO-теги и ленивую загрузку по локалям. Сообщения компилируются в render-функции: во время сборки, если вы подключили unplugin, иначе в браузере.

</Accordion>
<Accordion header="Альтернативные форматы (2020): fluent-vue">

Файлы `.ftl` от Mozilla Fluent принесли более дружелюбный синтаксис сообщений с вариантами, учитывающими грамматику. Типов ключей нет, а плагин Vite загружает все локали на каждую страницу.

</Accordion>
<Accordion header="Компилятор и контент рядом с компонентами (2024–2026): Paraglide, Intlayer">

Paraglide генерирует по функции на сообщение и позволяет bundler удалить остальное через tree-shaking. Intlayer объявляет контент для каждого компонента в файлах `.content.ts` и генерирует из него типы.

</Accordion>
</AccordionGroup>

[История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md) подробно разбирает каждую волну.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Самое важное решение: где живёт контент и когда он загружается

Два структурных выбора объясняют большую часть разницы в bundle между конфигурациями:

- **Централизованный или изолированный контент.** Один `locales/en.json` на всё приложение или одно объявление на компонент.
- **Статический или динамический импорт.** Всё при старте или активная локаль (и в идеале активный маршрут), загружаемая по требованию.

График оценивает объём данных для теоретического приложения от 1 до 10 страниц, переведённого на 1–10 локалей, примерно с 30 KB текста на страницу.

![Теоретическая утечка контента в зависимости от архитектуры](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` поддерживает динамическую ось: `setLocaleMessage` после `import()` позволяет перестать отправлять девять локалей, которые никто не читает. Чего он не даёт, так это оси страниц. Каталог локали это один объект, и его загрузка подтягивает тексты всех страниц. В SPA этого никто не замечает. В Nuxt с `@nuxtjs/i18n` и более чем десятью страницами каждый маршрут несёт строки всех остальных маршрутов, причём дважды: в JS chunk и в SSR payload.

[Бенчмарк Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md) измеряет это как "утечку из других маршрутов" и "утечку из других локалей". Если в вопросе 3 вы ответили "много страниц", этот раздел перевешивает любые предпочтения по API. Статья [i18n по компонентам vs централизованная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md) разбирает сторону поддержки того же компромисса.

- [Бенчмарк Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md)
- [i18n по компонентам vs централизованная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md)

## Кандидаты

![Экосистема библиотек i18n для Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Библиотека     | Модель контента                                                      | Типы ключей                 | Формат сообщений                          | Размер библиотеки (gzip) |
| :------------- | :------------------------------------------------------------------- | :-------------------------- | :---------------------------------------- | :----------------------- |
| Paraglide      | Сгенерированные функции сообщений                                    | Генерируются                | Собственный                               | 59.2 KB                  |
| `fluent-vue`   | Файлы `.ftl` (Mozilla Fluent)                                        | Нет                         | Fluent                                    | 29.5 KB                  |
| `vue-i18n`     | Централизованные каталоги по локалям, опционально блоки SFC `<i18n>` | Опционально (generic схемы) | Собственный (pipe plurals)                | 27.3 KB                  |
| `@nuxtjs/i18n` | Как у `vue-i18n`, плюс роутинг и SEO-теги                            | Как у `vue-i18n`            | Как у `vue-i18n`                          | `vue-i18n` плюс модуль   |
| `@tolgee/vue`  | Централизованный, редактирование в контексте                         | Нет                         | ICU                                       | 13.7 KB                  |
| `vue-intlayer` | `.content.ts` на компонент                                           | Генерируются, по умолчанию  | Intlayer (+ ICU, vue-i18n через `format`) | 5.3 KB                   |

Размер библиотеки это плагин плюс composable в пустом компоненте после сборки и минификации. К цифре Paraglide относитесь осторожно: его код генерируется в ваш репозиторий, поэтому граница между библиотекой и контентом проходит не там, где у остальных.

Версии: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` в бенчмарк не входит.

### Что на самом деле отправляет страница

Размер библиотеки сам по себе мало что говорит. Пользователи скачивают библиотеку плюс контент страницы. В том же прогоне приложение без i18n загружает 43.4 KB JavaScript на страницу (gzip).

- **`vue-i18n`**: 65.3 KB на страницу с namespaces по маршрутам и динамической загрузкой и 0% контента других страниц или других локалей. Без namespaces 90% переведённого контента в bundle страницы относится к другим страницам.
- **`@tolgee/vue`**: 60.8 KB с динамической загрузкой. Другие локали падают до 0%, другие страницы остаются на 90%.
- **`fluent-vue`**: 174.0 KB в конфигурации по умолчанию, все локали и все страницы в каждом bundle, самая тяжёлая страница в прогоне.
- **Intlayer**: его dynamic-сборка дала те же цифры, что и static, 141.4 KB со всеми страницами и локалями в bundle, во всех четырёх релизах, протестированных с сентября. Бенчмарк пока не подтвердил разбиение по маршрутам на Vue, поэтому измерьте его на своём приложении.
- **Paraglide**: прогон не завершён, цифры на уровне страницы нет.

Несколько приложений на Vue отработали лишь частично, что [сырые результаты](https://github.com/intlayer-org/benchmark-i18n/tree/main) отмечают для каждой метрики.

- [Сырые результаты](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Активность коммитов

Коммиты показывают, сколько работы вкладывается в каждый проект. Монорепозитории учитывают все публикуемые пакеты, поэтому воспринимайте это число как сигнал активности, а не качества.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Загрузки npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Загрузки вознаграждают самые старые решения, а не лучшие. Библиотеку, выпущенную много лет назад, до сих пор устанавливает каждый проект, выбравший её тогда, каждый запуск CI и каждый зависящий от неё пакет. Это число измеряет скорее инерцию, чем свежий выбор. ИИ-ассистенты добавляют к нему своё: они по умолчанию предлагают `vue-i18n`, потому что он заполняет код, на котором они обучались.

## Сопоставьте ответы с библиотекой

<AccordionGroup>
<Accordion header="Vite SPA, небольшая команда, мало локалей">

`vue-i18n` в режиме Composition (`legacy: false`) с `@intlify/unplugin-vue-i18n` для runtime-only сборки и локалями, лениво загружаемыми через `import()`. Блоки SFC `<i18n>` кладут сообщения рядом с компонентом, но tooling для извлечения и TMS вокруг них беднее, чем вокруг JSON-каталогов, поэтому заранее решите, что будет использовать команда.

</Accordion>
<Accordion header="Переводы приходят из TMS или от агентства в формате ICU">

Синтаксис множественных форм `vue-i18n` (`"no item | one item | {count} items"`) это не ICU, и он непереносим. Экспорт из TMS его не выдаст, а переводчиков нужно о нём предупредить. `vue-i18n` может читать ICU через кастомный компилятор сообщений, Tolgee читает его нативно, а Intlayer читает строки ICU или `vue-i18n` через опцию `format`. Договоритесь о формате до того, как появится первый каталог.

</Accordion>
<Accordion header="Большое приложение, много маршрутов, бюджет на bundle или SSR payload">

Закладывайте изолированный контент и динамическую загрузку с первого дня. `vue-i18n` достиг в бенчмарке 0% утечки, но только с namespaces по маршрутам, настроенными вручную, и ничто их не гарантирует: общий компонент, импортирующий глобальный namespace, незаметно ломает разбиение. Intlayer объявляет контент для каждого компонента, чтобы маршрут импортировал только используемые словари, хотя бенчмарк Vue это пока не подтвердил. Paraglide полагается на tree-shaking сгенерированных функций и не загружает контент по локалям.

</Accordion>
<Accordion header="Типобезопасность обязательна">

`vue-i18n` можно типизировать, передав generic схемы в `createI18n`. Это работает и ломается, как только каталоги начинают загружаться лениво, потому что схема описывает сообщения, которых ещё может не быть. Если вы не хотите это поддерживать, выбирайте библиотеку, типы которой генерируются из контента: Paraglide или Intlayer. Статья о [поиске недостающих переводов](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/detecting_missing_translations.md) сравнивает, что каждая библиотека ловит при сборке.

- [Поиск недостающих переводов](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/detecting_missing_translations.md)

</Accordion>
<Accordion header="Контент больше, чем UI-метки">

Markdown-страницы, предложения с `<RouterLink>` посередине, компоненты под конкретные локали. В `vue-i18n` есть `<i18n-t>` для интерполяции компонентов, это работает, но многословно. Узлы контента Intlayer напрямую принимают markdown, HTML и вложенные объекты, что лучше подходит для приложений с большим объёмом контента.

</Accordion>
<Accordion header="Переводы будет делать ИИ">

Тогда у централизованного JSON не остаётся потребителя, который бы его оправдывал. Контент рядом с компонентами плюс CLI, заполняющий недостающие локали, это более короткий путь. Команда `fill` в Intlayer работает с вашим собственным API-ключом (OpenAI, Anthropic, Mistral, Gemini) и заново переводит только то, что изменилось.

</Accordion>
</AccordionGroup>

## Nuxt i18n: что добавляет @nuxtjs/i18n

`@nuxtjs/i18n` это `vue-i18n` плюс то, что нужно сайту на Nuxt вокруг него:

- Локализованные маршруты: стратегия роутинга (`prefix`, `prefix_except_default`, `prefix_and_default` или `no_prefix`) и хелперы, такие как `useLocalePath`, `useSwitchLocalePath` и `<NuxtLinkLocale>`.
- Определение языка по браузеру с сохранением в cookie.
- SEO-теги: `useLocaleHead` выводит ссылки `hreflang`, `og:locale` и `<html lang>`.
- Файлы локалей, загружаемые по локалям, а не все при старте.

Одного этого достаточно, чтобы оправдать модуль для контентного сайта с несколькими страницами. У него то же ограничение, что и у `vue-i18n`: каталог покрывает целую локаль, поэтому примерно после десяти страниц SSR payload несёт тексты всех маршрутов. Чтобы его разбить, придётся вручную подключать сообщения по маршрутам или переходить на изолированный контент.

Чтобы сохранить API `@nuxtjs/i18n`, а контент отдавать через Intlayer, [compat-адаптер `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/nuxtjs-i18n.md) повторяет его composables для роутинга. [Руководство по Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md) описывает настройку с нуля.

- [Compat-адаптер `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/nuxtjs-i18n.md)
- [Руководство по Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md)

## Где каждая библиотека проигрывает

- **`vue-i18n`**: тяжёлый runtime, собственный формат множественных форм, типы опциональны и хрупки при ленивой загрузке, по умолчанию нет ограничения по маршрутам, неиспользуемые ключи незаметно накапливаются. Если оставить `legacy: true` в приложении на Vue 3, сохраняется слой совместимости с Vue 2 и теряется типизация `useI18n()`.
- **`fluent-vue`**: приятный синтаксис сообщений, нет типов ключей, а конфигурация Vite по умолчанию собирает все языки в каждую страницу.
- **`@tolgee/vue`**: нет типов ключей, а главная причина его выбрать это редактирование в контексте.
- **Paraglide**: сгенерированные файлы коммитятся в репозиторий, регенерация перед каждым push, а локаль определяется при каждом вызове сообщения, а не читается из реактивного store. В ноябре 2026 года проект присоединился к General Translation.
- **Intlayer**: обязательный плагин сборки, меньшая экосистема, нативный синтаксис не ICU (ICU идёт через опцию `format` или compat-адаптеры), разбиение по маршрутам пока не подтверждено бенчмарком Vue, а контент по замыслу распределён по codebase, поэтому для экспорта одного JSON переводчику нужен tooling.

## Как каждый вариант выглядит в коде

Один и тот же компонент, сводка корзины с заголовком и множественной формой, написанный с каждым кандидатом. Интересен не шаблон, а то, где живёт контент и что о нём знает `vue-tsc`.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Французский">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Испанский">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Множественные формы через вертикальную черту это собственный формат vue-i18n, а не ICU, а `{count}` это именованная интерполяция. Шаблоны также могут вызывать глобальный `$t`. `t` принимает любую строку, если не передать generic схемы сообщений в `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Французский">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Испанский">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Синтаксис Fluent хорошо справляется с множественными формами и грамматическими вариантами. Идентификаторы сообщений это нетипизированные строки, а плагин Vite собирает все локали в каждую страницу.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Французский">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Испанский">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Каждое сообщение это сгенерированная типизированная функция, поэтому отсутствующий ключ даёт ошибку импорта. Папка `paraglide/` генерируется в ваш репозиторий и пересоздаётся при каждом изменении.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      ru: "Ваша корзина",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      ru: plural({
        one: "{{count}} товар",
        few: "{{count}} товара",
        many: "{{count}} товаров",
        other: "{{count}} товаров",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Все локали в одном файле рядом с компонентом. Типы генерируются при сборке, поэтому `title` автодополняется, а опечатка роняет `vue-tsc`. `<title />` рендерит узел, на который может нацелиться визуальный редактор; `{{ items(props.count) }}` возвращает обычную строку.

  </Tab>
</Tabs>

Уже используете `vue-i18n`? [Compat-адаптер `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/vue-i18n.md) подменяет пакет через алиас на уровне bundler, так что `useI18n()`, `$t`, pipe plurals и `v-t` продолжают работать, а контент отдаёт Intlayer. [Руководство по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_vue-i18n_to_intlayer.md) описывает последующий отказ от адаптера, и есть [отдельное руководство для Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Compat-адаптер `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/vue-i18n.md)
- [Руководство по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_vue-i18n_to_intlayer.md)
- [Руководство для Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_nuxtjs_i18n_to_intlayer.md)

## Прежде чем решиться

Таблица возможностей показывает, что библиотека умеет сегодня. Эти пункты показывают, каково будет с ней жить.

**Проверьте активность репозитория.**

Коммиты, скорость ответа на issues и вышел ли последний минорный релиз в этом году. Хорошая архитектура без мейнтейнера это отложенная миграция.

![Рейтинг библиотек i18n для JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Узнайте, кто платит мейнтейнеру и что он продаёт.**

Несколько i18n-библиотек для Vue связаны с компанией, которая продаёт управление переводами:

- `vue-i18n`: Crowdin спонсирует его мейнтейнера на GitHub.
- `@tolgee/vue`: библиотека служит точкой входа в собственную платформу Tolgee.
- Paraglide: присоединился к General Translation 16 ноября 2026 года, и его README теперь рекомендует GT для перевода файлов сообщений.

Мейнтейнерам нужно финансирование, и спонсорство это то, на чём держится большая часть open source. Но оно всё равно влияет на roadmap: компании, которая выставляет счёт за каждое размещённое или обработанное слово, мало смысла делать перевод бесплатным внутри вашего toolchain. Intlayer не берёт плату за слова. `intlayer fill` вызывает модель с вашим собственным ключом, а у [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md) нет ограничений по местам, словам или проектам.

- [Self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

**Готова ли библиотека к работе с ИИ-агентами?**

Агенты по-прежнему плохо справляются с i18n: забывают локали, придумывают ключи и смешивают синтаксисы сообщений. Поставляет ли библиотека [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md) или [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md), чтобы агент мог просматривать, заполнять и тестировать контент? И оптимизирована ли загрузка контента по умолчанию, или кому-то придётся каждый квартал пересматривать namespaces и lazy-импорты?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)
- [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)

**Обнаружение неиспользуемого контента.**

Каталоги только растут. Сборка Intlayer удаляет неиспользуемые поля и логирует их (`build.purge`). Paraglide приходит к тому же через архитектуру, поскольку невызываемая функция сообщения удаляется при tree-shaking. Всё остальное оставляет чистку вам.

**Developer experience.**

Ищите [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md) или [расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md), которое показывает переводы при наведении, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md) для заполнения и тестирования контента, [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md), который извлекает захардкоженные строки, и возможность для не-разработчиков редактировать контент ([визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) или [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)) без pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [Расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [Визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Остаётся ли vue-i18n правильным выбором по умолчанию в 2027 году?">

Для большинства приложений на Vue да. Экосистема самая большая, документация подробная, а издержки предсказуемы: тяжёлый runtime, собственный формат множественных форм и ограничение по маршрутам, которое вам придётся строить и поддерживать самим.

</Question>

<Question title="Какая версия vue-i18n работает с Vue 3?">

Версии 9 и новее рассчитаны на Vue 3, версия 8 предназначена для Vue 2. На Vue 3 используйте Composition API (`legacy: false`) и `useI18n()` в `<script setup>`.

</Question>

<Question title="Использовать @nuxtjs/i18n или подключать vue-i18n в Nuxt вручную?">

Используйте модуль, если только у вас не нестандартный роутинг или в приложении мало страниц. Ручная настройка означает, что маршруты локалей, middleware, `hreflang` и sitemap придётся строить заново самим, а это сложнее, чем кажется.

</Question>

<Question title="Нужна ли мне библиотека на основе компилятора?">

Только если размер bundle, SSR payload, сгенерированные типы или проверка недостающих ключей при сборке действительно входят в требования. Статья [компилятор vs декларативная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md) объясняет, что дают компиляторы и где они могут ошибаться.

- [Компилятор vs декларативная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Влияет ли выбор библиотеки на SEO?">

Косвенно. Поисковым роботам важны роутинг, `hreflang`, `<html lang>` и наличие текста в HTML, отрендеренном на сервере. См. [руководство по hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/hreflang_guide_multilingual_seo.md).

- [Руководство по hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Что почитать дальше

- [Бенчмарк i18n для Vue: размер bundle, утечка контента и время переключения локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md)
- [vue-i18n vs Intlayer: сравнение по возможностям](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/vue-i18n_vs_intlayer.md)
- [Устарел ли vue-i18n?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/is_vue-i18n_outdated.md)
- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)
- [Компилятор vs декларативная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)
- [i18n по компонентам vs централизованная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md)
- [Настройка i18n в приложении Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+vue.md)
- [Приложение Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md)

Такое же руководство для

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_solid_i18n_library.md)

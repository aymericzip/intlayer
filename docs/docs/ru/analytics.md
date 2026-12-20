---
createdAt: 2026-07-08
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Analytics: показы контента и A/B-тесты"
description: Узнайте, как @intlayer/analytics отслеживает просмотры страниц/локалей и показы контента, а также как использовать это для проведения A/B-тестирования вашего контента Intlayer.
keywords:
  - Analytics
  - A/B-тестирование
  - Аудитория
  - Интернационализация
  - Документация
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
    changes: "`useTracker()` заменяет `useConversion()` и `useExperiment()`: эксперименты задаются во флагах, цели атрибутируются автоматически"
  - version: 10.0.0
    date: 2026-12-13
    changes: "Экспорты Analytics перенесены в точку входа `/analytics` (например, `react-intlayer/analytics`) и удалены из корня пакета"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Аналитика включена по умолчанию, если установлен `@intlayer/analytics`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, пакет @intlayer/analytics, отслеживание на уровне провайдера/узла, A/B-тестирование, дашборд"
author: aymericzip
---

# Документация Intlayer Analytics

`@intlayer/analytics`: это дополнительный пакет, который показывает, **какой контент на самом деле видят** ваши посетители (какая страница, в какой локали и какой именно фрагмент переведенного контента), чтобы вы могли лучше понимать свою аудиторию и **проводить A/B-тестирование контента**.

## Содержание

<TOC/>

## Что отслеживается

`@intlayer/analytics` объединяет в пакеты три типа анонимных событий:

| Событие            | Где фиксируется                           | О чем оно говорит                                                                                                         |
| ------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | На уровне провайдера (`IntlayerProvider`) | Какую страницу и локаль просмотрел пользователь при начальной загрузке, смене маршрута или смене локали.                  |
| `content_exposure` | На уровне узла (`useIntlayer` / плагины)  | Какой ключ словаря / путь к ключу был фактически разрешен и отображен, и, если это часть эксперимента, какой **вариант**. |
| `conversion`       | Везде, где вы вызываете `track()`         | Достигнутая цель (регистрация, клик, покупка…), которая также засчитывается ветке каждого запущенного эксперимента.       |

События собираются в памяти и отправляются как **один пакетный запрос примерно каждые 20 секунд**, а не при каждом нажатии клавиши или рендеринге, поэтому аналитика никогда не влияет на время первого рендеринга и не добавляет запросы на каждое взаимодействие.

## Как это работает для A/B-тестирования контента

[Эксперименты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md) решают, какое значение флага, а значит, какой [вариант](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/variants.md) контента получает каждый посетитель. Analytics замыкает цикл без дополнительного кода:

1. Каждый просмотр страницы записывает ветку каждого эксперимента, в котором участвует посетитель.
2. Каждый посетитель, достигший цели `track()`, засчитывается этим веткам один раз, на любой странице.
3. Страница эксперимента в дашборде сравнивает ветки и сообщает, когда одна из них побеждает.

- [A/B-тестирование](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md)

## Почему Intlayer Analytics, а не Google Analytics?

Google Analytics считает трафик. Intlayer Analytics также показывает, какой контент и какой перевод увидел каждый посетитель, прямо на платформе, где вы этот контент редактируете.

<AccordionGroup>
<Accordion header="Лёгкость">

Клиент весит **около 3,5 KB в gzip**, загружается лениво (lazy) из вашего собственного бандла и отправляет **один пакетный запрос примерно раз в 20 секунд**. Google Analytics загружает `gtag.js` со стороннего домена: около 150 KB в сжатом виде и 450 KB JavaScript для парсинга (замер в декабре 2026).

</Accordion>
<Accordion header="Платформа «всё в одном»">

Контент, переводы, варианты, A/B-тесты, конверсии и аналитика находятся в **одном дашборде и одном API**. В Google Analytics нет A/B-тестов с момента закрытия Google Optimize в сентябре 2023 года, поэтому нужен второй инструмент и код, который их связывает.

</Accordion>
<Accordion header="Создано для мультиязычных приложений">

Intlayer записывает **локаль, которую ваше приложение действительно отдало**, тогда как параметр «Язык» в Google Analytics отражает настройку браузера. Локаль и страна выводятся в отдельных отчётах, ведь не все франкоязычные живут во Франции. Каждый показ указывает ключ словаря, локаль и отображённый вариант, поэтому вы видите, какой перевод работает.

</Accordion>
<Accordion header="Конфиденциальность">

**Никаких cookies**, тогда как Google Analytics ставит cookies `_ga` сроком на два года. ID сессии свой для каждой вкладки и ротируется; бэкенд хранит только его SHA-256 хэш, никогда не хранит IP-адрес и определяет местоположение посетителей только до уровня страны. Ничего не передаётся в Google, а бэкенд можно [развернуть у себя](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md) (self-host), чтобы данные оставались на вашей инфраструктуре. Rollout флагов и эксперименты добавляют один анонимный cookie, `INTLAYER_VISITOR`, который оставляет посетителя в той же ветке.

</Accordion>
<Accordion header="Plug and play">

Никакого тега script, никакого tag manager, никакого кода событий. Установите `@intlayer/analytics`: провайдер Intlayer, который вы уже подключаете, записывает просмотры страниц, смены локали и показы контента, используя вашу существующую конфигурацию `editor`.

</Accordion>
<Accordion header="Долгая история">

Дневные итоги просмотров страниц, показов контента и конверсий **никогда не удаляются**, так что можно сравнивать год к году. Активные пользователи охватывают последние 400 дней. В стандартных ресурсах Google Analytics 4 данные на уровне событий для исследований хранятся максимум 14 месяцев.

</Accordion>
<Accordion header="ИИ-агенты">

С ключом доступа [MCP-сервер Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md) даёт вашему ИИ-агенту и аналитику, и словари. Агент может найти отстающую локаль, переписать её перевод или call to action, а затем прочитать результаты A/B-теста.

</Accordion>
</AccordionGroup>

## Установка

`@intlayer/analytics`: **опциональная зависимость** каждого пакета фреймворка (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), поэтому в большинстве проектов он уже установлен. Установите его явно, если ваша конфигурация пропускает опциональные зависимости (`npm install --no-optional`, …):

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

Чтобы включить аналитику, достаточно установить пакет: значение `analytics.enabled` по умолчанию равно `true`, а `@intlayer/config` приводит его к `false`, если пакет не найден в вашем проекте. Если вы её не установите, все точки интеграции будут разрешаться в пустые операции (no-op), см. [Нулевые затраты, если не установлено](#нулевые-затраты-если-не-установлено) ниже.

## Настройка

Аналитике не нужна настройка, чтобы начать работу: она **включена по умолчанию** и **переиспользует существующий блок конфигурации `editor`** для эндпоинта и ключа проекта.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: "your-client-id", // Также используется как ключ проекта аналитики
    clientSecret: "your-client-secret",
  },
  studio: {
    backendURL: "https://back.intlayer.org", // Также используется как конечная точка для сбора аналитики
  },
};

export default config;
```

- `studio.backendURL`: базовый URL, на который отправляются события аналитики (`POST {backendURL}/api/analytics/events`).
- `auth.clientId`: открытый ключ проекта, присваиваемый каждому принятому событию. Он также действует как **переключатель включения**: аналитика остается полностью отключенной (и удаляется при tree-shaking, см. ниже), пока не настроен `clientId`.

Если вы самостоятельно размещаете (self-host) Intlayer, аналитика автоматически указывает на ваш собственный экземпляр, поскольку она использует общий `studio.backendURL`.

### Как отключить

Необязательный блок `analytics` настраивает, или полностью отключает, сбор данных:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // По умолчанию: true, исключает всю интеграцию из сборки
    flushInterval: 20_000, // Миллисекунды между двумя пакетными отправками
    sampleRate: 1, // Доля записываемых сессий, от 0 (ни одной) до 1 (все)
  },
};

export default config;
```

Удаление `@intlayer/analytics` даёт тот же эффект, что и `enabled: false`. Полный список полей см. в [справочнике по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md#analytics-configuration).

- [Справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md#analytics-configuration)

## Использование

### Автоматическое отслеживание на уровне провайдера

Никаких изменений в коде не требуется. Как только установлен `@intlayer/analytics` и настроен `auth.clientId`, `IntlayerProvider` автоматически:

- инициализирует клиент аналитики при монтировании,
- записывает `page_view` при начальной загрузке,
- записывает `page_view` при каждой смене локали,
- запускает цикл очистки (flush) с интервалом около 20 с и отправляет оставшиеся события при размонтировании / закрытии вкладки (через `navigator.sendBeacon`, с откатом на `fetch(..., { keepalive: true })`).

Точка входа отличается для каждого фреймворка, но в любом случае это то же самое место, где вы уже настраиваете Intlayer, поэтому добавлять ничего не нужно:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` монтирует провайдер аналитики внутренне.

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

    `next-intlayer` реэкспортирует `IntlayerProvider` из React, поэтому аналитика подключается так же.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    Плагин `intlayer` регистрирует хуки аналитики в жизненном цикле корневого компонента.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > В случае с Nuxt пакет `nuxt-intlayer` устанавливает плагин за вас: делать ничего не нужно.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` запускает аналитику из компонента, который настраивает Intlayer.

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

    `IntlayerProvider` монтирует провайдер аналитики внутренне.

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

    `IntlayerProvider` монтирует провайдер аналитики отложенно (lazy), поэтому этот чанк не попадает в критический путь загрузки.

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

    `provideIntlayer()` уже включает в себя `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Используйте `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) отдельно только если вы управляете провайдерами по отдельности.

  </Tab>
</Tabs>

### Автоматическое отслеживание на уровне узла

Каждый раз, когда `useIntlayer` разрешает фрагмент контента для отображения, интерпретатор сообщает о событии `content_exposure` для этого точного `dictionaryKey` + пути к ключу + локали, опять же, никаких изменений в коде не требуется. Повторяющиеся показы одного и того же узла в пределах окна очистки объединяются в одно событие со счетчиком (`count`), поэтому список, перерисовывающийся 50 раз, не отправляет 50 событий.

### Отслеживание целей

Вызывайте `track()` там, где посетитель достигает цели: регистрация, клик по call to action, покупка. `useTracker()` экспортируется каждым пакетом фреймворка с одной и той же сигнатурой:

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

Передайте значение, чтобы суммировать его по цели, например выручку: `track("purchase", { value: 49 })`.

Каждая цель отображается в разделе **Сигналы** страницы Analytics. Если посетитель участвует в [эксперименте](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md), цель также засчитывается ветке, которую он получил: ничего передавать не нужно.

- [A/B-тестирование](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md)

## Конфиденциальность и производительность

- **Анонимность по дизайну**: сессии идентифицируются по ротируемому id; сервер когда-либо сохраняет только **SHA-256 хэш** этого id, никогда сам id и никогда IP-адрес.
- **Эксперименты**: id `INTLAYER_VISITOR` отправляется только с показами и целями экспериментов, поэтому каждый посетитель учитывается один раз.
- **Приблизительное местоположение**: только код страны, полученный из заголовков геолокации CDN (`cf-ipcountry`, `x-vercel-ip-country`, ...), IP не считывается и не сохраняется.
- **URL исключают параметры поиска** по умолчанию, поэтому строки запроса никогда не фиксируются.
- **Семплирование**: `sampleRate` позволяет сохранять только часть событий показа контента в приложениях с высоким трафиком.
- **Пакетная передача**: один запрос примерно каждые 20 секунд (`flushInterval`) или раньше, если буфер заполнен (`maxBufferSize`), никогда не отправляется один запрос на каждое событие.

### Нулевые затраты, если не установлено

Без установленного `@intlayer/analytics`, с `analytics.enabled: false` или без `auth.clientId` интеграция удаляется из бандла при сборке: никакого лишнего кода, запросов и ошибок.

Сессии в визуальном редакторе Intlayer никогда не учитываются.

## Дашборд: Страница Analytics

Как только ваш проект соберет события, страница **Analytics** в [Intlayer Studio](https://studio.intlayer.org/analytics) (видна в боковой панели после выбора проекта) покажет:

- **Активные пользователи**: уникальные посетители за выбранное скользящее окно (7 / 30 / 90 дней).
- **Пользователи сегодня** и **пользователи за последние 7 дней**.
- **Просмотры страниц** за выбранное окно.
- **График динамики** уникальных посетителей по дням.
- Вкладки с разбивкой по **Локалям** и **Местоположению**, ранжирующие вашу аудиторию по локали и по стране.
- **Сигналы**: каждая цель, отправленная через `track()`, по дням, и эксперименты, которые её учли.

## Полезные ссылки

- [Динамические словари - Коллекции и варианты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Руководство по самостоятельному хостингу (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

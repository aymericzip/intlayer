---
createdAt: 2026-07-08
updatedAt: 2026-12-30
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
  - version: 10.1.0
    date: 2026-12-30
    changes: "Вошедшие пользователи и их атрибуты через `identify()`, фильтры по языку, типу посетителя и атрибуту в Studio, `analytics.domains`, визиты команды исключены из отчётов, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` заменяет `useConversion()` и `useExperiment()`: эксперименты задаются во флагах, цели атрибутируются автоматически. Экспорты Analytics перенесены в точку входа `/analytics` (например, `react-intlayer/analytics`) и удалены из корня пакета"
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

События собираются в памяти и отправляются как **один пакетный запрос примерно каждые 20 секунд**, а не при каждом нажатии клавиши или рендеринге, поэтому аналитика никогда не влияет на время первого рендеринга. Исключение: цель `track()` отправляется сразу.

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

Клиент весит **около 4 KB в gzip**, загружается лениво (lazy) из вашего собственного бандла и отправляет **один пакетный запрос примерно раз в 20 секунд**. Google Analytics загружает `gtag.js` со стороннего домена: около 150 KB в сжатом виде и 450 KB JavaScript для парсинга (замер в декабре 2026).

</Accordion>
<Accordion header="Платформа «всё в одном»">

Контент, переводы, варианты, A/B-тесты, конверсии и аналитика находятся в **одном дашборде и одном API**. В Google Analytics нет A/B-тестов с момента закрытия Google Optimize в сентябре 2023 года, поэтому нужен второй инструмент и код, который их связывает.

</Accordion>
<Accordion header="Создано для мультиязычных приложений">

Intlayer записывает **локаль, которую ваше приложение действительно отдало**, тогда как параметр «Язык» в Google Analytics отражает настройку браузера. Локаль и страна выводятся в отдельных отчётах, ведь не все франкоязычные живут во Франции. Каждый показ указывает ключ словаря, локаль и отображённый вариант, поэтому вы видите, какой перевод работает.

</Accordion>
<Accordion header="Конфиденциальность">

**Никаких cookies**, тогда как Google Analytics ставит cookies `_ga` сроком на два года. ID сессии свой для каждой вкладки и ротируется; бэкенд хранит только его SHA-256 хэш и никогда не хранит IP-адрес. Дневная статистика сохраняет только страну, а live-режим дополнительно хранит город и координаты, округлённые примерно до 1 км, в течение часа. Ничего не передаётся в Google, а бэкенд можно [развернуть у себя](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md) (self-host), чтобы данные оставались на вашей инфраструктуре. Rollout флагов и эксперименты добавляют один анонимный cookie, `INTLAYER_VISITOR`, который оставляет посетителя в той же ветке. Опция [`crossDomain`](#визиты-между-поддоменами), отключённая по умолчанию, добавляет cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Никакого тега script, никакого tag manager, никакого кода событий. Установите `@intlayer/analytics`: провайдер Intlayer, который вы уже подключаете, записывает просмотры страниц, смены локали и показы контента, используя вашу существующую конфигурацию `auth` и `studio`.

</Accordion>
<Accordion header="Долгая история">

Дневные итоги просмотров страниц, показов контента и конверсий **никогда не удаляются**, так что можно сравнивать год к году. Активные пользователи охватывают последние 400 дней. В стандартных ресурсах Google Analytics 4 данные на уровне событий для исследований хранятся максимум 14 месяцев.

</Accordion>
<Accordion header="ИИ-агенты">

С ключом доступа [MCP-сервер Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md) даёт вашему ИИ-агенту и аналитику, и словари. Агент может найти отстающую локаль, переписать её перевод или call to action, а затем прочитать результаты A/B-теста.

</Accordion>
</AccordionGroup>

## Установка

`@intlayer/analytics`: **опциональная зависимость** каждого пакета фреймворка (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), поэтому в большинстве проектов он уже установлен. Установите его явно, если ваша конфигурация пропускает опциональные зависимости (`npm install --no-optional`, установка с `NODE_ENV=production` в некоторых пакетных менеджерах, …):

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

Установка пакета включает аналитику, когда задан `auth.clientId`: значение `analytics.enabled` по умолчанию равно `true`, а `@intlayer/config` приводит его к `false`, если пакет не найден в вашем проекте. Если вы её не установите, все точки интеграции будут разрешаться в пустые операции (no-op), см. [Нулевые затраты, если не установлено](#нулевые-затраты,-если-не-установлено) ниже.

## Настройка

Аналитике не нужна настройка, чтобы начать работу: она **включена по умолчанию** и **переиспользует существующие блоки конфигурации `auth` и `studio`** для эндпоинта и ключа проекта.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Только домены проекта могут отправлять события
    clientId: "your-client-id", // Также используется как ключ проекта аналитики
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Также используется как конечная точка для сбора аналитики
  },
};

export default config;
```

- `auth.backendURL`: базовый URL, на который отправляются события аналитики (`POST {backendURL}/api/public/events`).
- `auth.clientId`: **открытый** ключ проекта. Он идентифицирует проект, когда SDK запрашивает токен для приёма событий, и служит **переключателем включения**: аналитика остаётся полностью отключённой (и удаляется при tree-shaking, см. ниже), пока `clientId` не настроен.
- `auth.clientSecret`: **никогда не используется аналитикой и никогда не отправляется в браузер.** Это исключительно серверный секрет.

Ключу доступа не нужно особое право, чтобы отправлять события. Право `analytics:read` относится только к чтению отчётов, например из MCP-сервера.

`auth.applicationURL` обязателен и отправляется в проект командой `npx intlayer config push`. Записываются только события с этого домена и его поддоменов или с [других доменов проекта](#саиты-на-нескольких-доменах). Для `https://example.com` принимаются `www.example.com` и `fr.example.com`. События с `localhost`, с preview-развёртываний на другом домене и запросы без заголовка `Origin`, например от нативных приложений, игнорируются. Если staging работает на другом домене, создайте [окружение](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/projects.md#use-environments) и отправьте его URL командой `npx intlayer config push --env staging`. Его события будут приниматься и учитываться в тех же отчётах.

Используйте один проект на приложение: тогда отчёты проекта описывают одну аудиторию, а его флаги и ключи доступа влияют только на это приложение. Проекты могут [использовать общие словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md#projectids-string), поэтому один и тот же контент доступен нескольким приложениям.

Если ключ доступа отклонён, SDK пишет ошибку в консоль браузера. Либо такого ключа нет (проверьте `auth.clientId`), либо страница находится не на [домене проекта](#саиты-на-нескольких-доменах).

Если вы самостоятельно размещаете (self-host) Intlayer, аналитика автоматически указывает на ваш собственный экземпляр, поскольку она использует общий `auth.backendURL`.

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
- записывает `page_view` при каждой смене маршрута или локали,
- запускает цикл очистки (flush) с интервалом около 20 с и отправляет оставшиеся события при размонтировании / закрытии вкладки (через `fetch(..., { keepalive: true })`, с откатом на `navigator.sendBeacon`).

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
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Синхронизирует локаль при переходе между локалями
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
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

Каждый раз, когда `useIntlayer` разрешает фрагмент контента для отображения, интерпретатор сообщает о событии `content_exposure` для этого точного `dictionaryKey` + пути к ключу + локали, опять же, никаких изменений в коде не требуется. Каждый узел учитывается один раз за просмотр страницы: список, перерисованный 50 раз, отправляет одно событие, а не 50.

### Отслеживание целей

Вызывайте `track()` там, где посетитель достигает цели: регистрация, клик по call to action, покупка. `useTracker()` имеет одинаковую сигнатуру в каждом из этих пакетов фреймворков:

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

### Вошедшие пользователи

`identify()` сообщает Intlayer, какой пользователь посещает приложение, с помощью JWT, который ваше приложение уже ему выдаёт. Тогда пользователь учитывается один раз в день, даже на нескольких устройствах. Вы также можете описать пользователя, чтобы сравнивать группы в отчётах.

Укажите, кто подписывает токены, затем выполните `npx intlayer config push`. Пропустите этот шаг, если вы уже задали `database.auth.jwt` для [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_database.md): аналитика по умолчанию использует тех же издателей.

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

Вызывайте `identify()`, когда пользователь входит, и `identify(null)`, когда он выходит:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Ваша библиотека аутентификации

  const token: string = getToken(); // JWT пользователя

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Необязательно: что вы знаете о пользователе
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

`useTracker()` возвращает `identify` в пакете каждого фреймворка. Вызывайте его снова, когда библиотека аутентификации обновляет токен, как это делает эффект выше. С истёкшим токеном следующие события учитываются без пользователя.

- Сервер Intlayer проверяет подпись токена. Отклонённый токен ничего не блокирует: визит учитывается как анонимный.
- `session` принимает любой атрибут, известный вашему приложению, например `plan` или `company_size`. Обязательных нет: пропускайте те, которых у вас нет, даже если только для части пользователей.
- Сохраняется не более 20 атрибутов, всего 2 KB. Имя начинается с буквы и содержит буквы, цифры, `_` или `-`. Значения: текст, числа или булевы значения. Имена и значения содержат не более 64 символов. Остальные игнорируются.
- Сервер превращает `age` в диапазон, например `25-34`, и не хранит точный возраст.
- Атрибуты появляются в аудитории в разделе **Вошедшие пользователи**, в разделе **Сравнение** [воронок](#воронки) и в [фильтрах](#фильтрация-посетителеи).
- Они применяются только к новым визитам. Прошлая статистика не меняется.

> Никогда не отправляйте атрибут, который идентифицирует человека, например email или имя. Возраст и пол являются персональными данными: сообщите посетителям, что вы их собираете.

### Ваша команда

Визиты участников вашего проекта имеют профиль `team`, который отчёты исключают, если вы его не выберете. Они также исключаются из результатов экспериментов. Визит относится к команде в одном из этих случаев:

- **То же устройство, что и в Studio**: участник открывал Studio в той же сети и в том же браузере за последние 30 дней.
- **Тот же email**: JWT, переданный в `identify()`, содержит email участника, а claim `email_verified` равен `true`.

Участник, который заходит на сайт из сети, где он никогда не открывал Studio, учитывается как посетитель. И наоборот, посетитель с той же сетью и точно той же версией браузера, что у участника, например в одном офисе, принимается за команду. Включите `deviceSignature`, чтобы их различать:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // По умолчанию: false
  },
};

export default config;
```

Тогда SDK также сравнивает размер экрана, число ядер процессора, платформу, количество точек касания, часовой пояс и языки устройства.

> Чтение этих признаков является формой fingerprinting, которая в Европейском союзе требует согласия посетителя. SDK не читает их, пока опция `isCookieEnabled` провайдера Intlayer равна `false`. По умолчанию эта опция равна `true`: если на сайте есть баннер согласия, передавайте `false`, пока посетитель не согласится.

## Сайты на нескольких доменах

Приложение может отдавать языки с поддоменов (`fr.example.com`) или с других доменов (`example.cn`). Используйте везде один и тот же ключ доступа: тогда визиты учитываются в одних и тех же отчётах.

- **Поддомены** `auth.applicationURL` принимаются всегда.
- **Домены локалей**, заданные в [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md#конфигурация-маршрутизации-(routing)>), тоже принимаются.
- **Любой другой домен**, например зеркало сайта, указывается в `analytics.domains`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com",
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
  analytics: {
    domains: ["example.app"],
  },
};

export default config;
```

После изменения этих доменов выполните `npx intlayer config push`: бэкенд читает их из проекта. Каждый домен также принимает свои поддомены.

Отчёты не разделяют визиты по доменам. Чтобы сравнить версии сайта, [фильтруйте по языку](#фильтрация-посетителеи).

## Визиты между поддоменами

По умолчанию посетитель, который переходит с `example.com` на `app.example.com`, начинает новый визит. Включите `crossDomain` в конфигурации каждого приложения, чтобы сохранить тот же идентификатор визита:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // По умолчанию: false
  },
};

export default config;
```

SDK хранит идентификатор визита в cookie `INTLAYER_SESSION` на самом широком домене, который принимает браузер, поэтому указывать домен не нужно. Cookie удаляется после 30 минут без просмотров страниц и целей. Вкладки, открытые на сайте, считаются тогда одним визитом.

- Разные домены (`example.com` и `example.app`) сохраняют отдельные визиты.
- Отчёты и воронки по-прежнему читают только один проект за раз.

> Для этого cookie может требоваться согласие посетителя, в частности в Европейском союзе. SDK не записывает его и удаляет, пока опция `isCookieEnabled` провайдера Intlayer равна `false`.

## Конфиденциальность и производительность

- **Анонимность по дизайну**: сессии идентифицируются по ротируемому id; сервер когда-либо сохраняет только **SHA-256 хэш** этого id, никогда сам id и никогда IP-адрес.
- **Вошедшие пользователи**: с [`identify()`](#вошедшие-пользователи) данные становятся псевдонимными. Бэкенд хранит хеш id пользователя с секретным ключом, разный в каждом проекте, и атрибуты `session`. Он никогда не хранит токен или email. Упомяните это в политике конфиденциальности.
- **Устройства команды**: хранятся только устройства участников, которые открывают Studio, в виде хешей с секретным ключом, в течение 30 дней. Хеш посетителя сравнивается с ними, а затем удаляется.
- **Эксперименты**: id `INTLAYER_VISITOR` отправляется только с показами и целями экспериментов, поэтому каждый посетитель учитывается один раз.
- **Визиты**: для расчёта [воронок](#воронки) страницы и цели каждой сессии хранятся по порядку 91 день вместе с хешем id сессии, локалью и кодом страны.
- **Местоположение**: дневная статистика и визиты хранят только код страны. Live-режим дополнительно хранит город и координаты, округлённые примерно до 1 км, в течение часа. Всё это берётся из заголовков геолокации CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Если в них нет координат, бэкенд ищет IP в локальной базе и затем отбрасывает его (`GEOIP_DISABLED=true` отключает это при self-hosting).
- **URL исключают параметры поиска** по умолчанию, поэтому строки запроса никогда не фиксируются.
- **Семплирование**: `sampleRate` записывает только часть сессий в приложениях с высоким трафиком. Цели и показы экспериментов записываются всегда. При значении ниже `1` воронка, в которой есть и страницы, и цели, не учитывает пропущенные визиты.
- **Пакетная передача**: один запрос примерно каждые 20 секунд (`flushInterval`) или раньше, когда в буфере накопится 500 событий. Только цель `track()` отправляется сразу.

### Нулевые затраты, если не установлено

Без установленного `@intlayer/analytics`, с `analytics.enabled: false` или без `auth.clientId` интеграция удаляется из бандла при сборке: никакого лишнего кода, запросов и ошибок.

Сессии в визуальном редакторе Intlayer никогда не учитываются.

## Проверка работы

Новые события появляются в Studio не сразу. Чтобы проверить настройку, не дожидаясь их, используйте один из способов:

- **В Studio**: пока на странице **Analytics** нет данных, на ней есть кнопка, которая проверяет настройку.
- **На вашем сайте**: откройте [расширение Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/chrome_extension.md#проверка-функции-intlayer-вашего-саита), нажмите **Проверить функции Intlayer**, войдите, затем нажмите **Проверить аналитику**.

Ни один из способов не требует маршрута в вашем приложении. Сервер Intlayer открывает ваш `auth.applicationURL` как посетитель и смотрит, что отправляет SDK. Он проверяет, что:

1. SDK есть на странице: `@intlayer/analytics` установлен, и `auth.clientId` был задан на этапе сборки.
2. Ключ доступа существует и принадлежит вашему проекту.
3. Страница находится на [домене проекта](#саиты-на-нескольких-доменах).

Это посещение не учитывается в статистике. Сайт должен быть публичным: `localhost` проверить нельзя.

## Дашборд: Страница Analytics

Как только ваш проект соберет события, страница **Analytics** в [Intlayer Studio](https://studio.intlayer.org/analytics) (видна в боковой панели после выбора проекта) покажет:

- **Активные пользователи**: уникальные посетители за выбранное окно, от live-режима и последнего часа до 3 лет. Окна длиннее 30 дней появляются, когда накоплено достаточно истории.
- **Пользователи сегодня** и **пользователи за последние 7 дней**.
- **Просмотры страниц** за выбранное окно.
- **График динамики** уникальных посетителей по дням.
- Вкладки с разбивкой по **Локалям**, **Местоположению** и **Страницам**, ранжирующие вашу аудиторию по локали, стране и странице.
- **Сигналы**: по одному графику на каждую цель, отправленную через `track()`, по дням, с экспериментами, которые её учли.
- **Воронки**: доля визитов, которые переходят от одного шага к следующему, по локалям и странам.

По умолчанию учитываются все посетители, кроме [вашей команды](#ваша-команда).

<StudioView page="analytics" />

### Фильтрация посетителей

У каждой вкладки есть своя кнопка фильтра, которая действует только на эту вкладку. В аудитории, сигналах и воронках выберите, каких посетителей учитывать:

- **Язык**: языки вашего проекта. Воронка оставляет визиты, первый шаг которых сделан на одном из них.
- **Тип посетителя**: все посетители, [вошедшие пользователи](#вошедшие-пользователи) или анонимные посетители.
- **Моя команда**: [ваша команда](#ваша-команда) по умолчанию исключена. Включите её вместе с другими посетителями или покажите только свою команду.
- **Атрибуты**: отдельный раздел для каждого атрибута, который приложение отправило в `identify()` за последние 90 дней, с 50 самыми частыми значениями. **Не указано** выбирает вошедших пользователей без этого атрибута.

Несколько значений одного атрибута складываются. Несколько атрибутов сужают выбор: `plan: pro` и `region: Brittany` оставляют пользователей, которые соответствуют обоим.

Фильтр только по языку сохраняет все периоды, но путь пользователей тогда охватывает не более 90 последних дней. Отчёт с фильтром по типу посетителя или атрибуту рассчитывается по визитам, которые хранятся 91 день:

- Периоды длиннее 90 дней недоступны.
- `/fr/pricing` считается как `/pricing`, а страница, перезагруженная несколько раз подряд, считается один раз, поэтому просмотров может быть меньше, чем без фильтра.
- Сигналы не показывают эксперименты, которые их учли.

### Воронки

Воронка это упорядоченный список шагов, например главная страница, цены, регистрация, покупка. Откройте [вкладку «Воронки»](https://studio.intlayer.org/analytics#funnels): на ней все ваши воронки показаны в виде сетки. Нажмите **Создать**, чтобы добавить воронку.

- Ищите воронку по названию либо по странице или цели из её шагов. В фильтрах разделы **Сигналы** и **Страницы** оставляют воронки, в которых используются выбранные элементы.
- Перетащите карточку за маркер, чтобы упорядочить сетку, или переведите фокус на маркер и нажимайте клавиши со стрелками. Порядок сохраняется в вашем браузере.
- Нажмите **Развернуть** на карточке, чтобы увидеть подробности, или переключитесь на список, чтобы показать каждую воронку во всю ширину.

Открытая воронка переключается между режимами **Результаты** и **Изменить**. Название меняется в режиме **Изменить**. Воронка без названия получает имя по первому и последнему шагу, например `/pricing → signup`.

В режиме **Изменить** соберите шаги:

- Перетащите страницу или цель между двумя шагами, чтобы вставить её, или нажмите на неё, чтобы добавить в конец.
- Отпустите её на шаге, чтобы он принимал любой из вариантов. Это удобно для переведённых путей, например `/pricing` или `/tarifs`.
- Перетащите шаг, чтобы изменить порядок, или переведите фокус на его ручку и нажимайте стрелки вверх и вниз.
- Введите в поле поиска путь с `*`, чтобы охватить несколько страниц, например `/blog/*`.

**Результаты** рисуют воронку: она сужается по мере потери визитов. Под каждым шагом видно, сколько визитов потеряно, куда они перешли дальше и медианное время до следующего шага. Разверните **Сравнение**, чтобы сопоставить локали, страны или атрибуты ваших [вошедших пользователей](#вошедшие-пользователи) и увидеть шаги, на которых один из вариантов заметно ниже остальных.

Как считаются визиты:

- Один визит это одна вкладка браузера. Между двумя шагами посетитель может открывать другие страницы.
- Префиксы локали не учитываются: `/fr/pricing` считается как `/pricing`.
- Доступны периоды 7, 30 и 90 дней. Визиты до выхода воронок не включены.

Участники проекта могут сохранять воронки. Ревьюеры могут собрать и изучить воронку, но не сохранить её.

## Часто задаваемые вопросы

<FAQ>

<Question title="Почему Intlayer Analytics не показывает данные на localhost?">

События записываются только тогда, когда они приходят с домена `auth.applicationURL`, одного из его поддоменов или [другого домена проекта](#саиты-на-нескольких-доменах). Intlayer игнорирует события с `localhost`, из preview-деплоев на другом домене и запросы без заголовка `Origin`. Для staging-домена создайте окружение и отправьте его URL командой `npx intlayer config push --env staging`. Чтобы проверить публичный сайт, используйте проверку настройки в Studio или в браузерном расширении Intlayer.

</Question>

<Question title="Как узнать, на каких языках посетители пользуются моим приложением React или Next.js?">

Установите `@intlayer/analytics`, задайте `auth.clientId` и оставьте `IntlayerProvider` смонтированным. Каждый просмотр страницы записывает локаль, которую отдало приложение: при первой загрузке, смене маршрута и переключении локали. Откройте страницу Analytics в Intlayer Studio и вкладку **Locales**, чтобы ранжировать аудиторию по языкам. **Location** - отдельная вкладка, так что можно сравнить отданный язык со страной посетителя.

</Question>

<Question title="Можно ли отслеживать, какие переводы видят пользователи, без кода для событий?">

Да. Когда `useIntlayer` разрешает контент для отображения, интерпретатор отправляет событие `content_exposure` с ключом словаря, путём ключа и локалью. Если контент участвует в эксперименте, добавляется и вариант. Каждый узел учитывается один раз за просмотр страницы, поэтому повторные рендеры не завышают цифры. Вызовы `track()` нужно писать только для целей вроде регистрации или покупки.

</Question>

</FAQ>

## Полезные ссылки

- [Динамические словари - Коллекции и варианты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Руководство по самостоятельному хостингу (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

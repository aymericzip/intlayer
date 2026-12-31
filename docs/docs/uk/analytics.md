---
createdAt: 2026-07-08
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Analytics: покази контенту та A/B-тести"
description: Дізнайтеся, як @intlayer/analytics відстежує перегляди сторінок/локалей та покази контенту, і як використовувати це для проведення A/B-тестування вашого контенту в Intlayer.
keywords:
  - Аналітика (Analytics)
  - A/B Тестування
  - Аудиторія (Audience)
  - Інтернаціоналізація
  - Документація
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
    changes: "Користувачі, що увійшли, та їхні атрибути через `identify()`, фільтри за мовою, типом відвідувача й атрибутом у Studio, візити команди виключено зі звітів, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` замінює `useConversion()` і `useExperiment()`: експерименти задаються у флагах, цілі атрибутуються автоматично. Експорти Analytics перенесено до точки входу `/analytics` (наприклад, `react-intlayer/analytics`) і видалено з кореня пакета"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Аналітику увімкнено за замовчуванням, якщо встановлено `@intlayer/analytics`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, пакет @intlayer/analytics, відстеження на рівні провайдера/вузла, A/B-тестування, дашборд"
author: aymericzip
---

# Документація Intlayer Analytics

`@intlayer/analytics`: це додатковий пакет, який показує, **який контент насправді бачать** ваші відвідувачі (яку сторінку, в якій локалі та який саме фрагмент перекладеного контенту), щоб ви могли розуміти свою аудиторію та **проводити A/B-тестування контенту**.

## Зміст

<TOC/>

## Що відстежується

`@intlayer/analytics` об'єднує в пакети (batch) три типи анонімних подій:

| Подія              | Де фіксується                            | Про що вона говорить                                                                                                                           |
| ------------------ | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | На рівні провайдера (`IntlayerProvider`) | Яку сторінку та локаль переглянув користувач (сесія) під час першого завантаження, зміни маршруту або зміни локалі.                            |
| `content_exposure` | На рівні вузла (`useIntlayer` / плагіни) | Який ключ словника / шлях до ключа було фактично вирішено (resolved) та показано, і, якщо це частина експерименту, який **варіант** (variant). |
| `conversion`       | Усюди, де ви викликаєте `track()`        | Досягнута ціль (реєстрація, клік, покупка…), яка також зараховується гілці кожного запущеного експерименту.                                    |

Події збираються в пам'яті та надсилаються як **один пакетний запит приблизно кожні 20 секунд**, а не при кожному натисканні клавіші або рендерингу, тому аналітика ніколи не впливає на час першого рендерингу. Виняток: ціль `track()` надсилається одразу.

## Як це працює для A/B-тестування контенту

[Експерименти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md) вирішують, яке значення флага, а отже, який [варіант](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/variants.md) контенту отримує кожен відвідувач. Analytics замикає цикл без додаткового коду:

1. Кожен перегляд сторінки записує гілку кожного експерименту, у якому бере участь відвідувач.
2. Кожен відвідувач, який досяг цілі `track()`, зараховується цим гілкам один раз, на будь-якій сторінці.
3. Сторінка експерименту в дашборді порівнює гілки й повідомляє, коли одна з них перемагає.

- [A/B-тестування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md)

## Чому Intlayer Analytics, а не Google Analytics?

Google Analytics рахує трафік. Intlayer Analytics також показує, який контент і який переклад побачив кожен відвідувач, просто на платформі, де ви редагуєте цей контент.

<AccordionGroup>
<Accordion header="Легкість">

Клієнт важить **близько 4 KB у gzip**, завантажується ліниво (lazy) з вашого власного бандла і надсилає **один пакетний запит приблизно раз на 20 секунд**. Google Analytics завантажує `gtag.js` зі стороннього домену: близько 150 KB у стиснутому вигляді та 450 KB JavaScript для парсингу (вимірювання у грудні 2026).

</Accordion>
<Accordion header="Платформа «все в одному»">

Контент, переклади, варіанти, A/B-тести, конверсії та аналітика зібрані в **одному дашборді й одному API**. У Google Analytics немає A/B-тестів відтоді, як у вересні 2023 року закрили Google Optimize, тож потрібен другий інструмент і код, що їх поєднує.

</Accordion>
<Accordion header="Створено для багатомовних застосунків">

Intlayer записує **локаль, яку ваш застосунок справді віддав**, тоді як параметр «Мова» в Google Analytics відображає налаштування браузера. Локаль і країна виводяться в окремих звітах, адже не всі франкомовні живуть у Франції. Кожен показ вказує ключ словника, локаль і показаний варіант, тож ви бачите, який переклад працює.

</Accordion>
<Accordion header="Конфіденційність">

**Жодних cookies**, тоді як Google Analytics встановлює cookies `_ga` терміном на два роки. ID сесії свій для кожної вкладки й ротується; бекенд зберігає лише його SHA-256 хеш і ніколи не зберігає IP-адресу. Денна статистика зберігає лише країну, а live-режим додатково зберігає місто та координати, округлені приблизно до 1 км, протягом години. Нічого не передається в Google, а бекенд можна [розгорнути у себе](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md) (self-host), щоб дані залишалися на вашій інфраструктурі. Rollout флагів і експерименти додають один анонімний cookie, `INTLAYER_VISITOR`, який залишає відвідувача в тій самій гілці. Опція [`crossDomain`](#візити-між-піддоменами), типово вимкнена, додає cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Жодного тегу script, жодного tag manager, жодного коду подій. Встановіть `@intlayer/analytics`: провайдер Intlayer, який ви вже підключаєте, записує перегляди сторінок, зміни локалі та покази контенту, використовуючи вашу наявну конфігурацію `auth` і `studio`.

</Accordion>
<Accordion header="Довга історія">

Денні підсумки переглядів сторінок, показів контенту та конверсій **ніколи не видаляються**, тож можна порівнювати рік до року. Активні користувачі охоплюють останні 400 днів. У стандартних ресурсах Google Analytics 4 дані на рівні подій для досліджень зберігаються щонайбільше 14 місяців.

</Accordion>
<Accordion header="ШІ-агенти">

З ключем доступу [MCP-сервер Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md) дає вашому ШІ-агенту і аналітику, і словники. Агент може знайти локаль, що відстає, переписати її переклад або call to action, а потім прочитати результати A/B-тесту.

</Accordion>
</AccordionGroup>

## Встановлення

`@intlayer/analytics`: це **необов'язкова залежність** кожного пакета фреймворку (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), тож у більшості проєктів вона вже є. Встановіть її явно, якщо ваша конфігурація пропускає необов'язкові залежності (`npm install --no-optional`, встановлення з `NODE_ENV=production` у деяких пакетних менеджерах, …):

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

Встановлення пакета вмикає аналітику, коли задано `auth.clientId`: `analytics.enabled` за замовчуванням дорівнює `true`, а `@intlayer/config` перетворює його на `false`, якщо пакет не знайдено у вашому проєкті. Якщо ви її не встановите, всі точки інтеграції будуть розв'язуватися у порожні операції (no-op), див. [Нульові витрати, якщо не встановлено](#нульові-витрати,-якщо-не-встановлено) нижче.

## Налаштування

Аналітиці не потрібна конфігурація, щоб почати працювати: вона **увімкнена за замовчуванням** і **повторно використовує наявні блоки конфігурації `auth` і `studio`** для ендпоінта та ключа проєкту.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Лише домени проєкту можуть надсилати події
    clientId: "your-client-id", // Також використовується як ключ проекту аналітики
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Також використовується як кінцева точка для збору аналітики
  },
};

export default config;
```

- `auth.backendURL`: базовий URL, на який надсилаються події аналітики (`POST {backendURL}/api/public/events`).
- `auth.clientId`: **публічний** ключ проєкту. Він ідентифікує проєкт, коли SDK запитує токен для прийому подій, і служить **перемикачем увімкнення**: аналітика залишається повністю вимкненою (і видаляється при tree-shaking, див. нижче), доки `clientId` не налаштовано.
- `auth.clientSecret`: **ніколи не використовується аналітикою і ніколи не надсилається в браузер.** Це суто серверний секрет.

Ключу доступу не потрібне окреме право, щоб надсилати події. Право `analytics:read` стосується лише читання звітів, наприклад із MCP-сервера.

`auth.applicationURL` обов'язковий і надсилається до проєкту командою `npx intlayer config push`. Записуються лише події з цього домену та його піддоменів або з [інших доменів проєкту](#саити-на-кількох-доменах). Для `https://example.com` приймаються `www.example.com` і `fr.example.com`. Події з `localhost`, з preview-розгортань на іншому домені та запити без заголовка `Origin`, наприклад від нативних застосунків, ігноруються. Якщо staging працює на іншому домені, створіть [середовище](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/projects.md#use-environments) і надішліть його URL командою `npx intlayer config push --env staging`. Його події прийматимуться й враховуватимуться в тих самих звітах.

Використовуйте один проєкт на застосунок: тоді звіти проєкту описують одну аудиторію, а його прапорці й ключі доступу впливають лише на цей застосунок. Проєкти можуть [мати спільні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md#projectids-string), тож кілька застосунків можуть використовувати той самий контент.

Якщо ключ доступу відхилено, SDK пише помилку в консоль браузера. Або такого ключа немає (перевірте `auth.clientId`), або сторінка не на [домені проєкту](#саити-на-кількох-доменах).

Якщо ви самостійно розміщуєте (self-host) Intlayer, аналітика автоматично вказує на ваш власний екземпляр, оскільки вона використовує спільний `auth.backendURL`.

### Як вимкнути

Необов'язковий блок `analytics` налаштовує, або повністю вимикає, збір даних:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // За замовчуванням: true, вилучає всю інтеграцію зі збірки
    flushInterval: 20_000, // Мілісекунди між двома пакетними відправленнями
    sampleRate: 1, // Частка записаних сесій, від 0 (жодної) до 1 (усі)
  },
};

export default config;
```

Видалення `@intlayer/analytics` має той самий ефект, що й `enabled: false`. Повний перелік полів дивіться в [довіднику з конфігурації](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md#конфігурація-аналітики-(analytics)>).

- [Довідник з конфігурації](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md#конфігурація-аналітики-(analytics)>)

## Використання

### Автоматичне відстеження на рівні провайдера

Жодних змін у коді не потрібно. Як тільки встановлено `@intlayer/analytics` та налаштовано `auth.clientId`, `IntlayerProvider` автоматично:

- ініціалізує клієнт аналітики при монтуванні (mount),
- записує `page_view` при початковому завантаженні,
- записує `page_view` при кожній зміні маршруту або локалі,
- запускає цикл очищення (flush) з інтервалом ~20 с і надсилає всі події, що залишилися, при розмонтуванні / закритті вкладки (через `fetch(..., { keepalive: true })`, з відкатом (fallback) на `navigator.sendBeacon`).

Точка входу відрізняється залежно від фреймворку, але в кожному випадку це те саме місце, яке ви вже використовуєте для налаштування Intlayer, тож додавати нічого не потрібно:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` монтує провайдер аналітики внутрішньо.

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

    `next-intlayer` повторно експортує `IntlayerProvider` з React, тому аналітика підключається так само.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    Плагін `intlayer` реєструє хуки аналітики в життєвому циклі кореневого компонента.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > У випадку з Nuxt пакет `nuxt-intlayer` встановлює плагін за вас: робити нічого не потрібно.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` запускає аналітику з компонента, який налаштовує Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Синхронізує локаль під час переходу між локалями
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` монтує провайдер аналітики внутрішньо.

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

    `IntlayerProvider` монтує провайдер аналітики відкладено (lazy), тож цей чанк не потрапляє в критичний шлях завантаження.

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

    `provideIntlayer()` вже включає `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Використовуйте `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) окремо лише якщо ви керуєте провайдерами індивідуально.

  </Tab>
</Tabs>

### Автоматичне відстеження на рівні вузла

Щоразу, коли `useIntlayer` розв'язує фрагмент контенту для відображення, інтерпретатор повідомляє про подію `content_exposure` для цього точного `dictionaryKey` + шляху до ключа + локалі, знову ж таки, жодних змін у коді не потрібно. Кожен вузол враховується один раз за перегляд сторінки: список, перемальований 50 разів, надсилає одну подію, а не 50.

### Відстеження цілей

Викликайте `track()` там, де відвідувач досягає цілі: реєстрація, клік по call to action, покупка. `useTracker()` має однакову сигнатуру в кожному з цих пакетів фреймворків:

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

Передайте значення, щоб підсумовувати його для цілі, наприклад виручку: `track("purchase", { value: 49 })`.

Кожна ціль з’являється в розділі **Сигнали** сторінки Analytics. Якщо відвідувач бере участь в [експерименті](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md), ціль також зараховується гілці, яку він отримав: нічого передавати не потрібно.

- [A/B-тестування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md)

### Користувачі, що увійшли

`identify()` повідомляє Intlayer, який користувач відвідує застосунок, за допомогою JWT, який ваш застосунок уже йому видає. Тоді користувач враховується один раз на день, навіть на кількох пристроях. Ви також можете описати користувача, щоб порівнювати групи у звітах.

Вкажіть, хто підписує токени, а потім виконайте `npx intlayer config push`. Пропустіть цей крок, якщо ви вже задали `database.auth.jwt` для [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_database.md): аналітика типово використовує тих самих видавців.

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

Викликайте `identify()`, коли користувач входить, і `identify(null)`, коли він виходить:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Ваша бібліотека автентифікації

  const token: string = getToken(); // JWT користувача

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Необов'язково: що ви знаєте про користувача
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

`useTracker()` повертає `identify` у пакеті кожного фреймворку. Викликайте його знову, коли бібліотека автентифікації оновлює токен, як це робить ефект вище. Із простроченим токеном наступні події враховуються без користувача.

- Сервер Intlayer перевіряє підпис токена. Відхилений токен нічого не блокує: візит враховується як анонімний.
- `session` приймає будь-який атрибут, відомий вашому застосунку, наприклад `plan` або `company_size`. Обов'язкових немає: пропускайте ті, яких у вас немає, навіть якщо лише для частини користувачів.
- Зберігається щонайбільше 20 атрибутів, загалом 2 KB. Назва починається з літери та містить літери, цифри, `_` або `-`. Значення: текст, числа або булеві значення. Назви та значення мають щонайбільше 64 символи. Решта ігнорується.
- Сервер перетворює `age` на діапазон, наприклад `25-34`, і не зберігає точний вік.
- Число в `company_size` теж перетворюється на діапазон, наприклад `11-50`. Передавайте `country` як код ISO, наприклад `FR`: Studio покаже назву країни.
- Атрибути з'являються в аудиторії в розділі **Користувачі, що увійшли**, у розділі **Порівняння** [воронок](#воронки) та у [фільтрах](#фільтрування-відвідувачів).
- Вони застосовуються лише до нових візитів. Минула статистика не змінюється.

> Ніколи не надсилайте атрибут, який ідентифікує людину, наприклад email або ім'я. Вік і стать є персональними даними: повідомте відвідувачів, що ви їх збираєте.

### Ваша команда

Візити учасників вашого проєкту мають профіль `team`, який звіти виключають, якщо ви його не виберете. Їх також виключено з результатів експериментів. Візит належить команді в одному з цих випадків:

- **Той самий пристрій, що й у Studio**: учасник відкривав Studio в тій самій мережі й у тому самому браузері за останні 30 днів.
- **Той самий email**: JWT, переданий в `identify()`, містить email учасника, а claim `email_verified` дорівнює `true`.

Учасник, який заходить на сайт із мережі, де він ніколи не відкривав Studio, враховується як відвідувач. І навпаки, відвідувач із тією самою мережею та точно тією самою версією браузера, що й в учасника, наприклад в одному офісі, сприймається як команда. Увімкніть `deviceSignature`, щоб їх розрізняти:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // За замовчуванням: false
  },
};

export default config;
```

Тоді SDK також порівнює розмір екрана, кількість ядер процесора, платформу, кількість точок дотику, часовий пояс і мови пристрою.

> Читання цих ознак є формою fingerprinting, яка в Європейському Союзі потребує згоди відвідувача. SDK не читає їх, доки опція `isCookieEnabled` провайдера Intlayer дорівнює `false`. Типово ця опція дорівнює `true`: якщо на сайті є банер згоди, передавайте `false`, доки відвідувач не погодиться.

## Сайти на кількох доменах

Застосунок може віддавати мови з піддоменів (`fr.example.com`) або з інших доменів (`example.cn`). Використовуйте всюди той самий ключ доступу: тоді візити враховуються в тих самих звітах.

- **Піддомени** `auth.applicationURL` приймаються завжди.
- **Домени локалей**, задані в [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md#конфігурація-маршрутизаціі-(routing)>), також приймаються.
- **Будь-який інший домен**, наприклад дзеркало сайту, вказується в `auth.applicationURL`, який приймає список. Studio та візуальний редактор типово відкривають перший URL. Інший можна вибрати на верхній панелі.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Після зміни цих доменів виконайте `npx intlayer config push`: бекенд читає їх із проєкту. Кожен домен також приймає свої піддомени. Візити з будь-якого іншого домену відхиляються, навіть із вашим ключем доступу.

Щоб переглянути візити одного домену, [відфільтруйте звіти](#фільтрування-відвідувачів) за доменом. Домен записується лише для нових візитів.

## Візити між піддоменами

Типово відвідувач, який переходить з `example.com` на `app.example.com`, починає новий візит. Увімкніть `crossDomain` у конфігурації кожного застосунку, щоб зберегти той самий ідентифікатор візиту:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // За замовчуванням: false
  },
};

export default config;
```

SDK зберігає ідентифікатор візиту в cookie `INTLAYER_SESSION` на найширшому домені, який приймає браузер, тому вказувати домен не потрібно. Cookie видаляється після 30 хвилин без переглядів сторінок і цілей. Вкладки, відкриті на сайті, тоді рахуються як один візит.

- Різні домени (`example.com` і `example.app`) зберігають окремі візити.
- Звіти та воронки, як і раніше, читають лише один проєкт за раз.

> Для цього cookie може знадобитися згода відвідувача, зокрема в Європейському Союзі. SDK не записує його та видаляє, доки опція `isCookieEnabled` провайдера Intlayer дорівнює `false`.

## Конфіденційність та продуктивність

- **Анонімність за дизайном**: сесії ідентифікуються за id, що обертається (rotating id); сервер (backend) коли-небудь зберігає лише **SHA-256 хеш** цього id, ніколи сам id і ніколи IP-адресу.
- **Користувачі, що увійшли**: з [`identify()`](#користувачі,-що-увіишли) дані стають псевдонімними. Бекенд зберігає хеш id користувача із секретним ключем, різний у кожному проєкті, та атрибути `session`. Він ніколи не зберігає токен або email. Згадайте про це в політиці конфіденційності.
- **Пристрої команди**: зберігаються лише пристрої учасників, які відкривають Studio, у вигляді хешів із секретним ключем, протягом 30 днів. Хеш відвідувача порівнюється з ними, а потім видаляється.
- **Експерименти**: id `INTLAYER_VISITOR` надсилається лише з показами та цілями експериментів, тож кожен відвідувач враховується один раз.
- **Візити**: для розрахунку [воронок](#воронки) сторінки та цілі кожної сесії зберігаються по порядку 91 день разом із хешем id сесії, локаллю та кодом країни.
- **Місцезнаходження**: денна статистика та візити зберігають лише код країни. Live-режим додатково зберігає місто та координати, округлені приблизно до 1 км, протягом години. Усе це береться із заголовків геолокації CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Якщо в них немає координат, бекенд шукає IP у локальній базі й потім відкидає його (`GEOIP_DISABLED=true` вимикає це при self-hosting).
- **URL виключають параметри пошуку** за замовчуванням, тому рядки запиту (query strings) ніколи не фіксуються.
- **Семплювання (sampling)**: `sampleRate` записує лише частину сесій у застосунках з високим трафіком. Цілі та покази експериментів записуються завжди. Якщо значення менше за `1`, воронка, у якій є і сторінки, і цілі, не враховує пропущені візити.
- **Пакетна передача (batched)**: один запит приблизно кожні 20 секунд (`flushInterval`) або раніше, коли в буфері накопичиться 500 подій. Лише ціль `track()` надсилається одразу.

### Нульові витрати, якщо не встановлено

Без встановленого `@intlayer/analytics`, з `analytics.enabled: false` або без `auth.clientId` інтеграція видаляється з бандла під час збірки: жодного зайвого коду, запитів і помилок.

Сесії у візуальному редакторі Intlayer ніколи не враховуються.

## Перевірка роботи

Нові події з'являються в Studio не одразу. Щоб перевірити налаштування без очікування, скористайтеся одним із способів:

- **У Studio**: поки на сторінці **Analytics** немає даних, на ній є кнопка, що перевіряє налаштування.
- **На вашому сайті**: відкрийте [розширення Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/chrome_extension.md#перевірка-функціи-intlayer-вашого-саиту), натисніть **Перевірити функції Intlayer**, увійдіть, а потім натисніть **Перевірити аналітику**.

Жоден зі способів не потребує маршруту у вашому застосунку. Сервер Intlayer відкриває ваш `auth.applicationURL` як відвідувач і дивиться, що надсилає SDK. Він перевіряє, що:

1. SDK є на сторінці: `@intlayer/analytics` встановлено, а `auth.clientId` було задано під час збірки.
2. Ключ доступу існує та належить вашому проєкту.
3. Сторінка розміщена на [домені проєкту](#саити-на-кількох-доменах).

Це відвідування не враховується у вашій статистиці. Сайт має бути публічним: `localhost` перевірити неможливо.

## Дашборд: Сторінка Analytics

Як тільки ваш проект збере події, сторінка **Analytics** у [Intlayer Studio](https://studio.intlayer.org/analytics) (видна в бічній панелі після вибору проекту) покаже:

- **Активні користувачі**: унікальні відвідувачі за вибране вікно, від live-режиму та останньої години до 3 років, або за весь час. Вікна довші за 30 днів з'являються, коли накопичено достатньо історії.
- **Користувачі сьогодні** та **користувачі за останні 7 днів**.
- **Перегляди сторінок (Page views)** за вибране вікно.
- **Графік динаміки** унікальних відвідувачів по днях.
- Вкладки з розбивкою по **Локалях**, **Місцезнаходженню** та **Сторінках**, що ранжують вашу аудиторію за локаллю, країною та сторінкою.
- **Сигнали**: окремий графік для кожної цілі, надісланої через `track()`, по днях, з експериментами, які її врахували.
- **Воронки**: частка візитів, які переходять від одного кроку до наступного, за локалями та країнами.

Типово враховуються всі відвідувачі, крім [вашої команди](#ваша-команда).

<StudioView page="analytics" />

### Фільтрування відвідувачів

Аудиторія, сигнали й воронки мають спільний фільтр: вибране в одному розділі діє і в двох інших, а Studio запам'ятовує його для кожного проєкту. Виберіть, яких відвідувачів враховувати:

- **Мова**: мови вашого проєкту. Воронка залишає візити, перший крок яких зроблено однією з них.
- **Домен**: з'являється, коли застосунок відвідують на кількох доменах. Як і тип відвідувача, цей фільтр охоплює щонайбільше останні 90 днів.
- **Тип відвідувача**: усі відвідувачі, [користувачі, що увійшли](#користувачі,-що-увіишли), або анонімні відвідувачі.
- **Моя команда**: [вашу команду](#ваша-команда) типово виключено. Включіть її разом з іншими відвідувачами або покажіть лише свою команду.
- **Атрибути**: окремий розділ для кожного атрибута, який застосунок надіслав в `identify()` за останні 90 днів, із 50 найчастішими значеннями. **Не вказано** вибирає користувачів, що увійшли, без цього атрибута. `age` і `company_size` фільтруються між мінімумом і максимумом.

Кілька значень одного атрибута додаються. Кілька атрибутів звужують вибір: `plan: pro` і `region: Brittany` залишають користувачів, які відповідають обом.

Фільтр лише за мовою зберігає всі періоди, але шлях користувачів тоді охоплює щонайбільше останні 90 днів. Звіт із фільтром за типом відвідувача або атрибутом обчислюється за візитами, які зберігаються 91 день:

- Періоди, довші за 90 днів, недоступні.
- `/fr/pricing` рахується як `/pricing`, а сторінка, перезавантажена кілька разів поспіль, рахується один раз, тому переглядів може бути менше, ніж без фільтра.
- Сигнали не показують експерименти, які їх врахували.

### Воронки

Воронка це впорядкований список кроків, наприклад головна сторінка, ціни, реєстрація, покупка. Відкрийте [вкладку «Воронки»](https://studio.intlayer.org/analytics#funnels): на ній усі ваші воронки показані у вигляді сітки. Натисніть **Створити**, щоб додати воронку.

- Шукайте воронку за назвою або за сторінкою чи ціллю з її кроків. У фільтрах розділи **Сигнали** та **Сторінки** залишають воронки, у яких використовуються вибрані елементи.
- Перетягніть картку за маркер, щоб упорядкувати сітку, або переведіть фокус на маркер і натискайте клавіші зі стрілками. Порядок зберігається у вашому браузері.
- Натисніть **Розгорнути** на картці, щоб побачити подробиці, або перемкніться на список, щоб показати кожну воронку на всю ширину.

Відкрита воронка перемикається між режимами **Результати** та **Редагувати**. Назву можна змінити в режимі **Редагувати**. Воронка без назви отримує ім'я за першим і останнім кроком, наприклад `/pricing → signup`.

У режимі **Редагувати** складіть кроки:

- Перетягніть сторінку або ціль між двома кроками, щоб вставити її, або натисніть на неї, щоб додати в кінець.
- Відпустіть її на кроці, щоб він приймав будь-який із варіантів. Це зручно для перекладених шляхів, наприклад `/pricing` або `/tarifs`.
- Перетягніть крок, щоб змінити порядок, або переведіть фокус на його ручку й натискайте стрілки вгору та вниз.
- Введіть у полі пошуку шлях із `*`, щоб охопити кілька сторінок, наприклад `/blog/*`.

**Результати** малюють воронку: вона звужується в міру втрати візитів. Під кожним кроком видно, скільки візитів втрачено, куди вони перейшли далі та медіанний час до наступного кроку. Розгорніть **Порівняння**, щоб зіставити локалі, країни або атрибути ваших [користувачів, що увійшли](#користувачі,-що-увіишли), й побачити кроки, на яких один із варіантів помітно нижчий за інші.

Як рахуються візити:

- Один візит це одна вкладка браузера. Між двома кроками відвідувач може відкривати інші сторінки.
- Префікси локалі не враховуються: `/fr/pricing` рахується як `/pricing`.
- Доступні періоди 7, 30 і 90 днів. Візити до появи воронок не включено.

Учасники проєкту можуть зберігати воронки. Рев'юери можуть скласти й дослідити воронку, але не зберегти її.

## Поширені запитання

<FAQ>

<Question title="Чому Intlayer Analytics не показує даних на localhost?">

Події записуються лише тоді, коли вони надходять із домену `auth.applicationURL`, одного з його піддоменів або [іншого домену проєкту](#саити-на-кількох-доменах). Intlayer ігнорує події з `localhost`, з preview-деплоїв на іншому домені та запити без заголовка `Origin`. Для staging-домену створіть середовище і відправте його URL командою `npx intlayer config push --env staging`. Щоб перевірити публічний сайт, скористайтеся тестом налаштування в Studio або в браузерному розширенні Intlayer.

</Question>

<Question title="Як дізнатися, якими мовами користуються відвідувачі мого React або Next.js застосунку?">

Встановіть `@intlayer/analytics`, задайте `auth.clientId` і тримайте `IntlayerProvider` змонтованим. Кожен перегляд сторінки записує локаль, яку віддав ваш застосунок: під час першого завантаження, зміни маршруту та перемикання локалі. Відкрийте сторінку Analytics в Intlayer Studio, а потім вкладку **Locales**, щоб побачити рейтинг аудиторії за мовами. **Location** це окрема вкладка, тож можна порівняти мову, яку віддано, з країною відвідувача.

</Question>

<Question title="Чи можна відстежувати, які переклади показуються користувачам, без додавання коду подій?">

Так. Коли `useIntlayer` готує контент для відображення, інтерпретатор надсилає подію `content_exposure` з ключем словника, шляхом до ключа та локаллю. Якщо контент належить до експерименту, додається і варіант. Кожен вузол враховується один раз за перегляд сторінки, тому повторні рендери не завищують цифри. Виклики `track()` потрібно писати лише для цілей, як-от реєстрація чи покупка.

</Question>

</FAQ>

## Корисні посилання

- [Динамічні словники - Колекції та варіанти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Візуальний редактор Intlayer (Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Довідник з конфігурації (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)
- [Посібник із самостійного хостингу (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

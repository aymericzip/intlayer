---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Оновлюйте контент застосунку в продакшені без пересборки
description: Оновлюйте контент запущеного застосунку, зокрема в продакшені, з Intlayer Studio або візуального редактора, без пересборки та повторного розгортання.
keywords:
  - Live Content
  - Жива синхронізація
  - Studio
  - Візуальний редактор
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit і SolidStart рендерять новий контент на сервері, маршрут `/_intlayer/health`, опція `--snapshot`, `intlayer live` зупиняється разом із застосунком. Конфігурацію `liveSync` перейменовано на `liveContent`. Режим проксі (`intlayer live 3000:4143`), live-маршрути під `/_intlayer`, `liveSyncURL` необов'язковий (лише origin), сторінки оновлюються без перезавантаження в усіх режимах імпорту, у `.intlayer` нічого не записується"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Перенесено з документації Intlayer CMS на окрему сторінку"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Додано документацію `liveSync`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Замінено поле `hotReload` на `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content оновлює контент запущеного застосунку, зокрема в продакшені, без rebuild і повторного деплою: зміни, зроблені в [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) або візуальному редакторі, доходять до нього. Відкриті сторінки оновлюються без перезавантаження, а ваш сервер рендерить новий контент.

Застосунок зберігає контент своєї збірки. `intlayer live` працює поруч, тримає зміни з Studio у пам'яті та віддає лише ті словники, які змінилися після збірки. Він ніколи не пише в `.intlayer`, тому працює в контейнерах лише для читання.

## Зміст

<TOC/>

## Увімкнення Live Content

<Steps>
<Step number={1} title="Увімкніть його в конфігурації">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Ключ доступу вашого проєкту для отримання змін із Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Перезберіть застосунок після цієї зміни: кожен словник містить ревізію, з якою порівнює Live Content. Live Content працює з будь-яким `importMode`.

Live-маршрути завжди розташовані під `/_intlayer`. Без `liveContent.url` сторінки шукають їх на origin вашого застосунку: режим проксі нижче віддає їх там, тож усе працює на будь-якому домені без змін CORS чи CSP.

</Step>
<Step number={2} title="Запустіть застосунок за intlayer live">

`intlayer live 3000:4143` слухає порт `3000`, запускає ваш застосунок на порту `4143`, пересилає йому кожен запит і віддає live-маршрути під `/_intlayer`. Застосунок отримує свій порт у змінній середовища `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite не читає `PORT`: передайте йому другий порт через `--port`. З `--strictPort` Vite зупиняється, а не переходить на інший порт, якщо цей зайнятий.

  </Tab>
  <Tab label="Сервер Node" value="node">

Для сервера, зібраного TanStack Start, React Router, Nuxt, SvelteKit, SolidStart або Astro, який читає `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

Застосунок працює на пристрої, а не за проксі: запустіть `intlayer live` окремо та вкажіть у `liveContent.url` IP вашого комп'ютера.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 в емуляторі Android
},
```

  </Tab>
</Tabs>

Без портів `intlayer live` працює окремо й не віддає ваш застосунок. Задайте `liveContent.url` як його origin, без шляху: `intlayer live` слухає порт із цього URL (`4000`, якщо порту немає).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` зупиняється під час запуску, якщо локальний `liveContent.url` не вказує на порт, який він слухає, наприклад `http://localhost:4000` з `intlayer live 3000:4143`. За reverse proxy, де публічний URL має інший порт, задайте `liveContent.port` як порт, який слухає `intlayer live`.

</Step>
<Step number={3} title="Змініть словник у Studio">

Відкрийте застосунок і збережіть зміну в Studio: компоненти, що показують цей словник, оновляться протягом кількох секунд.

</Step>
</Steps>

## Два способи запуску intlayer live

|                                | За `intlayer live` (проксі)                   | На окремому порту                                                              |
| ------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------------ |
| Команда                        | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                            |
| `liveContent.url`              | Не задано                                     | Публічний origin `intlayer live`                                               |
| Публічні порти                 | Один                                          | Два: застосунок і `intlayer live`                                              |
| `connect-src` вашої CSP        | Без змін                                      | Має дозволяти `liveContent.url`                                                |
| Якщо `intlayer live` не працює | Сайт теж не працює                            | Сайт зберігає останній отриманий контент                                       |
| Обирайте, коли                 | Ви самі запускаєте сервер застосунку          | Застосунок статичний на CDN, працює на пристрої або вже стоїть за вашим проксі |

### За intlayer live

![Режим проксі: браузер спілкується лише з intlayer live, який пересилає запити на вебсервер і отримує зміни зі Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` підключається до Studio з вашим ключем доступу й отримує кожну зміну.
2. Він пересилає кожен запит на ваш вебсервер, крім запитів під `/_intlayer`.
3. Браузер отримує сторінки та зміни з одного origin.

### На окремому порту

![Окремий порт: браузер отримує сторінки з вебсервера, а зміни від intlayer live, що слухає інший порт](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` підключається до Studio з вашим ключем доступу й отримує кожну зміну.
2. Ваш вебсервер читає змінений контент з `intlayer live`, щоб рендерити сторінки.
3. Браузер отримує сторінки з вашого сайту, а зміни з `liveContent.url`.

## Як оновлюється контент

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Браузери** тримають відкритим один потік подій, поки компонент показує контент. Коли відображений словник змінюється, вони завантажують його лише для відображеної локалі, а потім заново рендерять компоненти, що його читають.
- **Ваш сервер** тримає змінені словники в пам'яті: рендеринг сторінки ніколи не надсилає запит. Запущений через `intlayer live` (`--with`), він стартує з актуальним контентом і отримує зміни одразу. Запущений окремо, він перевіряє стан щонайбільше раз на секунду під час рендерингу й тим часом віддає попередній контент.
- **React Native** перевіряє стан кожні 10 секунд, поки застосунок на передньому плані.

Кожен фреймворк рендерить зміну таким чином:

| Фреймворк                                                 | Серверний рендеринг                                                                                  | Браузер                                                                |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Next.js                                                   | Рендерить новий контент і надсилає його разом з HTML. Відкриті сторінки оновлюють Server Components. | Гідратується контентом, надісланим сервером, потім стежить за змінами. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Рендерить новий контент і надсилає його разом з HTML.                                                | Гідратується контентом, надісланим сервером, потім стежить за змінами. |
| Інші сервери (Angular, Preact, Lit, Solid 2, Vue SSR)     | Компоненти рендерять контент збірки.                                                                 | Гідратуються контентом збірки, потім показують новий контент.          |
| Односторінкові застосунки Vite                            | Немає.                                                                                               | Показує новий контент.                                                 |
| Сторінки Astro, loaders, API-маршрути (`getIntlayer`)     | Читає новий контент.                                                                                 | Islands слідують своєму фреймворку вище.                               |
| React Native                                              | Немає.                                                                                               | Показує новий контент.                                                 |

SvelteKit потрібен hook, щоб надіслати контент разом з HTML. Без нього компоненти рендерять на сервері контент збірки:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` — ваш наявний hook, якщо він є
export const handle = sequence(handleLiveContent, handleLocale);
```

Після зміни відкриті сторінки Next.js оновлюють Server Components у випадковий момент у межах 3 секунд, щоб не звертатися до сервера одночасно.

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/feature_flags.md) використовують те саме з'єднання. Без Live Content `intlayer build` включає значення флагів і експерименти з Studio, якщо налаштовано ключ доступу.

## З Intlayer Database

`intlayer live` обслуговує також [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_database.md):

- Читання таблиць `publicRead` із браузера зберігаються в пам'яті, доки не зміниться одна з цих таблиць, але не довше 60 секунд. Якщо `intlayer live` не відповідає, браузер звертається до бекенду Intlayer.
- З `database.exposeFunctions: true` браузер може викликати [функції `query` і `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_database.md#власнии-код-на-сервері) із ваших файлів `.db`. Вони виконуються в `intlayer live`, з його змінними середовища та вашими файлами `.env`.

## Деплой Live Content

<Steps>
<Step number={1} title="Відкрийте один порт">

У режимі проксі ваш застосунок і live-маршрути використовують спільний публічний порт (`3000` вище). У Docker публікуйте лише цей порт. За доменом перенаправте на нього весь сайт: піддомен і додатковий маршрут не потрібні.

</Step>
<Step number={2} title="Вимкніть буферизацію потоку подій">

`intlayer live` відповідає на `/_intlayer/events` заголовком `X-Accel-Buffering: no`, який враховує nginx. Для іншого reverse proxy чи балансувальника вимкніть буферизацію відповідей для цього шляху й дозвольте з'єднання, що залишаються відкритими.

</Step>
<Step number={3} title="Дозвольте доступ до бекенду Intlayer">

`intlayer live` тримає відкритим HTTPS-з'єднання з `studio.backendURL` (за замовчуванням `https://back.intlayer.org`), щоб отримувати зміни з Studio. Дозвольте це вихідне з'єднання.

</Step>
<Step number={4} title="Перезапуск без Studio" isOptional={true}>

Під час старту `intlayer live` завантажує зміни, зроблені в Studio після збірки, а потім запускає застосунок. Він чекає не більше 3 секунд: якщо Studio не відповідає вчасно, застосунок стартує з контентом збірки й оновлюється, щойно Studio відповість.

Щоб натомість стартувати з останнім отриманим контентом, вкажіть файл на томі, що переживає перезапуски:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Файл, старіший за збірку, ігнорується.

</Step>
</Steps>

## Перевірка роботи

### За допомогою розширення браузера

[Розширення Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/chrome_extension.md) перевіряє на розгорнутому сайті кожну ланку схем вище. Спершу надішліть конфігурацію командою `npx intlayer config push`, щоб Studio знала, що проєкт використовує Live Content.

1. Відкрийте сайт, потім розширення, і натисніть **Перевірка live-сервера**.
2. Увійдіть у Studio й натисніть **Перевірити live-сервер** у рядку **Live-контент**.

Studio надсилає тест до `intlayer live`, а розширення перевіряє, чи може ваша сторінка його прочитати:

| Ланка                       | Якщо не працює                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Studio → `intlayer live`    | Перевірте, що `intlayer live` запущено, що його ключ доступу належить цьому проєкту й середовищу та що йому доступний `studio.backendURL`. |
| `intlayer live` і вебсервер | Проксі: застосунок має слухати другий порт. Окремий порт: лише попередження, бо статичний сайт не має сервера, що читає зміни.             |
| `intlayer live` → браузер   | Перевірте `liveContent.url`, `connect-src` вашої CSP, `auth.applicationURL` і що reverse proxy не буферизує `/_intlayer/events`.           |

### За допомогою запиту

`/_intlayer/health` повертає стан `intlayer live`. У режимі проксі викликайте його на своєму сайті, на окремому порту — на `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy` або `standalone` на окремому порту.
- `isStudioConnected`: чи відкрите з'єднання зі Studio.
- `lastCheckId`: останній тест, надісланий Studio.
- `isApplicationReachable`: чи відповідає застосунок на своєму порту. `null` на окремому порту.
- `isReadByServer`: чи читав якийсь сервер live-маршрути від запуску `intlayer live`.

## Примітки та обмеження

- Сторінка, відрендерена під час збірки (статична), віддається з контентом збірки. Її компоненти показують зміни в браузері, крім Server Components у Next.js: щоб оновлювати їх, зробіть сторінку динамічною.
- `intlayer live` зупиняється, коли зупиняється застосунок, запущений через `--with`, з тим самим кодом виходу: контейнер або менеджер процесів перезапускає обидва.
- Якщо `liveContent.url` вказує на інший origin, ніж ваш сайт, читати live-маршрути можуть лише сторінки доменів з `auth.applicationURL` і локальні сторінки. Інші origin отримують `403`.
- `liveContent.url` на іншому origin, ніж ваш сайт, потрібно дозволити в `connect-src` вашої політики безпеки (CSP).
- Якщо `intlayer live` недоступний, відкриті сторінки зберігають останній отриманий контент і перепідключаються самі.
- Маршрути `/_intlayer` публічні й доступні лише для читання. Виняток: функції з ваших файлів `.db`, якщо ввімкнено `database.exposeFunctions`. Контент і прапорці змінюються тільки в Studio, з акаунтом або ключем доступу, що має право запису. `clientSecret` ніколи не потрапляє в браузер.
- Відвідувачі можуть прочитати будь-який прапорець і словник, що віддається. Ніколи не зберігайте в них секрети й перевіряйте права на своєму сервері, а не за допомогою прапорця.

## FAQ

<FAQ>

<Question title="Чи пише intlayer live в папку .intlayer?">

Ні. Він читає `.intlayer` під час запуску й тримає зміни з Studio у пам'яті. Ваш контейнер може змонтувати її лише для читання.

</Question>
<Question title="Чи сповільнює Live Content мої сторінки?">

Ні. Компоненти ніколи не чекають на Live Content: доки змінений словник не завантажено, вони показують попередній контент. Завантажуються лише словники, що змінилися після збірки. Збірка без `liveContent` прибирає код Live Content із бандла.

</Question>
<Question title="Чи потрібен importMode: 'fetch'?">

Ні. Будь-який режим імпорту слідує за змінами Studio.

</Question>

</FAQ>

## Корисні посилання

- [Розширення браузера](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)
- [Посібник із самостійного розгортання](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

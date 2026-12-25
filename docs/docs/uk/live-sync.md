---
createdAt: 2026-07-08
updatedAt: 2026-12-24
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
    date: 2026-12-20
    changes: "Конфігурацію `liveSync` перейменовано на `liveContent`. Режим проксі (`intlayer live 3000:4143`), live-маршрути під `/_intlayer`, необов'язковий `liveSyncURL` (лише origin), сторінки оновлюються без перезавантаження в будь-якому режимі імпорту, у `.intlayer` нічого не записується"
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

## Як оновлюється контент

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Браузери** тримають відкритим один потік подій, поки компонент показує контент. Коли відображений словник змінюється, вони завантажують його лише для відображеної локалі, а потім заново рендерять компоненти, що його читають.
- **Ваш сервер** перевіряє стан щонайбільше раз на секунду під час рендерингу й тим часом віддає попередній контент. Якщо його запустив `intlayer live`, він отримує зміни одразу.
- **React Native** перевіряє стан кожні 10 секунд, поки застосунок на передньому плані.

Кожен фреймворк рендерить зміну таким чином:

| Фреймворк                                                 | Серверний рендеринг                                                                                  | Браузер                                                                |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Next.js                                                   | Рендерить новий контент і надсилає його разом з HTML. Відкриті сторінки оновлюють Server Components. | Гідратується контентом, надісланим сервером, потім стежить за змінами. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Компоненти рендерять контент збірки.                                                                 | Гідратуються контентом збірки, потім показують новий контент.          |
| Односторінкові застосунки Vite                            | Немає.                                                                                               | Показує новий контент.                                                 |
| Сторінки Astro, loaders, API-маршрути (`getIntlayer`)     | Читає новий контент.                                                                                 | Islands слідують своєму фреймворку вище.                               |
| React Native                                              | Немає.                                                                                               | Показує новий контент.                                                 |

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/feature_flags.md) використовують те саме з'єднання. Без Live Content `intlayer build` включає значення флагів і експерименти з Studio, якщо налаштовано ключ доступу.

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
</Steps>

## Примітки та обмеження

- Сторінка Next.js, відрендерена під час збірки (статична), зберігає в Server Components контент своєї збірки: зробіть її динамічною, щоб показувати зміни. Клієнтські компоненти оновлюються на кожній сторінці.
- Якщо `liveContent.url` вказує на інший origin, ніж ваш сайт, читати live-маршрути можуть лише сторінки доменів з `auth.applicationURL` і локальні сторінки. Інші origin отримують `403`.
- `liveContent.url` на іншому origin, ніж ваш сайт, потрібно дозволити в `connect-src` вашої політики безпеки (CSP).
- Якщо `intlayer live` недоступний, відкриті сторінки зберігають останній отриманий контент і перепідключаються самі.
- Маршрути `/_intlayer` публічні й доступні лише для читання. Контент і прапорці змінюються тільки в Studio, з акаунтом або ключем доступу, що має право запису. `clientSecret` ніколи не потрапляє в браузер.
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

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)
- [Посібник із самостійного розгортання](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

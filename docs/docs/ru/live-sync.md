---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Обновляйте контент приложения в продакшене без пересборки
description: Обновляйте контент работающего приложения, в том числе в продакшене, из Intlayer Studio или визуального редактора, без пересборки и повторного развёртывания.
keywords:
  - Live Content
  - Живая синхронизация
  - Studio
  - Визуальный редактор
  - Интернационализация
  - Документация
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
    changes: "TanStack Start, React Router, Nuxt, SvelteKit и SolidStart рендерят новый контент на сервере, маршрут `/_intlayer/health`, опция `--snapshot`, `intlayer live` останавливается вместе с приложением. Конфигурация `liveSync` переименована в `liveContent`. Режим прокси (`intlayer live 3000:4143`), live-маршруты под `/_intlayer`, `liveSyncURL` необязателен (только origin), страницы обновляются без перезагрузки во всех режимах импорта, в `.intlayer` ничего не записывается"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Перенесено из документации Intlayer CMS в отдельную страницу"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Добавлена документация по live sync"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Заменено поле `hotReload` на `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content обновляет контент работающего приложения, в том числе в продакшене, без rebuild и повторного деплоя: изменения, сделанные в [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) или визуальном редакторе, доходят до него. Открытые страницы обновляются без перезагрузки, а ваш сервер рендерит новый контент.

Приложение сохраняет контент своей сборки. `intlayer live` работает рядом, хранит изменения из Studio в памяти и отдаёт только те словари, которые изменились после сборки. Он никогда не пишет в `.intlayer`, поэтому работает в контейнерах только для чтения.

## Содержание

<TOC/>

## Включение Live Content

<Steps>
<Step number={1} title="Включите его в конфигурации">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Ключ доступа вашего проекта для получения изменений из Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Пересоберите приложение после этого изменения: каждый словарь несёт ревизию, с которой сравнивает Live Content. Live Content работает с любым `importMode`.

Live-маршруты всегда находятся под `/_intlayer`. Без `liveContent.url` страницы ищут их на origin вашего приложения: режим прокси ниже отдаёт их там, поэтому всё работает на любом домене без изменений CORS или CSP.

</Step>
<Step number={2} title="Запустите приложение за intlayer live">

`intlayer live 3000:4143` слушает порт `3000`, запускает ваше приложение на порту `4143`, пересылает ему каждый запрос и отдаёт live-маршруты под `/_intlayer`. Приложение получает свой порт в переменной окружения `PORT`.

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

Vite не читает `PORT`: передайте ему второй порт через `--port`. С `--strictPort` Vite останавливается, а не переходит на другой порт, если этот занят.

  </Tab>
  <Tab label="Сервер Node" value="node">

Для сервера, собранного TanStack Start, React Router, Nuxt, SvelteKit, SolidStart или Astro, который читает `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

Приложение работает на устройстве, а не за прокси: запустите `intlayer live` отдельно и укажите в `liveContent.url` IP вашего компьютера.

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
  url: "http://192.168.1.20:4000", // 10.0.2.2 в эмуляторе Android
},
```

  </Tab>
</Tabs>

Без портов `intlayer live` работает отдельно и не отдаёт ваше приложение. Задайте `liveContent.url` как его origin, без пути: `intlayer live` слушает порт из этого URL (`4000`, если порта нет).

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

`intlayer live` останавливается при запуске, если локальный `liveContent.url` не указывает на порт, который он слушает, например `http://localhost:4000` при `intlayer live 3000:4143`. За reverse proxy, где у публичного URL другой порт, задайте `liveContent.port` как порт, который слушает `intlayer live`.

</Step>
<Step number={3} title="Измените словарь в Studio">

Откройте приложение и сохраните изменение в Studio: компоненты, которые показывают этот словарь, обновятся в течение нескольких секунд.

</Step>
</Steps>

## Два способа запуска intlayer live

|                                  | За `intlayer live` (прокси)                   | На отдельном порту                                                               |
| -------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------- |
| Команда                          | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                              |
| `liveContent.url`                | Не задан                                      | Публичный origin `intlayer live`                                                 |
| Публичные порты                  | Один                                          | Два: приложение и `intlayer live`                                                |
| `connect-src` вашей CSP          | Без изменений                                 | Должен разрешать `liveContent.url`                                               |
| Если `intlayer live` не работает | Сайт тоже не работает                         | Сайт сохраняет последний полученный контент                                      |
| Выбирайте, когда                 | Вы сами запускаете сервер приложения          | Приложение статично на CDN, работает на устройстве или уже стоит за вашим прокси |

### За intlayer live

![Режим прокси: браузер общается только с intlayer live, который пересылает запросы на веб-сервер и получает изменения из Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` подключается к Studio с вашим ключом доступа и получает каждое изменение.
2. Он пересылает каждый запрос на ваш веб-сервер, кроме запросов под `/_intlayer`.
3. Браузер получает страницы и изменения с одного origin.

### На отдельном порту

![Отдельный порт: браузер получает страницы с веб-сервера, а изменения от intlayer live, слушающего другой порт](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` подключается к Studio с вашим ключом доступа и получает каждое изменение.
2. Ваш веб-сервер читает изменённый контент из `intlayer live`, чтобы рендерить страницы.
3. Браузер получает страницы с вашего сайта, а изменения с `liveContent.url`.

## Как обновляется контент

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Браузеры** держат открытым один поток событий, пока компонент показывает контент. Когда отображаемый словарь меняется, они загружают его только для отображаемой локали, а затем заново рендерят компоненты, которые его читают.
- **Ваш сервер** хранит изменённые словари в памяти: рендеринг страницы никогда не отправляет запрос. Запущенный через `intlayer live` (`--with`), он стартует с актуальным контентом и получает изменения сразу. Запущенный отдельно, он проверяет состояние не чаще раза в секунду во время рендеринга и пока отдаёт прежний контент.
- **React Native** проверяет состояние каждые 10 секунд, пока приложение на переднем плане.

Каждый фреймворк рендерит изменение следующим образом:

| Фреймворк                                                 | Серверный рендеринг                                                                                   | Браузер                                                                       |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Next.js                                                   | Рендерит новый контент и отправляет его вместе с HTML. Открытые страницы обновляют Server Components. | Гидратируется контентом, отправленным сервером, затем следует за изменениями. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Рендерит новый контент и отправляет его вместе с HTML.                                                | Гидратируется контентом, отправленным сервером, затем следует за изменениями. |
| Другие серверы (Angular, Preact, Lit, Solid 2, Vue SSR)   | Компоненты рендерят контент сборки.                                                                   | Гидратируются контентом сборки, затем показывают новый контент.               |
| Одностраничные приложения Vite                            | Нет.                                                                                                  | Показывает новый контент.                                                     |
| Страницы Astro, loaders, API-маршруты (`getIntlayer`)     | Читает новый контент.                                                                                 | Islands следуют своему фреймворку выше.                                       |
| React Native                                              | Нет.                                                                                                  | Показывает новый контент.                                                     |

SvelteKit нужен hook, чтобы отправить контент вместе с HTML. Без него компоненты рендерят на сервере контент сборки:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` — ваш существующий hook, если он есть
export const handle = sequence(handleLiveContent, handleLocale);
```

После изменения открытые страницы Next.js обновляют Server Components в случайный момент в пределах 3 секунд, чтобы не обращаться к серверу одновременно.

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/feature_flags.md) используют то же соединение. Без Live Content `intlayer build` включает значения флагов и эксперименты из Studio, если настроен ключ доступа.

## С Intlayer Database

`intlayer live` обслуживает и [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_database.md):

- Чтения таблиц `publicRead` из браузера хранятся в памяти, пока не изменится одна из этих таблиц, но не дольше 60 секунд. Если `intlayer live` не отвечает, браузер обращается к бэкенду Intlayer.
- С `database.exposeFunctions: true` браузер может вызывать [функции `query` и `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_database.md#свои-код-на-сервере) из ваших файлов `.db`. Они выполняются в `intlayer live`, с его переменными окружения и вашими файлами `.env`.

## Деплой Live Content

<Steps>
<Step number={1} title="Откройте один порт">

В режиме прокси ваше приложение и live-маршруты используют общий публичный порт (`3000` выше). В Docker публикуйте только этот порт. За доменом перенаправьте на него весь сайт: поддомен и дополнительный маршрут не нужны.

</Step>
<Step number={2} title="Отключите буферизацию потока событий">

`intlayer live` отвечает на `/_intlayer/events` заголовком `X-Accel-Buffering: no`, который учитывает nginx. Для другого reverse proxy или балансировщика отключите буферизацию ответов для этого пути и разрешите соединения, остающиеся открытыми.

</Step>
<Step number={3} title="Разрешите доступ к бэкенду Intlayer">

`intlayer live` держит открытым HTTPS-соединение с `studio.backendURL` (по умолчанию `https://back.intlayer.org`), чтобы получать изменения из Studio. Разрешите это исходящее соединение.

</Step>
<Step number={4} title="Перезапуск без Studio" isOptional={true}>

При старте `intlayer live` загружает изменения, сделанные в Studio после сборки, а затем запускает приложение. Он ждёт не более 3 секунд: если Studio не отвечает вовремя, приложение стартует с контентом сборки и обновляется, когда Studio ответит.

Чтобы стартовать с последним полученным контентом, укажите файл на томе, переживающем перезапуски:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Файл старее сборки игнорируется.

</Step>
</Steps>

## Проверка работы

### С помощью расширения браузера

[Расширение Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/chrome_extension.md) проверяет на развёрнутом сайте каждое звено схем выше. Сначала отправьте конфигурацию командой `npx intlayer config push`, чтобы Studio знала, что проект использует Live Content.

1. Откройте сайт, затем расширение, и нажмите **Проверка live-сервера**.
2. Войдите в Studio и нажмите **Проверить live-сервер** в строке **Live-контент**.

Studio отправляет тест в `intlayer live`, а расширение проверяет, может ли ваша страница его прочитать:

| Звено                        | Если не работает                                                                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Studio → `intlayer live`     | Проверьте, что `intlayer live` запущен, что его ключ доступа принадлежит этому проекту и окружению и что ему доступен `studio.backendURL`.           |
| `intlayer live` и веб-сервер | Прокси: приложение должно слушать второй порт. Отдельный порт: только предупреждение, так как у статического сайта нет сервера, читающего изменения. |
| `intlayer live` → браузер    | Проверьте `liveContent.url`, `connect-src` вашей CSP, `auth.applicationURL` и что reverse proxy не буферизует `/_intlayer/events`.                   |

### С помощью запроса

`/_intlayer/health` возвращает состояние `intlayer live`. В режиме прокси вызывайте его на своём сайте, на отдельном порту — на `liveContent.url`:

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

- `mode`: `proxy` или `standalone` на отдельном порту.
- `isStudioConnected`: открыто ли соединение со Studio.
- `lastCheckId`: последний тест, отправленный Studio.
- `isApplicationReachable`: отвечает ли приложение на своём порту. `null` на отдельном порту.
- `isReadByServer`: читал ли какой-либо сервер live-маршруты с запуска `intlayer live`.

## Примечания и ограничения

- Страница, отрендеренная при сборке (статическая), отдаётся с контентом сборки. Её компоненты показывают изменения в браузере, кроме Server Components в Next.js: чтобы обновлять их, сделайте страницу динамической.
- `intlayer live` останавливается, когда останавливается приложение, запущенное через `--with`, с тем же кодом выхода: контейнер или менеджер процессов перезапускает оба.
- Если `liveContent.url` указывает на другой origin, чем ваш сайт, читать live-маршруты могут только страницы доменов из `auth.applicationURL` и локальные страницы. Остальные origin получают `403`.
- `liveContent.url` на другом origin, чем ваш сайт, нужно разрешить в `connect-src` вашей политики безопасности (CSP).
- Если `intlayer live` недоступен, открытые страницы сохраняют последний полученный контент и переподключаются сами.
- Маршруты `/_intlayer` публичны и доступны только для чтения. Исключение: функции из ваших файлов `.db`, если включён `database.exposeFunctions`. Контент и флаги меняются только в Studio, с аккаунтом или ключом доступа, у которого есть право записи. `clientSecret` никогда не попадает в браузер.
- Посетители могут прочитать любой отдаваемый флаг и словарь. Никогда не храните в них секреты и проверяйте права на своём сервере, а не с помощью флага.

## FAQ

<FAQ>

<Question title="Пишет ли intlayer live в папку .intlayer?">

Нет. Он читает `.intlayer` при запуске и хранит изменения из Studio в памяти. Ваш контейнер может смонтировать её только для чтения.

</Question>
<Question title="Замедляет ли Live Content мои страницы?">

Нет. Компоненты никогда не ждут Live Content: пока изменённый словарь не загружен, они показывают прежний контент. Загружаются только словари, изменившиеся после сборки. Сборка без `liveContent` убирает код Live Content из бандла.

</Question>
<Question title="Нужен ли importMode: 'fetch'?">

Нет. Любой режим импорта следует за изменениями Studio.

</Question>

</FAQ>

## Полезные ссылки

- [Расширение браузера](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Руководство по самостоятельному размещению](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

---
createdAt: 2026-07-08
updatedAt: 2026-12-24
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
    date: 2026-12-20
    changes: "Конфигурация `liveSync` переименована в `liveContent`. Режим прокси (`intlayer live 3000:4143`), live-маршруты под `/_intlayer`, необязательный `liveSyncURL` (только origin), страницы обновляются без перезагрузки в любом режиме импорта, в `.intlayer` ничего не записывается"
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

## Как обновляется контент

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Браузеры** держат открытым один поток событий, пока компонент показывает контент. Когда отображаемый словарь меняется, они загружают его только для отображаемой локали, а затем заново рендерят компоненты, которые его читают.
- **Ваш сервер** проверяет состояние не чаще раза в секунду во время рендеринга и пока отдаёт прежний контент. Если его запустил `intlayer live`, он получает изменения сразу.
- **React Native** проверяет состояние каждые 10 секунд, пока приложение на переднем плане.

Каждый фреймворк рендерит изменение следующим образом:

| Фреймворк                                                 | Серверный рендеринг                                                                                   | Браузер                                                                       |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Next.js                                                   | Рендерит новый контент и отправляет его вместе с HTML. Открытые страницы обновляют Server Components. | Гидратируется контентом, отправленным сервером, затем следует за изменениями. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Компоненты рендерят контент сборки.                                                                   | Гидратируются контентом сборки, затем показывают новый контент.               |
| Одностраничные приложения Vite                            | Нет.                                                                                                  | Показывает новый контент.                                                     |
| Страницы Astro, loaders, API-маршруты (`getIntlayer`)     | Читает новый контент.                                                                                 | Islands следуют своему фреймворку выше.                                       |
| React Native                                              | Нет.                                                                                                  | Показывает новый контент.                                                     |

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/feature_flags.md) используют то же соединение. Без Live Content `intlayer build` включает значения флагов и эксперименты из Studio, если настроен ключ доступа.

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
</Steps>

## Примечания и ограничения

- Страница Next.js, отрендеренная при сборке (статическая), хранит в Server Components контент своей сборки: сделайте её динамической, чтобы показывать изменения. Клиентские компоненты обновляются на любой странице.
- Если `liveContent.url` указывает на другой origin, чем ваш сайт, читать live-маршруты могут только страницы доменов из `auth.applicationURL` и локальные страницы. Остальные origin получают `403`.
- `liveContent.url` на другом origin, чем ваш сайт, нужно разрешить в `connect-src` вашей политики безопасности (CSP).
- Если `intlayer live` недоступен, открытые страницы сохраняют последний полученный контент и переподключаются сами.
- Маршруты `/_intlayer` публичны и доступны только для чтения. Контент и флаги меняются только в Studio, с аккаунтом или ключом доступа, у которого есть право записи. `clientSecret` никогда не попадает в браузер.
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

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Руководство по самостоятельному размещению](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

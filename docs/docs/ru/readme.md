<p align="center">
  <a href="https://intlayer.org" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Логотип Intlayer" />
  </a>
</p>

<h1 align="center">
  <strong>i18n для каждого компонента</strong>
</h1>
<h2 align="center">
  <strong>Перевод на базе ИИ. Визуальный редактор. Intlayer Studio.</strong>
</h2>

<br />

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md" rel="">Docs</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md" rel="">Next.js</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md" rel="">React + Vite</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">Discord</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="версия npm" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="Звезды GitHub" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="ежемесячные загрузки" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="лицензия"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="последний коммит"/>
  </a>
</p>

![Смотреть видео](https://github.com/aymericzip/intlayer/blob/main/docs/assets/demo_video.gif)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Начать-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Что такое Intlayer?

Большинство библиотек i18n либо слишком сложны, либо слишком жестки, либо не созданы для современных фреймворков.

Intlayer, это **современное решение i18n** для веб- и мобильных приложений.  
Intlayer работает с разными фреймворками и включает **перевод с помощью ИИ** и бесплатный **визуальный редактор**.

С помощью **файлов контента для каждого языка**, **автодополнения TypeScript**, **дерево-устойчивых словарей** и **интеграции CI/CD** Intlayer делает интернационализацию **быстрее, чище и умнее**.

## Ключевые преимущества Intlayer:

| Особенность                                                                                                                                                  | Описание                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/frameworks.svg" alt="Feature" width="1100">                          | **Поддержка нескольких фреймворков**<br><br>Intlayer совместим со всеми основными фреймворками и библиотеками, включая Next.js, React, Solid, Remix, Vue.js, Nuxt, Preact, Express и другие.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/content.svg" alt="Feature" width="1100">                             | **Управление контентом на основе JavaScript**<br><br>Используйте гибкость JavaScript для эффективного определения и управления вашим контентом. <br><br> - [Объявление контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/compiler.svg" alt="Feature" width="1100">                            | **Компилятор**<br><br>Компилятор Intlayer автоматически извлекает контент из компонентов и создает файлы словарей.<br><br> - [Компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/autocomplete.svg" alt="Feature" width="1100">                        | **Безопасная типизация среды**<br><br>Используйте TypeScript, чтобы гарантировать отсутствие ошибок в определениях контента и коде, а также получать автозаполнение в IDE.<br><br> - [Конфигурация TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                                                                          |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/config.svg" alt="Feature" width="1100">                              | **Упрощённая настройка**<br><br>Быстрый старт с минимальной конфигурацией. Легко настраивайте параметры интернационализации, маршрутизации, ИИ, сборки и обработки контента.<br><br> - [Изучите интеграцию с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/hook.svg" alt="Feature" width="1100">                                | **Упрощённый доступ к контенту**<br><br>Не нужно вызывать функцию `t` для каждого элемента контента. Получайте весь ваш контент напрямую с помощью одного хука.<br><br> - [Интеграция с React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/server.svg" alt="Feature" width="1100">                              | **Единообразная реализация серверных компонентов**<br><br>Идеально подходит для серверных компонентов Next.js, используйте одну и ту же реализацию как для клиентских, так и для серверных компонентов, нет необходимости передавать функцию `t` через каждый серверный компонент.<br><br> - [Серверные компоненты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/files.svg" alt="Feature" width="1100">                               | **Организованный код**<br><br>Поддерживайте ваш код более организованным: 1 компонент = 1 словарь в той же папке. Переводы находятся рядом с соответствующими компонентами, что улучшает сопровождаемость и ясность.<br><br> - [Как работает Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/routing.svg" alt="Feature" width="1100">                             | **Расширенная маршрутизация**<br><br>Полная поддержка маршрутизации приложений, плавно адаптирующаяся к сложным структурам приложений для Next.js, React, Vite, Vue.js и других.<br><br> - [Изучите интеграцию с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/markdown.svg" alt="Feature" width="1100">                            | **Поддержка Markdown**<br><br>Импорт и интерпретация локализованных файлов и удалённого Markdown для многоязычного контента, такого как политики конфиденциальности, документация и прочее. Интерпретируйте и делайте метаданные Markdown доступными в вашем коде.<br><br> - [Файлы контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/editor.svg" alt="Feature" width="1100">                              | **Бесплатный визуальный редактор**<br><br>Нажмите на текст в приложении, чтобы изменить перевод прямо на странице. Сохраните изменения в файлах контента и проверьте их в Git.<br><br> - [Редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/studio.svg" alt="Intlayer Studio" width="1100">                      | **Intlayer Studio**<br><br>Управляйте многоязычной базой данных, автоматизируйте перевод, проводите A/B-тесты и отслеживайте конверсии по языкам. Studio можно развернуть на своём сервере.<br><br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) <br> - [База данных (предварительная версия)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_database.md) <br> - [A/B-тесты (предварительная версия)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md) <br> - [Аналитика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md)                                                                                     |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/self-hosting.svg" alt="Развёртывание на своём сервере" width="1100"> | **Развёртывание на своём сервере**<br><br>Запустите Studio и API в своей инфраструктуре с Docker или Docker Compose. Аккаунт Intlayer Cloud не нужен.<br><br> - [Руководство по установке](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md) <br> - [`intlayer init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/infra.md)                                                                                                                                                                                                                                                                                                                                                                    |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/ai.svg" alt="Feature" width="1100">                                  | **Перевод с использованием ИИ**<br><br>Подключите удобного вам ИИ-агента для перевода на 231 язык. Со своим API-ключом вы оплачиваете только токены по тарифу провайдера. Intlayer не берёт дополнительную плату за перевод.<br><br> - [Интеграция CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md) <br> - [CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md) <br> - [Автозаполнение](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/autoFill.md)                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/mcp.svg" alt="Feature" width="1100">                                 | **Для ИИ-агентов**<br><br>Навыки Intlayer помогают агентам вроде Claude Code настроить проект. Через MCP-сервер агенты могут собирать словари и добавлять недостающие переводы. Плагин LSP помогает Claude Code находить определения ключей и места их использования.<br><br> - [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md) <br> - [MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md) <br> - [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/vscode.svg" alt="Feature" width="1100">                              | **Расширение VS Code**<br><br>Установите курсор на ключ словаря или поле и нажмите `F12`, чтобы перейти к определению в файле `.content.ts`.<br><br> - [Расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/interop.svg" alt="Feature" width="1100">                             | **Взаимодействие**<br><br>Обеспечивает взаимодействие с react-i18next, next-i18next, next-intl, react-intl, vue-i18n. <br><br> - [Intlayer и react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_react-intl.md) <br> - [Intlayer и next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-intl.md) <br> - [Intlayer и next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-i18next.md) <br> - [Intlayer и vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_vue-i18n.md) <br> - [Адаптеры совместимости Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) |

| Лёгкие бандлы                                                                                                                                                                                                                                                                                                                           | Скорость и бенчмарки                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle.svg" alt="Next.js · Gzip (KiB)" width="1100">                                                                                                                                                                                            | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark.svg" alt="Next.js · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-react.svg" alt="TanStack Start (React) · Gzip (KiB)" width="1100">                                                                                                                                                                       | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-react.svg" alt="TanStack Start (React) · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-vue.svg" alt="Vue · Gzip (KiB)" width="1100">                                                                                                                                                                                            | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-vue.svg" alt="Vue · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-svelte.svg" alt="Svelte · Gzip (KiB)" width="1100">                                                                                                                                                                                      | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-svelte.svg" alt="Svelte · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Intlayer загружает переводы для каждого компонента и не включает в бандл неиспользуемые словари.<br><br> - [Оптимизация сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/how_works_intlayer.md#оптимизация-сборки-приложения) <br> - [intlayer-org/benchmark-i18n](https://github.com/intlayer-org/benchmark-i18n) | Сравните время загрузки страницы и переключения языка у четырёх библиотек i18n для каждого фреймворка.<br><br> - [Все бенчмарки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md) <br> - [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md) · [TanStack Start (React)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md) · [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md) · [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/solid.md) · [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md) |

## 📦 Установка

Начните свое путешествие с Intlayer уже сегодня и ощутите более плавный и мощный подход к интернационализации.

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Начать-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

⚡ Быстрый старт (React)

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```ts fileName="app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home",
  content: {
    title: t({
      en: "Home",
      fr: "Accueil",
      es: "Inicio",
    }),
  },
} satisfies Dictionary;

export default content;
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "react-intlayer";

const HomePage = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md"> Получить полное руководство → </a>

## 🎥 Прямой урок на YouTube

[![Как интернационализировать ваше приложение с помощью Intlayer](https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/tutorial.svg)](https://youtu.be/e_PPG7PTqGU?si=GyU_KpVhr61razRw)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Начать-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Содержание

Изучите нашу подробную документацию, чтобы начать работу с Intlayer и узнать, как интегрировать его в ваши проекты.

<details open>
<summary style="font-size:16px; font-weight:bold;">📘 Начало работы</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md" rel=''>Почему Intlayer?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/introduction.md" rel=''>Введение</a></li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🧩 Продукты Intlayer</summary>
<ul>
  <li><a href="https://intlayer.org/ru/tms" rel=''>TMS</a></li>
  <li><a href="https://intlayer.org/ru/ab-testing" rel=''>A/B-тест</a></li>
  <li><a href="https://intlayer.org/ru/database" rel=''>База данных</a></li>
  <li><a href="https://intlayer.org/ru" rel=''>Библиотека i18n</a></li>
  <li><a href="https://intlayer.org/ru/translate" rel=''>CLI</a></li>
  <li><a href="https://intlayer.org/ru/markdown" rel=''>Markdown</a></li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">⚙️ Концепция</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/how_works_intlayer.md" rel=''>Как работает Intlayer</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md" rel=''>Конфигурация</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md" rel=''>Intlayer CLI</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md" rel=''>Компилятор</a></li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md" rel=''>Редактор Intlayer</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md" rel=''>Intlayer Studio</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md">Развёртывание на своём сервере</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md" rel=''>Словарь</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md" rel=''>Файл декларации контента для каждого языка</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/translation.md" rel=''>Перевод</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/enumeration.md" rel=''>Перечисление</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/condition.md" rel=''>Условие</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/nesting.md" rel=''>Вложенность</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md" rel=''>Markdown</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/function_fetching.md" rel=''>Вызов функции</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md" rel=''>Вставка</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md" rel=''>Файл</a></li>
    </ul>
  </li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🌐 Окружение</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md" rel=''>Intlayer с Next.js 16</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_15.md" rel=''>Next.js 15</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_14.md" rel=''>Next.js 14 (App Router)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_page_router.md" rel=''>Next.js Page Router</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md" rel=''>Next.js с компилятором</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md" rel=''>React CRA</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md" rel=''>Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md" rel=''>Vite + React с компилятором</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_react_router_v7.md" rel=''>React-router-v7</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_remix_3.md" rel=''>Remix 3</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_tanstack.md" rel=''>Tanstack start</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_tanstack+solid.md" rel=''>Solid</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_astro.md" rel=''>Astro</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_astro_react.md" rel=''>React</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_astro_vue.md" rel=''>Vue</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_astro_svelte.md" rel=''>Svelte</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_astro_solid.md" rel=''>Solid</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_astro_lit.md" rel=''>Lit</a></li>
    </ul>
  </li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_react_native+expo.md" rel=''>React Native</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+svelte.md" rel=''>Vite + Svelte</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_svelte_kit.md" rel=''>SvelteKit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+preact.md" rel=''>Vite + Preact</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+vue.md" rel=''>Vite + Vue</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md" rel=''>Vite + Nuxt</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+solid.md" rel=''>Vite + Solid</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_solid_start.md" rel=''>Solid Start</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_angular_21.md" rel=''>Angular</a></li>  <li>
     <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_express.md" rel=''>Бэкэнд</a>
     <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_express.md" rel=''>Express</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nestjs.md" rel=''>NestJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_fastify.md" rel=''>Fastify</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_adonisjs.md" rel=''>AdonisJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_hono.md" rel=''>Hono</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_elysia.md" rel=''>Elysia</a></li>
    </ul>
  </li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📊 Бенчмарк</summary>
<table>
  <tr>
    <th width="50%">Лёгкие бандлы</th>
    <th width="50%">Скорость и бенчмарки</th>
  </tr>
  <tr>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/how_works_intlayer.md#оптимизация-сборки-приложения">Оптимизация сборки</a><br><a href="https://github.com/intlayer-org/benchmark-i18n">intlayer-org/benchmark-i18n</a></td>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md">Все бенчмарки</a><br><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md">Next.js</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md">TanStack Start (React)</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md">Vue</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/solid.md">Solid</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md">Svelte</a></td>
  </tr>
</table>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📰 Блог</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/what_is_internationalization.md" rel=''>Что такое i18n?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/internationalization_and_SEO.md" rel=''>i18n и SEO</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-i18next.md" rel=''>Intlayer и i18next</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_react-i18next.md" rel=''>Intlayer и react-intl</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-intl.md" rel=''>Intlayer и next-intl</a></li>
</ul>
</details>

## Intlayer Studio

Управляйте контентом и флагами функций в одном месте. Автоматически переводите описания товаров и сравнивайте два заголовка, чтобы узнать, какой из них даёт больше конверсий на каждом языке.

[Intlayer Studio](https://studio.intlayer.org) · [Многоязычная система управления контентом](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

![Studio Preview](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

### Развёртывание на своём сервере

Для пробы используйте один контейнер Docker, а для раздельного запуска сервисов выберите Docker Compose. Запустите мастер настройки и выберите вариант с Docker.

```bash
npx intlayer init infra
```

Укажите свой домен в мастере настройки. Например, для `example.com` мастер предложит адрес `studio.example.com` для Studio.

[Руководство по установке](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

## 🌐 Readme на других языках

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/README.md">English</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/readme.md">简体中文</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/readme.md">Русский</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/readme.md">日本語</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/readme.md">Français</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/readme.md">한국어</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/readme.md">Español</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/readme.md">Deutsch</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/readme.md">العربية</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/readme.md">Italiano</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/readme.md">English (UK)</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/readme.md">Português</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/readme.md">हिन्दी</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/readme.md">Türkçe</a>
</p>

## 🤝 Сообщество

Intlayer создан сообществом и для сообщества, и мы будем рады вашим отзывам!

- Есть предложение? [Откройте issue](https://github.com/aymericzip/intlayer/issues)
- Нашли ошибку или улучшение? [Отправьте PR](https://github.com/aymericzip/intlayer/pulls)
- Нужна помощь или хотите связаться? [Присоединяйтесь к нашему Discord](https://discord.gg/7uxamYVeCk)

Вы также можете следить за нами на:

  <div>
    <br/>
    <p align="center">
      <a href="https://discord.gg/528mBV4N" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/discord-5865F2.svg?style=for-the-badge&logo=discord&logoColor=white"
         alt="Intlayer Discord" height="30"/></a>
      <a href="https://www.linkedin.com/company/intlayerorg" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/linkedin-%231DA1F2.svg?style=for-the-badge&logo=linkedin&logoColor=white"
         alt="Intlayer LinkedIn" height="30"/></a>
      <a href="https://www.instagram.com/intlayer/" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/instagram-%23E4405F.svg?style=for-the-badge&logo=Instagram&logoColor=white"
         alt="Intlayer Instagram" height="30"/></a>
      <a href="https://x.com/Intlayer183096" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/x-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white"
         alt="Intlayer X" height="30"/></a>
      <a href="https://www.youtube.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/youtube-FF0000.svg?style=for-the-badge&logo=youtube&logoColor=white"
         alt="Intlayer YouTube" height="30"/></a>
      <a href="https://www.tiktok.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/tiktok-000000.svg?style=for-the-badge&logo=tiktok&logoColor=white"
         alt="Intlayer TikTok" height="30"/></a>
      <br>
    </p>
</div>

### Вклад в проект

Для получения более подробных рекомендаций по участию в проекте, пожалуйста, обратитесь к файлу [`CONTRIBUTING.md`](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md). В нем содержится важная информация о нашем процессе разработки, соглашениях по сообщениям коммитов и процедурах выпуска. Ваш вклад очень ценен для нас, и мы благодарны за ваши усилия по улучшению проекта!

Вносите свой вклад через [GitHub](https://github.com/aymericzip/intlayer), [GitLab](https://gitlab.com/ay.pineau/intlayer) или [Bitbucket](https://bitbucket.org/intlayer/intlayer/).

### Спасибо за поддержку

Если вам нравится Intlayer, поставьте нам ⭐ на GitHub. Это помогает другим узнать о проекте! [Узнайте, почему звезды GitHub имеют значение](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md#why-github-stars-matter-).

[![График истории звезд](https://api.star-history.com/svg?repos=aymericzip/intlayer&type=Date)](https://star-history.com/#aymericzip/intlayer&Date)

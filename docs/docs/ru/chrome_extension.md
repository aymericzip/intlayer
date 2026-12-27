---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: Расширение Chrome и Firefox, сканер i18n и SEO
description: Проверяйте настройку i18n любого веб-сайта с помощью расширения Intlayer для Chrome. Определяйте фреймворк, библиотеку i18n, локали, теги hreflang и SEO, а также запускайте полный аудит i18n SEO.
keywords:
  - Расширение Chrome
  - Сканер i18n
  - Проверка hreflang
  - Многоязычное SEO
  - Intlayer
  - Локализация
  - Инструменты разработки
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Проверка функций Intlayer сайта (аналитика, live-контент, фиче-флаги, A/B-тесты, база данных), изменение фиче-флагов, подключение к self-hosted Studio"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Добавлена поддержка WebMCP для ИИ-агентов в браузере"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Инициализация истории"
author: aymericzip
---

# Расширение Chrome и Firefox: сканер i18n и SEO

## Обзор

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc): официальное расширение Chrome для **Intlayer**. Откройте его на любом веб-сайте, чтобы узнать, как сайт обрабатывает интернационализацию: какой фреймворк и библиотеку i18n он использует, какие локали предоставляет и правильно ли настроены его многоязычные SEO-теги.

Оно работает на любом веб-сайте, независимо от того, использует ли он Intlayer.

![Расширение Intlayer для Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Ссылка на расширение для Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Ссылка на дополнение для Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Возможности

- **Определение технологий**: определяет фреймворк (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) и библиотеку i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Каждое определение показывает признаки, вызвавшие его, такие как глобальная переменная, cookie или DOM-маркер.
- **Локали**: выводит список локалей, найденных в атрибуте `lang`, тегах hreflang и `og:locale`, префиксе локали в URL, а также cookie или записях локального хранилища.
- **SEO-теги i18n**: проверяет `html lang`, `html dir`, каноническую ссылку, теги hreflang, `x-default`, `og:locale` и соотношение локализованных внутренних ссылок.
- **Переход между локалями**: переключает текущую страницу на любую из её локализованных версий в один клик, на основе тегов hreflang.
- **Поиск по sitemap**: ищет среди всех страниц из sitemap сайта и открывает их в текущей вкладке.
- **Полный аудит**: запускает тот же аудит, что и [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner), и отображает оценку в реальном времени.
- **Функции Intlayer**: на вашем сайте на Intlayer проверяет аналитику и live-контент, меняет фиче-флаги, показывает предпросмотр A/B-тестов и перечисляет таблицы базы данных.
- **Инструменты для ИИ-агентов (WebMCP)**: позволяют ИИ-агенту, работающему в браузере, анализировать, просматривать и проверять текущий сайт за вас.

## Установка

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Установите [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) из интернет-магазина Chrome, затем закрепите его на панели инструментов.

Расширение работает в Chrome и в любом браузере на базе Chromium, поддерживающем расширения интернет-магазина Chrome (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Установите [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) из каталога дополнений Firefox, затем закрепите его на панели инструментов.

  </Tab>
</Tabs>

## Использование

### Проверка страницы

1. Откройте веб-сайт, который хотите проверить.
2. Нажмите на значок **Intlayer i18n Scanner** на панели инструментов.
3. Во всплывающем окне отобразятся разделы **Обнаруженные технологии**, **Локали** и **SEO-теги i18n** для текущей страницы.

Определение выполняется локально в вашем браузере, только для текущей вкладки.

### Переход между локалями

![Навигация в расширении Intlayer для Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

Раздел **Навигация** показывает **Локализованные версии** текущей страницы, полученные из её тегов hreflang. Нажмите на локаль, чтобы открыть эту версию в текущей вкладке.

В блоке **Страницы из sitemap** введите запрос для поиска по URL из sitemap сайта и нажмите на результат, чтобы открыть его.

### Запуск полного аудита

![Оценка аудита расширения Intlayer для Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Прокрутите до раздела **Полный аудит** и нажмите **Запустить полный аудит i18n**. Результаты поступают по мере завершения каждой проверки, сгруппированные по категориям:

- **Страница**: атрибуты `html lang` и `dir`, текущая локаль, теги hreflang, `x-default`, каноническая ссылка, локализованные внутренние ссылки, переключатель языка, значки флагов и неиспользуемый контент локали, переданный в JavaScript-бандле.
- **Robots.txt**: наличие файла и доступность путей локалей для сканирования поисковыми роботами.
- **Sitemap**: наличие файла, список всех локалей, альтернативные ссылки и `x-default`.
- **Домен**: количество локалей, обнаруженных на всем сайте.

Каждая проверка помечается как пройденная, предупреждение или ошибка, а итоговая оценка отражает общее состояние i18n SEO страницы.

### Проверка функций Intlayer вашего сайта

Когда на странице обнаружен Intlayer, под найденными технологиями появляется раздел **Функции Intlayer**.

1. Нажмите **Проверить функции Intlayer**, затем **Войти в Studio**, если вы не вошли. Для self-hosted Studio [сначала задайте его адрес](#подключение-к-self-hosted-studio).
2. Вернитесь к панели. Она найдёт ваши проекты, чей `auth.applicationURL` охватывает сайт, и перечислит функции, которые использует их конфигурация.
3. Если их несколько, выберите проект и окружение, затем проверьте каждую функцию.

**Показать неиспользуемые функции** перечисляет остальные со ссылками на документацию. Если там оказалась функция, которой вы пользуетесь, снова запустите `npx intlayer config push`: расширение читает конфигурацию, сохранённую в Studio.

#### Аналитика

Нажмите **Проверить аналитику**. Сервер Intlayer открывает ваш `auth.applicationURL` и проверяет, есть ли там SDK и какой ключ доступа он использует. Проверка может занять до минуты, и это посещение не учитывается в статистике. Панель показывает, когда Studio получил последний просмотр, или что нужно исправить. См. [Аналитика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md#проверка-работы).

#### Живой контент

Нажмите **Проверить live-сервер**. Studio отправляет проверочный запрос на ваш сервер [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md), и панель показывает, работает ли каждое звено: от Studio до `intlayer live`, между `intlayer live` и вашим веб-сервером и далее до страницы. Это работает в режиме прокси и на собственном порту.

Затем панель перечисляет feature flags, которые получает сайт. Измените флаг или контент в Studio: его имя появится, когда изменение дойдёт до сайта.

#### Фиче-флаги

Нажмите **Проверить**, чтобы увидеть [флаги](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/feature_flags.md) окружения, и меняйте их значения, как в Studio. Изменение действует для всех посетителей окружения, а в production требует подтверждения. У флага с правилами перед значением показано, сколько правил применяется. Ваша роль в проекте должна разрешать изменение флагов, иначе список доступен только для чтения.

#### A/B-тесты

Нажмите **Проверить**, чтобы увидеть [эксперименты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md) и их варианты, затем нажмите на вариант, чтобы открыть его в текущей вкладке. Меняется только эта вкладка, и такие посещения не учитываются в результатах. **Остановить просмотр** возвращает назначенный вам вариант.

#### База данных

Нажмите **Проверить**, чтобы увидеть таблицы [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_database.md), число записей в них и могут ли посетители их читать.

### Подключение к self-hosted Studio

Откройте меню аккаунта, разверните **Экземпляр Studio**, введите `STUDIO_URL` и `BACKEND_URL` вашего [self-hosted экземпляра](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md) и нажмите **Подключить**. Браузер запросит доступ к хосту API. После этого аккаунт и функции Intlayer используют ваш экземпляр; полный аудит по-прежнему выполняется на `back.intlayer.org`.

### Использование с ИИ-агентом (WebMCP)

Расширение поддерживает [WebMCP](https://webmachinelearning.github.io/webmcp/), браузерный стандарт, позволяющий сайтам и расширениям предоставлять инструменты ИИ-агентам, работающим в браузере. Пока всплывающее окно открыто, агент может пользоваться расширением так же, как вы, например чтобы:

- Объяснить, как текущий сайт реализует интернационализацию и какое руководство по миграции на Intlayer подходит для его i18n-библиотеки.
- Перемещаться по сайту: переключиться на локализованную версию страницы или найти и открыть страницу из карты сайта.
- Запустить полный аудит, кратко описать проваленные проверки и предложить исправления.
- Отвечать на вопросы об Intlayer на основе его документации.

## Конфиденциальность и разрешения

Расширение запрашивает минимальные разрешения:

- **activeTab** и **scripting**: детектор работает только на просматриваемой вами вкладке и только при открытии всплывающего окна.
- **back.intlayer.org**: получает URL проверяемой страницы с обнаруженными на ней технологиями, URL для сканирования при запуске полного аудита и origin сайта, когда вы проверяете его функции Intlayer. Также читает вашу сессию Studio и меняет фиче-флаг по вашему запросу. Для сессии и функций Intlayer его заменяет self-hosted экземпляр.
- **mcp.intlayer.org**: используется только при наличии браузерного агента WebMCP, чтобы загрузить инструменты документации Intlayer.

История просмотров не собирается, и в фоновом режиме ничего не работает.

## FAQ

<FAQ>

<Question title="Нужно ли, чтобы сайт использовал Intlayer?">

Нет. Расширение проверяет любой веб-сайт, независимо от используемого фреймворка или библиотеки i18n.

</Question>
<Question title="Почему технология не обнаружена?">

Обнаружение основывается на том, что страница раскрывает в браузере: глобальных переменных, cookies, метатегах и маркерах DOM. Некоторые производственные сборки удаляют эти маркеры, поэтому библиотека может использоваться без видимых следов.

</Question>
<Question title="Как исправить проблемы, обнаруженные аудитом?">

Большинство проверок соответствуют настройкам маршрутизации или метаданных. В Intlayer теги hreflang, каноническая ссылка, `x-default`, локализованные ссылки, sitemap и robots.txt генерируются из вашей [конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md). Ознакомьтесь с руководством по интеграции для вашего фреймворка, например [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md) или [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_tanstack.md).

- [конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Связанные инструменты

- [Расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Сервер MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [Сервер LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)

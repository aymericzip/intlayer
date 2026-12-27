---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: Розширення Chrome і Firefox, сканер i18n та SEO
description: Перевіряйте налаштування i18n будь-якого вебсайту за допомогою розширення Intlayer для Chrome. Виявляйте фреймворк, бібліотеку i18n, локалі, теги hreflang та SEO, а також запускайте повний аудит i18n SEO.
keywords:
  - Розширення Chrome
  - Сканер i18n
  - Перевірка hreflang
  - Багатомовне SEO
  - Intlayer
  - Локалізація
  - Інструменти розробки
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Перевірка функцій Intlayer сайту (аналітика, живий контент, фіче-прапорці, A/B-тести, база даних), зміна фіче-прапорців, підключення до self-hosted Studio"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Додано підтримку WebMCP для ШІ-агентів у браузері"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Ініціалізація історії"
author: aymericzip
---

# Розширення Chrome і Firefox: сканер i18n та SEO

## Огляд

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc): офіційне розширення Chrome для **Intlayer**. Відкрийте його на будь-якому вебсайті, щоб дізнатися, як сайт обробляє інтернаціоналізацію: який фреймворк і бібліотеку i18n він використовує, які локалі надає та чи правильно налаштовані його багатомовні SEO-теги.

Воно працює на будь-якому вебсайті, незалежно від того, чи використовує він Intlayer.

![Розширення Intlayer для Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Посилання на розширення для Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Посилання на додаток для Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Можливості

- **Визначення технологій**: визначає фреймворк (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) та бібліотеку i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Кожне визначення показує ознаки, що його викликали, такі як глобальна змінна, cookie або маркер DOM.
- **Локалі**: перелічує локалі, знайдені в атрибуті `lang`, тегах hreflang та `og:locale`, префіксі локалі в URL, а також cookie або записах сховища.
- **SEO-теги i18n**: перевіряє `html lang`, `html dir`, канонічне посилання, теги hreflang, `x-default`, `og:locale` та співвідношення локалізованих внутрішніх посилань.
- **Перехід між локалями**: перемикає поточну сторінку на будь-яку з її локалізованих версій в один клік, на основі тегів hreflang.
- **Пошук у sitemap**: шукає серед усіх сторінок із sitemap сайту та відкриває їх у поточній вкладці.
- **Повний аудит**: запускає той самий аудит, що й [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner), і відображає оцінку в реальному часі.
- **Функції Intlayer**: на вашому сайті на Intlayer перевіряє аналітику та живий контент, змінює фіче-прапорці, показує попередній перегляд A/B-тестів і перелічує таблиці бази даних.
- **Інструменти для ШІ-агентів (WebMCP)**: дозволяють ШІ-агенту, що працює в браузері, аналізувати, переглядати та перевіряти поточний сайт замість вас.

## Встановлення

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Встановіть [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) з веб-магазину Chrome, а потім закріпіть його на панелі інструментів.

Розширення працює в Chrome та в будь-якому браузері на базі Chromium, що підтримує розширення з веб-магазину Chrome (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Встановіть [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) з каталогу додатків Firefox, а потім закріпіть його на панелі інструментів.

  </Tab>
</Tabs>

## Використання

### Перевірка сторінки

1. Відкрийте вебсайт, який ви хочете перевірити.
2. Натисніть піктограму **Intlayer i18n Scanner** на панелі інструментів.
3. У спливаючому вікні відобразяться розділи **Виявлені технології**, **Локалі** та **SEO-теги i18n** для поточної сторінки.

Визначення виконується локально у вашому браузері, лише на активній вкладці.

### Перехід між локалями

![Навігація в розширенні Intlayer для Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

Розділ **Навігація** показує **Локалізовані версії** поточної сторінки, отримані з її тегів hreflang. Натисніть на локаль, щоб відкрити цю версію в поточній вкладці.

У блоці **Сторінки з sitemap** введіть запит для пошуку за URL із sitemap сайту та натисніть на результат, щоб відкрити його.

### Запуск повного аудиту

![Оцінка аудиту розширення Intlayer для Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Прокрутіть до розділу **Повний аудит** і натисніть **Запустити повний аудит i18n**. Результати надходять по мірі завершення кожної перевірки, згруповані за категоріями:

- **Сторінка**: атрибути `html lang` і `dir`, поточна локаль, теги hreflang, `x-default`, канонічне посилання, локалізовані внутрішні посилання, перемикач мови, піктограми прапорів та невикористаний контент локалі, переданий у JavaScript-бандлі.
- **Robots.txt**: наявність файлу та доступність шляхів локалей для сканування пошуковими роботами.
- **Карта сайту (Sitemap)**: наявність файлу, список усіх локалей, альтернативні посилання та `x-default`.
- **Домен**: кількість локалей, виявлених на всьому сайті.

Кожна перевірка позначається як пройдена, попередження або не пройдена, а підсумкова оцінка відображає загальний стан i18n SEO сторінки.

### Перевірка функцій Intlayer вашого сайту

Коли на сторінці виявлено Intlayer, під знайденими технологіями з’являється розділ **Функції Intlayer**.

1. Натисніть **Перевірити функції Intlayer**, а потім **Увійти в Studio**, якщо ви не увійшли. Для self-hosted Studio [спочатку вкажіть його адресу](#підключення-до-self-hosted-studio).
2. Поверніться до панелі. Вона знайде ваші проєкти, чий `auth.applicationURL` охоплює сайт, і перелічить функції, які використовує їхня конфігурація.
3. Якщо їх кілька, виберіть проєкт і середовище, потім перевірте кожну функцію.

**Показати невикористані функції** перелічує решту з посиланнями на документацію. Якщо там опинилася функція, якою ви користуєтеся, знову запустіть `npx intlayer config push`: розширення читає конфігурацію, збережену в Studio.

#### Аналітика

Натисніть **Перевірити аналітику**. Сервер Intlayer відкриває ваш `auth.applicationURL` і перевіряє, чи є там SDK та який ключ доступу він використовує. Перевірка може тривати до хвилини, і це відвідування не враховується у вашій статистиці. Панель показує, коли Studio отримав останній перегляд сторінки, або що треба виправити. Див. [Аналітика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/analytics.md#перевірка-роботи).

#### Живий контент

Натисніть **Перевірити live-сервер**. Studio надсилає перевірочний запит на ваш сервер [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md), і панель показує, чи працює кожна ланка: від Studio до `intlayer live`, між `intlayer live` та вашим вебсервером і далі до сторінки. Це працює в режимі проксі та на власному порту.

Потім панель перелічує feature flags, які отримує сайт. Змініть прапорець або контент у Studio: його назва з’явиться, коли зміна дійде до сайту.

#### Фіче-прапорці

Натисніть **Перевірити**, щоб побачити [прапорці](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/feature_flags.md) середовища, і змінюйте їхні значення, як у Studio. Зміна діє для всіх відвідувачів середовища, а в production потребує підтвердження. Прапорець із правилами перед значенням показує, скільки правил застосовується. Ваша роль у проєкті має дозволяти запис прапорців, інакше список доступний лише для читання.

#### A/B-тести

Натисніть **Перевірити**, щоб побачити [експерименти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md) та їхні варіанти, потім натисніть на варіант, щоб переглянути його в поточній вкладці. Змінюється лише ця вкладка, і такі відвідування не враховуються в результатах. **Зупинити перегляд** повертає призначений вам варіант.

#### База даних

Натисніть **Перевірити**, щоб побачити таблиці [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_database.md), кількість записів у них і чи можуть відвідувачі їх читати.

### Підключення до self-hosted Studio

Відкрийте меню облікового запису, розгорніть **Екземпляр Studio**, введіть `STUDIO_URL` і `BACKEND_URL` вашого [self-hosted екземпляра](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md) та натисніть **Підключити**. Браузер запитає доступ до хосту API. Після цього обліковий запис і функції Intlayer використовують ваш екземпляр; повний аудит і далі виконується на `back.intlayer.org`.

### Використання з ШІ-агентом (WebMCP)

Розширення підтримує [WebMCP](https://webmachinelearning.github.io/webmcp/) - браузерний стандарт, який дозволяє сайтам і розширенням надавати інструменти ШІ-агентам, що працюють у браузері. Поки спливне вікно відкрите, агент може користуватися розширенням так само, як ви, наприклад щоб:

- Пояснити, як поточний сайт реалізує інтернаціоналізацію і який посібник з міграції на Intlayer підходить для його i18n-бібліотеки.
- Переміщуватися сайтом: перейти на локалізовану версію сторінки або знайти й відкрити сторінку з карти сайту.
- Запустити повний аудит, підсумувати невдалі перевірки та запропонувати виправлення.
- Відповідати на запитання про Intlayer на основі його документації.

## Конфіденційність та дозволи

Розширення запитує мінімальні дозволи:

- **activeTab** та **scripting**: детектор працює лише на вкладці, яку ви переглядаєте, і лише тоді, коли ви відкриваєте спливаюче вікно.
- **back.intlayer.org**: отримує URL перевіреної сторінки з виявленими на ній технологіями, URL для сканування під час запуску повного аудиту та origin сайту, коли ви перевіряєте його функції Intlayer. Також читає вашу сесію Studio і змінює фіче-прапорець на ваш запит. Для сесії та функцій Intlayer його замінює self-hosted екземпляр.
- **mcp.intlayer.org**: використовується лише за наявності браузерного агента WebMCP, щоб завантажити інструменти документації Intlayer.

Історія перегляду не збирається, і у фоновому режимі нічого не виконується.

## Часті запитання (FAQ)

<FAQ>

<Question title="Чи повинен сайт обов'язково використовувати Intlayer?">

Ні. Розширення перевіряє будь-який вебсайт, незалежно від того, який фреймворк чи бібліотеку i18n він використовує.

</Question>
<Question title="Чому технологія не виявляється?">

Виявлення спирається на те, що сторінка розкриває в браузері: глобальні змінні, cookies, метатеги та маркери DOM. Деякі виробничі збірки видаляють ці маркери, тому бібліотека може використовуватися без видимих слідів.

</Question>
<Question title="Як виправити проблеми, виявлені аудитом?">

Більшість перевірок відповідають налаштуванням маршрутизації або метаданих. З Intlayer теги hreflang, канонічне посилання, `x-default`, локалізовані посилання, sitemap та robots.txt генеруються автоматично з вашої [конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md). Перегляньте посібник з інтеграції для вашого фреймворку, наприклад [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md) або [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_tanstack.md).

- [конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Пов'язані інструменти

- [Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Сервер MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [Сервер LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)

---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Open-source альтернатива Crowdin для JavaScript-приложений"
description: "Ищете более дешёвую альтернативу Crowdin? Intlayer с открытым кодом, бесплатно разворачивается у вас и переводит с вашими ключами ИИ."
keywords:
  - альтернатива crowdin
  - альтернативы crowdin
  - open source альтернатива crowdin
  - цены crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Первоначальная версия
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Open-source альтернатива Crowdin для JavaScript-приложений

Crowdin является зрелой системой управления переводами (TMS). Она читает почти любой формат файлов, собирает большое сообщество переводчиков и бесплатна для публичных open-source проектов. Если вы локализуете мобильное приложение, PHP-бэкенд и справочный центр в одном месте, заменить её непросто.

Эта страница о более узком случае: JavaScript- или TypeScript-приложение, где большую часть переводов уже делает модель ИИ, а разработчики их проверяют. Там хостинговая TMS добавляет шаг синхронизации, оплату за слово и вторую копию контента рядом с кодом.

## Содержание

<TOC/>

## Короткий ответ

Оставайтесь на Crowdin, если:

- вы переводите и не-JavaScript контент: Android XML, строки iOS, PHP, документы Office;
- волонтёры или переводчики агентства каждый день работают в редакторе Crowdin;
- ваш проект публичный и open source, и его покрывает план Free.

Посмотрите на Intlayer, если:

- ваше приложение работает на React, Next.js, Vue, Nuxt, Svelte, Angular, Solid или другом JavaScript-фреймворке;
- большую часть перевода делает ИИ, и вы предпочитаете платить провайдеру модели, а не платформе за слово;
- вам нужен self-hosting, или вы хотите типизированный контент, проверяемый прямо в кодовой базе.

## Сколько стоит Crowdin

Crowdin считает hosted words: слова ваших исходных файлов, умноженные на число целевых языков. Файл на 500 слов в проекте с 10 целевыми языками расходует 5 000 hosted words.

Планы на странице цен Crowdin на 10 декабря 2026 года:

| План     | Цена (оплата за год) | Hosted words                                     |
| :------- | :------------------- | :----------------------------------------------- |
| Free     | 0 $                  | 40 000, один приватный проект, публичные проекты |
| Pro      | от 75 $/мес.         | 80 000                                           |
| Team     | от 450 $/мес.        | 500 000                                          |
| Business | по запросу           | индивидуально                                    |

Приложение на 8 000 исходных слов в 10 языках уже заполняет план Pro, а каждая новая локаль снова добавляет весь исходный текст.

## Crowdin и i18n-библиотеки

Crowdin финансирует заметную часть экосистемы i18n в JavaScript:

- `next-intl` показывал Crowdin как партнёра в своём README до версии 4.15;
- в README Lingui есть партнёрский логотип Crowdin, а второй по активности коммитер проекта работает engineering lead в Crowdin;
- Crowdin спонсирует мейнтейнера `vue-i18n` на GitHub.

Crowdin не покупал эти проекты, они остаются под лицензией MIT. Финансирование поддерживает их жизнь и заодно влияет на их roadmap. Crowdin зарабатывает на словах, которые хранятся и обрабатываются на его платформе, поэтому библиотека, бесплатно переводящая ваше приложение в вашем репозитории вашей же моделью, конкурировала бы с его основным продуктом.

Intlayer ничего не продаёт за слово. Команда `fill` вызывает модель с вашим ключом, а self-hosted CMS представляет собой тот же код, что и облачная версия, без ограничений.

## Что Intlayer делает иначе

<iframe title="Visual Editor + CMS для вашего веб-приложения: объяснение Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer начинался как i18n-библиотека, вокруг которой вырос CMS. Части, которые заменяют TMS:

- Каждый компонент объявляет свой контент в файле `.content.ts` или JSON рядом с собой. Типы генерируются из этого контента, поэтому пропущенная локаль ломает сборку, и нет никакого удалённого проекта для синхронизации.
- `npx intlayer fill` переводит новые или изменённые поля с вашим ключом OpenAI, Anthropic, Mistral или Gemini либо с локальной моделью через Ollama или LM Studio. Вы платите провайдеру напрямую.
- CMS и визуальный редактор поставляются как Docker-образы: один контейнер всё-в-одном или стек Compose. Всё под Apache-2.0 + Commons Clause, без ограничений по местам, словам или проектам.
- В визуальном редакторе вы кликаете по тексту в запущенном приложении и правите его. Изменение записывается в нужный файл контента и проходит ваше обычное ревью.
- В CI `intlayer test` выводит недостающие переводы, а `intlayer scan` проверяет задеплоенную страницу: `hreflang`, canonical-ссылки, `<html lang>` и сколько контента других локалей попадает в JavaScript.
- Compat-адаптеры сохраняют API `next-intl`, `vue-i18n`, Lingui, `react-i18next` и `react-intl`, а ваши JSON- или PO-файлы остаются на месте.

- [руководство по self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)
- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [команда scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/scan.md)
- [compat-адаптеры](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

## Сравнение

|                            | Crowdin                                         | Intlayer                                    |
| :------------------------- | :---------------------------------------------- | :------------------------------------------ |
| Лицензия                   | Проприетарная платформа, open-source CLI и SDK  | MIT (Studio: Apache 2.0 + Commons Clause)   |
| Хостинг                    | Облако Crowdin                                  | Бесплатный self-hosting или облако Intlayer |
| Оплата                     | Hosted words, по плану                          | Бесплатно при self-hosting, счёт за модель  |
| Перевод ИИ                 | Встроен, в рамках планов Crowdin                | Ваш ключ или локальная модель               |
| Источник истины            | Проект Crowdin, синхронизируемый с репозиторием | Репозиторий, опционально CMS                |
| Типобезопасность           | Зависит от вашей i18n-библиотеки                | Генерируется из контента                    |
| Редактирование в контексте | Да                                              | Да, записывает в файлы контента             |
| Форматы файлов             | Десятки: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown           |
| Платформы                  | Любые                                           | Только JavaScript-фреймворки                |
| Переводчики-люди           | Маркетплейс подрядчиков и сообщество            | Ваши собственные ревьюеры                   |
| Аудит i18n и SEO           | Нет                                             | `intlayer scan`, расширение Chrome          |

## Где Intlayer уступает

- Он покрывает только JavaScript-фреймворки. Нет поддержки PHP, Ruby, Python, Java, .NET, нативного iOS или нативного Android. React Native и Expo поддерживаются.
- Нет памяти переводов, менеджера глоссариев и маркетплейса подрядчиков. Терминология и тон задаются в промпте `applicationContext` в конфигурации ИИ.
- Self-hosting ничего не стоит в лицензиях, но бэкапы, обновления, почтовый сервер и счёт за модель на вас.
- Экосистема меньше. У Crowdin годы интеграций с дизайн-инструментами, справочными центрами и переводческими агентствами.

## Переход с Crowdin

<Steps>
<Step number={1} title="Скачайте переводы в последний раз">

Запустите `crowdin download`, чтобы в репозитории была последняя версия каждой локали.

</Step>
<Step number={2} title="Оставьте текущую библиотеку">

Установите compat-адаптер вашей библиотеки или плагин синхронизации JSON или PO. Компоненты и файлы сообщений остаются как есть.

- [плагин sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)
- [плагин sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md)

</Step>
<Step number={3} title="Переводите локально, затем в CI">

Добавьте провайдера ИИ в `intlayer.config.ts`, запустите `npx intlayer fill` и проверьте diff. Затем запускайте ту же команду в CI на каждом pull request.

- [руководство по CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md)

</Step>
<Step number={4} title="Дайте редактор тем, кто не пишет код, если он нужен">

Запустите визуальный редактор для контента разработчиков или разверните CMS у себя для контента маркетинговой команды.

</Step>
</Steps>

<iframe title="Как автоматизировать перевод JSON для next-intl с помощью Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Часто задаваемые вопросы

<FAQ>

<Question title="Crowdin является open source?">

Нет. Платформа проприетарная. Её CLI и несколько SDK открыты на GitHub, а публичные open-source проекты могут пользоваться платформой бесплатно.

</Question>

<Question title="Есть ли бесплатная альтернатива Crowdin?">

Для JavaScript-приложений self-hosted Intlayer бесплатен и без ограничений использования: вы платите только провайдеру ИИ. Для любых форматов файлов Weblate является полностью открытой TMS под GPL, ближе к тому, как работает Crowdin. Tolgee построен по модели open core: большая часть кода под Apache-2.0, а корпоративные функции требуют лицензионный ключ.

</Question>

<Question title="Есть ли более дешёвая альтернатива Crowdin, которая использует ИИ вместо переводчиков?">

Да. С Intlayer запрос к ИИ идёт напрямую с вашей машины или CI к вашему провайдеру, поэтому перевод стоит столько, сколько модель берёт за токены, без наценки за слово.

</Question>

<Question title="Crowdin или Lokalise?">

Обе являются хостинговыми TMS с оплатой за слова, но счётчик разный. Crowdin считает hosted words: хранимые слова, умноженные на целевые языки. Lokalise считает processed words: каждое созданное или изменённое слово, в том числе ИИ или машинным переводом. Стабильный контент выгоднее в модели Lokalise, частые обновления выгоднее в модели Crowdin. См. [альтернативу Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/l10n_platform_alternative/Lokalise.md).

- [альтернатива Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="Можно ли оставить next-intl, Lingui или vue-i18n?">

Да. Compat-адаптеры сохраняют их API, так что можно сначала подключить CLI, редактор и CMS, а компоненты перенести позже, если захотите.

</Question>

</FAQ>

## Что почитать дальше

- [Альтернатива Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/l10n_platform_alternative/phrase.md)
- [Альтернатива Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/l10n_platform_alternative/Lokalise.md)
- [Автоматизация переводов в CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Лучшая i18n-библиотека для React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_react_i18n_library.md)

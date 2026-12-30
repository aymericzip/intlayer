---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "Open-source альтернатива Lokalise для JavaScript-приложений"
description: "Lokalise теперь считает обработанные слова, включая ИИ. Intlayer как open-source альтернатива для JS-приложений: self-hosting, ваши ключи ИИ, типизированный контент."
keywords:
  - альтернатива lokalise
  - конкуренты lokalise
  - цены lokalise
  - open source альтернатива lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Первоначальная версия
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Open-source альтернатива Lokalise для JavaScript-приложений

Lokalise прославился как система управления переводами (TMS), которой разработчики пользовались без раздражения: аккуратный редактор, надёжный API, плагин для Figma, обновления over-the-air для мобильных приложений. Для продуктовой команды, которая выпускает веб, iOS и Android из одного набора ключей, он по-прежнему хорошо справляется.

Теперь Lokalise считает processed words, и перевод ИИ тоже входит в этот счёт. Если большую часть переводов делает ИИ, вы платите по тарифу за слово своего плана за работу, которая у провайдера модели стоит гораздо меньше.

## Содержание

<TOC/>

## Короткий ответ

Оставайтесь на Lokalise, если:

- вы выпускаете нативные приложения для iOS и Android и полагаетесь на обновления строк over-the-air;
- дизайнеры работают над текстами в Figma до того, как разработчики пишут код;
- вам нужна хостинговая платформа без собственной инфраструктуры.

Посмотрите на Intlayer, если:

- ваш продукт представляет собой веб-приложение на React, Next.js, Vue, Nuxt, Svelte, Angular или другом JavaScript-фреймворке;
- большую часть перевода делает ИИ, и по сути вы платите за квоту processed words;
- вы хотите типизированный контент в кодовой базе или вам нужен self-hosting.

## Как Lokalise выставляет счета сейчас

Планы Lokalise основаны на processed words, а не на ключах или местах. Согласно справочному центру, слово засчитывается, когда операция создаёт или обновляет контент в базовом или целевом языке: вручную, через импорт, с помощью ИИ или машинного перевода. Удалённый ключ, импортированный заново, засчитывается снова.

Планы на странице цен Lokalise на 10 декабря 2026 года:

| План       | Цена         |
| :--------- | :----------- |
| Explorer   | 149 $/мес.   |
| Growth     | 379 $/мес.   |
| Advanced   | 1 049 $/мес. |
| Enterprise | по запросу   |

Для команды, которая переводит в первую очередь с помощью ИИ, каждая правка исходного текста, запускающая новый проход ИИ, снова считает слова, а цена перевода ИИ определяется планом, а не реальной стоимостью модели.

## Тот же цикл с Intlayer

<iframe title="Visual Editor + CMS для вашего веб-приложения: объяснение Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer держит цикл внутри вашего репозитория и CI:

- У каждого компонента есть файл `.content.ts` или JSON со всеми локалями. Типы генерируются, так что `tsc` ловит пропущенный ключ, а сборка ловит пропущенную локаль.
- `npx intlayer fill` отправляет только новые или изменённые поля вашему провайдеру (OpenAI, Anthropic, Mistral, Gemini) или локальной модели через Ollama или LM Studio. Файл журнала хранит, что уже переведено, поэтому неизменённый текст никогда не отправляется дважды.
- Те, кто не пишет код, правят текст в визуальном редакторе, который работает поверх вашего приложения и записывает изменения в файлы контента. CMS отвечает за контент, который должен меняться без деплоя.
- Можно использовать облако Intlayer или развернуть CMS и редактор у себя через Docker. Self-hosted версия под Apache-2.0 + Commons Clause, без ограничений по местам, словам или проектам.
- `intlayer scan` проверяет задеплоенную страницу: `hreflang`, canonical-ссылки, `<html lang>` и контент других локалей, утекающий в JavaScript-бандл. TMS этого не проверяет.

- [команда fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md)
- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [руководство по self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)
- [команда scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/scan.md)

## Сравнение

|                     | Lokalise                                         | Intlayer                                    |
| :------------------ | :----------------------------------------------- | :------------------------------------------ |
| Лицензия            | Проприетарная                                    | MIT (Studio: Apache 2.0 + Commons Clause)   |
| Хостинг             | Облако Lokalise                                  | Бесплатный self-hosting или облако Intlayer |
| Оплата              | Processed words, по плану                        | Бесплатно при self-hosting, счёт за модель  |
| Перевод ИИ          | Встроен, считается как processed words           | Ваш ключ или локальная модель               |
| Источник истины     | Проект Lokalise, синхронизируемый с репозиторием | Репозиторий, опционально CMS                |
| Типобезопасность    | Зависит от вашей i18n-библиотеки                 | Генерируется из контента                    |
| Дизайн-инструменты  | Плагин Figma                                     | Нет                                         |
| Мобильные платформы | SDK для iOS и Android, over-the-air              | Только React Native и Expo                  |
| Платформы           | Любые                                            | Только JavaScript-фреймворки                |
| Аудит i18n и SEO    | Нет                                              | `intlayer scan`, расширение Chrome          |

## Где Intlayer уступает

- Он покрывает только JavaScript-фреймворки: нет нативного iOS и Android, нет PHP, Ruby, Python, Java и .NET.
- Нет интеграции с дизайн-инструментами, поэтому тексты, написанные в Figma, приходится переносить вручную.
- Нет памяти переводов и менеджера глоссариев. Терминология и тон задаются в промпте `applicationContext`.
- Self-hosting требует времени на эксплуатацию. Если вы не хотите ничего обслуживать, используйте облачную версию или оставайтесь на хостинговой TMS.

## Часто задаваемые вопросы

<FAQ>

<Question title="Open-source i18n-библиотека или TMS: что лучше для команды, где всё решают разработчики?">

Если тексты пишут и проверяют разработчики, обычно выигрывает библиотека с переводом ИИ в CLI: один источник истины, никакой синхронизации и типы на каждом ключе. TMS оправдана, когда большую часть контента переводят не разработчики или когда продукт охватывает платформы, которые библиотека не покрывает.

</Question>

<Question title="Кто главные конкуренты Lokalise?">

Хостинговые TMS: Crowdin, Phrase, Transifex, Smartling. Open source: Weblate под GPL и Tolgee, построенный по модели open core. Для JavaScript-приложений, которые переводят с помощью ИИ, Intlayer заменяет TMS библиотекой, CLI и CMS, которую можно развернуть у себя.

</Question>

<Question title="Какая платформа перевода подойдёт стартапу без ops-команды?">

Хостинговая. В случае Intlayer это облачная версия или одна только CLI: `fill` и `test` работают в вашем текущем CI без сервера. Self-hosting бесплатен, но бэкапы и обновления тогда на вас.

</Question>

<Question title="Можно ли уйти с Lokalise, не переписывая компоненты?">

Да. Скачайте файлы из Lokalise, затем используйте compat-адаптер вашей библиотеки (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) или плагин синхронизации JSON. Компоненты сохранят текущий API.

- [compat-адаптеры](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)
- [плагин sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)

</Question>

</FAQ>

## Что почитать дальше

- [Альтернатива Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/l10n_platform_alternative/crowdin.md)
- [Альтернатива Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/l10n_platform_alternative/phrase.md)
- [Автоматизация переводов в CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_in_ci_cd_pipelines.md)
- [Поиск недостающих переводов](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/detecting_missing_translations.md)

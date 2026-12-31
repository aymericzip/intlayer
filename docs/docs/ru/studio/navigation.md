---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Навигация Intlayer Studio: где найти любую страницу и настройку"
description: "Найдите нужный URL Intlayer Studio для любой задачи: создать ключ доступа, добавить участников, управлять словарями, сменить окружение или тариф, удалить аккаунт."
keywords:
  - Intlayer Studio
  - Навигация
  - Панель управления
  - Ключи доступа
  - Участники
  - Словари
  - Настройки аккаунта
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Навигация Intlayer Studio

Прямой URL для каждой задачи в [Intlayer Studio](https://studio.intlayer.org).

Размещаете самостоятельно? Замените `https://studio.intlayer.org` на свой URL. Пути те же.

## Оглавление

<TOC/>

## Прежде чем начать: организация, проект, окружение

В Studio три уровня:

- **Организация** объединяет участников, тариф и проекты.
- **Проект** содержит контент, ключи доступа и конфигурацию одного приложения.
- **Окружение** (`production`, `staging`…) хранит собственную версию контента проекта.

URL Studio не содержат названия проекта. **Каждая страница показывает организацию, проект и окружение, выбранные на верхней панели**: если ссылка открывает не тот контент, сначала проверьте их.

<StudioView page="overview" highlight="projects" />

## Поиск страницы по задаче

### Аккаунт

| Я хочу…                              | Куда перейти                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| Войти                                | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| Создать аккаунт                      | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| Сбросить забытый пароль              | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| Изменить имя, аватар или пароль      | [/profile](https://studio.intlayer.org/profile)                                 |
| Включить 2FA или добавить passkey    | [/profile](https://studio.intlayer.org/profile)                                 |
| Подключить GitHub, GitLab или Google | [/profile](https://studio.intlayer.org/profile), **Связанные аккаунты**         |
| Удалить аккаунт                      | [/profile](https://studio.intlayer.org/profile), **Удалить аккаунт** внизу      |

См. [Управление аккаунтом](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/account.md).

### Проект

| Я хочу…                                        | Куда перейти                                                                  |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| Создать, открыть или переименовать проект      | [/projects](https://studio.intlayer.org/projects)                             |
| Создать, обновить или удалить ключ доступа     | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Добавить участника, ограничить доступ          | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Изменить языки или URL приложения              | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Создать, мигрировать или удалить окружение     | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Свой ключ ИИ, включить автозаполнение          | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Подключить Git-репозиторий, CI или вебхуки     | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Посмотреть использование ИИ по дням, хранилище | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Удалить проект                                 | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

См. [Управление проектами](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/projects.md) и [Ключи доступа](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/access_keys.md).

### Организация

| Я хочу…                                        | Куда перейти                                                                      |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| Переименовать организацию                      | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Пригласить или удалить участника, сменить роль | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Сменить тариф, посмотреть счета                | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Посмотреть кредиты ИИ и хранилище              | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Настроить SSO                                  | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Отправлять письма через свой провайдер         | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Удалить организацию                            | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

См. [Участники и роли](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/members.md) и [Управление организацией](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/organization.md).

### Контент

| Я хочу…                                                     | Куда перейти                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| Посмотреть прогресс перевода                                | [/](https://studio.intlayer.org), страница **Обзор**          |
| Создать, изменить или удалить словарь                       | [/dictionary](https://studio.intlayer.org/dictionary)         |
| Открыть один словарь                                        | `/dictionary/<dictionary-key>`                                |
| Переводить несколько словарей бок о бок                     | [/translate](https://studio.intlayer.org/translate)           |
| Редактировать контент прямо на сайте                        | [/editor](https://studio.intlayer.org/editor)                 |
| Управлять коллекциями                                       | [/collection](https://studio.intlayer.org/collection)         |
| Управлять вариантами                                        | [/variants](https://studio.intlayer.org/variants)             |
| Давать ИИ инструкции через теги                             | [/tags](https://studio.intlayer.org/tags)                     |
| Задать глоссарий, которому следует ИИ                       | [/glossary](https://studio.intlayer.org/glossary)             |
| Загрузить изображения                                       | [/assets](https://studio.intlayer.org/assets)                 |
| Просматривать таблицы и записи                              | [/database](https://studio.intlayer.org/database)             |
| Импортировать или экспортировать записи                     | `/database/<table>`                                           |
| Импортировать или экспортировать любой другой список в JSON | **Импорт JSON** и **Экспорт JSON** на его панели инструментов |
| Посмотреть схему таблицы                                    | `/database/<table>/schema`                                    |
| Очистить или удалить таблицу                                | `/database/<table>/settings`                                  |

См. [Управление контентом](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/content.md) и [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_database.md).

### Релизы и измерения

| Я хочу…                             | Куда перейти                                                                | Руководство                                                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Переключить feature flag            | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/feature_flags.md)                                    |
| Посмотреть или запустить A/B-тест   | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B-тестирование](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md)                                    |
| Создать A/B-тест                    | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B-тестирование](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md)                                    |
| Посмотреть посетителей и языки      | [/analytics](https://studio.intlayer.org/analytics)                         | [Аналитика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md)                                            |
| Посмотреть цели из `track()`        | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Аналитика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md)                                            |
| Построить воронку конверсии         | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Аналитика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md#воронки)                                    |
| Удалить данные аналитики            | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Аналитика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md#удаление-данных)                            |
| Сбросить результаты A/B-теста       | `/experiments/<experiment-key>/setup`                                       | [A/B-тестирование](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/ab_testing.md#изменение-запущенного-эксперимента) |
| Проверить сайт на проблемы i18n SEO | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                                    |
| Редактировать GitHub-репозиторий    | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                                    |

## Перемещение по интерфейсу

### Верхняя панель

- **Меню организации, проекта и окружения**: переключайтесь между ними или создавайте организацию и проект. Меню окружений открывается, только если в проекте их несколько.
- **Меню приложений**: появляется, когда `auth.applicationURL` содержит несколько URL. Оно выбирает тот, который открывают визуальный редактор, сканер и ссылка на сайт. У Analytics остаётся собственный фильтр по домену.
- **Поиск** (`Ctrl + K` или `⌘ K`): открывает любую страницу, словарь, таблицу базы данных или тег и меняет тему.
- **Кольцо использования**: оставшиеся кредиты ИИ и хранилище.
- **ИИ-ассистент**: отвечает на вопросы о проекте и может вносить изменения, которые вы сначала подтверждаете.

Нажмите значок информации рядом с заголовком страницы (**Об этой странице**), чтобы узнать, для чего она нужна, и открыть её руководство.

Язык и тема Studio находятся внизу страницы.

<StudioView page="assistant" />

### Боковая панель

Боковая панель группирует страницы в разделы **Контент**, **Разработка**, **Аналитика** и **Настройки**.

- Нажмите **Вернуться ко всем проектам**, чтобы выйти из текущего проекта и увидеть список. Оттуда **Вернуться ко всем организациям** показывает ваши организации.
- Нажмите на свой email внизу, чтобы открыть профиль, добавить другой аккаунт или выйти.
- Наведите курсор на страницу словаря, тега, таблицы или редактора и откройте **Другие действия**, чтобы закрепить или переименовать её. Перетаскивайте элементы, чтобы менять порядок.
- Откройте словарь, тег, таблицу или запись базы данных и нажмите на значок булавки (**Закрепить на боковой панели**), чтобы оставить страницу на боковой панели.
- Нажмите `Alt + ←`, чтобы свернуть боковую панель.

<StudioView page="dictionary" />

### Показ скрытого раздела

Скрыты по умолчанию:

| Раздел                                       | Как показать                                                                                                                                                                      |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| База данных, Варианты, Фича-флаги, A/B-тесты | Появляются, когда они объявлены в отправленной конфигурации. Чтобы показать раньше, нажмите на значок настроек (**Видимые разделы**).                                             |
| Коллекции, Теги                              | Появляются, когда словарь их использует. Чтобы показать раньше, используйте **Видимые разделы**.                                                                                  |
| Глоссарий                                    | Сначала всегда скрыт. Чтобы показать, используйте **Видимые разделы**.                                                                                                            |
| Редактор                                     | Появляется, когда `editor.enabled` равно `true` в отправленной конфигурации. Чтобы показать раньше, используйте **Видимые разделы**.                                              |
| IDE                                          | Появляется, когда в [/projects#repository](https://studio.intlayer.org/projects#repository) подключён GitHub-репозиторий. Чтобы показать раньше, используйте **Видимые разделы**. |
| Ресурсы                                      | Появляется, когда у проекта есть ресурс. Чтобы загрузить первый, используйте **Видимые разделы**.                                                                                 |
| Сканер                                       | Появляется, когда URL приложения проекта публичный. URL `localhost` сканировать нельзя.                                                                                           |
| Аналитика                                    | Появляется, когда `@intlayer/analytics` включён в отправленной конфигурации или собираются посещения. Чтобы показать раньше, используйте **Видимые разделы**.                     |

Разделы **Словари** и **Перевод** показаны по умолчанию. Чтобы скрыть один из них, снимите с него флажок в меню **Видимые разделы**.

Выполните `npx intlayer config push`, чтобы обновить эти значения по умолчанию из вашего `intlayer.config.ts`. Любой раздел по-прежнему можно включить или выключить в меню **Видимые разделы**: браузер помнит ваш выбор, пока push не изменит значения по умолчанию.

Ваша роль тоже может скрывать раздел: для разделов «База данных», «Фича-флаги» и «A/B-тесты» нужно соответствующее право на чтение.

## Часто задаваемые вопросы

<FAQ>

<Question title="Почему /projects открывает настройки одного проекта, а не список?">

Выбран проект. Нажмите **Вернуться ко всем проектам** вверху боковой панели, чтобы увидеть список.

</Question>
<Question title="Почему по ссылке я попадаю на страницу проекта или организации?">

Странице нужен проект, а он не выбран. Выберите организацию, затем проект и откройте ссылку снова.

</Question>
<Question title="Почему кнопка отключена или раздел отсутствует?">

Ваша роль не разрешает это действие. Например, удаление проекта видят только администраторы проекта. См. [Участники и роли](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/members.md).

</Question>

</FAQ>

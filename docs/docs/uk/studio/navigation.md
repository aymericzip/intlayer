---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 8
title: "Навігація Intlayer Studio: де знайти будь-яку сторінку й налаштування"
description: "Знайдіть потрібний URL Intlayer Studio для будь-якої задачі: створити ключ доступу, додати учасників, керувати словниками, змінити середовище чи тариф."
keywords:
  - Intlayer Studio
  - Навігація
  - Панель керування
  - Ключі доступу
  - Учасники
  - Словники
  - Налаштування облікового запису
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Навігація Intlayer Studio

Пряме посилання для кожної задачі в [Intlayer Studio](https://studio.intlayer.org).

Самостійно розгортаєте? Замініть `https://studio.intlayer.org` на свій URL. Шляхи ті самі.

## Зміст

<TOC/>

## Перш ніж почати: організація, проєкт, середовище

У Studio три рівні:

- **Організація** об'єднує учасників, тариф і проєкти.
- **Проєкт** містить вміст, ключі доступу та конфігурацію одного застосунку.
- **Середовище** (`production`, `staging`…) зберігає власну версію вмісту проєкту.

URL Studio не містять назви проєкту. **Кожна сторінка показує організацію, проєкт і середовище, вибрані на верхній панелі**: якщо посилання відкриває не той вміст, спершу перевірте їх.

<StudioView page="overview" highlight="projects" />

## Пошук сторінки за задачею

### Обліковий запис

| Я хочу…                              | Куди перейти                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------- |
| Увійти                               | [/auth/login](https://studio.intlayer.org/auth/login)                               |
| Створити обліковий запис             | [/auth/register](https://studio.intlayer.org/auth/register)                         |
| Скинути забутий пароль               | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset)     |
| Змінити ім'я, аватар або пароль      | [/profile](https://studio.intlayer.org/profile)                                     |
| Увімкнути 2FA або додати passkey     | [/profile](https://studio.intlayer.org/profile)                                     |
| Під'єднати GitHub, GitLab або Google | [/profile](https://studio.intlayer.org/profile), **Пов'язані акаунти**              |
| Видалити обліковий запис             | [/profile](https://studio.intlayer.org/profile), **Видалити обліковий запис** внизу |

Див. [Керування обліковим записом](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/account.md).

### Проєкт

| Я хочу…                                       | Куди перейти                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| Створити, відкрити чи перейменувати проєкт    | [/projects](https://studio.intlayer.org/projects)                             |
| Створити, оновити чи видалити ключ доступу    | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Додати учасника, обмежити його доступ         | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Змінити мови або URL застосунку               | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Створити, мігрувати чи видалити середовище    | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Свій ключ ШІ, увімкнути автозаповнення        | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Підключити Git-репозиторій, CI або вебхуки    | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Переглянути використання ШІ за днями, сховище | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Видалити проєкт                               | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Див. [Керування проєктами](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/projects.md) і [Ключі доступу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/access_keys.md).

### Організація

| Я хочу…                                      | Куди перейти                                                                      |
| -------------------------------------------- | --------------------------------------------------------------------------------- |
| Перейменувати організацію                    | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Запросити чи видалити учасника, змінити роль | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Змінити тариф, переглянути рахунки           | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Переглянути кредити ШІ та сховище            | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Налаштувати SSO                              | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Надсилати листи через свого провайдера       | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Видалити організацію                         | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Див. [Учасники та ролі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/members.md) і [Керування організацією](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/organization.md).

### Вміст

| Я хочу…                               | Куди перейти                                          |
| ------------------------------------- | ----------------------------------------------------- |
| Переглянути прогрес перекладу         | [/](https://studio.intlayer.org), сторінка **Огляд**  |
| Створити, змінити чи видалити словник | [/dictionary](https://studio.intlayer.org/dictionary) |
| Відкрити один словник                 | `/dictionary/<dictionary-key>`                        |
| Перекладати кілька словників поруч    | [/translate](https://studio.intlayer.org/translate)   |
| Редагувати вміст прямо на сайті       | [/editor](https://studio.intlayer.org/editor)         |
| Керувати колекціями                   | [/collection](https://studio.intlayer.org/collection) |
| Керувати варіантами                   | [/variants](https://studio.intlayer.org/variants)     |
| Давати ШІ інструкції через теги       | [/tags](https://studio.intlayer.org/tags)             |
| Завантажити зображення                | [/assets](https://studio.intlayer.org/assets)         |
| Переглядати таблиці та записи         | [/database](https://studio.intlayer.org/database)     |
| Імпортувати або експортувати записи   | `/database/<table>`                                   |
| Переглянути схему таблиці             | `/database/<table>/schema`                            |
| Очистити чи видалити таблицю          | `/database/<table>/settings`                          |

Див. [Керування вмістом](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/content.md) та [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_database.md).

### Релізи та вимірювання

| Я хочу…                              | Куди перейти                                                        | Інструкція                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Перемкнути feature flag              | [/flags](https://studio.intlayer.org/flags)                         | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/feature_flags.md) |
| Переглянути або запустити A/B-тест   | [/experiments](https://studio.intlayer.org/experiments)             | [A/B-тестування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md)   |
| Створити A/B-тест                    | [/experiments/new](https://studio.intlayer.org/experiments/new)     | [A/B-тестування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/ab_testing.md)   |
| Переглянути відвідувачів і мови      | [/analytics](https://studio.intlayer.org/analytics)                 | [Аналітика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/analytics.md)         |
| Переглянути цілі з `track()`         | [/analytics#signals](https://studio.intlayer.org/analytics#signals) | [Аналітика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/analytics.md)         |
| Перевірити сайт на проблеми i18n SEO | [/scanner](https://studio.intlayer.org/scanner)                     |                                                                                                 |
| Редагувати GitHub-репозиторій        | [/ide](https://studio.intlayer.org/ide)                             |                                                                                                 |

## Переміщення по інтерфейсу

### Верхня панель

- **Меню організації, проєкту та середовища**: перемикайтеся між ними або створюйте організацію чи проєкт. Меню середовищ відкривається, лише якщо в проєкті їх кілька.
- **Меню застосунків**: з'являється, коли `auth.applicationURL` містить кілька URL. Воно вибирає той, який відкривають візуальний редактор, сканер і посилання на сайт. Analytics має власний фільтр за доменом.
- **Пошук** (`Ctrl + K` або `⌘ K`): відкриває будь-яку сторінку, словник, таблицю бази даних чи тег і змінює тему.
- **Кільце використання**: залишок кредитів ШІ та сховища.
- **ШІ-асистент**: відповідає на запитання про проєкт і може вносити зміни, які ви спершу підтверджуєте.

Мова та тема Studio розташовані внизу сторінки.

<StudioView page="assistant" />

### Бічна панель

Бічна панель групує сторінки в розділи **Вміст**, **Розробка**, **Аналітика** та **Налаштування**.

- Натисніть **Повернутися до всіх проєктів**, щоб вийти з поточного проєкту й побачити список. Звідти **Повернутися до всіх організацій** показує ваші організації.
- Натисніть на свій email унизу, щоб відкрити профіль, додати інший обліковий запис або вийти.
- Наведіть курсор на сторінку словника, тегу, таблиці чи редактора та відкрийте **Більше дій**, щоб закріпити або перейменувати її. Перетягуйте елементи, щоб змінювати порядок.
- Натисніть `Alt + ←`, щоб згорнути бічну панель.

<StudioView page="dictionary" />

### Показ прихованого розділу

Приховані за замовчуванням:

| Розділ                                         | Як показати                                                                                                                                                                       |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| База даних, Варіанти, Фіча-флаги, Експерименти | Натисніть значок налаштувань угорі бічної панелі (**Видимі розділи**). **Фіча-флаги** також показують Експерименти.                                                               |
| Колекції, Теги                                 | З'являються, коли словник їх використовує. Щоб показати раніше, відкрийте [/dictionary](https://studio.intlayer.org/dictionary), потім **Стовпці** > **Розділи словників**.       |
| Редактор                                       | З'являється, коли проєкт має URL застосунку. Щоб показати раніше, скористайтеся **Видимі розділи**.                                                                               |
| IDE                                            | З'являється, коли в [/projects#repository](https://studio.intlayer.org/projects#repository) підключено GitHub-репозиторій. Щоб показати раніше, скористайтеся **Видимі розділи**. |
| Ресурси                                        | З'являється, коли проєкт має ресурс. Щоб завантажити перший, скористайтеся **Видимі розділи**.                                                                                    |
| Сканер                                         | З'являється, коли URL застосунку проєкту публічний. URL `localhost` сканувати не можна.                                                                                           |
| Аналітика                                      | З'являється, коли відвідування збираються через `@intlayer/analytics`. Щоб показати раніше, скористайтеся **Видимі розділи**.                                                     |

`npx intlayer config push` також показує розділи «База даних» і «Фіча-флаги», коли ваш `intlayer.config.ts` оголошує таблиці або флаги.

Ваша роль також може приховати розділ: для розділів «База даних» і «Фіча-флаги» потрібне відповідне право на читання.

## Поширені запитання

<FAQ>

<Question title="Чому /projects відкриває налаштування одного проєкту, а не список?">

Проєкт вибрано. Натисніть **Повернутися до всіх проєктів** угорі бічної панелі, щоб побачити список.

</Question>
<Question title="Чому за посиланням я потрапляю на сторінку проєкту або організації?">

Сторінці потрібен проєкт, а його не вибрано. Виберіть організацію, потім проєкт і відкрийте посилання знову.

</Question>
<Question title="Чому кнопка вимкнена або розділ відсутній?">

Ваша роль не дозволяє цю дію. Наприклад, видалення проєкту бачать лише адміністратори проєкту. Див. [Учасники та ролі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/members.md).

</Question>

</FAQ>

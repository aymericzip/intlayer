---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Лучшая i18n-библиотека для React в 2027 году: как выбрать"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee и Intlayer в сравнении по размеру бандла, утечке контента, типобезопасности и RSC, с данными бенчмарка."
keywords:
  - лучшая i18n библиотека для react
  - react i18n
  - интернационализация react
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - сравнение i18n библиотек react
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# Лучшая i18n-библиотека для React: как выбрать в 2027 году

React не поставляется со встроенными примитивами для i18n. Библиотека, которую вы выберете в первый же день, определяет, как будут храниться переводы, как они попадут в bundle и какой объем работы останется за вами на ближайшие несколько лет. Большинство команд выбирают по популярности, а затем сталкиваются с компромиссами, когда проект разрастается до 2 000 ключей.

Это руководство посвящено чистому React (Vite, React Router, TanStack Start). У Next.js свои ограничения, они разобраны в [сравнении для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md). Цифры взяты из [бенчмарка TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md), запущенного 5 декабря 2026 года: одно и то же приложение на 10 страниц и 10 локалей, собранное с каждой библиотекой.

- [сравнение для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md)
- [бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)

## Короткий ответ

Правильная библиотека зависит от вашего проекта. Эти варианты по умолчанию покрывают большинство случаев.

- **Вы уже используете `react-i18next`, и всё работает**: оставайтесь на нём. У него самая большая экосистема и больше всего ответов в интернете. Namespaces, lazy loading и типы ключей придётся планировать самим, ничего из этого не включено по умолчанию.
- **Переводы приходят в ICU из TMS или от агентства**: `react-intl` или `use-intl`. Обе читают ICU нативно.
- **Вам нужен минимум JavaScript на страницу, и вы готовы к шагу `extract` / `compile`**: Lingui. Он добавлял 4,5 KB на страницу к приложению без i18n, меньше всех в списке.
- **Вам нужны типизированные ключи и никакого лишнего контента без ручного разбиения на namespaces**: Intlayer. С `importMode: "dynamic"` это была единственная библиотека с 0 % контента других страниц и 0 % контента других локалей без какой-либо работы с namespaces.

## Table of Contents

<TOC/>

## Шесть вопросов перед сравнением библиотек

Таблица возможностей бесполезна, если вы не знаете, какие строки важны именно для вас. Сначала пройдитесь по этим пунктам.

1. **Как рендерится приложение?** Только SPA, SSR с гидратацией или React Server Components. Хуки на основе context работают везде в SPA. При использовании RSC хук вынуждает указывать `"use client"` для каждого компонента, отображающего текст, поэтому вам также потребуется server-side API.
2. **Кто пишет переводы?** Разработчики, внутренняя команда через TMS, агентство, предоставляющее файлы ICU, или AI-пайплайн. Это определяет формат каталога в гораздо большей степени, чем любые детали API.
3. **Сколько локалей и страниц?** Две локали и пять страниц могут позволить себе отправлять всё сразу. Десять локалей и пятьдесят маршрутов не могут, и стратегия загрузки становится главной статьей расходов.
4. **Нужна ли типизация ключей?** Опечатка в `t("checkout.totl")` скомпилируется в любой библиотеке на основе ключей, если вы не настроите типы вручную. Решите, допустимо ли это.
5. **Что содержит строка?** Простой текст, плюрализацию или предложения с компонентом `<Link>` посередине. Rich-контент, то место, где большинство API становятся неудобными.
6. **Как долго проживет проект?** Трехмесячный прототип и пятилетний продукт требуют совершенно разного объема build-инструментария.

Запишите ответы. Всё изложенное ниже будет опираться на них.

## Общая картина

Пятнадцать лет JavaScript i18n укладываются в четыре архитектурные волны, и сравниваемые библиотеки React относятся к разным из них.

![История библиотек i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Словари во время выполнения (2011–2017): i18next, react-intl">

JSON-каталоги, загружаемые в память, поиск `t("a.b")` во время выполнения, ICU или кастомный синтаксис, парсируемый в браузере. Самые большие экосистемы, самые тяжелые runtime, типизация подключается опционально.

</Accordion>
<Accordion header="Макросы времени компиляции (2018–2021): Lingui, typesafe-i18n">

Сообщения извлекаются при сборке, компилируются в компактные каталоги, типизированные аргументы. Дополнительный шаг сборки (`extract`, `compile`) в обмен на меньший размер bundle.

</Accordion>
<Accordion header="Server-first (2022–2024): use-intl / next-intl">

Спроектированы с учетом SSR и Server Components. Рендеринг на сервере, гидратация только того, что требуется клиенту. По-прежнему централизованы и основаны на ключах.

</Accordion>
<Accordion header="Компилятор и колоцированный контент (2024–2026): Paraglide, Intlayer, wuchale">

Контент компилируется в tree-shakable функции или покомпонентные словари. Типы генерируются автоматически, отсутствие переводов приводит к ошибке сборки, а перевод с помощью AI запускается прямо из CLI.

</Accordion>
</AccordionGroup>

В статье об [истории JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md) подробно описано, как каждая волна решала проблемы предыдущей.

- [истории JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Главное решение: где живет контент и когда он загружается

Каждая библиотека i18n для React устроена одинаково: store, provider, hook. Всё, что получает provider, оказывается в клиентском bundle или в данных гидратации. Поэтому существует два ключевых структурных выбора:

- **Централизованный или локальный (scoped) контент.** Один `en.json` на всё приложение или отдельное объявление для каждого компонента (или namespace).
- **Статический или динамический импорт.** Все данные собираются в bundle при запуске, либо активная локаль и маршрут загружаются по требованию.

На графике ниже показана расчетная нагрузка для теоретического приложения от 1 до 10 страниц, переведенного на 1–10 локалей, при объеме текста около 30 КБ на страницу.

![Теоретическая утечка контента в зависимости от архитектуры](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Централизованный контент со статическими импортами растет по обеим осям: 10 страниц, умноженные на 10 локалей, дают 300 КБ текста на каждой странице. Динамические импорты убирают зависимость от локалей. Локальное разделение (scoping) убирает зависимость от страниц. Только их сочетание позволяет графику оставаться плоским.

Это свойство не самой библиотеки, а дисциплины разработки. `react-i18next` можно разделить с помощью namespaces и lazy backend. `use-intl` можно разбивать по маршрутам. Но ничто не заставляет это делать строго, и общий `<Button>`, вызывающий `t("common:cta")`, незаметно превращает `common` в зависимость для каждого маршрута. В [бенчмарке](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md) это измеряется как "утечка из других маршрутов" и "утечка из других локалей", и именно здесь кроется большая часть разницы между библиотеками.

- [бенчмарке](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)

Если вашим ответом на вопрос №3 было "много локалей, много страниц", уделите этому разделу больше внимания, чем любым предпочтениям по API. В статье о [покомпонентном и централизованном i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md) этот выбор рассматривается глубже с точки зрения поддержки кода.

- [покомпонентном и централизованном i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md)

## Кандидаты

<iframe title="Всё об i18n: полное руководство по интернационализации веба" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![Экосистема библиотек i18n для React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Библиотека              | Модель контента                                  | Типы ключей                         | Формат сообщений                | Размер библиотеки (gzip) |
| :---------------------- | :----------------------------------------------- | :---------------------------------- | :------------------------------ | :----------------------- |
| `react-i18next`         | Центральный JSON, namespaces                     | Опционально (`CustomTypeOptions`)   | i18next (плюралы суффиксами)    | 20,0 KB                  |
| `react-intl` (FormatJS) | Центральный JSON, ICU                            | Опционально (извлечение + union)    | ICU                             | 15,8 KB                  |
| `@tolgee/react`         | Централизованно, in-context редактирование       | Нет                                 | ICU                             | 13,8 KB                  |
| `use-intl`              | Центральный JSON, ICU                            | Опционально (declaration merging)   | ICU                             | 13,0 KB                  |
| `react-intlayer`        | `.content.ts` на компонент                       | Генерируются, включены по умолчанию | Intlayer (+ ICU через адаптеры) | 4,8 KB                   |
| Lingui                  | Исходный текст в коде, скомпилированные каталоги | Из компилятора                      | ICU через макросы               | 3,7 KB                   |
| Paraglide               | Сгенерированные функции сообщений                | Генерируются                        | Собственный                     | 1,7 KB                   |

Размер библиотеки складывается из provider и хука в пустом компоненте после бандлинга и минификации. Сам по себе он говорит мало: runtime у Paraglide маленький, потому что код генерируется в ваш репозиторий. Пользователи скачивают библиотеку плюс контент страницы, и именно это измеряет следующая таблица.

### Что на самом деле отдаёт страница

То же приложение, замеры по страницам. Приложение без i18n весит 117,3 KB JavaScript (gzip). "Лишний JS" означает лучший результат каждой библиотеки среди четырёх стратегий загрузки. Две колонки утечки используют динамическую загрузку без namespaces, с которой начинает большинство приложений.

| Библиотека      | Лишний JS на страницу (лучшая стратегия) | Контент других страниц (без namespaces) | Контент других локалей (без namespaces) |
| :-------------- | :--------------------------------------- | :-------------------------------------- | :-------------------------------------- |
| Lingui          | +4,5 KB                                  | 0 %                                     | 9,3 %                                   |
| Intlayer        | +10,5 KB                                 | 0 %                                     | 0 %                                     |
| `use-intl`      | +13,2 KB                                 | 89,8 %                                  | 0 %                                     |
| Paraglide       | +13,6 KB                                 | 0 %                                     | 49,7 % (нет динамического режима)       |
| `react-intl`    | +15,6 KB                                 | 89,7 %                                  | 0 %                                     |
| `@tolgee/react` | +17,8 KB                                 | 90,0 %                                  | 0 %                                     |
| `react-i18next` | +19,7 KB                                 | 89,7 %                                  | 23,0 %                                  |

Версии: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. [Сырые результаты](https://github.com/intlayer-org/benchmark-i18n/tree/main) включают каждую страницу и каждую локаль.

- [сырые результаты](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` и Tolgee достигают 0 % утечки, но только после того, как вы разобьёте сообщения на namespaces по маршрутам и будете загружать их лениво. Lingui отдаёт меньше всего кода. Intlayer получает 0 % по обеим осям, потому что контент уже объявлен на уровне компонента. У Paraglide нет загрузки по локалям, поэтому при 2 локалях половина переведённого текста страницы никогда не отображается.

Две вещи, которых таблицы не показывают. Paraglide генерирует код в ваш репозиторий, а значит, нужен шаг регенерации перед каждым коммитом и возможны merge-конфликты в сгенерированных файлах. А Intlayer требует плагин бандлера (`vite-intlayer` или аналог), поэтому без шага build он работать не может.

## Активность коммитов

Коммиты показывают, сколько работы вкладывается в проект. Монорепозиторий учитывает все публикуемые пакеты, поэтому воспринимайте это число как сигнал активности, а не качества.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## Загрузки npm

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

Число загрузок вознаграждает самые старые решения, а не лучшие. Библиотеку, выпущенную много лет назад, до сих пор устанавливает каждый проект, который выбрал её тогда, каждый запуск CI и каждый зависящий от неё пакет. Эта цифра измеряет инерцию, а не осознанный выбор.

ИИ-ассистенты усиливают этот эффект. `next-intl`, `i18next` и `vue-i18n` повсюду встречаются в коде, на котором они обучались, поэтому ассистенты предлагают их по умолчанию, не сравнивая альтернативы. Каждая подсказка добавляет загрузки, которые подпитывают следующую. Сравнивайте по бенчмарку, а не по числу загрузок.

## Сопоставьте ваши ответы с библиотекой

<AccordionGroup>
<Accordion header="Прототип, небольшая команда, мало локалей">

Выбирайте самый простой рабочий вариант и не усложняйте. `react-i18next` с одним JSON на локаль отлично подойдет, а десятилетний опыт ответов на Stack Overflow сэкономит вам время. Пропустите namespaces, пока они действительно не понадобятся. Если прототип перерастет в продукт, запланируйте миграцию на scoped-контент, [адаптер совместимости react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-i18next.md) позволяет сделать это постепенно.

- [адаптер совместимости react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-i18next.md)

</Accordion>
<Accordion header="Переводы приходят от агентства или TMS с поддержкой ICU">

Формат каталога уже определён за вас. `react-intl` нативно работает с ICU, а инструменты извлечения FormatJS созданы под этот пайплайн. `use-intl` тоже читает ICU. `react-i18next` нужен плагин ICU, иначе он использует свои ключи для плюралов. Intlayer читает ICU через свои адаптеры `react-intl` и `next-intl`, которые оставляют ваши каталоги как есть. Его собственный формат `.content.ts` использует свой синтаксис плюралов, поэтому ICU-пайплайн стоит пропускать через адаптер.

</Accordion>
<Accordion header="Большое приложение, много маршрутов, важен бюджет bundle">

Выбирайте ограниченный по области контент и динамическую загрузку по умолчанию, а не по договорённости. `Lingui` достигает этого компиляцией. Paraglide разбивает по страницам, но не по локалям. Intlayer достигает этого объявлениями на уровне компонентов: маршрут импортирует только те словари, которые используют его компоненты. С `react-i18next` или `use-intl` продумайте стратегию namespaces и lazy loading с первого дня и следите за ней на ревью, потому что инструменты этого не сделают.

</Accordion>
<Accordion header="Типобезопасность обязательна">

Любая библиотека на основе ключей может быть типизирована, но почти ни одна не типизирована по умолчанию. Если вы не хотите поддерживать declaration merging, который должен корректно работать с лениво загружаемыми namespaces, выберите библиотеку, где типы генерируются из контента: `Lingui`, `Paraglide` или Intlayer. В статье об [обнаружении недостающих переводов](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/detecting_missing_translations.md) сравнивается, какие ошибки каждая из них находит на этапе сборки.

- [обнаружении недостающих переводов](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/detecting_missing_translations.md)

</Accordion>
<Accordion header="Много rich-контента: markdown, ссылки внутри предложений, компоненты под конкретные локали">

Узлы со сложным форматированием, то место, где `t()`, возвращающий строку, перестает справляться. В `react-i18next` и `Lingui` есть `<Trans>`, в `react-intl`, теги форматирования rich-текста, и все эти решения менее удобны, чем работа с обычной строкой. Узлы контента Intlayer принимают JSX, markdown и вложенные объекты напрямую, что гораздо удобнее, если контент сложнее простых меток в интерфейсе.

</Accordion>
<Accordion header="Переводы создаются AI и проверяются разработчиками">

Тогда централизованный JSON больше не обязателен, ведь импортировать некуда, TMS нет. Контент рядом с компонентом плюс CLI, который заполняет недостающие локали, и есть более короткий путь. Команда `fill` в Intlayer работает с вашим собственным API-ключом (OpenAI, Anthropic, Mistral, Gemini) или с локальной моделью и переводит только то, что изменилось. Tolgee и Locize продают хостинговый перевод ИИ, а README Paraglide теперь отправляет за тем же к General Translation.

</Accordion>
<Accordion header="Возможен переход на Next.js App Router в будущем">

React context не пересекает границу между сервером и клиентом. Библиотекам, построенным только на клиентском хуке (`react-i18next`, `react-intl`), потребуется параллельное серверное API, как только вы перейдете на RSC. В `use-intl` (в виде `next-intl`) и Intlayer (в виде `next-intlayer`) такое разделение уже предусмотрено. Ознакомьтесь со статьей об [i18n в Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md), прежде чем стандартизировать подход.

- [i18n в Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## В чем слабые стороны каждой библиотеки

Честные ограничения, ведь они есть у любого решения.

- **`react-i18next`**: самая тяжелая из всех, собственный формат плюрализации, типы нужно настраивать и поддерживать вручную, неиспользуемые ключи незаметно накапливаются.
- **`react-intl`**: громоздкий DX (`useIntl()`, затем `formatMessage({ id })`), глобальный экземпляр привязан ко множеству узлов.
- **`use-intl`**: проста в начале, сложна в оптимизации. Совмещение namespaces, динамической загрузки и типов существенно замедляет разработку.
- **`Lingui`**: дополнительный шаг сборки `extract` / `compile`, несколько пересекающихся синтаксисов (`t()`, tagged template, `i18n.t()`, `<Trans>`), которые путают как людей, так и AI-ассистентов.
- **`Paraglide`**: сгенерированные файлы в репозитории, каждое сообщение отправляется со всеми своими локалями, а локаль вычисляется при каждом вызове, а не читается из store. С ноября 2026 года проект принадлежит General Translation.
- **`Tolgee`**: нет типизации ключей, более сложный онбординг, главным преимуществом является редактирование in-context.
- **`Intlayer`**: обязательный плагин сборки, экосистема меньше, ICU только через compat-адаптеры, контент по задумке распределён по codebase, поэтому для экспорта одного JSON переводчику нужны инструменты.
- **`gt-react`, `lingo.dev`**: не рекомендованы по результатам бенчмарка: ошибки квот при сборке, привязка к вендору и проблемы с реактивностью, требовавшие принудительного повторного рендеринга provider.

## Как каждый вариант выглядит в коде

Один и тот же компонент, сводка корзины с заголовком и плюрализацией, реализованный на каждом из кандидатов. Самое интересное здесь не сам компонент, а то, где находится контент и что о нем знает средство проверки типов.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="Французский">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="Испанский">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Плюрализация использует суффиксы ключей, обрабатываемые через `Intl.PluralRules`. `t` имеет тип `(key: string) => string`, если не объявлен `CustomTypeOptions`, поэтому вызов `t("titel")` скомпилируется без ошибок.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="Французский">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="Испанский">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

ICU на всех этапах, именно такой формат экспортирует большинство платформ TMS. Типы для `id` появляются благодаря шагу извлечения `formatjs` и сгенерированному union, но не доступны из коробки.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Французский">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="Испанский">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Та же структура, что и в `next-intl`, без привязок к Next.js. Ключи становятся типизированными после расширения `AppConfig` типом сообщений; разделение на namespaces выполняется вручную.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="Французский">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="Испанский">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

Исходный язык находится прямо в компоненте; другие локали размещаются в `.po`-файлах с хешированными идентификаторами после выполнения `lingui extract`. Если забыть выполнить `extract` или `compile`, приложение без предупреждений переключится на английский fallback.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Французский">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Испанский">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

Каждое сообщение представляет собой сгенерированную типизированную функцию, поэтому отсутствующий ключ вызывает ошибку импорта. Папка `paraglide/` генерируется прямо в репозитории и пересоздается при каждом изменении.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      ru: "Ваша корзина",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      ru: plural({
        one: "{{count}} товар",
        few: "{{count}} товара",
        many: "{{count}} товаров",
        other: "{{count}} товаров",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

Все локали находятся в одном файле рядом с компонентом. Типы генерируются при сборке, поэтому для `title` работает автодополнение, а опечатка приводит к ошибке `tsc` без настройки declaration merging. Удаление папки удаляет и связанные строки.

  </Tab>
</Tabs>

Уже используете `react-i18next`, `react-intl` или `Lingui`? Адаптеры совместимости ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/lingui.md)) создают псевдонимы для импортов на уровне bundler, благодаря чему существующий API продолжает работать, пока вы переносите проект компонент за компонентом. Остальные подробности описаны в [руководстве по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-i18next_to_intlayer.md).

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/lingui.md)
- [руководстве по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-i18next_to_intlayer.md)

## Перед тем как сделать выбор

Таблица возможностей показывает, что библиотека умеет сейчас. Следующие пункты помогут понять, каково будет поддерживать ее в долгосрочной перспективе.

**Проверьте активность репозитория.**

Коммиты, скорость ответов в issues и выходил ли последний минорный релиз в этом году. Продуманная архитектура без поддержки, это будущая вынужденная миграция.

**Не выбирайте исключительно по количеству скачиваний в npm.**

Самая скачиваемая библиотека, та, что появилась первой, а не та, которая лучше всего подходит для кодовой базы React в 2027 году. Количество загрузок отражает историю, а не применимость к вашим задачам.

![Рейтинг библиотек i18n для JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Узнайте, кто финансирует поддержку и какие услуги продает.**

Большинство популярных i18n-библиотек финансирует компания, которая продаёт управление переводами:

- `i18next`: его README представляет Locize как "the official service by i18next's creators", а `i18next-cli localize` подключает к нему новые проекты.
- Lingui: в README стоит логотип партнёра Crowdin, а второй по активности коммитер работает engineering lead в Crowdin.
- `next-intl` / `use-intl`: README показывал Crowdin как партнёра вплоть до версии 4.15.
- Paraglide: 16 ноября 2026 года присоединился к General Translation, и его README теперь рекомендует GT для перевода файлов сообщений.
- Tolgee: библиотека служит входом в собственную платформу Tolgee.

Мейнтейнерам нужно финансирование, и большая часть open source живёт за счёт спонсорства. Тем не менее оно влияет на roadmap: у компании, которая берёт плату за hosted word или processed word, мало причин делать перевод бесплатным в вашем toolchain. Intlayer не берёт плату за слово. `intlayer fill` вызывает модель с вашим собственным ключом, а у [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md) нет ограничений по местам, словам или проектам.

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

**Готова ли библиотека к работе с AI-агентами?**

Агенты все еще испытывают сложности с i18n: они забывают локали, придумывают несуществующие ключи и путают синтаксисы сообщений. Предоставляет ли библиотека [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md) или [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md), чтобы агент мог просматривать, заполнять и тестировать контент? Оптимизирована ли загрузка контента по умолчанию, или кому-то придется каждый квартал проверять namespaces и lazy imports?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)
- [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)

**Типобезопасность из коробки.**

Не «можно типизировать с помощью дополнительных настроек», а «неверный ключ приводит к ошибке `tsc` сразу после установки». Проверьте, что происходит при обращении к несуществующему ключу и если для какой-то локали пропущен перевод.

**Обнаружение неиспользуемого контента.**

Каталоги со временем только разрастаются. Сборка Intlayer удаляет неиспользуемые поля и логирует их (`build.purge`). Paraglide решает эту задачу на уровне архитектуры, так как невызываемая функция сообщения исключается через tree-shaking. В остальных решениях поиск и очистка ложатся на вас.

**Developer experience.**

Время от начала настройки до первой переведенной строки, наличие [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md) или [расширения для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md), показывающего перевод при наведении и позволяющего перейти к объявлению, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md) для заполнения, тестирования и отправки данных, [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) или экстрактор, который извлекает захардкоженные строки из компонентов, чтобы не управлять каждой строкой ключ за ключом, а также возможность для не-разработчиков редактировать контент ([визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) или [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)) без создания pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [расширения для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Остается ли react-i18next хорошим выбором по умолчанию в 2027 году?">

Да, для большинства команд. У нее самая крупная экосистема и больше всего готовых ответов в сети. Ее недостатки предсказуемы: самый тяжелый runtime, собственный формат плюрализации, а также необходимость самостоятельно настраивать и поддерживать типизацию и разделение на области видимости (scoping).

</Question>

<Question title="У какой i18n-библиотеки для React самый маленький бандл?">

В бенчмарке TanStack Start за декабрь 2026 года меньше всего JavaScript на страницу добавил Lingui (+4,5 KB к приложению без i18n), затем Intlayer (+10,5 KB), `use-intl` (+13,2 KB) и Paraglide (+13,6 KB). Больше всех добавил `react-i18next` (+19,7 KB). Это лучшие результаты: без namespaces большинство библиотек отдаёт ещё и контент всех остальных страниц.

</Question>

<Question title="Какая i18n-библиотека для React самая популярная?">

`react-i18next`, с большим отрывом по загрузкам из npm. Загрузки отражают выбор, сделанный много лет назад, и то, что ИИ-ассистенты предлагают по умолчанию, поэтому мало говорят о том, подойдёт ли библиотека новому проекту.

</Question>

<Question title="Нужна ли мне библиотека на основе компилятора?">

Только если в число ваших требований входят минимальный размер bundle, сгенерированные типы или проверка отсутствующих ключей на этапе сборки. Для небольшого приложения с двумя локалями библиотеки с runtime-подходом будет достаточно. В статье о [сравнении компиляторного и декларативного подходов в i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md) подробно описаны преимущества компиляторов и возможные подводные камни.

- [сравнении компиляторного и декларативного подходов в i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Можно ли сменить библиотеку позже без переписывания каждого компонента?">

Частично. Библиотеки на основе ключей имеют схожую структуру, поэтому адаптер совместимости может сопоставить один API с другим, именно так работают адаптеры Intlayer. Форматы сообщений (ICU, i18next или хелперы) не конвертируются автоматически, поэтому плюрализацию и интерполяцию придется корректировать вручную.

</Question>

<Question title="Влияет ли выбор библиотеки на SEO?">

Косвенно. То, что видят поисковые роботы, определяется маршрутизацией, атрибутами `hreflang`, тегом `<html lang>` и наличием текста в HTML, отрендеренном на сервере. Некоторые библиотеки предоставляют хелперы для этого, большинство оставляют реализацию за вами. См. [руководство по hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/hreflang_guide_multilingual_seo.md).

- [руководство по hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Дополнительные материалы

<iframe title="Лучшее решение для i18n в Vite и React? Откройте для себя Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Бенчмарк библиотек i18n: размер bundle, утечки и время переключения локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)
- [отчет по TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)
- [Сравнение react-i18next, react-intl и Intlayer по функциям](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next против next-intl и Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md)
- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)
- [Компиляторный против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)
- [Покомпонентный против централизованного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md)
- [Как оптимизация bundle работает на этапе сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)
- [Настройка i18n в приложении Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)
- [Paraglide присоединился к General Translation, стоит ли мигрировать?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/migrate_from_paraglide_to_intlayer.md)
- [Open-source альтернатива Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/l10n_platform_alternative/crowdin.md)

Аналогичные руководства для

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_solid_i18n_library.md)

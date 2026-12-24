---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: Лучшее решение i18n для Next.js в 2027 году - Отчет о бенчмарке
description: Сравните библиотеки интернационализации (i18n) для Next.js, такие как next-intl, next-i18next и Intlayer. Подробный отчет о производительности, размере бандла, утечках и реактивности.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - производительность
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Обновление результатов бенчмарка"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Обновление результатов бенчмарка"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Обновление результатов бенчмарка"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Добавить сравнение звезд GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Инициализация бенчмарка"
---

# Библиотеки i18n для Next.js - Отчет о бенчмарке 2027

Я собрал одно и то же приложение на Next.js (10 страниц, 10 языков) с каждой i18n-библиотекой и измерил, что скачивает браузер.

## TL;DR

- **Самые легкие страницы**: `next-intlayer` и `next-translate` добавляют от 1 до 2 КБ к приложению без i18n.
- **Самая модная**: `next-intl`. Она тяжелая (~2,6× размера `next-intlayer`), и ее сложно оптимизировать в большом приложении.
- **Популярная, с множеством плагинов**: `next-i18next`. Эта библиотека тоже тяжелая (~4,1× `next-intlayer`).
- **Избегайте**: `gt-next` и `lingo.dev` из-за серьезных проблем с производительностью, vendor lock-in и багов, ломающих сборку.

![JavaScript, загружаемый на страницу, для 13 вариантов i18n в Next.js, static и scoped dynamic: от 145,2 КБ с next-intlayer до 281,4 КБ с tolgee, против 144,3 КБ без i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Содержание

<Toc/>

## Интерактивный бенчмарк

<I18nBenchmark framework="nextjs" vertical/>

Цифры из отчета от 5 декабря 2026 года: [полные данные](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [исходный код](https://github.com/intlayer-org/benchmark-i18n).

## Почему i18n утяжеляет страницы

Странице нужен только ее собственный текст на языке посетителя. Но в ее бандл часто попадает текст еще двух видов:

- **Другие языки**: контент `/fr/about`, когда вы открываете `/en/about`.
- **Другие страницы**: контент `/en/contact`, когда вы открываете `/en/about`.

В худшем случае страница становится почти в 2× больше. Объем утечки зависит от стратегии загрузки:

| Стратегия          | Загружаемый контент            | Компромисс                                                    |
| :----------------- | :----------------------------- | :------------------------------------------------------------ |
| **Static**         | Все страницы, все языки        | Просто, без лишних запросов, самый большой бандл              |
| **Dynamic**        | Все страницы, текущий язык     | Один дополнительный запрос, подходит при большом числе языков |
| **Scoped static**  | Текущая страница, все языки    | Контент разделен по namespace, без лишних запросов            |
| **Scoped dynamic** | Текущая страница, текущий язык | Самая маленькая загрузка, один дополнительный запрос          |

![Теоретическая утечка контента для 10 страниц на 10 языках: 30 КБ, когда контент scoped и динамический, 300 КБ, если есть только одно из двух, 3000 КБ, если нет ни того, ни другого](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Разделение по языкам

Next.js не считает `locale` константой при сборке, даже с `[locale]/page.tsx` и `generateStaticParams`. Поэтому Webpack и Turbopack могут положить все языки в каждую страницу. Этого позволяет избежать динамический импорт:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Тогда Next.js создает по одному JS-файлу на язык, и браузер получает его отдельным HTTP-запросом. `Tolgee` (`fetch()` для JSON-файлов в `/public`) и `next-translate` (`getStaticProps`) тоже стоят одного дополнительного запроса.

### Разделение по страницам

При `t('my-object.my-key')` библиотеке обычно нужен весь JSON, чтобы найти ключ, поэтому отправляется и неиспользуемый контент. Библиотеки решают это тремя способами:

| Подход                                                                               | Библиотеки                                                                    |
| :----------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Вы объявляете namespaces, которые загружает каждая страница                          | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Каждый ключ превращается в функцию до сборки, и бандлер может удалить неиспользуемые | `Paraglide`                                                                   |
| Сборка заменяет `useIntlayer('my-key')` его контентом                                | `Intlayer`                                                                    |

## Обзор библиотек

Это мое мнение после интеграции каждой библиотеки в версии, указанной в заголовке. Размеры взяты из последнего отчета.

### Решения, которых стоит избегать

Оба сочетают vendor lock-in с загрязнением вашей кодовой базы. Несмотря на многие часы, мне так и не удалось заставить их работать ни на Next.js, ни на TanStack Start.

#### gt-next (11.1.24)

- Добавляет около 55 КБ к странице в 144 КБ.
- `Quota Exceeded, please upgrade your plan` при самой первой сборке.
- Переводы не рендерятся: `Error: <T> used on the client-side outside of <GTProvider>`, что похоже на баг библиотеки.
- Приложение падало с `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Мейнтейнер исправил это в течение 24 часов после [моего сообщения](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Блокирует статический рендеринг страниц Next.js.

#### @lingo.dev/compiler (0.4.12)

- Превышение квоты ИИ блокирует сборку, поэтому без оплаты в продакшен не выйти.
- Компилятор пропустил почти 40% контента. Мне пришлось переписать каждый `.map` в плоские блоки компонентов.
- CLI работает с багами и раньше без причины сбрасывал файл конфигурации.
- Добавление контента стирало сгенерированные при сборке JSON-файлы: горстка новых ключей могла уничтожить более 300 существующих.

### Экспериментальные решения

#### wuchale (0.26.6)

Идея интересная, но пока нежизнеспособная. Я столкнулся с проблемами реактивности, и пришлось принудительно перерендеривать провайдер. Документация довольно непонятная, что усложняет старт.

#### @inlang/paraglide-js (2.15.1)

Подход инновационный и хорошо продуманный, но разрекламированный tree-shaking не сработал в моих проектах на Next.js и TanStack Start. Рабочий процесс тоже сложнее, чем у других вариантов, а сам инструмент, похоже, больше ориентирован на Vite, чем на Next.js.

- Все языки остаются в бандле, и загрузить их лениво (lazy loading) нельзя, поэтому страницы растут с каждым добавленным языком.
- Нет хранилища (например, контекста React) для текущей локали. Каждый узел читает ее из cookie или localStorage, и эта лишняя работа вредит реактивности компонентов.
- Мне не нравится, что JS-файлы нужно перегенерировать перед каждым push: это постоянный риск merge-конфликтов.

Размер библиотеки близок к нулю, потому что код генерируется в вашей кодовой базе и содержит только нужную логику. Intlayer добивается похожего результата с помощью переменных окружения, внедряемых при сборке. В итоге обе библиотеки в 2,6-9 раз легче, чем `next-intl` и `next-i18next`. Подробнее: [Легче ли Intlayer, чем Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/is_intlayer_lighter_than_paraglide.md)

### Приемлемые решения

#### @tolgee/react (7.2.0)

Решает многие из описанных проблем, но внедрить его мне было сложнее, чем похожие инструменты. Типобезопасности нет: пришлось обернуть его функции, чтобы находить отсутствующие ключи. Библиотека относительно тяжелая (14,3 КБ, ~2,8× `next-intlayer`).

#### next-intl (4.14.2)

Самый модный вариант и тот, который ИИ-агенты продвигают чаще всего, на мой взгляд, напрасно. Начать легко, но ограничить утечку сложно: сочетание динамической загрузки, namespaces и типов TypeScript сильно замедляет разработку. `NextIntlClientProvider` и `useTranslations` весят 13,2 КБ (~2,6× `next-intlayer`).

Раньше она блокировала статический рендеринг. Хелпер `setRequestLocale()`, похоже, решает это для централизованных файлов вроде `en.json`, но статический рендеринг по-прежнему ломается, когда контент разделен на namespaces вроде `en/shared.json`.

#### next-i18next (16.3.0)

Вероятно, самый популярный вариант, потому что он был одним из первых, с множеством плагинов от сообщества. У него те же основные недостатки, что и у `next-intl`, а `I18nProvider` вместе с `useTranslation` весит 21,3 КБ (~4,1× `next-intlayer`). Он использует собственный формат сообщений, а `next-intl` использует ICU MessageFormat.

#### next-international (1.3.1)

Мало отличается от `next-intl` или `next-i18next`. Функция `scopedT()` для переводов одного namespace практически не влияет на размер бандла.

#### @lingui/core (6.6.0)

Ее часто хвалят. Процесс `lingui extract` / `lingui compile` показался мне сложнее альтернатив, без явных преимуществ. Непоследовательные синтаксисы (`t()`, `t''`, `i18n.t()`, `<Trans>`) к тому же путают ИИ.

### Рекомендации

#### next-translate (3.2.0)

Моя главная рекомендация, если вам нравится API в стиле `t()`, и одна из самых легких библиотек (3,2 КБ). `next-translate-plugin` загружает namespaces через `getStaticProps`. Объявлять их для каждой страницы в конфиге проще в поддержке, чем в `next-intl` или `next-i18next`.

В версии `3.1.2` статический рендеринг не работал: Next.js переходил на динамический.

#### next-intlayer (9.5.10)

Это мое собственное решение, поэтому оценивать его я не буду.

### Личное замечание о t()

Большинство i18n-библиотек сходятся на `const t = useTranslation('xx')` и `<>{t('xx.xx')}</>`. Внедрение функции в качестве `ReactNode` в React, на мой взгляд, антипаттерн. Оно добавляет лишнюю сложность и немного выполнения JavaScript, пусть и едва заметного.

## Популярность и активность

### Звезды на GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Коммиты

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer - это монорепозиторий: в его счет входят пакеты для всех фреймворков, CLI и документация.

### Загрузки npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Загрузки благоприятствуют самым старым библиотекам: их по-прежнему устанавливает каждый проект, выбравший их много лет назад, и каждый запуск CI. ИИ-ассистенты усиливают эффект: по умолчанию они предлагают `next-intl` или `i18next`, потому что чаще всего видели их при обучении. Сравнивайте по бенчмарку, а не по загрузкам.

## Методология

Приложение работает на Next.js `16.5.0` с App Router. Каждая страница открывалась в реальном браузере, размеры указаны в gzip. Размер библиотеки - это стоимость провайдера и хуков в пустом компоненте, до любых переводов.

Для этого бенчмарка мы сравнили следующие библиотеки:

- `Base App` (Без библиотеки i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Это версии, которые я оценивал. В декабрьском отчете измерены более новые.

`wuchale` рассмотрена выше, но в отчете нет ее цифр для Next.js. Если время гидратации не указано, библиотека не дала надежного значения.

## Проверьте свое приложение

Бесплатный [i18n SEO-сканер](https://intlayer.org/i18n-seo-scanner) проверяет ваши собственные страницы на эти проблемы.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Другие бенчмарки: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md). О том, откуда взялись эти библиотеки, читайте в [истории i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md).

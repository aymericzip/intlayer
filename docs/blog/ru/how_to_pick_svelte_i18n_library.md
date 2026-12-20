---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n для Svelte и SvelteKit: лучшая библиотека в 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale и Intlayer в сравнении для Svelte 5 и SvelteKit: размер bundle, утечка контента, типы ключей и SSR, с данными бенчмарка."
keywords:
  - лучшая i18n библиотека для svelte
  - svelte i18n
  - sveltekit i18n
  - интернационализация svelte
  - локализация svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - сравнение i18n библиотек svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# Лучшая i18n-библиотека для Svelte, SvelteKit и Vite: как выбрать в 2027 году

В Svelte нет ничего встроенного для i18n: ни `$t`, ни примитива локали, ни формата сообщений. Любой вариант это стороннее решение, а экосистема Svelte продвинулась в compile-time i18n дальше всех, поэтому кандидаты различаются между собой сильнее, чем в React или Vue.

Это руководство охватывает Vite + Svelte и SvelteKit. Цифры взяты из [бенчмарка Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md), запущенного 5 декабря 2026 года: одно и то же приложение Vite + Svelte на 10 страниц и 10 локалей, собранное с каждой библиотекой.

- [Бенчмарк Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md)

## Короткий ответ

Эти варианты по умолчанию покрывают большинство проектов.

- **У вас Vite SPA на `svelte-i18n`, и всё работает**: оставайтесь на нём. Это самый документированный вариант, и он читает ICU. Но каталог каждой локали отправляется целиком: в бенчмарке 90% переведённого текста на странице относилось к другим страницам.
- **Вы на SvelteKit**: выбирайте библиотеку, которая хранит локаль на уровне запроса, а не в store уровня модуля. Paraglide и Intlayer это умеют. С `svelte-i18n` это придётся настраивать самим (см. раздел о SvelteKit ниже).
- **Переводы приходят в ICU из TMS или от агентства**: `svelte-i18n` или Tolgee, если нужно редактирование в контексте. Обе читают ICU нативно.
- **Вам нужен минимальный runtime, и вы готовы к сгенерированным файлам в репозитории**: Paraglide. Его библиотека весит 1.8 KB, но все локали сообщения отправляются вместе со страницей.
- **Вам нужны типизированные ключи и минимум JavaScript на страницу без сгенерированных файлов в репозитории**: Intlayer. В режиме dynamic он добавлял 11.2 KB на страницу к приложению без i18n, меньше всех в списке.

## Содержание

<TOC/>

## Шесть вопросов перед сравнением библиотек

1. **Vite SPA или SvelteKit?** В SPA store уровня модуля работает корректно. В SvelteKit он разделяется между запросами на сервере, что меняет список кандидатов (см. раздел о SvelteKit).
2. **Кто пишет переводы?** Разработчики, TMS, агентство с ICU-строками или AI-пайплайн. `svelte-i18n` и Tolgee говорят на ICU. Paraglide и `typesafe-i18n` используют собственный синтаксис. Выбирайте под поставщика.
3. **Сколько локалей и страниц?** Две локали и пять страниц могут позволить себе отправлять всё сразу. Десять локалей и сорок маршрутов не могут, и разница между runtime-каталогами и скомпилированными сообщениями становится главной статьёй расходов.
4. **Нужна ли типизация ключей?** `$_("cart.totl")` в `svelte-i18n` даёт ошибку во время выполнения. Compile-time библиотеки по своему устройству превращают её в ошибку типов.
5. **Stores Svelte 4 или runes Svelte 5?** Runes меняют синтаксис состояния локали, но не проблему разделения состояния. Однако `$state` в файле `.ts` компилируется в обычную переменную, поэтому runtime библиотеки должен поддерживать runes, если вы на Svelte 5.
6. **Готовы ли вы к сгенерированным файлам в репозитории?** Paraglide и `typesafe-i18n` генерируют JavaScript или TypeScript прямо в дерево исходников. Одних команд это устраивает, у других это вызывает merge conflicts в каждой параллельной ветке.

Запишите ответы. Всё, что ниже, опирается на них.

## Общая картина

i18n в Svelte появилась позже, чем в React или Vue, и сразу перешла к волнам compile-time решений.

![История библиотек i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Словари во время выполнения (2019–2020): svelte-i18n, sveltekit-i18n">

JSON-каталоги, ICU парсится в браузере через `intl-messageformat`, локаль в stores уровня модуля (`$locale`, `$_`). Самое распространённое и хорошо документированное решение, интеграция с SSR остаётся на вас.

</Accordion>
<Accordion header="Генерация типов (2020–2022): typesafe-i18n">

Генератор следит за каталогами и создаёт типизированные аксессоры (`$LL.cart.total()`). Продуманная модель, сгенерированные файлы в репозитории, а сам репозиторий в последнее время почти не развивается.

</Accordion>
<Accordion header="Компилятор и контент рядом с компонентами (2022–2026): Paraglide, wuchale, Intlayer">

Paraglide компилирует каждое сообщение в экспортируемую функцию, поэтому bundler через tree-shaking убирает то, что маршрут никогда не вызывает. `wuchale` извлекает строки из разметки при сборке. Intlayer объявляет контент для каждого компонента и генерирует типы и словари по компонентам.

</Accordion>
</AccordionGroup>

[История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md) подробно разбирает каждую волну.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Самое важное решение: где живёт контент и когда он загружается

Два структурных выбора объясняют большую часть разницы в bundle между конфигурациями:

- **Централизованный или изолированный контент.** Один `locales/en.json` на всё приложение или одно объявление на компонент.
- **Статический или динамический импорт.** Всё при старте или активная локаль (и в идеале активный маршрут), загружаемая по требованию.

График оценивает объём данных для теоретического приложения от 1 до 10 страниц, переведённого на 1–10 локалей, примерно с 30 KB текста на страницу.

![Теоретическая утечка контента в зависимости от архитектуры](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` по умолчанию находится в верхнем левом углу: `register("fr", () => import("./fr.json"))` даёт динамическую загрузку по локалям, но каталог локали это один объект, и его загрузка подтягивает тексты всех страниц. Paraglide идёт противоположным путём: каждое сообщение это отдельный экспорт, поэтому tree-shaking убирает ось страниц, но загрузки по локалям нет. Intlayer решает ось страниц через объявления по компонентам, а ось локалей через динамические импорты.

Если в вопросе 3 вы ответили "много страниц", придавайте этому разделу больше веса, чем любым предпочтениям по API. Статья [i18n по компонентам vs централизованная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md) разбирает сторону поддержки того же компромисса.

- [i18n по компонентам vs централизованная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md)

## Кандидаты

![Экосистема библиотек i18n для Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Библиотека        | Модель контента                              | Типы ключей                | Формат сообщений               | Размер библиотеки (gzip) |
| :---------------- | :------------------------------------------- | :------------------------- | :----------------------------- | :----------------------- |
| `svelte-i18n`     | JSON-каталоги по локалям                     | Нет (union-тип вручную)    | ICU                            | 16.6 KB                  |
| `@tolgee/svelte`  | Централизованный, редактирование в контексте | Нет                        | ICU                            | 13.0 KB                  |
| `svelte-intlayer` | `.content.ts` рядом с компонентом            | Генерируются, по умолчанию | Intlayer (+ ICU через адаптер) | 3.8 KB                   |
| Paraglide         | Сгенерированные функции сообщений            | Генерируются               | Собственный                    | 1.8 KB                   |
| `wuchale`         | Извлекается из разметки при сборке           | Не нужны (нет ключей)      | Собственный                    | Не измерялся             |
| `typesafe-i18n`   | Сгенерированные TS-модули                    | Генерируются               | Собственный                    | Не тестировался          |

Размер библиотеки это store плюс аксессор в пустом компоненте после сборки и минификации. Сам по себе он мало что говорит: runtime Paraglide маленький, потому что код генерируется в ваш репозиторий. Пользователи скачивают библиотеку плюс контент страницы, и это измеряет следующая таблица.

### Что на самом деле отправляет страница

То же приложение, замеры по страницам. Приложение без i18n весит 31.5 KB JavaScript (gzip). "Дополнительный JS" это лучший результат, которого каждая библиотека достигла среди четырёх стратегий загрузки. Столбцы утечки используют динамическую загрузку без namespaces или единственный режим, который поддерживает библиотека.

| Библиотека       | Дополнительный JS на страницу (лучшая стратегия) | Контент других страниц | Контент других локалей     |
| :--------------- | :----------------------------------------------- | :--------------------- | :------------------------- |
| Intlayer         | +11.2 KB                                         | 58.7%                  | 19.3%                      |
| `@tolgee/svelte` | +17.5 KB                                         | 90.0%                  | 0%                         |
| `svelte-i18n`    | +24.4 KB                                         | 90.0%                  | 23.1%                      |
| Paraglide        | +29.4 KB                                         | 63.1%                  | 50.0% (нет режима dynamic) |
| `wuchale`        | +46.8 KB                                         | 89.8%                  | Не измерялся               |

Версии: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. У Tolgee, `svelte-i18n` и `wuchale` в некоторых режимах результаты частичные. [Сырые результаты](https://github.com/intlayer-org/benchmark-i18n/tree/main) включают все страницы и локали.

- [Сырые результаты](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Читайте столбец других страниц относительно нижней границы: приложение без i18n уже даёт 61.6%, потому что этот Vite SPA собирает разметку всех страниц вместе. Intlayer и Paraglide остаются на этой границе, то есть почти ничего не добавляют от других страниц. Библиотеки на каталогах доходят до 90%. По оси локалей только Tolgee показал 0%, а Paraglide отправляет все локали каждого сообщения.

В таблицы не попадают затраты на рабочий процесс. Paraglide генерирует код в ваш репозиторий, а значит, нужен шаг регенерации перед каждым коммитом и возникают merge conflicts в сгенерированных файлах. Intlayer требует плагин bundler (`vite-intlayer`), поэтому не может работать в конфигурации без сборки.

## i18n в SvelteKit: одна локаль на запрос

В Vite SPA store уровня модуля корректен: одна вкладка, один пользователь, одна локаль. В SvelteKit тот же модуль выполняется на сервере для каждого посетителя, поэтому локаль, заданная во время одного запроса, читается следующим, и запрос B рендерится на языке запроса A. Баг проявляется только при параллельном трафике, поэтому он обычно и доходит до production.

Что с этим делает каждый кандидат:

- **`svelte-i18n`**: store находится на уровне модуля. Вы читаете локаль в `hooks.server.ts`, передаёте её через `locals` и `load`, а затем сами вызываете `setContext`.
- **Paraglide**: поставляет интеграцию со SvelteKit, которая берёт на себя роутинг, и читает локаль при каждом вызове сообщения, а не из общего store.
- **Intlayer**: опциональный сегмент маршрута `[[locale=locale]]`, определение локали по заголовкам и cookies в `hooks.server.ts` и `setupIntlayer(data.locale)` в корневом layout, который кладёт локаль в context. [Руководство по SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_svelte_kit.md) разбирает каждый файл.

- [Руководство по SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_svelte_kit.md)

Решите два вопроса роутинга до выбора библиотеки: получает ли локаль по умолчанию префикс (`/en/about` или `/about`) и откуда первый запрос читает локаль (URL, cookie или `Accept-Language`). Для SEO оба вопроса важнее самой библиотеки.

## Активность коммитов

Коммиты показывают, сколько работы вкладывается в каждый проект. Монорепозитории учитывают все публикуемые пакеты, поэтому воспринимайте это число как сигнал активности, а не качества.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Загрузки npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Загрузки измеряют инерцию. Библиотеку, выпущенную много лет назад, до сих пор устанавливает каждый проект, выбравший её тогда, и каждый запуск CI, а ИИ-ассистенты предлагают библиотеки, которые чаще всего видели при обучении, что добавляет ещё больше загрузок.

## Сопоставьте ответы с библиотекой

<AccordionGroup>
<Accordion header="Vite SPA, небольшая команда, мало локалей">

`svelte-i18n`. Это самый документированный вариант, `$_` естественно читается в разметке, а `register` вместе с `waitLocale()` покрывают ленивую загрузку по локалям. Блокируйте первую отрисовку через `isLoading`, иначе мелькнут сырые ключи. Если у приложения позже может появиться сервер, кладите локаль в context Svelte с первого дня, а не полагайтесь на store модуля: сейчас это ничего не стоит, а позже избавит от бага, который проявляется только в production.

</Accordion>
<Accordion header="Переводы приходят из TMS или от агентства в формате ICU">

`svelte-i18n` нативно поддерживает ICU через `intl-messageformat`, поэтому подключается к большинству поставщиков напрямую. Tolgee тоже читает ICU. Paraglide и `typesafe-i18n` используют собственный синтаксис и требуют конвертации. Intlayer читает ICU через свой адаптер `svelte-i18n`, который оставляет ваши каталоги как есть. Собственный формат `.content.ts` использует свой синтаксис множественных форм, поэтому ICU-пайплайн стоит пропускать через адаптер.

</Accordion>
<Accordion header="Типобезопасность обязательна">

Подходит всё, кроме голой конфигурации `svelte-i18n`, где единственная типизация это написанный вручную union-тип, который сразу расходится с JSON. `typesafe-i18n`, Paraglide и Intlayer генерируют типы из контента. Прежде чем доверять codebase `typesafe-i18n`, проверьте активность его репозитория. Статья о [поиске недостающих переводов](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/detecting_missing_translations.md) сравнивает, что каждая библиотека ловит при сборке.

- [Поиск недостающих переводов](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/detecting_missing_translations.md)

</Accordion>
<Accordion header="Вы не хотите сгенерированных файлов в репозитории">

Это исключает Paraglide и `typesafe-i18n`. `svelte-i18n` и Intlayer держат свои результаты в `node_modules` или в директории сборки; в Intlayer файлы `.content.ts` это исходники, написанные вручную, а скомпилированные словари и типы живут в `.intlayer/` и игнорируются.

</Accordion>
<Accordion header="Переводы будет делать ИИ">

Тогда у централизованного JSON не остаётся потребителя, который бы его оправдывал. Контент рядом с компонентами плюс CLI, заполняющий недостающие локали, это более короткий путь. Команда `fill` в Intlayer работает с вашим собственным API-ключом (OpenAI, Anthropic, Mistral, Gemini) или с локальной моделью и переводит только то, что изменилось. Tolgee продаёт хостинговый перевод с помощью ИИ, а README Paraglide теперь отсылает для той же задачи к General Translation.

</Accordion>
</AccordionGroup>

## Где каждая библиотека проигрывает

- **`svelte-i18n`**: самый тяжёлый runtime в списке, нет типов ключей, нет разбиения по страницам, а store уровня модуля протекает между запросами в SvelteKit, если не настроить context самостоятельно.
- **Tolgee**: нет типов ключей, нет разбиения по страницам (90% контента других страниц), главный аргумент это редактирование в контексте.
- **`typesafe-i18n`**: отдельный процесс watcher, сгенерированные файлы в репозитории и репозиторий, который в последнее время почти не развивается.
- **Paraglide**: сгенерированные файлы коммитятся в репозиторий и пересоздаются перед каждым push, merge conflicts в параллельных ветках, все локали сообщения отправляются вместе с ним, а локаль определяется при каждом вызове, а не читается из store. С ноября 2026 года проект принадлежит General Translation.
- **`wuchale`**: интересная идея извлечения, но проект ещё на ранней стадии. В бенчмарке Svelte только частичные результаты, в бенчмарке React проблемы с реактивностью, документации мало.
- **Intlayer**: обязательный плагин сборки, меньшая экосистема, ICU только через адаптер, а контент по замыслу распределён по codebase, поэтому для экспорта одного JSON переводчику нужен tooling. В режиме dynamic бенчмарк всё равно нашёл на странице 19.3% контента других локалей.

## Как каждый вариант выглядит в коде

Один и тот же компонент, сводка корзины с заголовком и множественной формой, написанный с каждым кандидатом. Сравните, где живёт контент, как хранится локаль и что знает проверка типов.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Французский">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU через `intl-messageformat`, локаль в store уровня модуля. `$_` принимает любую строку; единственная типизация это union-тип, написанный вручную.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Каждое сообщение это сгенерированная типизированная функция, которая удаляется при tree-shaking, если её не вызывают. Папка `paraglide/` генерируется в ваш репозиторий, а локаль читается при каждом вызове, а не из store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Английский">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Французский">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Типизированные аксессоры, сгенерированные процессом watcher. Модель продуманная; сгенерированные файлы живут в репозитории, а проект в последнее время затих.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ ru: "Ваша корзина", en: "Your cart", fr: "Votre panier" }),
    items: t({
      ru: plural({
        one: "{{count}} товар",
        few: "{{count}} товара",
        many: "{{count}} товаров",
        other: "{{count}} товаров",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Все локали в одном файле рядом с компонентом. `useIntlayer` возвращает readable store, поэтому `$content` это знакомая вам автоподписка, а локаль хранится в context (безопасно для SSR), а не в синглтоне модуля.

  </Tab>
</Tabs>

Уже используете `svelte-i18n`? [Compat-адаптер `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/svelte-i18n.md) подменяет пакет через алиас на уровне bundler, так что `$_`, `$date`, `$number` и ваши плоские ключи продолжают работать, а контент отдаёт Intlayer.

- [Compat-адаптер `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/svelte-i18n.md)

## Прежде чем решиться

**Проверьте активность репозитория.**

Коммиты, скорость ответа на issues и вышел ли последний минорный релиз в этом году. Хорошая архитектура без мейнтейнера это отложенная миграция.

**Не выбирайте по загрузкам npm.**

Самая устанавливаемая библиотека это та, что вышла первой, а не та, что подходит для codebase на Svelte в 2027 году. Загрузки измеряют историю, а не соответствие задаче.

![Рейтинг библиотек i18n для JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Узнайте, кто платит мейнтейнеру и что он продаёт.**

Два кандидата для Svelte ведут к компании, которая продаёт перевод:

- Paraglide: присоединился к General Translation 16 ноября 2026 года, и его README теперь рекомендует GT для перевода файлов сообщений.
- Tolgee: библиотека служит точкой входа в собственную платформу Tolgee.

Мейнтейнерам нужно финансирование, и спонсорство это то, на чём держится большая часть open source. Но оно всё равно влияет на roadmap: компании, которая выставляет счёт за каждое размещённое или обработанное слово, мало смысла делать перевод бесплатным внутри вашего toolchain. Intlayer не берёт плату за слова. `intlayer fill` вызывает модель с вашим собственным ключом, а у [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md) нет ограничений по местам, словам или проектам.

- [Self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

**Готова ли библиотека к работе с ИИ-агентами?**

Агенты по-прежнему плохо справляются с i18n: забывают локали, придумывают ключи и смешивают синтаксисы сообщений. Поставляет ли библиотека [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md) или [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md), чтобы агент мог просматривать, заполнять и тестировать контент? И оптимизирована ли загрузка контента по умолчанию, или кому-то придётся каждый квартал пересматривать namespaces и lazy-импорты?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)
- [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)

**Обнаружение неиспользуемого контента.**

Каталоги только растут. Сборка Intlayer удаляет неиспользуемые поля и логирует их (`build.purge`). Paraglide приходит к тому же через архитектуру, поскольку невызываемая функция сообщения удаляется при tree-shaking. Всё остальное оставляет чистку вам.

**Удобство для разработчика.**

Время до первой переведённой строки, поддержка в редакторе ([расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md) с подсказками при наведении и переходом к определению), [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md), который извлекает захардкоженные строки из ваших компонентов, и возможность для не-разработчиков редактировать контент ([визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)) без pull request.

- [Расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [Визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Остаётся ли svelte-i18n правильным выбором по умолчанию в 2027 году?">

Для Vite SPA с небольшим каталогом да. Это самый документированный вариант, а совместимость с ICU важна для многих команд. На SvelteKit или после нескольких десятков страниц его издержки (нет типов, нет ограничения контента, общий store) начинают накапливаться.

</Question>

<Question title="Какая i18n-библиотека для Svelte безопасна для SSR в SvelteKit?">

Та, что хранит локаль на уровне запроса: Paraglide определяет её при каждом вызове, Intlayer держит её в context Svelte. `svelte-i18n` тоже подходит, если вы сами передаёте локаль через `locals`, `load` и `setContext`.

</Question>

<Question title="Действительно ли tree-shaking в Paraglide работает?">

Для страниц да: в бенчмарке Paraglide почти ничего не добавлял от других страниц. По локалям он не разбивает, поэтому все локали сообщения отправляются вместе со страницей. Проверьте оба аспекта на своём стеке.

</Question>

<Question title="Влияет ли выбор библиотеки на SEO?">

Косвенно. Поисковым роботам важны роутинг, `hreflang`, `<html lang>` и наличие текста в HTML, отрендеренном на сервере. См. [руководство по hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/hreflang_guide_multilingual_seo.md).

- [Руководство по hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Что почитать дальше

- [Бенчмарк i18n для Svelte: размер bundle, утечка контента и время переключения локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md)
- [Compat-адаптер для `svelte-i18n` без переписывания кода](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/svelte-i18n.md)
- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)
- [Компилятор vs декларативная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)
- [i18n по компонентам vs централизованная i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md)
- [Как работает оптимизация bundle во время сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)
- [Настройка i18n в приложении Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+svelte.md)
- [Приложение SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_svelte_kit.md)

Такое же руководство для

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_solid_i18n_library.md)

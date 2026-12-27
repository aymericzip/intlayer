---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: Оптимизация размера сборки (bundle) i18n и производительности
description: Уменьшите размер сборки вашего приложения за счет оптимизации контента интернационализации (i18n). Узнайте, как использовать tree shaking и ленивую загрузку (lazy loading) для словарей с помощью Intlayer.
keywords:
  - Оптимизация сборки
  - Автоматизация контента
  - Динамический контент
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Вызов `getIntlayer` через await, чтобы режим импорта применялся и к контенту вне компонентов"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Ссылка на оптимизацию загрузки в разделе динамического режима"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` и `minify` теперь работают в Next.js через `@intlayer/swc`, файл `babel.config.js` не требуется"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Перечисление плагинов Babel в требуемом порядке конвейера (extract → purge → minify → optimize) в справочных таблицах. Добавлены `intlayerPurgeBabelPlugin` и `intlayerMinifyBabelPlugin` для Babel/Webpack; уточнен процесс работы плагинов (pipeline)"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Добавлены параметры `minify` и `purge` в конфигурацию сборки"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Оптимизация размера сборки i18n и производительности

<iframe title="Всё об i18n: полное руководство по интернационализации веба" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

В i18n-библиотеках на основе JSON-файлов, если не разделить контент на namespaces вручную, пользователи часто загружают переводы всех страниц и, возможно, всех языков, чтобы посмотреть одну страницу.

**Intlayer решает это на этапе сборки.** Он определяет, какие словари использует каждый компонент, и включает в бандл только этот контент.

## Оглавление

<TOC />

## Проблемы, о которых следует помнить

Решение для i18n увеличивает размер вашего бандла пятью путями. Intlayer решает каждый из них:

1. **Код библиотеки.** Функции Intlayer небольшие, используют общую логику и поддерживают tree-shaking: бандлер удаляет те, что вы не используете.

2. **Контент из других страниц и локалей.** Средняя библиотека i18n весит от 5 КБ до 25 КБ, в то время как текстовый контент страницы в чанке JS составляет от 20 КБ до 60 КБ. Настоящие затраты возникают из-за утечки контента: приложение с 10 страницами на 10 языках может загружать контент 100 страниц, когда требуется всего **одна**. На этапе сборки (плагины Babel / SWC / Vite) Intlayer загружает только контент текущей страницы, а в режиме импорта `dynamic` только текущую локаль.

   ![Теоретическая утечка контента по архитектуре](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   График оценивает эти затраты для 1–10 страниц на 1–10 языках с объемом около 30 КБ текста на страницу. Динамический импорт исключает ось языков, контент на уровне компонентов исключает ось страниц, и только их комбинация сохраняет размер полезной нагрузки плоским.

3. **Неиспользуемые функции.** Cookies, local storage, URL-префиксы, fallback контента, формат сообщений ICU: каждая добавляет логику. Вместо генерации кода в вашу кодовую базу (как делает Paraglide) Intlayer на этапе сборки подставляет переменные окружения из конфигурации, поэтому бандлер удаляет ненужные функции.

4. **Неиспользуемый и избыточный контент.** В Vite и Next.js Intlayer может [очищать](#удаление-неиспользуемых-полей-purging) поля словарей, которые ваш код никогда не читает, и [минифицировать](#минификация-minification-переименование-ключей-полей) оставшиеся ключи.

5. **Дублирующийся контент.** Словари с одинаковыми ключами объединяются в один словарь независимо от того, получены ли они из нескольких файлов `.content` или из локальных и удаленных ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)) источников.

## Как это работает

Intlayer использует **компонентный подход**. В отличие от глобальных JSON-файлов, ваш контент определяется рядом с вашими компонентами или внутри них. В процессе сборки Intlayer выполняет следующие действия:

1. **Анализирует** ваш код, чтобы найти вызовы `useIntlayer`.
2. **Создает** соответствующий контент словаря.
3. **Заменяет** вызов `useIntlayer` оптимизированным кодом на основе вашей конфигурации.

Это гарантирует следующее:

- Если компонент не импортируется, его контент не включается в сборку (устранение мертвого кода, Dead Code Elimination).
- Если компонент загружается лениво (lazy-loaded), его контент также загружается лениво.

## Настройка по платформам

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js требует плагин `@intlayer/swc`, поскольку Next.js использует SWC для сборки. Начиная с **v9.2.1** этот единственный пакет покрывает весь конвейер, оптимизацию (переписывание импортов), purge и минификацию.

> Этот плагин не устанавливается по умолчанию, поскольку плагины SWC всё еще находятся на стадии эксперимента для Next.js. Это может измениться в будущем.

> **Требуется Next.js 14.2.x либо 15.2.0 и новее.** Wasm-плагин загружается только в той версии Next.js, чей SWC понимает его формат, поэтому `@intlayer/swc` содержит отдельную сборку для каждого диапазона версий, а `withIntlayer` выбирает нужную. В остальных версиях (ниже 14.2, 15.0 и 15.1) плагин не регистрируется. Такие сборки всё равно завершаются успешно, просто без оптимизации бандла.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

После установки Intlayer автоматически обнаружит и использует этот плагин.

Проходы **purge и минификации** (удаление и переименование полей) не требуют ни дополнительного пакета, ни `babel.config.js`. Оберните вашу конфигурацию в `withIntlayer` и включите флаги в `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* ваша конфигурация */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // удаляет неиспользуемые поля контента из собранного JSON
    minify: true, // переименовывает ключи полей контента в короткие псевдонимы
  },
};

export default config;
```

Во время `next build` `withIntlayer` анализирует ваши исходники, переписывает скомпилированные словари и передаёт полученные таблицы переименования полей в `@intlayer/swc`, который обновляет соответствующие обращения к свойствам в вашем коде.

> Используйте асинхронный `withIntlayer`, а не `withIntlayerSync`. Синхронный вариант не запускает конвейер анализа, поэтому purge и минификация с ним не действуют.

> Purge и минификация выполняются только при `next build`, конвейер оптимизации отключён во время `next dev`.

**Более ранние версии (до 9.2.1)** требовали `@intlayer/babel` и файл `babel.config.js`, объявляющий `intlayerPurgeBabelPlugin` и `intlayerMinifyBabelPlugin`. Этот файл больше не нужен и может быть удалён.

 </Tab>
 <Tab value="vite">

### Vite

Vite использует `@intlayer/babel`, зависимость пакета `vite-intlayer`, поэтому регистрировать плагин не нужно. Переписывание импортов по умолчанию выполняется в production-сборках. Purge и minify выключены, пока вы их не включите.

Включите purge и minify, установив соответствующие флаги в `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // удаляет неиспользуемые поля контента из собранных JSON
    minify: true, // переименовывает ключи полей контента в короткие алиасы
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (и Next.js с Babel)

Установите `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Добавьте все четыре плагина в `babel.config.js` в правильном порядке:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: переносит захардкоженный контент в словари (если compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: удаляет неиспользуемые поля из .intlayer/**/*.json
    //    (считывает флаг build.purge из intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: переименовывает ключи в JSON + исходном коде
    //    (считывает флаг build.minify из intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: переписывает useIntlayer('key') → useDictionary(hash)
    //    Должен быть последним, поскольку удаляет ключ словаря.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Справочник по плагинам

Оптимизация сборки Intlayer разделена на несколько дискретных плагинов, каждый из которых имеет свою единственную ответственность. Понимание того, что делает каждый плагин, предотвращает путаницу при их настройке.

### Плагины Babel (`@intlayer/babel`)

Они используются непосредственно в `babel.config.js` для сборок на базе Webpack (Next.js с Babel, CRA, пользовательский Webpack и т.д.).

В таблице ниже они перечислены в требуемом порядке конвейера (в том же порядке, в котором они должны идти в `babel.config.js`):

| Плагин                        | Что делает                                                                                                                                           |
| :---------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: извлекает захардкоженный контент из компонентов в словари (только если задан `compiler.enabled`)                                           |
| `intlayerPurgeBabelPlugin`    | Сканирует все исходные файлы, удаляет **неиспользуемые поля контента** из скомпилированных `.intlayer/**/*.json` файлов словарей                     |
| `intlayerMinifyBabelPlugin`   | **Переименовывает ключи полей контента** в короткие буквенные алиасы (`title` → `a`) в исходном коде (в JSON-файлах их переименовывает проход purge) |
| `intlayerOptimizeBabelPlugin` | Переписывает `useIntlayer('key')` → `useDictionary(hash)` и внедряет (import) соответствующий словарь                                                |

> **Порядок плагинов имеет значение.** В вашем `babel.config.js` плагины purge и minify должны быть указаны **до** плагина optimize. Оптимизация (optimize) заменяет `useIntlayer('key')` непрозрачным вызовом `useDictionary(hash)`, стирая информацию о ключе словаря, которая нужна плагинам purge и minify для определения того, какие поля используются.

Каждый плагин Babel имеет соответствующий помощник параметров (options helper), который однократно считывает ваш `intlayer.config.ts` во время загрузки конфигурации и возвращает предварительно разрешенные (resolved) значения:

| Помощник параметров          | Используется вместе с         |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Плагины Vite (`vite-intlayer`)

Пользователям Vite **не нужно настраивать их напрямую**. Они автоматически подключаются при вызове `intlayer()` в `vite.config.ts`. Флаги `build.purge` и `build.minify` в `intlayer.config.ts` включают соответствующее поведение без какой-либо дополнительной регистрации плагинов.

| Внутренний Vite плагин | Эквивалентное поведение                                                                                      |
| :--------------------- | :----------------------------------------------------------------------------------------------------------- |
| Usage analyzer         | То же самое, что и анализ плагина `intlayerPurgeBabelPlugin`                                                 |
| Dictionary prune       | То же самое, что и запись JSON плагином `intlayerPurgeBabelPlugin`                                           |
| Dictionary minify      | То же, что проход переименования в JSON у `intlayerPurgeBabelPlugin`                                         |
| Babel transform        | То же самое, что и переименование исходного кода `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Плагин SWC (`@intlayer/swc`)

Пользователи Next.js **тоже никогда не настраивают это напрямую**. Начиная с **v9.2.1**, `withIntlayer()` в `next.config.ts` выполняет весь конвейер (purge, минификацию и переписывание импортов) опираясь только на флаги `build.purge` и `build.minify`.

Работа разделена на две части, поскольку Wasm-плагин SWC преобразует по одному файлу за раз и не имеет доступа к файловой системе:

| Проход                                                | Где выполняется               | Что делает                                                                                                   |
| :---------------------------------------------------- | :---------------------------- | :----------------------------------------------------------------------------------------------------------- |
| Анализ использования + purge/минификация JSON         | Node, внутри `withIntlayer()` | Читает каждый исходный файл компонента, переписывает `.intlayer/**/*.json`, формирует таблицы переименования |
| Переписывание исходного кода (`content.title` → `.a`) | `@intlayer/swc` (Wasm)        | Применяет таблицы переименования к соответствующим обращениям к свойствам в вашем коде                       |
| Переписывание импортов (`useIntlayer` → dict)         | `@intlayer/swc` (Wasm)        | То же, что `intlayerOptimizeBabelPlugin`                                                                     |

Определение того, _какие_ поля не используются и _какой_ псевдоним получит каждое из них, требует состояния между файлами и файлового ввода-вывода, поэтому эта половина выполняется в Node; плагин SWC получает лишь готовые таблицы.

## Конфигурация

Вы можете управлять тем, как Intlayer оптимизирует вашу сборку, через свойство `build` в вашем `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.RUSSIAN],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Заменяет вызовы useIntlayer() на прямые импорты словарей во время сборки.
    // undefined = auto (активно в продакшене), true = всегда, false = никогда.
    optimize: undefined,

    // Переименовывает ключи полей контента в скомпилированных словарях в короткие
    // буквенные алиасы (например, title → a). Уменьшает размер JSON; требует optimize.
    minify: true,

    // Удаляет поля контента, к которым никогда не происходит обращение в исходном коде.
    // Требует optimize.
    purge: true,
  },
};

export default config;
```

> Во многих случаях рекомендуется оставлять значение по умолчанию (`undefined`) для параметра `optimize`.

> См. справочник конфигурации со всеми опциями: [Конфигурация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

- [Конфигурация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

### Параметры сборки (Build Options)

| Свойство       | Тип                   | По умолчанию | Описание                                                                                                                                                                                            |
| :------------- | :-------------------- | :----------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined`  | Включает фазу перезаписи импортов. `undefined` = активно только для продакшен-сборок. `false` также отключает purge и minify.                                                                       |
| **`minify`**   | `boolean`             | `false`      | Переименовывает ключи полей контента в скомпилированных JSON-файлах в короткие буквенные алиасы. Также перезаписывает соответствующие обращения в исходном коде. Не работает при `optimize: false`. |
| **`purge`**    | `boolean`             | `false`      | Удаляет поля контента из скомпилированных JSON-файлов, к которым не происходит статического обращения в коде. Не работает при `optimize: false`.                                                    |

### Минификация (Minification), переименование ключей полей

Параметр `build.minify` **не** занимается минификацией вашего JavaScript-бандла, с этой задачей должен справляться ваш сборщик. Вместо этого он уменьшает размер JSON-файлов скомпилированных словарей, заменяя каждый заданный пользователем ключ на короткий буквенный алиас:

```
// Перед минификацией
{ "title": "Привет", "subtitle": "Мир" }

// После минификации
{ "a": "Привет", "b": "Мир" }
```

Аналогичное переименование применяется ко всем обращениям к свойствам в вашем исходном коде, поэтому `content.title` в скомпилированном выходе превратится в `content.a`. Поведение приложения во время выполнения остается абсолютно идентичным.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> Минификация пропускается, если `optimize` установлен в `false`. Когда `editor.enabled` имеет значение `true`, она по-прежнему выполняется, но без этапа переименования полей, визуальный редактор разрешает правки через `keyPath`, поэтому исходные имена полей должны сохраняться.

> В Next.js минификация также пропускается, когда `@intlayer/swc` не установлен или не может быть загружен (Next.js < 14.2, 15.0, 15.1). Плагин это та половина, которая переписывает обращения в исходном коде, поэтому переименование словарей без него оставило бы ваш код читающим имена полей, которых больше нет.

> Минификация также пропускается для словарей, загружаемых через `importMode: 'fetch'`, поскольку их JSON выдается удаленным API с оригинальными именами полей, изменение ключей на клиентской стороне нарушит контракт сервер/клиент.

### Удаление неиспользуемых полей (Purging)

Параметр `build.purge` анализирует, к каким полям контента фактически обращается ваш исходный код, и удаляет все остальные поля из скомпилированных JSON-файлов.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Пример:** словарь с пятью полями, из которых в коде используются только два:

```
// До очистки (purge)
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// После очистки (в коде используются только title и subtitle)
{ "title": "…", "subtitle": "…" }
```

> Очистка пропускается, если `optimize` установлен в `false`. Она остаётся активной, когда `editor.enabled` имеет значение `true`, очищенное поле не читается ни одним компонентом, поэтому редактор никогда его не отображает. В Next.js она также пропускается, если `@intlayer/swc` недоступен. Callers compat-адаптеров её не отключают.

> Очистка также отменяется из соображений надежности, когда исходный файл не удается разобрать (парсинг), или если результат работы `useIntlayer` присваивается переменной и передается способами, которые статический анализатор не может проконтролировать (например, spreading объекта, передача через prop без деструктуризации). В этих случаях сохраняется весь словарь целиком.

### Режим импорта (Import Mode)

При нескольких страницах и локалях JSON может занимать большую часть бандла. Опция `importMode` управляет загрузкой словарей.

### Глобальное определение

Режим импорта можно определить глобально в вашем файле `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Значение по умолчанию, 'static'
  },
};

export default config;
```

### Определение на уровне словаря

Вы можете переопределить режим импорта для отдельных словарей в их файлах `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Переопределяем глобальный режим импорта
  content: {
    // ...
  },
};

export default appContent;
```

| Опция            | Тип                                | По умолчанию | Описание                                                              |
| :--------------- | :--------------------------------- | :----------- | :-------------------------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'`   | Определяет, каким образом загружаются словари (подробности см. ниже). |

`importMode` задаёт, как контент словаря попадает в компонент. Укажите его глобально в `dictionary` в `intlayer.config.ts` или для отдельного словаря в его файле `.content`.

### 1. Статический режим (Static Mode - `default`)

В статическом режиме Intlayer заменяет `useIntlayer` на `useDictionary` и внедряет словарь непосредственно в пакет (bundle) JavaScript.

- **Плюсы:** Мгновенный рендеринг (синхронный), ноль дополнительных сетевых запросов во время гидратации (hydration).
- **Минусы:** Сборка включает переводы для **всех** доступных языков, если они определены для данного компонента.
- **Подходит для:** Одностраничных приложений (SPA).

**Пример измененного кода:**

```tsx
// Ваш код
const content = useIntlayer("my-key");

// Оптимизированный код после преобразования (Static)
// Это только иллюстрация, реальный код будет другим по соображениям оптимизации
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      ru: "Мой заголовок",
    },
  },
});
```

### 2. Динамический режим (Dynamic Mode)

В динамическом режиме Intlayer заменяет `useIntlayer` на `useDictionaryDynamic`. Он использует `import()` (подобно механизму Suspense), чтобы применять ленивую загрузку конкретно JSON для текущей локали.

- **Плюсы:** **Tree shaking на уровне локали (языка).** Пользователь, просматривающий английскую версию, загрузит _только_ английский словарь. Русский словарь никогда не будет загружен.
- **Минусы:** один сетевой запрос на словарь во время гидратации (Vite группирует их по секциям страницы).
- **Подходит для:** Крупных текстовых блоков, статей или приложений с поддержкой большого числа языков, где размер сборки имеет критическое значение.

**Пример измененного кода:**

```tsx
// Ваш код
const content = useIntlayer("my-key");

// Иллюстрация оптимизированного кода (Dynamic)
// Это только иллюстрация, реальный код будет отличаться
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    ru: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/ru.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> В production-сборках Intlayer начинает эти загрузки заранее и ждёт их завершения перед показом страницы. Поэтому динамический режим работает без заглушки загрузки. Исключения: Next.js 14 и Next.js 15 с Turbopack. См. [Оптимизация загрузки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/load_optimization.md).

> Если вы используете `importMode: 'dynamic'` и у вас есть 100 компонентов на одной странице, каждый из которых вызывает `useIntlayer`, браузер предпримет 100 отдельных попыток получения файлов. Чтобы избежать этого «водопада» запросов, группируйте контент в меньшем количестве файлов `.content` (например, один словарь на раздел страницы), а не создавайте их по одному на каждый атомарный компонент. Вы также можете использовать несколько файлов `.content` с одним и тем же ключом: Intlayer объединит их в один единый словарь.

### 3. Режим Fetch

Данный режим работает аналогично динамическому режиму, но в первую очередь пытается получить словари из API синхронизации Intlayer Live Content. Если вызов API не удается или контент не помечен для работы в реальном времени, происходит откат (fallback) к динамическому импорту.

**Пример измененного кода:**

```tsx
// Ваш код
const content = useIntlayer("my-key");

// Иллюстрация оптимизированного кода (Fetch)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    ru: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/ru"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Подробнее смотрите в документации к Studio: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

> Режим fetch не очищает и не переименовывает JSON, который отдаёт удалённый API: в нём остаются исходные имена полей.

### Чтение контента вне компонентов

Чтобы оптимизировать контент, загружаемый клиентскими функциями, замените `getIntlayer("my-key", locale)` на async-вызов `await getIntlayer("my-key", locale)`. В режимах `dynamic` и `fetch` тогда загружается только нужный контент.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/intlayer/getIntlayer.md#ожидание-контента-через-await)

## Итог: Статический vs Динамический

| Характеристика              | Статический режим (Static Mode)            | Динамический режим (Dynamic Mode)      |
| :-------------------------- | :----------------------------------------- | :------------------------------------- |
| **Размер сборки (JS)**      | Больше (включает все языки для компонента) | Минимальный (только код, без контента) |
| **Первоначальная загрузка** | Мгновенная (контент в бандле)              | Небольшая задержка (загрузка JSON)     |
| **Сетевые запросы**         | 0 дополнительных запросов                  | 1 запрос на каждый ключ словаря        |
| **Tree Shaking**            | На уровне компонентов                      | На уровне компонентов и локалей        |
| **Лучший сценарий**         | UI-компоненты, небольшие приложения        | Крупный текст, многоязычность          |

## Анализ вашей сборки

Анализатор бандла строит treemap скомпилированного кода. Он показывает, какие JSON-файлы тяжёлые, какие библиотеки занимают больше всего места и где разделить код.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite использует Rollup «под капотом». Плагин `rollup-plugin-visualizer` генерирует интерактивный HTML-файл, отображающий размер каждого модуля в вашем графе.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Автоматически открывать отчет в браузере
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

Для проектов, использующих App Router и Turbopack, Next.js предоставляет встроенный экспериментальный анализатор, который не требует установки дополнительных зависимостей.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Если вы собираете Next.js с Webpack, используйте официальный анализатор бандла, который включается переменной окружения во время сборки.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Ваш конфиг Next.js
});
```

**Использование:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Стандартный Webpack

Для Create React App (ejected), Angular или пользовательских конфигураций Webpack используйте стандартный плагин `webpack-bundle-analyzer`.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Часто задаваемые вопросы

<FAQ>

<Question title="Как сделать tree-shaking JSON-файлов переводов?">

Бандлер не может отбросить неиспользуемые ключи из JSON-файла, который читается по строковым ключам. Intlayer работает во время сборки: каждый вызов `useIntlayer('key')` он заменяет импортом только этого словаря, поэтому неимпортируемые компоненты не тянут за собой контент. Задайте `build.purge: true`, чтобы удалять и неиспользуемые поля, и `dictionary.importMode: 'dynamic'`, чтобы загружать по одной локали.

</Question>

<Question title="Почему неиспользуемые поля переводов остаются в бандле после включения purge?">

Убедитесь, что смотрите на production-сборку и что `build.optimize` не равно `false`. В Next.js установите `@intlayer/swc` и используйте `withIntlayer`, а не `withIntlayerSync`. Purge также сохраняет словарь целиком, когда исходный файл не удаётся разобрать или когда результат `useIntlayer` передаётся так, что статический анализ не может это отследить, например разворачивается в объект.

</Question>

<Question title="Как проверить, не отдаёт ли бандл лишние переводы?">

Соберите проект для production и откройте анализатор бандла: `rollup-plugin-visualizer` для Vite, `next experimental-analyze` для Turbopack или `@next/bundle-analyzer` и `webpack-bundle-analyzer` для Webpack. Затем поищите в чанках, загружаемых одной страницей, предложение с другой страницы и перевод на другой язык. Если найдётся хоть что-то из этого, контент утекает.

</Question>

</FAQ>

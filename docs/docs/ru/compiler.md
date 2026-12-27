---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Intlayer Compiler | Автоматизированное извлечение контента для i18n
description: "Автоматически извлекайте контент из компонентов с компилятором Intlayer для более быстрой i18n в Vite, Next.js и других."
keywords:
  - Intlayer
  - Compiler
  - Интернационализация
  - i18n
  - Автоматизация
  - Извлечение
  - Скорость
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Выбор места для извлечённого контента с помощью правил контента. `compiler.output`, `compiler.noMetadata` и `compiler.dictionaryKeyPrefix` заменены. Извлечение работает без пути вывода, а также в файлы сообщений next-intl, i18next, vue-i18n, react-intl или Lingui. Извлечение шаблонов Angular и Pug-шаблонов Vue, `translate="no"` пропускается, разбор файлов Flow, добавлена команда `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Исправлена подсказка по настройке компилятора через `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extract `description` by default, add `extractAttributes`, `extractComponentProps` and `cache`, document module-scope strings after a locale switch"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Обновление опций компилятора, добавление поддержки FilePathPattern"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Обновление опций компилятора"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Выпуск Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Автоматизированное извлечение контента для i18n

<iframe title="Всё об i18n: полное руководство по интернационализации веба" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Что такое Intlayer Compiler?

**Intlayer Compiler** автоматизирует интернационализацию (i18n). Он сканирует исходный код (JSX, TSX, JS, TS, Vue, Svelte, Astro, а также шаблоны Angular через `intlayer extract`), извлекает контент и генерирует файлы словарей. Контент остаётся рядом с компонентами, а Intlayer поддерживает словари синхронизированными.

![Intlayer Compiler превращает текст из Home.tsx в файл home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Почему стоит использовать Intlayer Compiler?

- **Автоматизация**: устраняет необходимость вручную копировать и вставлять контент в словари.
- **Скорость**: оптимизированное извлечение контента обеспечивает быструю сборку.
- **Опыт разработчика**: храните объявления контента прямо там, где они используются, что улучшает поддерживаемость.
- **Живые обновления**: подключается к Hot Module Replacement (HMR), поэтому изменённый компонент извлекается заново прямо во время разработки.

См. блог-пост [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md) для более глубокого сравнения.

- [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)

## Почему не использовать Intlayer Compiler?

Компилятор работает из коробки, но у него есть компромиссы:

- **Эвристическая неоднозначность**: компилятору приходится угадывать, что является видимым пользователю контентом, а что логикой приложения (`className="active"`, коды статусов, ID продуктов). В сложной кодовой базе ждите ложных срабатываний или пропущенных строк, которые исправляются аннотациями и исключениями.
- **Только статическое извлечение**: извлечение опирается на статический анализ. Строки, которые существуют только во время выполнения (коды ошибок API, поля CMS и т. д.), нельзя ни обнаружить, ни перевести, поэтому для них всё равно нужна runtime-стратегия i18n.

Для более глубокого архитектурного сравнения см. блог-пост [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md).

- [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)

Чтобы автоматизировать i18n и сохранить полный контроль над контентом, можно вместо этого запускать команду `intlayer extract` (см. [документацию CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)) или команду `Intlayer: extract content to Dictionary` расширения Intlayer для VS Code (см. [документацию расширения VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)).

- [документацию CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)
- [документацию расширения VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)

## Использование

> Быстрее всего подключить компилятор командой `npx intlayer init --interactive`: когда она спросит, как вы объявляете контент, выберите структуру, и она запишет соответствующее правило контента. См. [справку по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md). В Next.js и Vite компилятор включается, как только задан `compiler.enabled`. Без правил извлечённый контент записывается в `./{{fileName}}.content.ts` рядом с каждым компонентом.

<Tabs>
 <Tab value='vite'>

### Vite

В приложениях на Vite (React, Vue, Svelte и т. д.) компилятор входит в плагин `intlayer()` из `vite-intlayer`. Отдельный плагин регистрировать не нужно.

#### Установка

```bash
npm install vite-intlayer
```

#### Конфигурация

Плагин `intlayer()` уже включает компилятор. Он активируется, как только в `intlayer.config.ts` задан `compiler.enabled` (см. [Пользовательская конфигурация](#пользовательская-конфигурация) ниже):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Самостоятельный плагин `intlayerCompiler()` по-прежнему экспортируется для расширенных настроек. Его регистрация вместе с `intlayer()` безопасна, компилятор дедублирует себя и запускается только один раз.

Полное руководство: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)

#### Поддержка фреймворков

Плагин Vite автоматически обнаруживает и обрабатывает различные типы файлов:

- **React / JSX / TSX**: Обрабатывается нативно.

- **Vue**: Обрабатывается `@intlayer/vue-compiler`, входящим в `vue-intlayer`.

- **Svelte**: Обрабатывается `@intlayer/svelte-compiler`, входящим в `svelte-intlayer`.

- **Vue с Pug** (`<template lang="pug">`): читается через пакет `pug`, который ваш проект уже устанавливает для его компиляции.

Дополнительные пакеты не нужны: оба экстрактора поставляются вместе с уже установленным пакетом фреймворка.

 </Tab>
 <Tab value='nextjs'>

### Next.js

В Next.js компилятор работает как loader бандлера, `next-intlayer/extractor-loader`. `withIntlayer` регистрирует его **и** для Turbopack, и для webpack, поэтому писать `babel.config.js` не нужно.

#### Установка

```bash
npm install @intlayer/babel
```

#### Конфигурация

Установите `@intlayer/babel` и оберните `next.config.ts` в `withIntlayer`, который затем зарегистрирует loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader обрабатывает файлы `.tsx`, `.jsx` и `.js` (с Turbopack до Next.js 16 только `.tsx` и `.jsx`), но не `.ts`. Он запускается до `next-swc-loader` и поэтому читает ваш исходный JSX. По мере компиляции каждого файла его контент извлекается в файлы `.content` и собирается в `.intlayer`.

</Tab>

 <Tab value="Babel">

### Babel

Для Next.js или других приложений на основе Webpack с использованием Babel вы можете настроить компилятор с помощью плагина `@intlayer/babel`.

#### Установка

```bash
npm install @intlayer/babel
```

#### Конфигурация

Обновите ваш файл `babel.config.js` (или `babel.config.json`), чтобы включить плагин извлечения. Мы предоставляем вспомогательную функцию `getExtractPluginOptions` для автоматической загрузки вашей конфигурации Intlayer.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Извлечение контента из компонентов в словари
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Оптимизация импорта путем замены useIntlayer на прямой импорт словарей
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Затем контент ваших компонентов извлекается в словари во время сборки.

 </Tab>
</Tabs>

### Пользовательская конфигурация

Чтобы настроить поведение компилятора, измените файл `intlayer.config.ts` в корне проекта. Куда попадает контент каждого компонента, его ключ словаря и целевой формат задаются [правилами контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md). Запустите `npx intlayer config explain <component>`, чтобы увидеть правило, применённое к компоненту.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Куда записывается извлечённый контент: побеждает самый точный glob `code`.
   * Без правила: `./{{fileName}}.content.ts` рядом с каждым компонентом.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Страницы попадают в файлы сообщений next-intl, один ключ на компонент
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Указывает, должен ли компилятор быть включен.
     * Установите значение 'build-only', чтобы пропустить компилятор во время разработки и ускорить запуск.
     */
    enabled: true,

    /**
     * Указывает, должны ли компоненты сохраняться после трансформации.
     * Таким образом, компилятор можно запустить только один раз для трансформации приложения, а затем удалить.
     */
    saveComponents: false,

    /**
     * Атрибуты, извлекаемые на каждом элементе, в дополнение к встроенным
     * `title`, `description`, `placeholder`, `alt`, `aria-label` и `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Также извлекать строковые пропсы компонентов, похожие на обычный текст
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Повторно использовать извлечение неизменённых компонентов между сборками.
     */
    cache: true,
  },
};

export default config;
```

### Справочник по конфигурации компилятора

Задайте эти параметры в блоке `compiler` файла `intlayer.config.ts`:

- **enabled**:
  - _Тип_: `boolean | 'build-only'`
  - _По умолчанию_: `false`
  - _Описание_: Указывает, должен ли компилятор быть включен.

- **saveComponents**:
  - _Тип_: `boolean`
  - _По умолчанию_: `false`
  - _Описание_: Указывает, должны ли компоненты сохраняться после трансформации.
    - Если `true`, компилятор переписывает файл компонента на диске. Изменение постоянно, поэтому после этого компилятор можно удалить.
    - Если `false`, он внедряет вызов `useIntlayer()` только в результат сборки, в памяти. Исходные файлы остаются нетронутыми.

- **extractAttributes**:
  - _Тип_: `string[]`
  - _По умолчанию_: `undefined`
  - _Описание_: атрибуты, извлекаемые из каждого элемента, в дополнение к встроенным `title`, `description`, `placeholder`, `alt`, `aria-label` и `label`. Действует для компонентов React, Vue, Svelte и Angular.
  - _Пример_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Тип_: `boolean`
  - _По умолчанию_: `false`
  - _Описание_: Также извлекает строковые пропсы компонентов, похожие на обычный текст, например `<SettingsRow hint="Shown in the sidebar" />`.
  - _Примечание_: Применяется только к элементам с заглавной буквы (`SettingsRow`, `Menu.Item`) и к значениям из двух и более слов. Пропсы идентификаторов и стилей никогда не извлекаются: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Тип_: `boolean`
  - _По умолчанию_: `true`
  - _Описание_: повторно использует извлечение компонента, если его исходный код, конфигурация компилятора и объявление контента не менялись с прошлой сборки. Результаты хранятся в `.intlayer/cache/compiler`.
  - _Примечание_: Изменение компонента или файла контента, в который он был извлечён, приводит к повторному извлечению только этого компонента. Установите `false`, чтобы извлекать все компоненты при каждой сборке.

### Извлекаемые атрибуты

В шаблонах JSX, Vue, Svelte и Angular компилятор извлекает строковое значение этих атрибутов у каждого элемента: `title`, `description`, `placeholder`, `alt`, `aria-label` и `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Добавьте другие атрибуты через `compiler.extractAttributes` или позвольте компилятору выбирать пропсы ваших компонентов, похожие на обычный текст, с помощью `compiler.extractComponentProps`. Чтобы исключить отдельное значение из словаря, отметьте его директивой `intlayer-ignore-next-line` (см. ниже).

### Строки, объявленные на уровне модуля

Строки, объявленные вне компонента (константа, массив конфигурации), читаются один раз, при загрузке модуля. Поэтому компилятор читает их словарь при каждом обращении, и они следуют за сменой locale:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Скомпилировано в:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Свойства объектов превращаются в геттеры, а функции читают словарь при вызове. Значение, вычисленное один раз на уровне модуля (`const LABEL = "Theme"` или строка внутри массива), сохраняет locale того момента, и сборка перечисляет его в предупреждении. Перенесите его в компонент, функцию или свойство объекта, чтобы оно следовало за locale.

### Исключение строк из извлечения

Компилятор извлекает каждую строку, похожую на текст для пользователя, даже отдельные слова (`Save`, `Settings`, `Counter`). Он не отличает подпись от имени собственного или названия бренда, поэтому помечайте их директивой в комментарии:

- `intlayer-ignore-next-line`: пропускает строки следующей строки кода. Если поставить её над элементом JSX, Vue или Svelte, она также пропускает текст и атрибуты элемента.
- `intlayer-ignore-line`: пропускает строки своей собственной строки кода.
- `intlayer-ignore-file`: пропускает весь файл. Разместите её в начале файла.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

В шаблонах Vue, Svelte и Angular используйте HTML-комментарий: `<!-- intlayer-ignore-next-line -->`. В шаблоне Pug используйте `//- intlayer-ignore-next-line`.

[Расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md) само пишет эти комментарии: в файлах React, Vue, Svelte и Angular каждая строка с захардкоженным текстом заканчивается `Extract · Ignore` (`Ignore` появляется, когда компилятор включён).

- [расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)

Элемент с `translate="no"` сохраняет текст и атрибуты как есть, в шаблонах JSX, Vue, Svelte и Angular:

```html
<span translate="no">Intlayer</span>
```

Правило ESLint `intlayer/no-raw-text` читает те же директивы, поэтому пропущенные строки тоже не помечаются.

### Заполнить недостающие переводы

С помощью CLI найдите недостающие переводы и заполните их:

```bash packageManager="npm"
npx intlayer test         # Проверить наличие недостающих переводов
```

```bash packageManager="yarn"
yarn intlayer test         # Проверить наличие недостающих переводов
```

```bash packageManager="pnpm"
pnpm intlayer test         # Проверить наличие недостающих переводов
```

```bash packageManager="bun"
bun x intlayer test         # Проверить наличие недостающих переводов
```

```bash packageManager="npm"
npx intlayer fill         # Заполнить недостающие переводы
```

```bash packageManager="yarn"
yarn intlayer fill         # Заполнить недостающие переводы
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Заполнить недостающие переводы
```

```bash packageManager="bun"
bun x intlayer fill         # Заполнить недостающие переводы
```

### Извлечение

Чтобы извлечь контент из кода, выполните:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

В проекте Angular `intlayer extract` переписывает каждый компонент вместе с шаблоном, встроенным (`template`) или в файле `templateUrl`. Класс читает контент через signal-поле, `content = useIntlayer('key')`: `content().title` в шаблоне, `this.content().title.value` в методах. Текстовое поле становится геттером, чтобы следовать за locale; поле, которому код присваивает значение, сохраняет locale, с которой оно было создано.

### Проверка в CI

`intlayer extract --check` извлекает все компоненты в памяти и ничего не записывает. Команда завершается с кодом 1, если текст отсутствует в своём словаре (извлечение при сборке) или в компоненте остался текст для извлечения (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Для получения более подробной информации обратитесь к [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)

- [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Как автоматически извлечь захардкоженные строки в файлы переводов?">

Выполните `npx intlayer extract`, чтобы один раз перенести текст компонентов в файлы контента. Чтобы делать это при каждой сборке, задайте `compiler.enabled: true` в `intlayer.config.ts`: в Vite извлечением тогда занимается плагин `intlayer()`, а в Next.js `withIntlayer`, если установлен `@intlayer/babel`. По умолчанию каждый компонент получает рядом файл `.content.ts`.

</Question>

<Question title="Почему часть захардкоженного текста не извлекается Intlayer Compiler?">

Извлечение опирается на статический анализ, поэтому текст, существующий только в runtime, например сообщение об ошибке от API, найти нельзя. Для нестандартного атрибута нужен `compiler.extractAttributes`, а для текста, передаваемого как проп компонента, может понадобиться `compiler.extractComponentProps`. Проверьте также наличие `translate="no"` или комментария `intlayer-ignore`. В Next.js loader не обрабатывает файлы `.ts`.

</Question>

<Question title="Переводит ли Intlayer Compiler мой контент?">

Извлечение и перевод - два разных шага. Компилятор переносит текст в словари на том языке, на котором вы его написали. Чтобы добавить остальные локали, выполните `npx intlayer test` для списка недостающих переводов, а затем [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md), чтобы перевести их с помощью ИИ. Проверяйте сгенерированные переводы как любое другое изменение кода.

</Question>

<Question title="Может ли Intlayer Compiler писать в JSON-файлы next-intl или i18next?">

Да. Content rule с `format` отправляет извлечённый текст в файлы сообщений next-intl, i18next, vue-i18n, react-intl или Lingui вместо файлов `.content.ts`. Компоненты отбираются glob-шаблоном `code`, так что для части приложения можно сохранить текущую структуру файлов. См. [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md).

</Question>

</FAQ>

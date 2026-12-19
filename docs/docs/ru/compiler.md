---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: 'Извлечение шаблонов Angular и Pug-шаблонов Vue, `translate="no"` пропускается, разбор файлов Flow, добавлена команда `intlayer extract --check`'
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

**Intlayer Compiler** - это мощный инструмент, разработанный для автоматизации процесса интернационализации (i18n) в ваших приложениях. Он сканирует ваш исходный код (JSX, TSX, Vue, Svelte) на предмет объявлений контента, извлекает их и автоматически генерирует необходимые файлы словарей. Это позволяет вам хранить контент вместе с компонентами, в то время как Intlayer управляет и синхронизирует ваши словари.

## Почему стоит использовать Intlayer Compiler?

- **Автоматизация**: Исключает необходимость ручного копирования содержимого в словари.

- **Speed**: Оптимизированное извлечение контента, обеспечивающее быстроту вашего процесса сборки.

- **Developer Experience**: Храните объявления контента в том месте, где они используются, улучшая поддерживаемость.

- **Автоматизация**: устраняет необходимость вручную копировать и вставлять контент в словари.
- **Скорость**: оптимизированное извлечение контента обеспечивает быструю сборку.
- **Опыт разработчика**: храните объявления контента прямо там, где они используются, что улучшает поддерживаемость.
- **Живые обновления**: поддержка Hot Module Replacement (HMR) для мгновенной обратной связи во время разработки.

См. блог-пост [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md) для более глубокого сравнения.

- [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)

## Почему не использовать Intlayer Compiler?

Хотя компилятор предлагает отличный опыт "работает из коробки", он также вводит некоторые компромиссы, о которых вы должны знать:

- **Эвристическая неоднозначность**: Компилятор должен угадывать, что является пользовательским контентом, а что - логикой приложения (например, `className="active"`, коды состояния, ID продуктов). В сложных кодовых базах это может привести к ложным срабатываниям или пропущенным строкам, которые требуют ручных аннотаций и исключений.
- **Только статическое извлечение**: Извлечение на основе компилятора полагается на статический анализ. Строки, которые существуют только во время выполнения (коды ошибок API, поля CMS и т.д.), не могут быть обнаружены или переведены компилятором в одиночку, поэтому вам все еще нужна дополнительная стратегия i18n времени выполнения.

- **Извлечение только статических элементов**: Извлечение на основе компилятора полагается на статический анализ. Строки, которые существуют только во время выполнения (коды ошибок API, поля CMS и т. д.), не могут быть обнаружены или переведены самим компилятором, поэтому вам все еще нужна дополнительная стратегия i18n во время выполнения.

Для более глубокого архитектурного сравнения см. блог-пост [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md).

- [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)

В качестве альтернативы, для автоматизации процесса i18n при сохранении полного контроля над контентом, Intlayer также предоставляет команду автоматического извлечения `intlayer extract` (см. [документацию CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)) или команду `Intlayer: extract content to Dictionary` из расширения Intlayer VS Code (см. [документацию расширения VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)).

- [документацию CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)
- [документацию расширения VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)

## Использование

> Быстрее всего подключить компилятор через `npx intlayer init --interactive`: когда команда спросит, как вы объявляете контент, выберите вариант с файлами `.content` (мультиязычный или по локалям), и она сама задаст `compiler.output`. См. [справку по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md). В Next.js и Vite компилятор включается автоматически, как только задан `compiler.enabled` и настроен путь `compiler.output`.

<Tabs>
 <Tab value='vite'>

### Vite

Для приложений на базе Vite (React, Vue, Svelte и др.) самый простой способ использовать компилятор - через плагин `vite-intlayer`.

#### Установка

```bash
npm install vite-intlayer
```

#### Конфигурация

Обновите ваш `vite.config.ts`, чтобы включить плагин `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Самостоятельный плагин `intlayerCompiler()` по-прежнему экспортируется для расширенных настроек. Его регистрация вместе с `intlayer()` безопасна, компилятор дедублирует себя и запускается только один раз.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)

#### Поддержка фреймворков

Плагин Vite автоматически обнаруживает и обрабатывает различные типы файлов:

- **React / JSX / TSX**: Обрабатывается нативно.

- **Vue**: Обрабатывается `vue-intlayer/compiler`, входящим в `vue-intlayer`.

- **Svelte**: Обрабатывается `svelte-intlayer/compiler`, входящим в `svelte-intlayer`.

- **Vue с Pug** (`<template lang="pug">`): читается через пакет `pug`, который ваш проект уже устанавливает для его компиляции.

Дополнительные пакеты не нужны: экстракторы для Vue и Svelte входят в `vue-intlayer` и `svelte-intlayer`, которые уже установлены в вашем проекте.

 </Tab>
 <Tab value='nextjs'>

### Next.js

В Next.js компилятор работает как загрузчик бандлера, `next-intlayer/extractor-loader`. `withIntlayer` регистрирует его для вас **как** в Turbopack, так и в webpack, писать `babel.config.js` не требуется.

#### Установка

```bash
npm install @intlayer/babel
```

#### Конфигурация

Ничего настраивать не нужно. Пока ваш `next.config.ts` проходит через `withIntlayer`, установки `@intlayer/babel` достаточно для регистрации загрузчика:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Загрузчик выполняется для файлов `.tsx` и `.jsx` перед `next-swc-loader`, поэтому он читает ваш исходный JSX. Содержимое, объявленное в компонентах, извлекается в файлы `.content` и собирается в `.intlayer` по мере компиляции файла.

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

Эта конфигурация гарантирует, что контент, объявленный в ваших компонентах, автоматически извлекается и используется для генерации словарей во время процесса сборки.

 </Tab>
</Tabs>

### Пользовательская конфигурация

Чтобы настроить поведение компилятора, вы можете обновить файл `intlayer.config.ts` в корне вашего проекта.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Указывает, должен ли компилятор быть включен.
     * Установите значение 'build-only', чтобы пропустить компилятор во время разработки и ускорить запуск.
     */
    enabled: true,

    /**
     * Определяет путь к выходным файлам. Заменяет `outputDir`.
     *
     * - Пути, начинающиеся с `./`, разрешаются относительно каталога компонента.
     * - Пути, начинающиеся с `/`, разрешаются относительно корня проекта (`baseDir`).
     *
     * - Включение переменной `{{locale}}` в путь позволит создавать словари, разделенные по языкам.
     *
     * Примеры:
     * ```ts
     * {
     *   // Создавать многоязычные файлы .content.ts рядом с компонентом
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Эквивалентное использование строки шаблона
     * }
     * ```
     *
     * ```ts
     * {
     *   // Создавать централизованные JSON-файлы по языкам в корне проекта
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Эквивалентное использование строки шаблона
     * }
     * ```
     *
     * Список переменных:
     *   - `fileName`: Имя файла.
     *   - `key`: Ключ контента.
     *   - `locale`: Язык контента.
     *   - `extension`: Расширение файла.
     *   - `componentFileName`: Имя файла компонента.
     *   - `componentExtension`: Расширение файла компонента.
     *   - `format`: Формат словаря.
     *   - `componentFormat`: Формат словаря компонента.
     *   - `componentDirPath`: Путь к каталогу компонента.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Указывает, должны ли компоненты сохраняться после трансформации.
     * Таким образом, компилятор можно запустить только один раз для трансформации приложения, а затем удалить.
     */
    saveComponents: false,

    /**
     * Вставить только контент в сгенерированный файл. Полезно для JSON-вывода i18next или ICU MessageFormat для каждого языка.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Префикс ключа словаря
     */
    dictionaryKeyPrefix: "", // Добавьте необязательный префикс для извлеченных ключей словаря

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
````

### Справочник по конфигурации компилятора

Следующие свойства могут быть настроены в блоке `compiler` вашего файла `intlayer.config.ts`:

- **enabled**:
  - _Тип_: `boolean | 'build-only'`
  - _По умолчанию_: `true`
  - _Описание_: Указывает, должен ли компилятор быть включен.

- **dictionaryKeyPrefix**:
  - _Тип_: `string`
  - _По умолчанию_: `''`
  - _Описание_: Префикс для извлеченных ключей словаря.

- **transformPattern**:
  - _Тип_: `string | string[]`
  - _По умолчанию_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Описание_: (Устарело: вместо этого используйте `build.traversePattern`) Шаблоны для обхода кода для оптимизации.

- **excludePattern**:
  - _Тип_: `string | string[]`
  - _По умолчанию_: `['**/node_modules/**']`
  - _Описание_: (Устарело: вместо этого используйте `build.traversePattern`) Шаблоны для исключения из оптимизации.

- **output**:
  - _Тип_: `FilePathPattern`
  - _По умолчанию_: `({ key }) => 'compiler/${key}.content.json'`
  - _Описание_: Определяет путь к выходным файлам. Заменяет `outputDir`. Поддерживает динамические переменные, такие как `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}`, и `{{componentFormat}}`. Может быть задано как строка в формате `'my/{{var}}/path'` или как функция.
  - _Примечание_: Пути `./**/*` разрешаются относительно компонента. Пути `/**/*` разрешаются относительно `baseDir` Intlayer.
  - _Примечание_: Если язык определен в пути, словари будут генерироваться для каждого языка.
  - _Пример_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Тип_: `boolean`
  - _По умолчанию_: `false`
  - _Описание_: Указывает, должны ли метаданные сохраняться в файле. Если true, компилятор не будет сохранять метаданные словарей (ключ, оболочка содержимого). Полезно для вывода JSON i18next или ICU MessageFormat для каждой локали.
  - _Примечание_: Полезно при использовании с плагином `loadJSON`.
  - _Пример_:
    Если `true`:
    ```json
    {
      "key": "value"
    }
    ```
    Если `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _Тип_: `boolean`
  - _По умолчанию_: `false`
  - _Описание_: Указывает, должны ли компоненты сохраняться после трансформации.

- **extractAttributes**:
  - _Тип_: `string[]`
  - _По умолчанию_: `undefined`
  - _Описание_: Атрибуты, извлекаемые на каждом элементе, в дополнение к встроенным `title`, `description`, `placeholder`, `alt`, `aria-label` и `label`. Применяется к компонентам React, Vue и Svelte.
  - _Пример_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Тип_: `boolean`
  - _По умолчанию_: `false`
  - _Описание_: Также извлекает строковые пропсы компонентов, похожие на обычный текст, например `<SettingsRow hint="Shown in the sidebar" />`.
  - _Примечание_: Применяется только к элементам с заглавной буквы (`SettingsRow`, `Menu.Item`) и к значениям из двух и более слов. Пропсы идентификаторов и стилей никогда не извлекаются: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Тип_: `boolean`
  - _По умолчанию_: `true`
  - _Описание_: Повторно использует результат извлечения компонента, если с последней сборки не изменились ни его исходный код, ни конфигурация компилятора, ни его декларация контента, поэтому повторная сборка не извлекает те же компоненты заново. Результаты хранятся в `.intlayer/cache/compiler`.
  - _Примечание_: Изменение компонента или файла контента, в который он был извлечён, приводит к повторному извлечению только этого компонента. Установите `false`, чтобы извлекать все компоненты при каждой сборке.

### Извлекаемые атрибуты

В шаблонах JSX, Vue и Svelte компилятор извлекает строковое значение этих атрибутов на каждом элементе: `title`, `description`, `placeholder`, `alt`, `aria-label` и `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Добавьте другие атрибуты через `compiler.extractAttributes` или позвольте компилятору выбирать пропсы ваших компонентов, похожие на обычный текст, с помощью `compiler.extractComponentProps`. Чтобы исключить отдельное значение из словаря, отметьте его директивой `intlayer-ignore-next-line` (см. ниже).

### Строки, объявленные на уровне модуля

Строки, объявленные вне компонента (константа, массив конфигурации), читаются при загрузке модуля. Вместо этого компилятор читает их словарь при каждом обращении, поэтому они следуют за сменой локали:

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

Свойства объектов становятся геттерами, а функции читают словарь в момент вызова. Значение, вычисленное один раз на уровне модуля, например `const LABEL = "Theme"` или строка внутри массива, сохраняет локаль того момента. Сборка перечисляет такие строки в предупреждении. Перенесите их в компонент, функцию или свойство объекта, чтобы они следовали за локалью.

### Исключение строк из извлечения

Компилятор извлекает каждую строку, похожую на видимый пользователю текст, включая отдельные слова, такие как `Save`, `Settings` или `Counter`. Он не может отличить подпись от имени собственного или названия бренда, поэтому отмечайте их директивой в комментарии:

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

[расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md) пишет эти комментарии за вас: каждая строка с жёстко заданным текстом заканчивается подсказкой `Extract · Ignore` в файлах React, Vue, Svelte и Angular.

- [расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)

Элемент с `translate="no"` сохраняет текст и атрибуты как есть, в шаблонах JSX, Vue, Svelte и Angular:

```html
<span translate="no">Intlayer</span>
```

Правило ESLint `intlayer/no-raw-text` читает те же директивы, поэтому пропущенные строки тоже не помечаются.

### Заполнить недостающие переводы

Intlayer предоставляет инструмент CLI, который поможет вам заполнить недостающие переводы. Вы можете использовать команду `intlayer` для тестирования и заполнения недостающих переводов в вашем коде.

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

Intlayer предоставляет инструмент CLI для извлечения контента из вашего кода. Вы можете использовать команду `intlayer extract`, чтобы извлечь контент из вашего кода.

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

В проекте Angular `intlayer extract` переписывает каждый компонент вместе с его шаблоном, встроенным (`template`) или в файле `templateUrl`. Класс читает контент через поле signal, `content = useIntlayer('key')`: шаблон через `content().title`, методы через `this.content().title.value`. Текстовое поле становится getter, чтобы следовать локали; поле, которое код переприсваивает, хранит текст локали, в которой оно было создано.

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

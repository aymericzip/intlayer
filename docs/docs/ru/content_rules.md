---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Правила контента: где Intlayer читает и записывает ваши переводы"
description: "Настройте, где находится контент, с помощью правил контента: файлы .content, файлы сообщений next-intl, i18next, vue-i18n, react-intl или Lingui, цели извлечения и места записи AI fill."
keywords:
  - Правила контента
  - Конфигурация
  - Файлы сообщений
  - next-intl
  - i18next
  - Lingui
  - Компилятор
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "`content` правила может менять расширение `.content`, например на `.i18n.ts`. Добавлен `exclude` в правила, заменяющий `system.excludedPath`; то, что остаётся за рамками, определяет самое точное правило. `code` указывает код вне проекта или в пакете, заменяя `system.codeDir`. Добавлены правила контента, заменяющие `content.contentDir`, `compiler.output`, `dictionary.fill` и sync-плагины"
author: aymericzip
---

# Правила контента

Поле `content` в `intlayer.config.ts` сообщает Intlayer, где находится ваш контент. Оно заменяет `content.contentDir`, `compiler.output`, `dictionary.fill` и плагины `syncJSON` / `syncPO` из v9.

Каждое правило отвечает максимум на три вопроса:

- **`code`**: к каким компонентам оно применяется, когда [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) или `intlayer extract` извлекает из них строки?
- **`content`**: где находится контент этих компонентов или какие файлы нужно читать?
- **`fill`**: куда попадают AI-переводы?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="Ваши JSON-файлы i18n, проверенные и заполненные ИИ" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Содержание

<TOC/>

## Возможно, правила вам не нужны

Без `content` Intlayer читает все файлы `.content.*` проекта (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…), а компилятор записывает `./{{fileName}}.content.ts` рядом с каждым компонентом (`.content.js` в проекте без TypeScript).

Файлы `.content.*` читаются, какие бы правила вы ни добавили, если только одно из них не [меняет их расширение](#изменить-расширение) или не [ограничивает места поиска](#рецепты). `node_modules`, выходные данные сборки (`dist`, `build`, `.next`…) и файлы тестов исключаются по умолчанию.

## Добавить design system

Чтобы использовать компоненты design system, расположенной вне проекта, добавьте правило, указывающее её код. Поведение по умолчанию для остальной части проекта сохраняется.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Файлы `.content` рядом с компонентами design system тоже читаются, а компилятор извлекает их контент рядом с ними. Установленный пакет работает так же: `{ code: "@my-org/design-system/dist/**" }`. Файлы `.content`, скомпилированные в `dist` или `node_modules`, не читаются, поэтому ни один словарь не объявляется дважды.

## Изменить расширение

Называйте файлы контента `.i18n.ts` вместо `.content.ts` с помощью правила, охватывающего весь проект:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

Правило заменяет поведение по умолчанию: читаются все файлы `.i18n.*` (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), компилятор записывает файлы `.i18n.ts`, а файлы `.content.*` больше не читаются. Переименуйте существующие при добавлении правила.

С более узким `code`, например `src/shop/**`, файлы `.i18n.*` из этой папки читаются в дополнение к файлам `.content.*` проекта.

Правило, путь которого заканчивается на `.json` или `.po`, описывает файлы сообщений, что бы ни стояло перед расширением, кроме `.content.json`, который остаётся файлом контента: `./{{key}}.i18n.json` содержит только сообщения. Напишите `./{{fileName}}.i18n.{{format}}`, чтобы оставить формат открытым.

## Исключить файлы

`exclude` перечисляет пути, которые правило исключает, для его кода и контента. Без него применяется список по умолчанию.

```ts fileName="intlayer.config.ts"
content: [
  // Остальная часть проекта
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Design system сохраняет список по умолчанию
  { code: "../../packages/design-system/src/**" },
],
```

- Если задать `exclude`, он заменяет список по умолчанию для этого правила.
- Правила без `code` задают, что остальная часть проекта исключает.
- Как в `.gitignore`, имя (`generated`) действует на любой глубине, а путь (`src/legacy/**`) считается от корня проекта.
- Папка, с которой начинается glob в `code` или `content`, читается даже внутри исключённой (`node_modules/@my-org/ui`). Исключения действуют ниже неё.
- Если файлу соответствует несколько правил, применяется самое точное, и его `exclude` решает. Более широкое правило или остальная часть проекта никогда не возвращает файл, который оно исключает.
- Чтобы обработать папку отдельно, дайте ей собственное правило: при `{ code: "src/**", exclude: ["src/admin"] }` добавление `{ code: "src/admin/public/**" }` возвращает эту папку.
- `code` не принимает шаблоны с `!`: перечислите эти пути в `exclude`.

## Допустимые формы

| Вы пишете                 | Intlayer читает           |
| ------------------------- | ------------------------- |
| ничего                    | поведение по умолчанию    |
| `{ format: 'next-intl' }` | одно правило              |
| `[{ … }, { … }]`          | несколько правил          |
| `[]`                      | только файлы `.content.*` |

`content` проекта заменяет такое же поле его [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md). Чтобы расширить его, импортируйте preset и разверните (spread) его массив.

## Поля правила

| Поле        | Описание                                                                                                                              | По умолчанию                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `code`      | Glob (или список glob) компонентов, извлечённый контент которых подчиняется этому правилу. Может находиться вне проекта или в пакете. | нет: правило только читается    |
| `content`   | Путь или glob контента.                                                                                                               | соглашение `format`             |
| `fill`      | Куда попадают AI-переводы. `false` отключает fill для правила или для одной локали.                                                   | `content` или тот же файл       |
| `key`       | Ключ словаря, например `` ({ key }) => `shop-${key}` `` или `'common'`.                                                               | по имени компонента             |
| `format`    | Библиотека, для которой записываются файлы: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.      | `intlayer`                      |
| `locale`    | Локаль файла, в пути которого нет `{{locale}}`.                                                                                       | `defaultLocale`                 |
| `readOnly`  | Никогда не перезаписывать эти файлы. Тогда для переводов нужен путь `fill`.                                                           | `false`                         |
| `priority`  | Порядок слияния, когда несколько источников объявляют один и тот же ключ.                                                             | `0`                             |
| `name`      | Имя источника в логах и в Studio.                                                                                                     | `content source 1`: его позиция |
| `splitKeys` | Является ли каждый ключ верхнего уровня файла отдельным словарём. `'key-prefix'` разбивает id Lingui по первому сегменту.             | соглашение `format`             |
| `exclude`   | Пути, исключённые из кода и контента правила. Если задать, заменяет список по умолчанию.                                              | `node_modules`, сборки, тесты   |

## Пути и переменные

Путь может быть функцией или шаблоном `{{variable}}`. Оба варианта эквивалентны. В TypeScript предпочтительнее функция: переменные типизированы.

<Tabs>
  <Tab label="Функция (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Шаблон (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Значения для `src/pages/home/HeroBanner.tsx`:

| Переменная           | Значение         | В `key` |
| -------------------- | ---------------- | ------- |
| `componentName`      | `HeroBanner`     | да      |
| `fileName`           | `heroBanner`     | да      |
| `key`                | `hero-banner`    | да      |
| `componentDirPath`   | `src/pages/home` | да      |
| `componentFileName`  | `HeroBanner`     | да      |
| `componentExtension` | `.tsx`           | да      |
| `componentFormat`    | `ts`             | да      |
| `locale`             | `fr`             | нет     |
| `extension`          | `.content.ts`    | нет     |
| `format`             | `ts`             | нет     |

С `format: 'i18next'` шаблоны также принимают `{{lng}}` и `{{ns}}`.

Откуда отсчитывается путь:

| Путь начинается с | Правило с `code` | Правило без `code` |
| ----------------- | ---------------- | ------------------ |
| `./`, `../`       | папка компонента | корень проекта     |
| `/` или ничего    | корень проекта   | корень проекта     |

Функция пути для файла сообщений должна только интерполировать свои переменные: Intlayer восстанавливает ключ по пути файла.

## Когда правила пересекаются

Порядок правил не важен: применяется самое точное. Intlayer сравнивает, в таком порядке, число литеральных сегментов, число литеральных символов, а затем наименьшее количество `**` и wildcards.

| Файл                      | Правила                                               | Применяется               |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Если два правила одинаково точны, применяется последнее, и Intlayer выводит предупреждение. Чтобы увидеть, какое правило применяется к файлу и почему:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Форматы

`format` определяет синтаксис сообщений, способ разбиения файлов на словари и путь по умолчанию:

| `format`                  | Синтаксис       | Один словарь это                                                          | `content` по умолчанию                 |
| ------------------------- | --------------- | ------------------------------------------------------------------------- | -------------------------------------- |
| нет, `.content.*`         | intlayer        | один файл                                                                 | `./{{fileName}}.content.ts`            |
| `next-intl` (и use-intl)  | ICU             | ключ верхнего уровня                                                      | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU             | первый сегмент id                                                         | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next         | один файл (namespace)                                                     | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (и Nuxt)       | vue-i18n        | один файл с `{{key}}`, иначе ключ верхнего уровня                         | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU или gettext | весь каталог                                                              | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext    | один файл с `{{key}}`, иначе ключ верхнего уровня (`icu`) или файл (`po`) | нет: задайте `content`                 |

Формат, названный по имени библиотеки, это контракт: библиотека читает файлы, записанные Intlayer, без Intlayer, отсутствующий перевод остаётся отсутствующим, чтобы сработал fallback библиотеки, и никакие метаданные Intlayer не добавляются.

Файлы сообщений можно писать и на TypeScript или JavaScript: с экспортом по умолчанию или единственным экспортируемым объектом:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer изменяет сообщения, записанные в файле, и сохраняет остальной код: импорты, типы, `as const`, комментарии. Путь должен содержать локаль, либо в правиле должно быть задано `locale`. Сообщения, которые файл импортирует или вычисляет, читаются, но их изменение вызывает ошибку: укажите в правиле файлы, где они записаны, например `/messages/${locale}/${key}.ts`, при этом каждый `index.ts` пропускается.

Контент, который библиотека не может прочитать, вызывает ошибку и никогда не записывается приблизительно. Intlayer указывает словарь, поле и альтернативу. Проверено на самих библиотеках:

| Контент                                 | ICU (next-intl, react-intl) | Lingui                  | vue-i18n | i18next |
| --------------------------------------- | --------------------------- | ----------------------- | -------- | ------- |
| текст, `insert()`, `md()`               | да                          | да                      | да       | да      |
| `html()` с тегами                       | да (rich text)              | да (raw, для `<Trans>`) | да       | да      |
| `html()` с атрибутами                   | нет                         | да                      | да       | да      |
| `plural()` по `count`                   | да                          | да                      | да       | да      |
| `plural()` с литеральным `#`            | да                          | нет                     | да       | да      |
| `plural()` по другой переменной         | да                          | да                      | да       | нет     |
| `enu()` с точными числами               | да                          | да                      | да       | нет     |
| `enu()` с диапазонами (`<=3`), `cond()` | нет                         | нет                     | нет      | нет     |
| `gender()`, `select()`                  | да                          | да                      | нет      | да      |
| `nest()` поля                           | нет                         | нет                     | нет      | да      |
| текст вокруг `plural()` (массив)        | да                          | да                      | нет      | нет     |
| числа, булевы значения                  | нет                         | нет                     | нет      | да      |

Извлечённый текст экранируется под целевой синтаксис (`{`, `}`, `'`, `<` в ICU, `{`, `}`, `@`, `|` в vue-i18n). В i18next нет экранирования для `{{` и `$t(`: извлечение на них останавливается и предлагает комментарий `intlayer-ignore-next-line`.

## Рецепты

<Tabs>
  <Tab label="Существующая библиотека">

Оставьте файлы сообщений вашей библиотеки как есть. Применяется путь по умолчанию для формата:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Свой путь">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

`loadPath` в i18next это URL: `/locales/…` часто соответствует файлу `/public/locales/…`.

  </Tab>
  <Tab label="Постепенная миграция">

Существующие файлы остаются, новый код переходит на файлы `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Извлечение в next-intl">

Компилятор записывает каждый компонент как ключ `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Другие случаи:

```ts
// Один JSON на раздел, но по-прежнему один словарь на компонент в bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui с извлечением, разбиение по первому сегменту id
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Один JSON на локаль рядом с каждым компонентом
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Источник только для чтения, переводы записываются в другое место
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Ограничить, где ищутся файлы .content (`contentDir` в v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Куда записывается контент

Все, кто записывает контент (компилятор, `intlayer extract`, `intlayer fill`, `intlayer pull`, визуальный редактор и расширение VS Code), следуют одним и тем же правилам:

- существующий ключ записывается обратно в файл, который его объявляет;
- новый ключ, извлечённый из компонента, попадает в `content` его самого точного правила;
- переводы попадают в `fill` файла `.content`, затем в `fill` правила, затем в `content`, если он зависит от `{{locale}}`, иначе в тот же файл.

Файлы сохраняют порядок ключей, плоскую или вложенную структуру, отступы, `$schema` и комментарии. В общем файле переписываются только изменённые ключи.

## Миграция с v9

Обновите пакеты и мигрируйте конфигурацию на TypeScript, JavaScript или JSON одной командой:

```bash
npx intlayer@latest upgrade
```

Если ваши пакеты уже на v10, `npx intlayer config migrate` мигрирует только конфигурацию. Конфигурации без `content` правила не нужны: по умолчанию читаются все файлы `.content.*`.

| v9                               | v10                                                   |
| -------------------------------- | ----------------------------------------------------- |
| `content.contentDir`             | правило без `code`, с glob                            |
| `content.fileExtensions`         | удалено: читаются все расширения                      |
| `content.codeDir`                | правило с `code`, например `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` правил                                      |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                  |
| `compiler.output`                | `{ code: '**/*', content }`                           |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``               |
| `compiler.noMetadata`            | удалено: файлы сообщений не содержат метаданных       |
| `dictionary.fill`                | `fill` правила                                        |
| `syncJSON({ source, format })`   | `{ content, format }`                                 |
| `syncPO({ source })`             | `{ content }` с путём `.po`                           |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                         |
| `location` плагина               | `name`                                                |

Sync-плагины по-прежнему работают в v10, с предупреждением, и будут удалены в одной из следующих версий. См. [заметки о выпуске v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/releases/v10.md).

## Часто задаваемые вопросы

<FAQ>

<Question title="Может ли Intlayer Compiler записывать извлечённые строки в JSON-файлы next-intl или i18next?">

Да. Добавьте content rule с glob-шаблоном `code` и `format` библиотеки, например `content: { code: "src/**/*.tsx", format: "next-intl" }`. Тогда компилятор и `intlayer extract` записывают строки этих компонентов в файлы сообщений этой библиотеки, которая по-прежнему может читать их без Intlayer. Без glob-шаблона `code` в них ничего не извлекается.

</Question>

<Question title="Как запретить Intlayer сканировать stories или legacy-папку?">

Перечислите их в поле `exclude` правила. Если задать `exclude`, он заменяет список по умолчанию, поэтому повторите нужные значения по умолчанию, например `node_modules`, папки сборки и тестовые файлы:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Почему файлы .content.ts игнорируются после добавления content rule?">

Правило, которое покрывает весь проект и называет другое расширение, например `./${componentName}.i18n.ts` с `code: "**/*"`, заменяет поведение по умолчанию, и файлы `.content.*` больше не читаются. Переименуйте их или сузьте glob `code` до одной папки. Проверьте также `exclude` ваших правил и выполните `npx intlayer config explain <file>`, чтобы увидеть, какое правило применяется.

</Question>

</FAQ>

## См. также

- [Конфигурация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/autoFill.md)
- [Адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat)

---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Правила контенту: де Intlayer читає та записує ваші переклади"
description: "Налаштуйте, де знаходиться контент, за допомогою правил контенту: файли .content, файли повідомлень next-intl, i18next, vue-i18n, react-intl або Lingui, цілі витягування та місця запису AI fill."
keywords:
  - Правила контенту
  - Конфігурація
  - Файли повідомлень
  - next-intl
  - i18next
  - Lingui
  - Компілятор
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "`content` правила може змінювати розширення `.content`, наприклад на `.i18n.ts`. Додано `exclude` до правил, що замінює `system.excludedPath`; що залишається поза межами, визначає найточніше правило. `code` вказує код поза проєктом або в пакеті, замінюючи `system.codeDir`. Додано правила контенту, що замінюють `content.contentDir`, `compiler.output`, `dictionary.fill` і sync-плагіни"
author: aymericzip
---

# Правила контенту

Поле `content` в `intlayer.config.ts` повідомляє Intlayer, де знаходиться ваш контент. Воно замінює `content.contentDir`, `compiler.output`, `dictionary.fill` і плагіни `syncJSON` / `syncPO` з v9.

Кожне правило відповідає щонайбільше на три запитання:

- **`code`**: до яких компонентів воно застосовується, коли [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) або `intlayer extract` витягує з них рядки?
- **`content`**: де знаходиться контент цих компонентів або які файли потрібно читати?
- **`fill`**: куди потрапляють AI-переклади?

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

<iframe title="Ваші JSON-файли i18n, перевірені та заповнені ШІ" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Зміст

<TOC/>

## Можливо, правила вам не потрібні

Без `content` Intlayer читає всі файли `.content.*` проєкту (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…), а компілятор записує `./{{fileName}}.content.ts` поруч із кожним компонентом (`.content.js` у проєкті без TypeScript).

Файли `.content.*` читаються, які б правила ви не додали, якщо тільки одне з них не [змінює їхнє розширення](#змінити-розширення) або не [обмежує місця пошуку](#рецепти). `node_modules`, вихідні дані збірки (`dist`, `build`, `.next`…) і файли тестів виключаються за замовчуванням.

## Додати design system

Щоб використовувати компоненти design system, що лежить поза проєктом, додайте правило, яке називає її код. Поведінка за замовчуванням для решти проєкту зберігається.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Файли `.content` поруч із компонентами design system теж читаються, а компілятор видобуває їхній контент поруч із ними. Встановлений пакет працює так само: `{ code: "@my-org/design-system/dist/**" }`. Файли `.content`, скомпільовані в `dist` або `node_modules`, не читаються, тож жоден словник не оголошується двічі.

## Змінити розширення

Називайте файли контенту `.i18n.ts` замість `.content.ts` за допомогою правила, що охоплює весь проєкт:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

Правило замінює поведінку за замовчуванням: читаються всі файли `.i18n.*` (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), компілятор записує файли `.i18n.ts`, а файли `.content.*` більше не читаються. Перейменуйте наявні, коли додаєте правило.

З вужчим `code`, як-от `src/shop/**`, файли `.i18n.*` із цієї папки читаються на додачу до файлів `.content.*` проєкту.

Правило, шлях якого закінчується на `.json` або `.po`, описує файли повідомлень, хоч би що стояло перед розширенням, окрім `.content.json`, який залишається файлом контенту: `./{{key}}.i18n.json` містить лише повідомлення. Напишіть `./{{fileName}}.i18n.{{format}}`, щоб залишити формат відкритим.

## Виключити файли

`exclude` перелічує шляхи, які правило виключає, для його коду та контенту. Без нього застосовується список за замовчуванням.

```ts fileName="intlayer.config.ts"
content: [
  // Решта проєкту
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Design system зберігає список за замовчуванням
  { code: "../../packages/design-system/src/**" },
],
```

- Якщо задати `exclude`, він замінює список за замовчуванням для цього правила.
- Правила без `code` задають, що решта проєкту виключає.
- Як у `.gitignore`, ім'я (`generated`) діє на будь-якій глибині, а шлях (`src/legacy/**`) рахується від кореня проєкту.
- Тека, з якої починається glob у `code` або `content`, читається навіть усередині виключеної (`node_modules/@my-org/ui`). Виключення діють нижче неї.
- Якщо файлу відповідає кілька правил, застосовується найточніше, і його `exclude` вирішує. Ширше правило або решта проєкту ніколи не повертає файл, який воно виключає.
- Щоб обробити папку окремо, дайте їй власне правило: при `{ code: "src/**", exclude: ["src/admin"] }` додавання `{ code: "src/admin/public/**" }` повертає цю папку.
- `code` не приймає шаблони з `!`: перелічіть ці шляхи в `exclude`.

## Допустимі форми

| Ви пишете                 | Intlayer читає             |
| ------------------------- | -------------------------- |
| нічого                    | поведінка за замовчуванням |
| `{ format: 'next-intl' }` | одне правило               |
| `[{ … }, { … }]`          | кілька правил              |
| `[]`                      | лише файли `.content.*`    |

`content` проєкту замінює таке саме поле його [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md). Щоб розширити його, імпортуйте preset і розгорніть (spread) його масив.

## Поля правила

| Поле        | Опис                                                                                                                                 | За замовчуванням                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| `code`      | Glob (або список glob) компонентів, витягнутий контент яких підпорядковується цьому правилу. Може лежати поза проєктом або в пакеті. | немає: правило лише читається    |
| `content`   | Шлях або glob контенту.                                                                                                              | угода `format`                   |
| `fill`      | Куди потрапляють AI-переклади. `false` вимикає fill для правила або для однієї локалі.                                               | `content` або той самий файл     |
| `key`       | Ключ словника, наприклад `` ({ key }) => `shop-${key}` `` або `'common'`.                                                            | за назвою компонента             |
| `format`    | Бібліотека, для якої записуються файли: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.         | `intlayer`                       |
| `locale`    | Локаль файлу, у шляху якого немає `{{locale}}`.                                                                                      | `defaultLocale`                  |
| `readOnly`  | Ніколи не перезаписувати ці файли. Тоді для перекладів потрібен шлях `fill`.                                                         | `false`                          |
| `priority`  | Порядок злиття, коли кілька джерел оголошують той самий ключ.                                                                        | `0`                              |
| `name`      | Назва джерела в логах і в Studio.                                                                                                    | `content source 1`: його позиція |
| `splitKeys` | Чи є кожен ключ верхнього рівня файлу окремим словником. `'key-prefix'` розбиває id Lingui за першим сегментом.                      | угода `format`                   |
| `exclude`   | Шляхи, виключені з коду та контенту правила. Якщо задати, замінює список за замовчуванням.                                           | `node_modules`, збірки, тести    |

## Шляхи та змінні

Шлях може бути функцією або шаблоном `{{variable}}`. Обидва варіанти еквівалентні. У TypeScript краще використовувати функцію: змінні типізовані.

<Tabs>
  <Tab label="Функція (TypeScript)">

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

Значення для `src/pages/home/HeroBanner.tsx`:

| Змінна               | Значення         | У `key` |
| -------------------- | ---------------- | ------- |
| `componentName`      | `HeroBanner`     | так     |
| `fileName`           | `heroBanner`     | так     |
| `key`                | `hero-banner`    | так     |
| `componentDirPath`   | `src/pages/home` | так     |
| `componentFileName`  | `HeroBanner`     | так     |
| `componentExtension` | `.tsx`           | так     |
| `componentFormat`    | `ts`             | так     |
| `locale`             | `fr`             | ні      |
| `extension`          | `.content.ts`    | ні      |
| `format`             | `ts`             | ні      |

З `format: 'i18next'` шаблони також приймають `{{lng}}` і `{{ns}}`.

Звідки відраховується шлях:

| Шлях починається з | Правило з `code` | Правило без `code` |
| ------------------ | ---------------- | ------------------ |
| `./`, `../`        | папка компонента | корінь проєкту     |
| `/` або нічого     | корінь проєкту   | корінь проєкту     |

Функція шляху для файлу повідомлень повинна лише інтерполювати свої змінні: Intlayer відновлює ключ за шляхом файлу.

## Коли правила перетинаються

Порядок правил не має значення: застосовується найточніше. Intlayer порівнює, у такому порядку, кількість літеральних сегментів, кількість літеральних символів, а потім найменшу кількість `**` і wildcards.

| Файл                      | Правила                                               | Застосовується            |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Якщо два правила однаково точні, застосовується останнє, і Intlayer виводить попередження. Щоб побачити, яке правило застосовується до файлу і чому:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Формати

`format` визначає синтаксис повідомлень, спосіб розбиття файлів на словники та шлях за замовчуванням:

| `format`                  | Синтаксис       | Один словник це                                                            | `content` за замовчуванням             |
| ------------------------- | --------------- | -------------------------------------------------------------------------- | -------------------------------------- |
| немає, `.content.*`       | intlayer        | один файл                                                                  | `./{{fileName}}.content.ts`            |
| `next-intl` (і use-intl)  | ICU             | ключ верхнього рівня                                                       | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU             | перший сегмент id                                                          | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next         | один файл (namespace)                                                      | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (і Nuxt)       | vue-i18n        | один файл з `{{key}}`, інакше ключ верхнього рівня                         | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU або gettext | увесь каталог                                                              | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext    | один файл з `{{key}}`, інакше ключ верхнього рівня (`icu`) або файл (`po`) | немає: задайте `content`               |

Формат, названий на честь бібліотеки, це контракт: бібліотека читає файли, записані Intlayer, без Intlayer, відсутній переклад залишається відсутнім, щоб спрацював fallback бібліотеки, і жодні метадані Intlayer не додаються.

Файли повідомлень можна писати й на TypeScript або JavaScript: з експортом за замовчуванням або єдиним експортованим об'єктом:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer змінює повідомлення, записані у файлі, і зберігає решту коду: імпорти, типи, `as const`, коментарі. Шлях має містити локаль, або в правилі має бути задано `locale`. Повідомлення, які файл імпортує чи обчислює, читаються, але їх зміна спричиняє помилку: вкажіть у правилі файли, де вони записані, наприклад `/messages/${locale}/${key}.ts`, при цьому кожен `index.ts` пропускається.

Контент, який бібліотека не може прочитати, викликає помилку і ніколи не записується приблизно. Intlayer вказує словник, поле та альтернативу. Перевірено на самих бібліотеках:

| Контент                                 | ICU (next-intl, react-intl) | Lingui                   | vue-i18n | i18next |
| --------------------------------------- | --------------------------- | ------------------------ | -------- | ------- |
| текст, `insert()`, `md()`               | так                         | так                      | так      | так     |
| `html()` з тегами                       | так (rich text)             | так (raw, для `<Trans>`) | так      | так     |
| `html()` з атрибутами                   | ні                          | так                      | так      | так     |
| `plural()` за `count`                   | так                         | так                      | так      | так     |
| `plural()` з літеральним `#`            | так                         | ні                       | так      | так     |
| `plural()` за іншою змінною             | так                         | так                      | так      | ні      |
| `enu()` з точними числами               | так                         | так                      | так      | ні      |
| `enu()` з діапазонами (`<=3`), `cond()` | ні                          | ні                       | ні       | ні      |
| `gender()`, `select()`                  | так                         | так                      | ні       | так     |
| `nest()` поля                           | ні                          | ні                       | ні       | так     |
| текст навколо `plural()` (масив)        | так                         | так                      | ні       | ні      |
| числа, булеві значення                  | ні                          | ні                       | ні       | так     |

Витягнутий текст екранується під цільовий синтаксис (`{`, `}`, `'`, `<` в ICU, `{`, `}`, `@`, `|` у vue-i18n). У i18next немає екранування для `{{` і `$t(`: витягування на них зупиняється і пропонує коментар `intlayer-ignore-next-line`.

## Рецепти

<Tabs>
  <Tab label="Наявна бібліотека">

Залиште файли повідомлень вашої бібліотеки як є. Застосовується шлях за замовчуванням для формату:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Власний шлях">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

`loadPath` в i18next це URL: `/locales/…` часто відповідає файлу `/public/locales/…`.

  </Tab>
  <Tab label="Поступова міграція">

Наявні файли залишаються, новий код переходить на файли `.content`:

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
  <Tab label="Витягування в next-intl">

Компілятор записує кожен компонент як ключ `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Інші випадки:

```ts
// Один JSON на розділ, але й далі один словник на компонент у bundle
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

// Lingui з витягуванням, розбиття за першим сегментом id
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Один JSON на локаль поруч із кожним компонентом
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Джерело лише для читання, переклади записуються в інше місце
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Обмежити, де шукаються файли .content (`contentDir` у v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Куди записується контент

Усі, хто записує контент (компілятор, `intlayer extract`, `intlayer fill`, `intlayer pull`, візуальний редактор і розширення VS Code), дотримуються тих самих правил:

- наявний ключ записується назад у файл, який його оголошує;
- новий ключ, витягнутий з компонента, потрапляє в `content` його найточнішого правила;
- переклади потрапляють у `fill` файлу `.content`, потім у `fill` правила, потім у `content`, якщо він залежить від `{{locale}}`, інакше в той самий файл.

Файли зберігають порядок ключів, плоску або вкладену структуру, відступи, `$schema` і коментарі. У спільному файлі переписуються лише змінені ключі.

## Міграція з v9

Оновіть пакети й мігруйте конфігурацію на TypeScript, JavaScript або JSON однією командою:

```bash
npx intlayer@latest upgrade
```

Якщо ваші пакети вже на v10, `npx intlayer config migrate` мігрує лише конфігурацію. Конфігурації без `content` правила не потрібні: за замовчуванням читаються всі файли `.content.*`.

| v9                               | v10                                                    |
| -------------------------------- | ------------------------------------------------------ |
| `content.contentDir`             | правило без `code`, з glob                             |
| `content.fileExtensions`         | видалено: читаються всі розширення                     |
| `content.codeDir`                | правило з `code`, наприклад `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` правил                                       |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                   |
| `compiler.output`                | `{ code: '**/*', content }`                            |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                |
| `compiler.noMetadata`            | видалено: файли повідомлень не містять метаданих       |
| `dictionary.fill`                | `fill` правила                                         |
| `syncJSON({ source, format })`   | `{ content, format }`                                  |
| `syncPO({ source })`             | `{ content }` зі шляхом `.po`                          |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                          |
| `location` плагіна               | `name`                                                 |

Sync-плагіни й далі працюють у v10, з попередженням, і будуть видалені в одній із наступних версій. Див. [нотатки до випуску v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v10.md).

## Поширені запитання

<FAQ>

<Question title="Чи може компілятор Intlayer записувати витягнуті strings у JSON-файли next-intl або i18next?">

Так. Додайте правило контенту з glob `code` і `format` бібліотеки, наприклад `content: { code: "src/**/*.tsx", format: "next-intl" }`. Тоді компілятор і `intlayer extract` записують strings цих компонентів у файли повідомлень цієї бібліотеки, які вона й далі може читати без Intlayer. Без glob `code` у них нічого не витягується.

</Question>

<Question title="Як заборонити Intlayer сканувати stories або теку зі старим кодом?">

Перелічіть їх у полі `exclude` правила. Задання `exclude` замінює список за замовчуванням, тому повторіть значення за замовчуванням, які вам ще потрібні, як-от `node_modules`, теки збирання та тестові файли:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Чому мої файли .content.ts ігноруються після додавання правила контенту?">

Правило, яке охоплює весь проєкт і називає інше розширення, наприклад `./${componentName}.i18n.ts` із `code: "**/*"`, замінює поведінку за замовчуванням, тож файли `.content.*` більше не читаються. Перейменуйте їх або звузьте glob `code` до однієї теки. Також перевірте `exclude` у своїх правилах і виконайте `npx intlayer config explain <file>`, щоб побачити, яке правило застосовується.

</Question>

</FAQ>

## Див. також

- [Конфігурація](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)
- [Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/autoFill.md)
- [Адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat)

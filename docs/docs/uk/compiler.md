---
createdAt: 2025-09-09
updatedAt: 2026-12-19
priority: 8
title: Intlayer Compiler | Автоматизоване витягування контенту для i18n
description: "Автоматично витягуйте контент із компонентів за допомогою компілятора Intlayer для швидшої i18n у Vite, Next.js та інших."
keywords:
  - Intlayer
  - Compiler
  - Інтернаціоналізація
  - i18n
  - Автоматизація
  - Екстракція
  - Швидкість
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
    changes: 'Витягування шаблонів Angular і Pug-шаблонів Vue, `translate="no"` пропускається, розбір файлів Flow, додано `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Виправлено підказку щодо налаштування компілятора через `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Витягування `description` за замовчуванням, додано `extractAttributes`, `extractComponentProps` і `cache`, задокументовано рядки рівня модуля після зміни локалі"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Оновлення опцій компілятора, додана підтримка FilePathPattern"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Оновлення опцій компілятора"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Випуск компілятора"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Автоматизоване витягування контенту для i18n

<iframe title="Усе про i18n: повний посібник з інтернаціоналізації вебу" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Що таке Intlayer Compiler?

**Intlayer Compiler** - це потужний інструмент, розроблений для автоматизації процесу інтернаціоналізації (i18n) у ваших додатках. Він сканує ваш вихідний код (JSX, TSX, Vue, Svelte) на наявність декларацій контенту, витягує їх і автоматично генерує необхідні файли словників. Це дозволяє зберігати контент поруч із компонентами, тоді як Intlayer займається керуванням та синхронізацією ваших словників.

## Чому використовувати Intlayer Compiler?

- **Автоматизація**: Усуває необхідність ручного копіювання вмісту в словники.

- **Speed**: Оптимізована екстракція контенту, що забезпечує швидкість вашого процесу збірки.

- **Автоматизація**: Усуває ручне копіювання та вставляння контенту у словники.
- **Швидкість**: Оптимізоване витягування контенту забезпечує швидкість процесу збірки.
- **Досвід розробника**: Тримайте декларації контенту там, де вони використовуються, що покращує підтримуваність.
- **Оновлення в реальному часі**: Підтримує Hot Module Replacement (HMR) для миттєвого зворотного зв'язку під час розробки.

Див. статтю в блозі [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md) для глибшого порівняння.

- [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)

## Чому не використовувати Intlayer Compiler?

Хоча компілятор пропонує чудовий досвід «just works», він також вносить певні компроміси, про які варто знати:

- **Евристична неоднозначність**: Компілятор має вгадувати, що є контентом для користувача, а що - логікою додатка (наприклад, `className="active"`, коди статусів, ID продуктів). У складних кодових базах це може призводити до хибних спрацьовувань або пропущених рядків, що вимагатиме ручних анотацій та винятків.
- **Лише статичне вилучення**: Вилучення на основі компілятора спирається на статичний аналіз. Рядки, які існують лише під час виконання (коди помилок API, поля CMS тощо), не можуть бути виявлені або перекладені компілятором самостійно, тому вам все одно знадобиться додаткова стратегія runtime i18n.

Для глибшого архітектурного порівняння див. статтю в блозі [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md).

- [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)

Як альтернативу, щоб автоматизувати ваш процес i18n і зберегти повний контроль над контентом, Intlayer також пропонує команду автоматичної екстракції `intlayer extract` (див. [документацію CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)), або команду `Intlayer: extract content to Dictionary` з розширення Intlayer для VS Code (див. [документацію розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)).

- [документацію CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)
- [документацію розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

## Використання

> Найшвидше підключити компілятор через `npx intlayer init --interactive`: коли команда запитає, як ви оголошуєте контент, оберіть варіант із файлами `.content` (багатомовний або за локалями), і вона сама задасть `compiler.output`. Див. [довідку до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md). У Next.js і Vite компілятор вмикається автоматично, щойно задано `compiler.enabled` і налаштовано шлях `compiler.output`.

<Tabs>
 <Tab value='vite'>

### Vite

Для додатків на базі Vite (React, Vue, Svelte тощо) найпростіший спосіб використовувати компілятор - через плагін `vite-intlayer`.

#### Встановлення

```bash
npm install vite-intlayer
```

#### Налаштування

Оновіть ваш `vite.config.ts`, щоб включити плагін `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Плагін `intlayerCompiler()` все ще експортується для розширених налаштувань. Реєстрація його разом з `intlayer()` є безпечною, компілятор дублює себе та запускається лише один раз.

Дивіться повний посібник: [Переклад Vite та React за допомогою Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)

- [Переклад Vite та React за допомогою Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)

#### Підтримка фреймворків

Плагін Vite автоматично визначає та обробляє різні типи файлів:

- **React / JSX / TSX**: Обробляються нативно.

- **Vue**: Обробляється `vue-intlayer/compiler`, що входить до `vue-intlayer`.

- **Svelte**: Обробляється `svelte-intlayer/compiler`, що входить до `svelte-intlayer`.

- **Vue з Pug** (`<template lang="pug">`): читається через пакет `pug`, який ваш проєкт уже встановлює для його компіляції.

Додаткові пакети не потрібні: екстрактори для Vue та Svelte входять до `vue-intlayer` і `svelte-intlayer`, які вже встановлені у вашому проєкті.

 </Tab>
 <Tab value='nextjs'>

### Next.js

У Next.js компілятор працює як завантажувач бандлера, `next-intlayer/extractor-loader`. `withIntlayer` реєструє його для вас **як** у Turbopack, так і у webpack, писати `babel.config.js` не потрібно.

#### Встановлення

```bash
npm install @intlayer/babel
```

#### Налаштування

Нічого налаштовувати не потрібно. Поки ваш `next.config.ts` проходить через `withIntlayer`, встановлення `@intlayer/babel` достатньо для реєстрації завантажувача:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Завантажувач виконується для файлів `.tsx` і `.jsx` перед `next-swc-loader`, тому він читає ваш вихідний JSX. Вміст, оголошений у ваших компонентах, витягується у файли `.content` і збирається в `.intlayer` під час компіляції файлу.

</Tab>

 <Tab value="Babel">

### Babel

Для Next.js або інших додатків на базі Webpack, що використовують Babel, ви можете налаштувати компілятор за допомогою плагіна `@intlayer/babel`.

#### Встановлення

```bash
npm install @intlayer/babel
```

#### Налаштування

Оновіть ваш `babel.config.js` (або `babel.config.json`), щоб додати плагін для екстракції. Ми надаємо хелпер `getExtractPluginOptions`, який автоматично завантажує вашу конфігурацію Intlayer.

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
    // Витягує контент з компонентів у словники
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Оптимізує імпорти, замінюючи useIntlayer на прямі імпорти словників
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Ця конфігурація гарантує, що контент, оголошений у ваших компонентах, буде автоматично витягнутий і використаний для генерації словників під час процесу збірки.

 </Tab>
</Tabs>

### Користувацька конфігурація

Щоб налаштувати поведінку компілятора, ви можете оновити файл `intlayer.config.ts` у корені вашого проєкту.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Вказує, чи має бути увімкнено компілятор.
     * Встановіть значення 'build-only', щоб пропустити компілятор під час розробки та прискорити запуск.
     */
    enabled: true,

    /**
     * Визначає шлях до вихідних файлів. Замінює `outputDir`.
     *
     * - Шляхи, що починаються з `./`, розв'язуються відносно каталогу компонента.
     * - Шляхи, що починаються з `/`, розв'язуються відносно кореня проєкту (`baseDir`).
     *
     * - Включення змінної `{{locale}}` у шлях дозволить генерувати словники, розділені за локалями.
     *
     * Приклади:
     * ```ts
     * {
     *   // Створює багатомовні файли .content.ts поруч із компонентом
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Еквівалент з використанням рядкового шаблону
     * }
     * ```
     *
     * ```ts
     * {
     *   // Створює централізовані JSON-файли за локалями в корені проєкту
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Еквівалент з використанням рядкового шаблону
     * }
     * ```
     *
     * Список змінних:
     *   - `fileName`: Назва файлу.
     *   - `key`: Ключ контенту.
     *   - `locale`: Локаль контенту.
     *   - `extension`: Розширення файлу.
     *   - `componentFileName`: Назва файлу компонента.
     *   - `componentExtension`: Розширення файлу компонента.
     *   - `format`: Формат словника.
     *   - `componentFormat`: Формат словника компонента.
     *   - `componentDirPath`: Шлях до каталогу компонента.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Вказує, чи мають компоненти зберігатися після трансформації.
     * Таким чином компілятор можна запустити лише один раз для трансформації додатка, а потім видалити.
     */
    saveComponents: false,

    /**
     * Вставляє лише контент у згенерований файл. Корисно для виводу JSON для i18next або ICU MessageFormat для кожної локалі.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Префікс ключа словника
     */
    dictionaryKeyPrefix: "", // Додає необов'язковий префікс для витягнутих ключів словника

    /**
     * Атрибути, що витягуються з кожного елемента, на додачу до вбудованих
     * `title`, `description`, `placeholder`, `alt`, `aria-label` і `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Також витягує прозові рядкові props компонентів
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Повторно використовувати витягування незмінених компонентів між збірками.
     */
    cache: true,
  },
};

export default config;
````

### Довідник з конфігурації компілятора

Наступні властивості можна налаштувати в блоці `compiler` вашого файлу `intlayer.config.ts`:

- **enabled**:
  - _Тип_: `boolean | 'build-only'`
  - _Типово_: `true`
  - _Опис_: Вказує, чи має бути увімкнено компілятор.

- **dictionaryKeyPrefix**:
  - _Тип_: `string`
  - _Типово_: `''`
  - _Опис_: Префікс для витягнутих ключів словника.

- **transformPattern**:
  - _Тип_: `string | string[]`
  - _Типово_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Опис_: (Застаріло: використовуйте `build.traversePattern`) Шаблони для обходу коду для оптимізації.

- **excludePattern**:
  - _Тип_: `string | string[]`
  - _Типово_: `['**/node_modules/**']`
  - _Опис_: (Застаріло: використовуйте `build.traversePattern`) Шаблони для виключення з оптимізації.

- **output**:
  - _Тип_: `FilePathPattern`
  - _Типово_: `({ key }) => 'compiler/${key}.content.json'`
  - _Опис_: Визначає шлях до вихідних файлів. Замінює `outputDir`. Обробляє динамічні змінні, такі як `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}` та `{{componentFormat}}`. Можна встановити як рядок у форматі `'my/{{var}}/path'` або як функцію.
  - _Примітка_: Шляхи `./**/*` розв'язуються відносно компонента. Шляхи `/**/*` розв'язуються відносно `baseDir` Intlayer.
  - _Примітка_: Якщо локаль визначена в шляху, словники будуть генеруватися для кожної локалі.
  - _Приклад_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Тип_: `boolean`
  - _Типово_: `false`
  - _Опис_: Вказує, чи мають метадані зберігатися у файлі. Якщо true, компілятор не зберігатиме метадані словників (ключ, оболонка вмісту). Корисно для виводу JSON для i18next або ICU MessageFormat для кожної локалі.
  - _Примітка_: Корисно при використанні з плагіном `loadJSON`.
  - _Приклад_:
    Якщо `true`:
    ```json
    {
      "key": "value"
    }
    ```
    Якщо `false`:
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
  - _Типово_: `false`
  - _Опис_: Вказує, чи мають компоненти зберігатися після трансформації.

- **extractAttributes**:
  - _Тип_: `string[]`
  - _Типово_: `undefined`
  - _Опис_: Атрибути, що витягуються з кожного елемента, на додачу до вбудованих `title`, `description`, `placeholder`, `alt`, `aria-label` і `label`. Застосовується до компонентів React, Vue і Svelte.
  - _Приклад_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Тип_: `boolean`
  - _Типово_: `false`
  - _Опис_: Також витягує прозові рядкові props компонентів, як-от `<SettingsRow hint="Shown in the sidebar" />`.
  - _Примітка_: Застосовується лише до елементів із великої літери (`SettingsRow`, `Menu.Item`) і до значень із двох і більше слів. Props-ідентифікатори та props стилів ніколи не витягуються: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Тип_: `boolean`
  - _Типово_: `true`
  - _Опис_: Повторно використовує результат витягування компонента, якщо з останньої збірки не змінилися ні його вихідний код, ні конфігурація компілятора, ні його декларація контенту, тож наступна збірка не витягує ті самі компоненти знову. Результати зберігаються в `.intlayer/cache/compiler`.
  - _Примітка_: Редагування компонента або файлу контенту, до якого його було витягнуто, повторно витягує лише цей компонент. Установіть `false`, щоб витягувати всі компоненти під час кожної збірки.

### Атрибути, що витягуються

У шаблонах JSX, Vue і Svelte компілятор витягує рядкове значення таких атрибутів на кожному елементі: `title`, `description`, `placeholder`, `alt`, `aria-label` і `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Додайте інші атрибути через `compiler.extractAttributes` або дозвольте компілятору вибирати прозові props ваших компонентів через `compiler.extractComponentProps`. Щоб залишити окреме значення поза словником, позначте його `intlayer-ignore-next-line` (див. нижче).

### Рядки, оголошені на рівні модуля

Рядки, оголошені поза компонентом (константа, масив конфігурації), зчитуються під час завантаження модуля. Натомість компілятор зчитує їхній словник при кожному зверненні, тож вони стежать за зміною локалі:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Скомпільовано в:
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

Властивості об'єктів стають геттерами, а функції зчитують словник під час виклику. Значення, обчислене один раз на рівні модуля, як-от `const LABEL = "Theme"` або рядок усередині масиву, зберігає локаль того моменту. Збірка перелічує такі рядки в попередженні. Перемістіть їх у компонент, функцію або властивість об'єкта, щоб вони стежили за локаллю.

### Виключення рядків із видобування

Компілятор видобуває кожен рядок, схожий на видимий користувачу текст, включно з окремими словами, як-от `Save`, `Settings` чи `Counter`. Він не може відрізнити підпис від власної назви чи назви бренду, тож позначайте їх директивою в коментарі:

- `intlayer-ignore-next-line`: пропускає рядки наступного рядка коду. Якщо розмістити її над елементом JSX, Vue чи Svelte, вона також пропускає текст і атрибути елемента.
- `intlayer-ignore-line`: пропускає рядки власного рядка коду.
- `intlayer-ignore-file`: пропускає весь файл. Розмістіть її на початку файлу.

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

У шаблонах Vue, Svelte та Angular використовуйте HTML-коментар: `<!-- intlayer-ignore-next-line -->`. У шаблоні Pug використовуйте `//- intlayer-ignore-next-line`.

[розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md) пише ці коментарі за вас: кожен рядок із жорстко заданим текстом закінчується підказкою `Extract · Ignore` у файлах React, Vue, Svelte та Angular.

- [розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

Елемент із `translate="no"` зберігає текст і атрибути як є, у шаблонах JSX, Vue, Svelte та Angular:

```html
<span translate="no">Intlayer</span>
```

Правило ESLint `intlayer/no-raw-text` читає ті самі директиви, тож пропущені рядки теж не позначаються.

### Заповнення відсутніх перекладів

Intlayer надає CLI-інструмент, який допоможе заповнити відсутні переклади. Ви можете використовувати команду `intlayer` для перевірки та заповнення відсутніх перекладів у вашому коді.

```bash packageManager="npm"
npx intlayer test         # Перевірити наявність відсутніх перекладів
```

```bash packageManager="yarn"
yarn intlayer test         # Перевірити наявність відсутніх перекладів
```

```bash packageManager="pnpm"
pnpm intlayer test         # Перевірити наявність відсутніх перекладів
```

```bash packageManager="bun"
bun x intlayer test         # Перевірити наявність відсутніх перекладів
```

```bash packageManager="npm"
npx intlayer fill         # Заповнити відсутні переклади
```

```bash packageManager="yarn"
yarn intlayer fill         # Заповнити відсутні переклади
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Заповнити відсутні переклади
```

```bash packageManager="bun"
bun x intlayer fill         # Заповнити відсутні переклади
```

### Екстракція

Intlayer надає CLI-інструмент, який допоможе вам витягти контент із вашого коду. Ви можете використовувати команду `intlayer extract`, щоб витягти контент із вашого коду.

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

У проєкті Angular `intlayer extract` переписує кожен компонент разом із його шаблоном, вбудованим (`template`) або у файлі `templateUrl`. Клас читає контент через поле signal, `content = useIntlayer('key')`: шаблон через `content().title`, методи через `this.content().title.value`. Текстове поле стає getter, щоб слідувати локалі; поле, яке код перепризначає, зберігає текст локалі, в якій його було створено.

### Перевірка в CI

`intlayer extract --check` витягує всі компоненти в пам'яті й нічого не записує. Команда завершується з кодом 1, якщо текст відсутній у своєму словнику (витягування під час збірки) або в компоненті ще залишився текст для витягування (`compiler.saveComponents`).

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

> Для отримання детальнішої інформації див. [документацію CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

- [документацію CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

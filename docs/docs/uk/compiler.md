---
createdAt: 2025-09-09
updatedAt: 2026-12-26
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
    changes: 'Вибір місця для витягнутого контенту за допомогою правил контенту. `compiler.output`, `compiler.noMetadata` і `compiler.dictionaryKeyPrefix` замінено. Витягування працює без шляху виводу, а також у файли повідомлень next-intl, i18next, vue-i18n, react-intl або Lingui. Витягування шаблонів Angular і Pug-шаблонів Vue, `translate="no"` пропускається, розбір файлів Flow, додано `intlayer extract --check`'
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

**Intlayer Compiler** автоматизує інтернаціоналізацію (i18n). Він сканує вихідний код (JSX, TSX, JS, TS, Vue, Svelte, Astro, а також шаблони Angular через `intlayer extract`), витягує контент і генерує файли словників. Контент залишається поруч із компонентами, а Intlayer підтримує словники синхронізованими.

![Intlayer Compiler перетворює текст із Home.tsx на файл home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Чому використовувати Intlayer Compiler?

- **Автоматизація**: Усуває ручне копіювання та вставляння контенту у словники.
- **Швидкість**: Оптимізоване витягування контенту забезпечує швидкість процесу збірки.
- **Досвід розробника**: Тримайте декларації контенту там, де вони використовуються, що покращує підтримуваність.
- **Оновлення в реальному часі**: підключається до Hot Module Replacement (HMR), тож змінений компонент витягується повторно прямо під час розробки.

Див. статтю в блозі [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md) для глибшого порівняння.

- [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)

## Чому не використовувати Intlayer Compiler?

Компілятор працює «з коробки», але має компроміси:

- **Евристична неоднозначність**: компілятору доводиться вгадувати, що є видимим користувачу контентом, а що логікою застосунку (`className="active"`, коди статусів, ID продуктів). У складній кодовій базі очікуйте хибних спрацьовувань або пропущених рядків, які виправляються анотаціями та винятками.
- **Лише статичне вилучення**: вилучення спирається на статичний аналіз. Рядки, що існують тільки під час виконання (коди помилок API, поля CMS тощо), неможливо виявити чи перекласти, тож для них усе одно потрібна runtime-стратегія i18n.

Для глибшого архітектурного порівняння див. статтю в блозі [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md).

- [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)

Щоб автоматизувати i18n і зберегти повний контроль над контентом, можна натомість запускати команду `intlayer extract` (див. [документацію CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)) або команду `Intlayer: extract content to Dictionary` розширення Intlayer для VS Code (див. [документацію розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)).

- [документацію CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)
- [документацію розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

## Використання

> Найшвидше підключити компілятор командою `npx intlayer init --interactive`: коли вона запитає, як ви оголошуєте контент, оберіть структуру, і вона запише відповідне правило контенту. Див. [довідку з команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md). У Next.js і Vite компілятор вмикається, щойно задано `compiler.enabled`. Без правил витягнутий контент записується в `./{{fileName}}.content.ts` поруч із кожним компонентом.

<Tabs>
 <Tab value='vite'>

### Vite

У застосунках на Vite (React, Vue, Svelte тощо) компілятор є частиною плагіна `intlayer()` з `vite-intlayer`. Окремий плагін реєструвати не потрібно.

#### Встановлення

```bash
npm install vite-intlayer
```

#### Налаштування

Плагін `intlayer()` уже містить компілятор. Він активується, щойно в `intlayer.config.ts` задано `compiler.enabled` (див. [Власна конфігурація](#користувацька-конфігурація) нижче):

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

- **Vue**: Обробляється `@intlayer/vue-compiler`, що входить до `vue-intlayer`.

- **Svelte**: Обробляється `@intlayer/svelte-compiler`, що входить до `svelte-intlayer`.

- **Vue з Pug** (`<template lang="pug">`): читається через пакет `pug`, який ваш проєкт уже встановлює для його компіляції.

Додаткові пакети не потрібні: обидва екстрактори постачаються з уже встановленим пакетом фреймворка.

 </Tab>
 <Tab value='nextjs'>

### Next.js

У Next.js компілятор працює як loader бандлера, `next-intlayer/extractor-loader`. `withIntlayer` реєструє його **і** для Turbopack, і для webpack, тож писати `babel.config.js` не потрібно.

#### Встановлення

```bash
npm install @intlayer/babel
```

#### Налаштування

Встановіть `@intlayer/babel` і обгорніть `next.config.ts` у `withIntlayer`, який потім зареєструє loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader обробляє файли `.tsx`, `.jsx` і `.js` (з Turbopack до Next.js 16 лише `.tsx` і `.jsx`), але не `.ts`. Він запускається перед `next-swc-loader`, тому читає ваш оригінальний JSX. Під час компіляції кожного файлу його контент витягується у файли `.content` і збирається в `.intlayer`.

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

Потім контент ваших компонентів витягується у словники під час збірки.

 </Tab>
</Tabs>

### Користувацька конфігурація

Щоб налаштувати поведінку компілятора, змініть файл `intlayer.config.ts` у корені проєкту. Куди потрапляє контент кожного компонента, його ключ словника та цільовий формат задаються [правилами контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md). Запустіть `npx intlayer config explain <component>`, щоб побачити правило, застосоване до компонента.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Куди записується витягнутий контент: перемагає найточніший glob `code`.
   * Без правила: `./{{fileName}}.content.ts` поруч із кожним компонентом.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Сторінки потрапляють у файли повідомлень next-intl, один ключ на компонент
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Вказує, чи має бути увімкнено компілятор.
     * Встановіть значення 'build-only', щоб пропустити компілятор під час розробки та прискорити запуск.
     */
    enabled: true,

    /**
     * Вказує, чи мають компоненти зберігатися після трансформації.
     * Таким чином компілятор можна запустити лише один раз для трансформації додатка, а потім видалити.
     */
    saveComponents: false,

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
```

### Довідник з конфігурації компілятора

Задайте ці параметри в блоці `compiler` файлу `intlayer.config.ts`:

- **enabled**:
  - _Тип_: `boolean | 'build-only'`
  - _Типово_: `false`
  - _Опис_: Вказує, чи має бути увімкнено компілятор.

- **saveComponents**:
  - _Тип_: `boolean`
  - _Типово_: `false`
  - _Опис_: Вказує, чи мають компоненти зберігатися після трансформації.
    - Якщо `true`, компілятор переписує файл компонента на диску. Зміна постійна, тож після цього компілятор можна прибрати.
    - Якщо `false`, він впроваджує виклик `useIntlayer()` лише в результат збірки, у пам'яті. Вихідні файли залишаються незмінними.

- **extractAttributes**:
  - _Тип_: `string[]`
  - _Типово_: `undefined`
  - _Опис_: атрибути, що витягуються з кожного елемента, на додачу до вбудованих `title`, `description`, `placeholder`, `alt`, `aria-label` та `label`. Застосовується до компонентів React, Vue, Svelte та Angular.
  - _Приклад_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Тип_: `boolean`
  - _Типово_: `false`
  - _Опис_: Також витягує прозові рядкові props компонентів, як-от `<SettingsRow hint="Shown in the sidebar" />`.
  - _Примітка_: Застосовується лише до елементів із великої літери (`SettingsRow`, `Menu.Item`) і до значень із двох і більше слів. Props-ідентифікатори та props стилів ніколи не витягуються: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Тип_: `boolean`
  - _Типово_: `true`
  - _Опис_: повторно використовує вилучення компонента, якщо його код, конфігурація компілятора та декларація контенту не змінювалися з останньої збірки. Результати зберігаються в `.intlayer/cache/compiler`.
  - _Примітка_: Редагування компонента або файлу контенту, до якого його було витягнуто, повторно витягує лише цей компонент. Установіть `false`, щоб витягувати всі компоненти під час кожної збірки.

### Атрибути, що витягуються

У шаблонах JSX, Vue, Svelte та Angular компілятор витягує рядкове значення цих атрибутів у кожного елемента: `title`, `description`, `placeholder`, `alt`, `aria-label` та `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Додайте інші атрибути через `compiler.extractAttributes` або дозвольте компілятору вибирати прозові props ваших компонентів через `compiler.extractComponentProps`. Щоб залишити окреме значення поза словником, позначте його `intlayer-ignore-next-line` (див. нижче).

### Рядки, оголошені на рівні модуля

Рядки, оголошені поза компонентом (константа, масив конфігурації), читаються один раз, під час завантаження модуля. Тому компілятор читає їхній словник при кожному доступі, і вони реагують на зміну locale:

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

Властивості об'єктів стають геттерами, а функції читають словник під час виклику. Значення, обчислене один раз на рівні модуля (`const LABEL = "Theme"` або рядок у масиві), зберігає locale того моменту, і збірка показує його в попередженні. Перенесіть його в компонент, функцію або властивість об'єкта, щоб воно реагувало на locale.

### Виключення рядків із видобування

Компілятор витягує кожен рядок, схожий на текст для користувача, навіть окремі слова (`Save`, `Settings`, `Counter`). Він не відрізняє підпис від власної назви чи бренду, тому позначайте їх директивою в коментарі:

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

[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md) саме пише ці коментарі: у файлах React, Vue, Svelte та Angular кожен рядок із захардкодженим текстом закінчується `Extract · Ignore` (`Ignore` з'являється, коли компілятор увімкнено).

- [розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

Елемент із `translate="no"` зберігає текст і атрибути як є, у шаблонах JSX, Vue, Svelte та Angular:

```html
<span translate="no">Intlayer</span>
```

Правило ESLint `intlayer/no-raw-text` читає ті самі директиви, тож пропущені рядки теж не позначаються.

### Заповнення відсутніх перекладів

За допомогою CLI знайдіть відсутні переклади та заповніть їх:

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

Щоб витягнути контент із коду, виконайте:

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

У проєкті Angular `intlayer extract` переписує кожен компонент разом із шаблоном, вбудованим (`template`) або у файлі `templateUrl`. Клас читає контент через signal-поле, `content = useIntlayer('key')`: `content().title` у шаблоні, `this.content().title.value` у методах. Текстове поле стає геттером, щоб реагувати на locale; поле, якому код присвоює значення, зберігає locale, з якою його створено.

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

## Поширені запитання

<FAQ>

<Question title="Як автоматично витягнути захардкожені strings у файли перекладів?">

Виконайте `npx intlayer extract`, щоб одноразово перенести текст компонентів у файли контенту. Щоб робити це під час кожного збирання, задайте `compiler.enabled: true` в `intlayer.config.ts`: у Vite витягуванням тоді займається плагін `intlayer()`, а в Next.js це робить `withIntlayer`, щойно встановлено `@intlayer/babel`. За замовчуванням кожен компонент отримує поруч файл `.content.ts`.

</Question>

<Question title="Чому Intlayer Compiler не витягує деякий захардкожений текст?">

Витягування спирається на статичний аналіз, тому текст, який існує лише під час виконання, наприклад повідомлення про помилку від API, знайти неможливо. Для власного атрибута потрібен `compiler.extractAttributes`, а для тексту, переданого як prop компонента, може знадобитися `compiler.extractComponentProps`. Також перевірте, чи немає `translate="no"` або коментаря `intlayer-ignore`. У Next.js loader не обробляє файли `.ts`.

</Question>

<Question title="Чи перекладає Intlayer Compiler мій контент?">

Витягування та переклад це два окремі кроки. Компілятор переносить ваш текст у словники мовою, якою ви його написали. Щоб додати інші локалі, виконайте `npx intlayer test` і отримайте список відсутніх перекладів, а потім [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md), щоб перекласти їх за допомогою AI. Перевіряйте згенеровані переклади так само, як будь-які інші зміни в коді.

</Question>

<Question title="Чи може Intlayer Compiler записувати в JSON-файли next-intl або i18next?">

Так. Правило контенту з `format` спрямовує витягнутий текст у файли повідомлень next-intl, i18next, vue-i18n, react-intl або Lingui замість файлів `.content.ts`. Компоненти обираються через glob `code`, тож для однієї частини застосунку можна зберегти поточну структуру файлів. Див. [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md).

</Question>

</FAQ>

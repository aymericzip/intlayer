---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: Оптимізація розміру бандлу та продуктивності i18n
description: Зменште розмір бандлу вашого застосунку завдяки оптимізації контенту інтернаціоналізації (i18n). Дізнайтеся, як використовувати tree shaking та ліниве завантаження (lazy loading) для словників за допомогою Intlayer.
keywords:
  - Bundle Optimisation
  - Content Automation
  - Dynamic Content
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
    changes: "Виклик `getIntlayer` через await, щоб режим імпорту застосовувався і до контенту поза компонентами"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Посилання на оптимізацію завантаження в розділі динамічного режиму"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` та `minify` тепер працюють у Next.js через `@intlayer/swc`, файл `babel.config.js` не потрібен"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Перелік плагінів Babel у потрібному порядку конвеєра (extract → purge → minify → optimize) у довідкових таблицях. Додано `intlayerPurgeBabelPlugin` та `intlayerMinifyBabelPlugin` для Babel/Webpack; уточнено порядок конвеєра плагінів"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Додано опції `minify` та `purge` до конфігурації збірки"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Оптимізація розміру бандлу та продуктивності i18n

<iframe title="Усе про i18n: повний посібник з інтернаціоналізації вебу" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

В i18n-бібліотеках на основі JSON-файлів, якщо не розділити контент на namespaces вручну, користувачі часто завантажують переклади всіх сторінок і, можливо, всіх мов, щоб переглянути одну сторінку.

**Intlayer вирішує це під час збірки.** Він визначає, які словники використовує кожен компонент, і додає в бандл лише цей контент.

## Зміст

<TOC />

## Проблеми, про які слід пам'ятати

Рішення i18n додає вагу до вашого бандла п'ятьма способами. Intlayer усуває кожен із них:

1. **Код бібліотеки.** Функції Intlayer невеликі, мають спільну логіку та підтримують tree-shaking: бандлер відкидає ті, які ви не використовуєте.

2. **Вміст з інших сторінок та локалей.** Середня бібліотека i18n важить від 5 КБ до 25 КБ, тоді як текстовий вміст сторінки в JS-чанці становить від 20 КБ до 60 КБ. Справжні витрати полягають у витоку контенту: додаток із 10 сторінками 10 мовами може завантажувати вміст 100 сторінок, коли потрібна лише **одна**. Під час збірки (плагіни Babel / SWC / Vite) Intlayer завантажує лише контент поточної сторінки, а в режимі імпорту `dynamic` лише поточну локаль.

   ![Теоретичний витік контенту за архітектурою](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   Графік оцінює ці витрати для 1–10 сторінок 1–10 мовами з приблизно 30 КБ тексту на сторінку. Динамічний імпорт усуває вісь мов, вміст на рівні компонентів усуває вісь сторінок, і лише їх комбінація зберігає розмір навантаження незмінним.

3. **Невикористовувані функції.** Cookies, local storage, URL-префікси, fallback контенту, формат повідомлень ICU: кожна додає логіку. Замість генерувати код у вашу кодову базу (як Paraglide) Intlayer під час збірки підставляє змінні середовища з конфігурації, тож бандлер видаляє непотрібні функції.

4. **Невикористаний і надлишковий контент.** У Vite та Next.js Intlayer може [очищати](#очищення-видалення-невикористаних-полів) поля словників, які ваш код ніколи не читає, і [мініфікувати](#мініфікація-перейменування-ключів-полів) решту ключів.

5. **Дубльований вміст.** Словники зі спільним ключем, незалежно від того, походять вони з кількох файлів `.content` чи з локальних та віддалених ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)) джерел, об'єднуються в єдиний словник.

## Як це працює

Intlayer використовує **підхід на рівні компонентів (per-component approach)**. На відміну від глобальних JSON-файлів, ваш контент визначається поруч із вашими компонентами або всередині них. Під час збірки Intlayer:

1. **Аналізує** ваш код, щоб знайти виклики `useIntlayer`.
2. **Збирає** відповідний контент словників.
3. **Замінює** виклик `useIntlayer` на оптимізований код, опираючись на вашу конфігурацію.

Це гарантує, що:

- Якщо компонент не імпортується, його контент не включатиметься до бандлу (Dead Code Elimination).
- Якщо компонент завантажується ліниво (lazy-loaded), його контент також буде завантажено ліниво.

## Налаштування за платформами

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js потребує плагіна `@intlayer/swc`, оскільки Next.js використовує SWC для збірок. Починаючи з **v9.2.1** цей єдиний пакет охоплює весь конвеєр, оптимізацію (переписування імпортів), purge та мініфікацію.

> Цей плагін не встановлюється автоматично, адже плагіни SWC для Next.js ще мають експериментальний статус. У майбутньому це може змінитися.

> **Потрібен Next.js 14.2.x або 15.2.0 чи новіший.** Wasm-плагін завантажується лише в тій версії Next.js, чий SWC розуміє його формат, тому `@intlayer/swc` містить окрему збірку для кожного діапазону версій, а `withIntlayer` обирає потрібну. В інших версіях (нижче 14.2, 15.0 і 15.1) плагін не реєструється. Такі збірки все одно завершуються успішно, просто без оптимізації бандла.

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

Після встановлення Intlayer автоматично виявить і почне використовувати цей плагін.

Проходи **purge та мініфікації** (видалення й перейменування полів) не потребують ані додаткового пакета, ані `babel.config.js`. Оберніть свою конфігурацію в `withIntlayer` і увімкніть прапорці в `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* ваша конфігурація */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // видаляє невикористані поля контенту зі зібраного JSON
    minify: true, // перейменовує ключі полів контенту на короткі псевдоніми
  },
};

export default config;
```

Під час `next build` `withIntlayer` аналізує ваші джерела, переписує скомпільовані словники та передає отримані таблиці перейменування полів до `@intlayer/swc`, який оновлює відповідні звернення до властивостей у вашому коді.

> Використовуйте асинхронний `withIntlayer`, а не `withIntlayerSync`. Синхронний варіант не запускає конвеєр аналізу, тож purge і мініфікація з ним не діють.

> Purge і мініфікація виконуються лише під час `next build`, конвеєр оптимізації вимкнено під час `next dev`.

**Раніші версії (до 9.2.1)** потребували `@intlayer/babel` і файл `babel.config.js`, що оголошує `intlayerPurgeBabelPlugin` та `intlayerMinifyBabelPlugin`. Цей файл більше не потрібен і його можна видалити.

 </Tab>
 <Tab value="vite">

### Vite

Vite використовує `@intlayer/babel`, залежність пакета `vite-intlayer`, тому реєструвати плагін не потрібно. Переписування імпортів за замовчуванням виконується в production-збірках. Purge та minify вимкнені, доки ви їх не ввімкнете.

Увімкніть `purge` та `minify`, встановивши відповідні прапорці (flags) в `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // видалити невикористані поля контенту із зібраних JSON-файлів
    minify: true, // перейменувати ключі полів на короткі псевдоніми
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (та Next.js з Babel)

Встановіть `@intlayer/babel`:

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

Додайте всі чотири плагіни до `babel.config.js` у правильному порядку:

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
    // Extract: переносить захардкоджений контент у словники (якщо compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: видаляє невикористані поля з .intlayer/**/*.json
    //    (зчитує прапорець build.purge з intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: перейменовує ключі полів у JSON та вихідному коді
    //    (зчитує прапорець build.minify з intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: переписує useIntlayer('key') → useDictionary(hash)
    //    Повинен стояти останнім, оскільки він видаляє ключ словника.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Довідка щодо плагінів

Оптимізація збірки від Intlayer розділена на кілька окремих плагінів, кожен з яких виконує лише одну задачу. Розуміння того, за що відповідає кожен із них, запобігає плутанині під час конфігурації.

### Плагіни Babel (`@intlayer/babel`)

Ці плагіни використовуються безпосередньо в `babel.config.js` для налаштувань на базі Webpack (Next.js із Babel, CRA, кастомний Webpack тощо).

Таблиця нижче перелічує їх у потрібному порядку конвеєра (у тому самому порядку, в якому вони мають бути в `babel.config.js`):

| Плагін                        | Що він робить                                                                                                                                     |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayerExtractBabelPlugin`  | Compiler: витягує захардкоджений контент із компонентів у словники (лише якщо задано `compiler.enabled`)                                          |
| `intlayerPurgeBabelPlugin`    | Сканує всі файли з кодом та видаляє **невикористані поля контенту** зі скомпільованих словників `.intlayer/**/*.json`                             |
| `intlayerMinifyBabelPlugin`   | **Перейменовує ключі полів контенту** на короткі літерні псевдоніми (`title` → `a`) у вихідному коді (у JSON-файлах їх перейменовує прохід purge) |
| `intlayerOptimizeBabelPlugin` | Переписує `useIntlayer('key')` на `useDictionary(hash)` та інжектить (вставляє) відповідний `import` словника                                     |

> **Порядок плагінів має значення.** У файлі `babel.config.js` плагіни `purge` та `minify` мають з'являтися **перед** плагіном `optimize`. Оскільки `optimize` замінює `useIntlayer('key')` на непрозорий (opaque) виклик `useDictionary(hash)`, він стирає інформацію про ключ словника. Але саме ця інформація потрібна на етапах `purge` та `minify`, щоб розпізнати, які поля контенту використовуються.

Кожен плагін Babel має відповідного помічника налаштувань (options helper), який зчитує `intlayer.config.ts` лише раз під час завантаження конфігурації та повертає підготовані значення:

| Options helper               | З яким плагіном використовується |
| :--------------------------- | :------------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`     |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`       |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`      |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin`    |

### Плагіни Vite (`vite-intlayer`)

Користувачі Vite **ніколи не конфігурують їх напряму**. Вони налаштовуються автоматично після виклику `intlayer()` у файлі `vite.config.ts`. Прапорці `build.purge` та `build.minify` в `intlayer.config.ts` вмикають та вимикають відповідну поведінку без необхідності вручну реєструвати додаткові плагіни.

| Внутрішній плагін Vite | Еквівалентна поведінка                                                                                             |
| :--------------------- | :----------------------------------------------------------------------------------------------------------------- |
| Usage analyzer         | Аналогічно до етапу аналізу плагіна `intlayerPurgeBabelPlugin`                                                     |
| Dictionary prune       | Аналогічно до етапу запису JSON плагіна `intlayerPurgeBabelPlugin`                                                 |
| Dictionary minify      | Те саме, що прохід перейменування в JSON у `intlayerPurgeBabelPlugin`                                              |
| Babel transform        | Аналогічно до перейменування у вихідному коді плагіном `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Плагін SWC (`@intlayer/swc`)

Користувачі Next.js **також ніколи не налаштовують це напряму**. Починаючи з **v9.2.1**, `withIntlayer()` у `next.config.ts` виконує весь конвеєр (purge, мініфікацію та переписування імпортів) спираючись лише на прапорці `build.purge` і `build.minify`.

Роботу поділено на дві частини, бо Wasm-плагін SWC перетворює по одному файлу за раз і не має доступу до файлової системи:

| Прохід                                                | Де виконується                   | Що робить                                                                                            |
| :---------------------------------------------------- | :------------------------------- | :--------------------------------------------------------------------------------------------------- |
| Аналіз використання + purge/мініфікація JSON          | Node, усередині `withIntlayer()` | Читає кожен вихідний файл компонента, переписує `.intlayer/**/*.json`, формує таблиці перейменування |
| Переписування вихідного коду (`content.title` → `.a`) | `@intlayer/swc` (Wasm)           | Застосовує таблиці перейменування до відповідних звернень до властивостей у вашому коді              |
| Переписування імпортів (`useIntlayer` → dict)         | `@intlayer/swc` (Wasm)           | Те саме, що `intlayerOptimizeBabelPlugin`                                                            |

Визначення того, _які_ поля не використовуються і _який_ псевдонім отримає кожне з них, потребує стану між файлами та файлового вводу-виводу, тож ця половина виконується в Node; плагін SWC отримує лише готові таблиці.

## Конфігурація

Ви можете контролювати те, як Intlayer оптимізує ваш бандл, за допомогою властивості `build` у файлі `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.UKRAINIAN],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Замінювати виклики useIntlayer() на прямі імпорти словників під час збірки.
    // undefined = auto (увімкнено для production-збірки), true = always, false = never.
    optimize: undefined,

    // Перейменовувати ключі полів контенту в скомпільованих словниках на короткі алфавітні
    // псевдоніми (напр. title → a). Зменшує розмір JSON; потребує увімкненого optimize.
    minify: true,

    // Видалити поля контенту, які жодного разу не викликалися (not accessed) у вихідному коді.
    // Потребує увімкненого optimize.
    purge: true,
  },
};

export default config;
```

> У більшості випадків рекомендується залишати для `optimize` значення за замовчуванням (`undefined`).

> Перегляньте повний довідник конфігурації для усіх доступних опцій: [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

### Опції збірки (Build Options)

| Властивість    | Тип                   | Значення за замовчуванням | Опис                                                                                                                                                                                                                                   |
| :------------- | :-------------------- | :------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined`               | Активує проходження оптимізації імпортів. `undefined` = активно лише під час production-збірок. `false` також вимикає `purge` та `minify`.                                                                                             |
| **`minify`**   | `boolean`             | `false`                   | Перейменовує ключі полів контенту у скомпільованих JSON-файлах на короткі алфавітні псевдоніми. Водночас змінює відповідні доступи до властивостей (property accesses) у вихідному коді. Не діятиме, якщо `optimize` дорівнює `false`. |
| **`purge`**    | `boolean`             | `false`                   | Вилучає зі скомпільованих JSON-файлів усі поля контенту, до яких немає жодного статичного звернення у вихідному коді. Не діятиме, якщо `optimize` дорівнює `false`.                                                                    |

### Мініфікація (перейменування ключів полів)

Властивість `build.minify` **не** мініфікує ваш фінальний JS-бандл це завдання виконує ваш bundler (збиральник). Вона зменшує розмір скомпільованих JSON-файлів словників шляхом заміни кожного визначеного користувачем ключа поля на короткий алфавітний псевдонім (alias):

```
// До мініфікації
{ "title": "Привіт", "subtitle": "Світ" }

// Після мініфікації
{ "a": "Привіт", "b": "Світ" }
```

Така сама заміна застосовується до всіх звернень (property accesses) у вашому вихідному коді. Таким чином, у скомпільованому коді `content.title` стає `content.a`. Поведінка під час виконання (runtime) залишається незмінною.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> Мініфікація пропускається, коли `optimize` становить `false`. Коли `editor.enabled` становить `true`, вона все одно виконується, але без етапу перейменування полів, візуальний редактор визначає правки через `keyPath`, тому оригінальні імена полів мають зберігатися.

> У Next.js мініфікація також пропускається, коли `@intlayer/swc` не встановлено або його неможливо завантажити (Next.js < 14.2, 15.0, 15.1). Плагін це та половина, що переписує звернення у вихідному коді, тож перейменування словників без нього залишило б ваш код таким, що читає імена полів, яких більше немає.

> Мініфікація також пропускається для словників, що завантажуються з `importMode: 'fetch'`, оскільки їхні JSON-дані постачаються з віддаленого API з оригінальними іменами полів, перейменування ключів на боці клієнта порушить зв'язок сервер/клієнт.

### Очищення (видалення невикористаних полів)

Функція `build.purge` аналізує, до яких полів контенту ви реально звертаєтеся у своєму вихідному коді, та видаляє всі інші поля зі скомпільованих JSON-файлів.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Приклад:** словник має п'ять полів, проте з них використовуються лише два:

```
// Перед очищенням
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Після очищення (у коді зверталися лише до title + subtitle)
{ "title": "…", "subtitle": "…" }
```

> Очищення пропускається, коли `optimize` становить `false`. Воно залишається активним, коли `editor.enabled` становить `true`, очищене поле не читає жоден компонент, тому редактор ніколи його не відображає. У Next.js воно також пропускається, якщо `@intlayer/swc` недоступний. Callers compat-адаптерів його не вимикають.

> Очищення також консервативно пропускається, коли вихідний файл не може бути розпарсений, або коли результат виклику `useIntlayer` присвоюється змінній і далі передається способами, які статичний аналізатор не може відстежити (наприклад, поширюється у вигляді spread-об'єкта чи передається як prop без деструктуризації). В таких випадках весь словник зберігається повністю.

### Режим імпорту (Import Mode)

Коли сторінок і локалей кілька, JSON може займати велику частину бандла. Опція `importMode` керує завантаженням словників.

### Глобальне визначення

Режим імпорту можна визначити глобально у файлі `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // За замовчуванням 'static'
  },
};

export default config;
```

### Визначення для окремого словника

Ви можете змінити (override) режим імпорту для окремих словників у їхніх файлах `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Перевизначити режим імпорту
  content: {
    // ...
  },
};

export default appContent;
```

| Властивість      | Тип                                | Значення за замовчуванням | Опис                                               |
| :--------------- | :--------------------------------- | :------------------------ | :------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'`                | Визначає, як завантажуються словники (див. нижче). |

`importMode` визначає, як контент словника потрапляє в компонент. Задайте його глобально в `dictionary` у `intlayer.config.ts` або для окремого словника в його файлі `.content`.

### 1. Статичний режим (Static Mode - `default`)

У статичному режимі Intlayer замінює виклик `useIntlayer` на `useDictionary` та інжектить словник безпосередньо у JS-бандл.

- **Плюси:** Миттєвий рендеринг (синхронний режим), нуль додаткових мережевих запитів під час гідратації.
- **Мінуси:** Бандл включає переклади для **всіх** доступних мов для конкретного компонента.
- **Найкраще підходить для:** Односторінкових програм (SPA).

**Приклад трансформованого коду:**

```tsx
// Ваш код
const content = useIntlayer("my-key");

// Ілюстрація оптимізованого коду після трансформації (Static)
// Це лише для наочності, фактичний код дещо відрізнятиметься з міркувань оптимізації
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      uk: "Мій заголовок",
    },
  },
});
```

### 2. Динамічний режим (Dynamic Mode)

У динамічному режимі Intlayer замінює виклик `useIntlayer` на `useDictionaryDynamic`. Він використовує `import()` (механізм, схожий на Suspense) для лінивого завантаження виключно того JSON, який потрібен для поточної локалі.

- **Плюси:** **Tree shaking на рівні локалі.** Користувач, який переглядає англійську версію сторінки, завантажить _тільки_ англійський словник. Український словник ніколи не завантажиться.
- **Мінуси:** один мережевий запит на словник під час гідратації (Vite групує їх за секціями сторінки).
- **Найкраще підходить для:** Великих текстових блоків, статей або програм із підтримкою великої кількості мов, де розмір бандлу має критичне значення.

**Приклад трансформованого коду:**

```tsx
// Ваш код
const content = useIntlayer("my-key");

// Ілюстрація оптимізованого коду після трансформації (Dynamic)
// Це лише для наочності, фактичний код дещо відрізнятиметься з міркувань оптимізації
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    uk: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/uk.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> У production-збірках Intlayer починає ці завантаження заздалегідь і чекає їх завершення перед показом сторінки. Динамічний режим відображається без заглушки завантаження. Винятки: Next.js 14 і Next.js 15 з Turbopack. Див. [Оптимізація завантаження](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/load_optimization.md).

> Якщо використовується `importMode: 'dynamic'` і на сторінці є 100 компонентів, що застосовують `useIntlayer`, браузер намагатиметься ініціювати 100 окремих запитів (fetch). Аби уникнути цього "водоспаду" (waterfall) запитів, згрупуйте контент у меншу кількість `.content` файлів (наприклад, по одному словнику на секцію сторінки), замість створювати окремий словник для кожного атомного компонента. Ви також можете використовувати кілька `.content` файлів із однаковим ключем, Intlayer самостійно об'єднає їх в єдиний словник.

### 3. Режим Fetch (Fetch Mode)

Працює подібно до динамічного режиму, але спершу намагається завантажити словники за допомогою Intlayer Live Content API. Якщо API-виклик не вдається здійснити або контент не позначено для живого оновлення, система повертається до динамічного імпорту.

**Приклад трансформованого коду:**

```tsx
// Ваш код
const content = useIntlayer("my-key");

// Оптимізований код (Fetch)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    uk: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/uk"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Більше інформації можна знайти у документації до Studio: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

> Режим fetch не очищає і не перейменовує JSON, який віддає віддалений API: у ньому залишаються оригінальні назви полів.

### Читання контенту поза компонентами

Щоб оптимізувати контент, який завантажують клієнтські функції, замініть `getIntlayer("my-key", locale)` на async-виклик `await getIntlayer("my-key", locale)`. У режимах `dynamic` і `fetch` тоді завантажується лише потрібний контент.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/intlayer/getIntlayer.md#очікування-контенту-через-await)

## Підсумок: Статичний чи Динамічний?

| Характеристика             | Статичний режим (Static Mode)                   | Динамічний режим (Dynamic Mode)         |
| :------------------------- | :---------------------------------------------- | :-------------------------------------- |
| **Розмір JS-бандлу**       | Більший (включає всі мови для цього компонента) | Найменший (лише код, без контенту)      |
| **Початкове завантаження** | Миттєве (Контент вже є у бандлі)                | Незначна затримка (завантаження JSON)   |
| **Мережеві запити**        | 0 додаткових запитів                            | 1 запит на один ключ словника           |
| **Tree Shaking**           | На рівні компонента                             | На рівні компонента + на рівні локалі   |
| **Найкраще підходить для** | UI-компонентів, невеликих програм               | Насичених текстом сторінок, безлічі мов |

## Проаналізуйте свій бандл

Аналізатор бандла будує treemap скомпільованого коду. Він показує, які JSON-файли важкі, які бібліотеки займають найбільше місця і де розділити код.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite під капотом використовує Rollup. Плагін `rollup-plugin-visualizer` створює інтерактивний HTML-файл, що відображає розмір кожного модуля у вашому графі.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Автоматично відкрити звіт у браузері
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

Для проєктів, що використовують App Router та Turbopack, Next.js надає вбудований експериментальний аналізатор, який не потребує додаткових залежностей.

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

Якщо ви збираєте Next.js з Webpack, використовуйте офіційний аналізатор бандла, який вмикається змінною середовища під час збірки.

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
  // Ваш конфіг Next.js
});
```

**Використання:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Стандартний Webpack

Для Create React App (ejected), Angular або кастомних налаштувань Webpack скористайтеся галузевим стандартом `webpack-bundle-analyzer`.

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

## Поширені запитання

<FAQ>

<Question title="Як зробити tree-shaking JSON-файлів перекладів?">

Bundler не може відкинути невикористані ключі з JSON-файлу, який читається через пошук за рядками. Intlayer працює під час збирання: він замінює кожен виклик `useIntlayer('key')` на імпорт лише цього словника, тому компоненти, які ви не імпортуєте, не приносять контенту. Задайте `build.purge: true`, щоб також видаляти невикористані поля, і `dictionary.importMode: 'dynamic'`, щоб завантажувати по одній локалі.

</Question>

<Question title="Чому невикористані поля перекладів досі в моєму бандлі після ввімкнення purge?">

Переконайтеся, що дивитеся на production-збірку і що `build.optimize` не дорівнює `false`. У Next.js встановіть `@intlayer/swc` і використовуйте `withIntlayer`, а не `withIntlayerSync`. Purge також залишає словник цілком, коли вихідний файл не вдається розпарсити або коли результат `useIntlayer` передається так, що статичний аналіз не може це простежити, наприклад через spread в об'єкт.

</Question>

<Question title="Як перевірити, чи не містить мій бандл непотрібні переклади?">

Зберіть production-версію та відкрийте аналізатор бандла: `rollup-plugin-visualizer` для Vite, `next experimental-analyze` для Turbopack або `@next/bundle-analyzer` і `webpack-bundle-analyzer` для Webpack. Потім пошукайте в чанках, які завантажує одна сторінка, речення з іншої сторінки та переклад іншою мовою. Якщо знайдете хоч щось із цього, контент протікає.

</Question>

</FAQ>

---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: Плагін ESLint | Правила лінтингу для Intlayer
description: "Знаходьте жорстко задані рядки, динамічні виклики, які компілятор Intlayer не може оптимізувати, і невикористаний контент за допомогою eslint-plugin-intlayer для ESLint і oxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Лінтинг
  - i18n
  - Інтернаціоналізація
  - no-raw-text
  - Жорстко закодовані рядки
  - Невикористані переклади
  - Мертвий вміст
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access повідомляє про вкладені поля та пропонує select(). Додано правило no-direct-database-import"
  - version: 9.8.5
    date: 2026-11-22
    changes: "Додано правило no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Початкова історія"
author: aymericzip
---

# Плагін ESLint x OXLint

`eslint-plugin-intlayer` виявляє ті типи помилок i18n, які TypeScript не здатний помітити:

1. **Жорстко закодований текст**, який так і не потрапив до словника.
2. **Динамічні виклики**, які проходять перевірку типів і виконуються, але які компілятор Intlayer не може оптимізувати.
3. **Контент, використаний як рядок** без `.value`, що ламає типи після ввімкнення візуального редактора.
4. **Мертвий вміст (Dead content)**: словники та поля, які ніде в проєкті не зчитуються (за бажанням/opt-in).

Невідомі ключі словників, невідомі шляхи до полів та відсутні локалі вже є помилками компіляції, тому плагін не дублює їх повідомлення.

## Встановлення

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

Потрібен ESLint 9 або новішої версії (flat config). ESLint 10 підтримується. Для `bun lint` потрібен Bun 1.5 або новіший.

## Використання

Плагін працює в ESLint, [oxlint](https://oxc.rs) і [`bun lint`](https://bun.com/docs/lint): ті самі правила, ті самі параметри.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Або розгорніть конфігурацію та задайте рівні самостійно:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

Два застереження: підтримка JS-плагінів в oxlint все ще на стадії альфа, і oxlint не підтримує кастомні парсери, тому файли `.vue`, `.svelte`, `.astro` та шаблони Angular там не лінтяться. Запускайте oxlint для ваших файлів JS/TS/JSX, а для решти використовуйте ESLint.

Правило `no-unused-content` навмисно виключено вище: йому потрібні робоча директорія та шлях до перевіреного файлу з контексту правила, чого альфа-міст для JS-плагінів не гарантує. Запускайте його під ESLint або `bun lint`.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` читає той самий `.oxlintrc.json`, що й oxlint. Усі правила працюють у ньому, зокрема `no-unused-content`:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Якщо в проєкті вже є `eslint.config.mjs`, `bun lint` запускає його як є, разом із парсерами, тому файли, які читає власний парсер (`.vue` з `vue-eslint-parser`, …), теж перевіряються. Див. [Фреймворки](#фреимворки). Якщо є обидва файли, виберіть один за допомогою `--flavor=eslint` або `--flavor=oxlint`.

Якщо в `package.json` є скрипт `lint`, `bun lint` запускає цей скрипт. Замініть скрипт на `bun lint` або передайте `--no-script`.

  </Tab>
</Tabs>

### Конфігурації (Configs)

| Конфігурація    | `no-raw-text`                       | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ----------------------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                                | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ рядкові літерали поза JSX) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                                 | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` навмисно залишає `no-raw-text` зі статусом `warn`: застосування правила до наявної кодової бази виявить усі неперекладені рядки одночасно, що не повинно ламати збірку з першого ж дня.

`enforce-adapter-import` типово вимкнено, увімкніть його явно, якщо це необхідно.

`no-unused-content` вимкнено в усіх пресетах, включно зі `strict`. Це єдине правило, яке зчитує конфігурацію Intlayer і сканує вихідні файли з диска, тому його ввімкнення має бути свідомим вибором.

## Правила

### `no-raw-text`

Повідомляє про текст для користувача, який не оголошено у словнику. Використовує ту саму логіку виявлення, що й `intlayer extract`, тому назви брендів, класи CSS та технічні ідентифікатори ігноруються.

```jsx
// ✗ Повідомлено
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ Усе добре
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

Файли оголошення вмісту (`*.content.ts`, …) пропускаються.

Щоб виправити весь файл одночасно, виконайте `npx intlayer extract`, і компілятор автоматично перенесе рядки до словника.

**Параметри**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Атрибути, значенням яких є текст для користувача.
      // Типово: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // Елементи, вміст яких ніколи не є текстом для користувача.
      // Типово: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Регулярні вирази для тексту, про який ніколи не слід повідомляти.
      ignorePatterns: ["^Powered by"],

      // Повідомляти також про рядкові літерали поза розміткою. Типово: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Вимагає, щоб ключ словника був рядковим літералом.

Компілятор може попередньо завантажити словник лише тоді, коли може прочитати ключ безпосередньо в місці виклику. У разі використання обчислюваного ключа оптимізація мовчки пропускається, і замість цього в бандл включаються всі словники.

```typescript
// ✗ Повідомлено
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Змінна все одно не є літералом
const key = "home";
useIntlayer(key);

// ✓ Усе добре
useIntlayer("home");
getTranslations({ namespace: "home" });
```

Це стосується `useIntlayer`, `getIntlayer` та всіх адаптерів сумісності (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

Вимагає, щоб поле, яке зчитується зі словника, було статично відомим.

Компілятор не може визначити, який ключ читає динамічний доступ, тому він залишає всю гілку в бандлі й не мініфікує її ключі. Про такий доступ повідомляється на будь-якій глибині.

```typescript
// ✗ Повідомлено
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ Усе добре
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` оголошено через select()
t("hero.title");
```

Щоб читати контент за значенням, відомим лише в рантаймі, оголосіть поле за допомогою [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/select.md) і викличте його:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

Вимагає `.value`, коли контент використовується як рядок. Виправляється автоматично.

З `editor.enabled: true` кожне поле, яке повертає `useIntlayer` / `getIntlayer`, є вузлом для рендерингу (`ReactNode`, `JSX.Element`, `VNode`…), а не рядком, тому наведені нижче форми перестають проходити перевірку типів. `.value` містить рядок в обох режимах.

```tsx
const content = useIntlayer("home");

// ✗ Повідомлено
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ Усе добре
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // рендериться як вузол
<Card title={content.title} />; // props компонента можуть приймати вузол
html`<h1>${content.title}</h1>`; // tagged templates (Lit) отримують вузол
```

Також прибирає `.value` з дочірнього елемента JSX: `<h1>{content.title.value}</h1>` стає `<h1>{content.title}</h1>`, щоб візуальний редактор міг виділити текст. Стосується React, Next.js, Preact, Solid і React Native.

Охоплює React, Next.js, Preact, Solid, React Native, Vue (script і прив'язки `:attr`), Svelte (script і читання `$content` у розмітці), Angular (`content().title`), Lit, vanilla та Astro. `getIntlayer` з `intlayer` і серверні адаптери повертають звичайні рядки й не перевіряються.

### `no-direct-database-import`

Повідомляє про імпорт query або mutation з файлу `.db`. У клієнтському бандлі такий імпорт завершується помилкою `SERVER_ONLY` і може додати серверний код. Викликайте функцію через її `key`, імпортований з `@intlayer/db`, зокрема й на сервері. Імпорт типів дозволено.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

Віддає перевагу адаптеру сумісності `@intlayer/*` перед оригінальним пакетом. Оригінальний пакет переходить в Intlayer лише за наявності налаштованого псевдоніма бандлера; адаптер працює завжди. Підтримує автовиправлення через `--fix`.

```typescript
// ✗ Повідомлено
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ Усе добре
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Типово вимкнено.** Повідомляє про вміст, який ніде в проєкті не зчитується, а також про ключі словників, оголошені в кількох місцях.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Повідомляється, якщо жоден виклик у проєкті не запитує "home"
  content: {
    title: t({ uk: "Заголовок", en: "Title" }),

    // ✗ Повідомляється, якщо ніщо не зчитує `hero`
    hero: {
      subtitle: t({ uk: "Підзаголовок", en: "Subtitle" }),
    },
  },
};
```

На відміну від інших правил, це не може дати відповідь лише за поточним файлом: поле не використовується лише відносно всього проєкту. На першій декларації контенту в запуску lint воно завантажує вашу конфігурацію Intlayer, збирає за glob вихідні файли, оголошені в цій конфігурації (`build.traversePattern`, glob `code` правил контенту), і запускає той самий аналізатор використання, що стоїть за `@intlayer/lsp` і закресленням "unused" у розширенні VS Code. Результат кешується на `cacheTtl` мілісекунд, тож сканування виконується один раз за запуск, а не для кожного файлу.

**Параметри**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Повідомляти про ключі словників, на які ніщо не посилається. Типово: true
      reportUnusedDictionaries: true,

      // Повідомляти про поля вмісту, які ніщо не зчитує. Типово: true
      reportUnusedFields: true,

      // Повідомляти про продубльовані ключі, оголошені в кількох місцях. Типово: true
      reportDuplicateKeys: true,

      // Регулярні вирази для шляхів полів, про які ніколи не слід повідомляти.
      ignoreFields: ["^meta"],

      // Корінь проєкту, з якого починається сканування. Типово: робоча директорія ESLint
      baseDir: process.cwd(),

      // Час повторного використання результату сканування проєкту (у мс). Типово: 30000
      cacheTtl: 30000,
    },
  ],
}
```

Зменште `cacheTtl`, якщо ви запускаєте лінтинг із довгоживучого сервера редактора і хочете швидше бачити зміни; встановіть `baseDir`, коли один запуск лінтингу охоплює кілька проєктів Intlayer у монорепозиторії.

> **Схильне до мінімізації помилкових спрацьовувань.** Хибне спрацьовування тут призведе до видалення потрібного перекладу, тому нічого не повідомляється, якщо словник використовується способом, який аналіз не може відстежити: об'єкт вмісту передано повністю, прив'язана функція перекладача (`const t = useTranslations("home")`), оголошення отримано через прямий імпорт (`useDictionary(myDictionary)`), виклик `nest()` з іншого словника або список полів, який став невичерпним через оператор spread. Однофайлові компоненти (`.vue`, `.svelte`, `.astro`) вважаються такими, що використовують кожне поле згаданих словників, оскільки їхні блоки скриптів тут не парсяться.

`reportDuplicateKeys` зчитує необ'єднані словники, які збірка записує у `.intlayer/`, тому воно залишається неактивним, доки проєкт не буде зібрано принаймні один раз. Два оголошення з однаковим ключем об'єднуються, що є коректним шаблоном, звіт формується тому, що поле, визначене з обох боків, непомітно зберігає лише одне з двох значень.

Аналізатор завантажується з `@intlayer/lsp`, який постачається як ESM. Тому правилу потрібна версія Node, здатна виконувати `require()` для ES-модулів, Node 20.19+ або 22.12+. На старіших версіях воно нічого не повідомляє, щоб не зупиняти процес лінтингу.

## Фреймворки

Кожне правило працює в усіх інтеграціях Intlayer, включно з шаблонами Vue, Svelte та Angular. Потрібно лише вказати ESLint, який парсер зчитує кожен тип файлів.

| Фреймворк                 | Файли             | Парсер                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Шаблони Angular           | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

Встановлюйте лише ті парсери, які потрібні вашому проєкту.

> **Відоме обмеження.** У шаблонах Vue та Angular вираз на кшталт `{{ content[key] }}` не перевіряється правилом `no-dynamic-field-access`. Динамічні звернення всередині блоку script виявляються у звичайному режимі.

## Поширені запитання

<FAQ>

<Question title="Як знаходити захардкожені strings у React або Vue за допомогою ESLint?">

Встановіть `eslint-plugin-intlayer` і розгорніть його рекомендовану flat config. Тоді правило `intlayer/no-raw-text` повідомляє про текст, написаний прямо в розмітці та в атрибутах, як-от `placeholder` чи `alt`:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Для файлів `.vue` також задайте `vue-eslint-parser`, як показано в розділі [Фреймворки](#фреимворки).

</Question>

<Question title="Як знайти невикористані ключі перекладів за допомогою ESLint?">

Увімкніть `intlayer/no-unused-content`, якого не вмикає жоден preset:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

Правило повідомляє про словники та поля, які не читає жоден файл проєкту. Перевіряйте кожне повідомлення перед видаленням, особливо якщо ваш код будує ключі або читає контент так, що статичне сканування не може це простежити.

</Question>

<Question title="Чому `intlayer/no-unused-content` нічого не повідомляє?">

Спершу перевірте версію Node.js: правилу потрібна 20.19+ або 22.12+, а на старіших воно мовчить. Воно також пропускає словник, використання якого не може простежити, наприклад коли ви передаєте весь об'єкт контенту в іншу функцію. Дублікати ключів з'являються лише після того, як ви хоча б раз зібрали проєкт.

</Question>

</FAQ>

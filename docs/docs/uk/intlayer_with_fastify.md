---
createdAt: 2025-12-30
updatedAt: 2026-12-23
priority: 9
title: "Fastify i18n - Повний посібник з перекладу вашого застосунку"
description: "Налаштування Intlayer у Fastify: визначення локалі для кожного запиту через плагін, переклад відповідей API й помилок, наскрізна типізація."
keywords:
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Fastify
  - JavaScript
  - Бекенд
slugs:
  - doc
  - environment
  - fastify
applicationTemplate: https://github.com/aymericzip/intlayer-fastify-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Правила контенту замість `contentDir` і `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлення використання API useIntlayer у Solid для прямого доступу до властивостей"
  - version: 7.6.0
    date: 2025-12-31
    changes: "Додано команду init"
author: aymericzip
---

# Перекладіть свій бекенд-сайт на Fastify за допомогою Intlayer

`fastify-intlayer` — це плагін інтернаціоналізації (i18n) для Fastify. Він локалізує відповіді вашого backend з урахуванням уподобань клієнта.

> Подивитися [реалізацію пакета на GitHub](https://github.com/aymericzip/intlayer/tree/main/packages/fastify-intlayer).

## Практичні варіанти використання

- **Відображення помилок бекенда мовою користувача**: Повідомлення про помилки рідною мовою користувача зрозуміліші й менше дратують, особливо динамічні, що показуються у toasts або модальних вікнах front-end.
- **Отримання багатомовного контенту**: Віддавайте контент із бази даних кількома мовами, наприклад описи товарів і статті інтернет-магазину чи CMS.
- **Відправка багатомовних листів**: Транзакційні листи, маркетингові кампанії та сповіщення мовою одержувача підвищують залученість і ефективність.
- **Багатомовні пуш-сповіщення**: На мобільних пристроях push-сповіщення бажаною мовою користувача здаються доречнішими та спонукають до дії, що покращує взаємодію та утримання.
- **Інші види комунікації**: SMS, системні сповіщення та оновлення інтерфейсу зрозуміліші мовою користувача.

Інтернаціоналізація backend враховує культурні відмінності та допомагає вашим сервісам масштабуватися на глобальні ринки.

## Початок роботи

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-fastify-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Як інтернаціоналізувати ваш додаток за допомогою Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Подивитися [шаблон додатка](https://github.com/aymericzip/intlayer-fastify-template) на GitHub.

### Швидке налаштування з `intlayer init`

Запустіть команду `init` у корені вашого проєкту:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Вона визначає Fastify і ваш пакетний менеджер, а потім:

- встановлює пакети Intlayer
- створює файл конфігурації `intlayer.config.ts`
- додає типи Intlayer до `tsconfig.json` і `.intlayer` до `.gitignore`
- реєструє плагін Intlayer у точці входу вашого сервера (`fastify.register(intlayer)`)
- підключає плагіни Intlayer для лінтера та Prettier, якщо проєкт використовує ESLint, oxlint або Prettier

З прапорцем `--interactive` вона також питає, як ви оголошуєте контент, а потім пропонує додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно.

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, встановлення й налаштування нижче вже виконано: перевірте створені файли й додайте свої локалі до `intlayer.config.ts`.

### Встановлення

Встановіть пакети за допомогою вашого пакетного менеджера:

```bash packageManager="npm"
npm install intlayer fastify-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer fastify-intlayer
```

```bash packageManager="yarn"
yarn add intlayer fastify-intlayer
```

```bash packageManager="bun"
bun add intlayer fastify-intlayer
```

### Налаштування

Створіть `intlayer.config.ts` у корені проєкту:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH_MEXICO,
      Locales.SPANISH_SPAIN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### Оголошення контенту

Оголосіть контент, щоб зберігати переклади:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> Ваші декларації контенту можна визначати в будь-якому місці застосунку: читаються всі файли `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` проєкту. Щоб обмежити, де вони шукаються, використовуйте [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md).

- [документації з оголошення контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

### Налаштування додатка Fastify

Налаштуйте ваш додаток Fastify для використання `fastify-intlayer`:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import Fastify from "fastify";
import { intlayer, t, getDictionary, getIntlayer } from "fastify-intlayer";
import dictionaryExample from "./index.content";

const fastify = Fastify({ logger: true });

// Завантажити плагін інтернаціоналізації
await fastify.register(intlayer);

// Маршрути
fastify.get("/t_example", async (_req, reply) => {
  return t({
    en: "Example of returned content in English",
    fr: "Exemple de contenu renvoyé en français",
    "es-ES": "Ejemplo de contenido devuelto en español (España)",
    "es-MX": "Ejemplo de contenido devuelto en español (México)",
  });
});

fastify.get("/getIntlayer_example", async (_req, reply) => {
  return getIntlayer("index").exampleOfContent;
});

fastify.get("/getDictionary_example", async (_req, reply) => {
  return getDictionary(dictionaryExample).exampleOfContent;
});

// Запуск сервера
const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

### Розгортання у продакшені

Плагін збирає словники під час запуску сервера, і якщо їх ще немає, перші запити чекають на завершення збірки. Розгортайте файли декларацій контенту (`.content.*`) разом із сервером.

> У файловій системі, доступній лише для читання, наприклад у захищеному (hardened) контейнері, словники збираються в пам’яті під час кожного запуску. Щоб пропустити цей крок, виконайте `npx intlayer build` під час збірки образу та скопіюйте в нього директорію `.intlayer`.

### Сумісність

`fastify-intlayer` повністю сумісний з:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/react-intlayer/exports.md) для React-додатків
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/next-intlayer/exports.md) для Next.js-додатків
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/vite-intlayer/exports.md) для Vite-додатків

Вона також працює з будь-яким рішенням для інтернаціоналізації, у браузерах та API-запитах. Ви можете налаштувати заголовки або cookie, за якими плагін визначає локаль:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Інші параметри налаштування
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

За замовчуванням `fastify-intlayer` читає cookie `INTLAYER_LOCALE`, потім заголовок `x-intlayer-locale`, а далі узгоджує заголовок `Accept-Language`.

- [Конфігурація Intlayer (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

### Налаштування TypeScript

Статична типізація TypeScript гарантує, що враховано кожен ключ перекладу: це зменшує пропущені переклади та спрощує підтримку.

Переконайтеся, що автоматично згенеровані типи (за замовчуванням у `.intlayer/types/`) включені у ваш `tsconfig.json`:

```json5 fileName="tsconfig.json"
{
  // ... Ваші існуючі конфігурації TypeScript
  "include": [
    // ... Ваші існуючі конфігурації TypeScript
    ".intlayer/**/*.ts", // Включити автоматично згенеровані типи
  ],
}
```

![Помилка TypeScript у home.content.ts: відсутній переклад en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

### Розширення VS Code

Встановіть офіційне **розширення Intlayer для VS Code**:

- [Встановити з VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Це розширення надає:

- **Автодоповнення** для ключів перекладу.
- **Виявлення помилок у реальному часі** для відсутніх перекладів.
- **Вбудований попередній перегляд** перекладеного контенту.
- **Швидкі дії** для легкого створення та оновлення перекладів.

- [документації розширення Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

### Конфігурація Git

Не комітьте файли, згенеровані Intlayer. Додайте у файл `.gitignore`:

```plaintext fileName=".gitignore"
# Ігнорувати файли, що генеруються Intlayer
.intlayer

```

## Поширені запитання

<FAQ>

<Question title="Які є різні рішення для інтернаціоналізації додатків Fastify?">

- **Плагіни `i18next` для Fastify**: бібліотеки часу виконання на основі просторів імен JSON.
- **`Intlayer`**: плагін `fastify-intlayer`, оптимізований під життєвий цикл Fastify, повна типізація TypeScript, AI переклад та єдині словники з фронтендом.

Головна причина інтернаціоналізації бекенду полягає в тому, що значна частина тексту, який бачить користувач, ніколи не проходить через фронтенд: повідомлення про помилки API, транзакційні електронні листи, push-сповіщення, SMS та експорт у PDF. Вони потребують мови одержувача, яка визначається для кожного запиту, а не для всієї сесії.

- [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md)

</Question>
<Question title="Скільки i18n додає до розміру серверного бандла Fastify?">

Дуже мало. Словники компілюються заздалегідь, і до бандла потрапляють лише оголошені вами локалі, тому немає завантаження каталогів під час запуску та немає читання файлів під час обробки запиту. Це найважливіше для serverless- та edge-розгортань, де розмір бандла визначає час холодного старту. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md).

- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)

</Question>
<Question title="Чи можу я мігрувати з `i18next` без переписування обробників?">

Так, і для цього є два шляхи. Ви можете мігрувати контент поступово за допомогою [посібника з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md). Або ви можете повністю зберегти поточний API: [compat-адаптери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md) надають точно такий самий API, як `i18next`, але працюють на словниках Intlayer, тож змінюються лише імпорти, а код обробників залишається незмінним.

- [посібник з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)
- [compat-адаптери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) зберігає ваші файли `/messages/{locale}/{namespace}.json` як джерело істини та генерує словники Intlayer з них в обох напрямках. [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md) робить те ж саме для gettext каталогів, а [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md) дозволяють розділити контент за мовами замість групування локалей в один файл.

- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. Запустіть `npx intlayer extract`, і Intlayer прочитає ваші вихідні файли, витягне призначені для користувача рядки і створить файл `.content` поруч із кожним із них, завдяки чому ви переглядаєте diff замість копіювання рядків у каталог по одному. Див. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md).

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

На фронтенд-стороні того ж проєкту [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) іде ще далі й генерує словники під час збирання з вашого коду JSX, TSX, Vue або Svelte, тож обидві половини застосунку спільно використовують один шар контенту без жодних ключів, які потрібно підтримувати вручну.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, який його оголошує, вилучення контенту з компонента та запуск build, fill, test, push і pull із палітри команд або окремої вкладки Intlayer.
- **[LSP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: те саме розуміння коду в будь-якому редакторі з підтримкою LSP: перехід до визначення, пошук усіх посилань, перегляд перекладеного значення під час наведення, автодоповнення ключів і полів та попередження, коли ключ ніде не оголошено. Він також розпізнає виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`, що допомагає під час міграції.
- **[MCP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code та ChatGPT, тож асистент відповідає на основі актуальної документації замість здогадок і може сам виконувати команди, як-от `intlayer fill`.
- **[Навички агента (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані навички, такі як `intlayer-config`, `intlayer-cli` та `intlayer-content`, а також по одній для кожного фреймворку, які навчають агента вашого налаштування маршрутизації та типів вузлів контенту.
- **[Плагін ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: правило `no-raw-text` позначає жорстко закодовані рядки, а додаткові правила стосуються статичних ключів словників і невикористаного контенту.

</Question>
<Question title="Як Intlayer визначає, якою мовою відповідати?">

`fastify-intlayer` спочатку читає cookie `INTLAYER_LOCALE` або заголовок `x-intlayer-locale`, потім узгоджує `Accept-Language` з оголошеними локалями, повертаючись до локалі за замовчуванням. Перейменуйте cookie та заголовок через `routing.storage`, щоб API відповідав мовою, яку обрав користувач, а не тією, яку повідомляє його браузер. [довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Question>
<Question title="Чи ізольована локаль для кожного запиту?">

Так. Плагін обмежує активну локаль межами запиту, тому два одночасні запити різними мовами ніколи не читають локаль один одного. Саме це робить виклики `t()` та `getIntlayer()` безпечними всередині сервісу без передавання аргументу локалі через кожну функцію.

</Question>
<Question title="Як надсилати транзакційні листи мовою одержувача?">

Оголосіть контент листа у файлі контенту, як і будь-який інший контент, а потім отримайте його через `getIntlayer` для збереженої локалі одержувача замість локалі запиту. Це важливо для фонових задач і черг, де мова належить до запису користувача і немає вхідного запиту, з якого можна прочитати заголовок.

</Question>
<Question title="Як локалізувати повідомлення про помилки API?">

Обгорніть повідомлення в `t()` у місці, де створюється помилка. Активна локаль запиту визначає його значення, тож клієнт отримує повідомлення, яке може відобразити напряму, а вашому фронтенду не потрібен паралельний каталог кодів помилок.

</Question>
<Question title="Чи працює це з життєвим циклом плагінів та інкапсуляцією Fastify?">

Так. `fastify-intlayer` загорнутий у `fastify-plugin`, тому він оминає інкапсуляцію: діє в scope, де ви його зареєстрували, і в дочірніх scope. Зареєструйте його в корені або всередині scope, якому він потрібен, перед маршрутами, що читають контент.

</Question>
<Question title="Як автоматично перекласти контент бекенда за допомогою AI?">

Запустіть `npx intlayer fill`, що заповнює відсутні переклади за допомогою обраної вами LLM, використовуючи вашого власного провайдера та API-ключ. Додайте `--git-diff`, щоб перекладати лише контент, змінений у гілці. Див. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md) та [інтеграцію CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md).

- [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
- [інтеграцію CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md)

</Question>
<Question title="Чи підтримує Intlayer множину, рід та інтерпольовані значення на сервері?">

Так: [форми множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md), [контент залежно від роду](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md), умови, [вставки (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md) для інтерпольованих значень, [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md) для тексту листів та [форматери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/formatters.md) для чисел, дат і валют.

- [форми множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md)
- [контент залежно від роду](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md)
- [вставки (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- [форматери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/formatters.md)

</Question>
<Question title="Чи отримую я автодоповнення TypeScript на сервері?">

Так. Intlayer генерує типи ваших словників у `.intlayer/types/intlayer.d.ts`, тому неіснуючий ключ стає помилкою компіляції, а не порожнім рядком під час виконання. Запускайте `npx intlayer test` у CI, щоб збирання падало, коли для оголошеної локалі бракує контенту.

</Question>
<Question title="Чи можуть фронтенд і бекенд використовувати той самий контент?">

Так, і це звичайне налаштування. `fastify-intlayer` працює разом із `react-intlayer`, `next-intlayer` та `vite-intlayer` на тому самому оголошеному контенті, тож мітка, яка використовується і у відповіді API, і на сторінці, оголошується лише один раз. Див. [як працює Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/how_works_intlayer.md).

- [як працює Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/how_works_intlayer.md)

</Question>
<Question title="Чи є Intlayer безкоштовним і з відкритим кодом?">

Так, за ліцензією Apache 2.0, включно з комерційним використанням. Хостинговий [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) є необов'язковим платним сервісом, який також можна [розгорнути на власному сервері](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [розгорнути на власному сервері](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>

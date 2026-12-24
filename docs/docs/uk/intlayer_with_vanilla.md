---
createdAt: 2026-03-31
updatedAt: 2026-12-23
priority: 9
title: "Vanilla JS i18n - Повний посібник з перекладу вашого застосунку"
description: "Налаштування Intlayer у чистому JavaScript без фреймворку: перекладіть статичну HTML-сторінку, перемикайте локаль і зберігайте контент типізованим."
keywords:
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Vanilla JS
  - JavaScript
  - TypeScript
  - HTML
slugs:
  - doc
  - environment
  - vanilla
applicationTemplate: https://github.com/aymericzip/intlayer-vanilla-template
applicationShowcase: https://vanilla.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Правила контенту замість `contentDir` і `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлення використання API useIntlayer у Solid для прямого доступу до властивостей"
  - version: 8.4.10
    date: 2026-03-31
    changes: "Ініціалізація історії"
author: aymericzip
---

# Перекладіть свій вебсайт на Vanilla JS за допомогою Intlayer

<Tabs defaultTab="code">
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vanilla-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://vanilla.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо - intlayer-vanilla-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Зміст

<TOC/>

## Чому варто обрати Intlayer, а не альтернативи?

Чим Intlayer відрізняється від `i18next` та `i18n.js`:

<AccordionGroup>
<Accordion header="Повна підтримка Vanilla JS">

**Керування контентом, незалежне від фреймворку**, **підтримка TypeScript** і все потрібне для масштабування інтернаціоналізації (i18n) на чистому JavaScript.

</Accordion>
<Accordion header="Розмір бандлу">

Замість того, щоб завантажувати великі файли JSON на свої сторінки, завантажуйте лише необхідний вміст.

</Accordion>
<Accordion header="Підтримуваність">

Кожна функція зберігає контент у власній папці. Скопіюйте або видаліть папку, і переклади підуть за нею. Контент типізований: неправильний ключ видно як помилку типу.

</Accordion>
<Accordion header="Агент AI">

Агент знаходить компонент і його текст поруч, тому йому потрібно менше контексту. CLI перевіряє, яких перекладів бракує, а ці інструменти дають агенту документацію та команди:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Автоматизація">

`intlayer fill` перекладає відсутній контент, зокрема в CI/CD, за допомогою обраної вами LLM: ви платите лише своєму провайдеру ШІ. Компілятор витягує текст із компонентів, а Intlayer Studio перекладає у фоні:

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Великі файли JSON, підключені до компонентів, можуть сповільнювати завантаження й повторні рендери. Intlayer готує контент під час збірки.

</Accordion>
<Accordion header="Співпраця з не-розробниками">

Перекладачі й копірайтери редагують текст у візуальному редакторі, який можна розмістити в себе, або в Intlayer Studio. Контент може зберігатися в репозиторії, віддалено або і там, і там.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Покроковий посібник із налаштування Intlayer у застосунку на Vanilla JS

<Steps>
<Step number={1} title="Встановлення залежностей">

Встановіть необхідні пакети за допомогою npm:

```bash packageManager="npm"
npm install intlayer vanilla-intlayer

# Ініціалізація intlayer з файлом конфігурації
npx intlayer init --no-gitignore

# Збірка словників
npx intlayer build

# Створення автономної збірки intlayer та vanilla-intlayer
# Цей файл буде імпортовано у ваш HTML-файл
# Запускайте повторно після кожної зміни контенту
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm add intlayer vanilla-intlayer

# Ініціалізація intlayer з файлом конфігурації
pnpm intlayer init --no-gitignore

# Збірка словників
pnpm intlayer build

# Створення автономної збірки intlayer та vanilla-intlayer
# Цей файл буде імпортовано у ваш HTML-файл
# Запускайте повторно після кожної зміни контенту
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn add intlayer vanilla-intlayer

# Ініціалізація файлу конфігурації intlayer, TypeScript (якщо налаштовано), змінних оточення
yarn intlayer init --no-gitignore

# Збірка словників
yarn intlayer build

# Створення автономної збірки intlayer та vanilla-intlayer
# Цей файл буде імпортовано у ваш HTML-файл
# Запускайте повторно після кожної зміни контенту
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun add intlayer vanilla-intlayer

# Ініціалізація intlayer з файлом конфігурації
bun x intlayer init --no-gitignore

# Збірка словників
bun x intlayer build

# Створення автономної збірки intlayer та vanilla-intlayer
# Цей файл буде імпортовано у ваш HTML-файл
# Запускайте повторно після кожної зміни контенту
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

- **intlayer**
  Основний пакет, який надає інструменти інтернаціоналізації для керування конфігурацією, перекладу, [декларування вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md), транспіляції та [команд CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

- **vanilla-intlayer**
  Пакет, який інтегрує Intlayer із чистими додатками JavaScript / TypeScript. Він надає pub/sub синглтон (`IntlayerClient`) та помічники на основі колбеків (`useIntlayer`, `useLocale` тощо), щоб будь-яка частина вашого додатка могла реагувати на зміни локалі незалежно від фреймворку інтерфейсу.

> `intlayer standalone` за допомогою tree-shaking прибирає пакети, локалі та логіку (як-от редиректи чи префікси), які не використовує ваша конфігурація.

</Step>
<Step number={2} title="Конфігурація вашого проєкту">

### Архітектура

У цій архітектурі ядро `intlayer` надає API JavaScript для оголошення та використання словників у стандартних середовищах JavaScript або TypeScript без інтерфейсного фреймворку.

```bash
.
├── src
│   ├── app.content.mjs
│   └── main.js
├── index.html
├── intlayer.config.mjs
└── package.json
```

### Конфігурація

Створіть конфігураційний файл для налаштування мов вашого додатка:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Ваші інші мови
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Через цей конфігураційний файл ви можете налаштувати локалізовані URL-адреси, перенаправлення проміжного ПЗ, назви файлів cookie, розташування та розширення ваших декларацій вмісту, вимкнути журнали Intlayer у консолі та багато іншого. Повний список доступних параметрів див. у [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Step>
<Step number={3} title="Імпорт збірки у ваш HTML">

Після того, як ви згенерували збірку `intlayer.js`, ви можете імпортувати її у свій HTML-файл:

```html fileName="index.html"
<!DOCTYPE html>
<html lang="uk">
  <head>
    <meta charset="UTF-8" />

    <!-- Імпорт збірки -->
    <script src="./intlayer.js" defer></script>
    <!-- Імпорт вашого основного скрипту -->
    <script src="./src/main.js" type="module"></script>
  </head>
  <body>
    <h1 id="title"></h1>
    <p class="read-the-docs"></p>
  </body>
</html>
```

Збірка надає `Intlayer` та `VanillaIntlayer` як глобальні об'єкти на `window`.

</Step>
<Step number={4} title="Ініціалізація Intlayer у точці входу">

У вашому `src/main.js` викличте `installIntlayer()` **до** того, як будь-який контент буде відмальовано, щоб глобальний синглтон мови був готовий.

```javascript fileName="src/main.js"
const { installIntlayer } = window.VanillaIntlayer;

// Має бути викликано перед відмальовуванням будь-якого i18n-контенту.
installIntlayer();
```

Контент `md()` рендериться без налаштування: `toHTML()` повертає його HTML, а для іншого контенту — екранований текст. `installIntlayerMarkdown()`, що задає власні компоненти чи рендерер, імпортується з `vanilla-intlayer/markdown` і не входить до глобального об'єкта `window.VanillaIntlayer`.

```javascript fileName="src/main.js"
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;

installIntlayer();

const content = useIntlayer("app");
document.querySelector("h1").innerHTML = content.title.toHTML();
```

</Step>
<Step number={5} title="Оголошення вашого контенту">

Створюйте та керуйте деклараціями вмісту для зберігання перекладів:

```typescript fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "Vite + Vanilla",

    viteLogoLabel: t({
      en: "Vite Logo",
      fr: "Logo Vite",
      es: "Logo Vite",
    }),

    count: insert(
      t({
        en: "count is {{count}}",
        fr: "le compte est {{count}}",
        es: "el recuento es {{count}}",
      })
    ),

    readTheDocs: t({
      en: "Click on the Vite logo to learn more",
      fr: "Cliquez sur le logo Vite pour en savoir plus",
      es: "Haga clic en el logotipo de Vite para obtener más información",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "Vite + Vanilla",
    "viteLogoLabel": {
      "$t": {
        "en": "Vite Logo",
        "fr": "Logo Vite",
        "es": "Logo Vite"
      }
    },
    "count": {
      "$insert": {
        "$t": {
          "en": "count is {{count}}",
          "fr": "le compte est {{count}}",
          "es": "el recuento es {{count}}"
        }
      }
    },
    "readTheDocs": {
      "$t": {
        "en": "Click on the Vite logo to learn more",
        "fr": "Cliquez sur le logo Vite pour en savoir plus",
        "es": "Haga clic en el logotipo de Vite para obtener más información"
      }
    }
  }
}
```

> Ваші декларації контенту можна визначати в будь-якому місці застосунку: читаються всі файли `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` проєкту. Щоб обмежити, де вони шукаються, використовуйте [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md).
>
> Докладніше див. у [документації з декларації вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md).

- [документації з декларації вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

</Step>
<Step number={6} title="Використання Intlayer у вашому JavaScript">

Об'єкт `window.VanillaIntlayer` надає допоміжні функції API: `useIntlayer(key, locale?)` повертає перекладений контент для заданого ключа.

```javascript fileName="src/main.js"
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;

installIntlayer();

// Отримання початкового контенту для поточної мови.
// Додайте .onChange(), щоб отримувати сповіщення при зміні мови.
const content = useIntlayer("app").onChange((newContent) => {
  // Перемальовуємо або оновлюємо тільки зачеплені DOM-вузли
  document.querySelector("h1").textContent = String(newContent.title);
  document.querySelector(".read-the-docs").textContent = String(
    newContent.readTheDocs
  );
});

// Початкове відмальовування
document.querySelector("h1").textContent = String(content.title);
document.querySelector(".read-the-docs").textContent = String(
  content.readTheDocs
);
```

> Отримуйте кінцеві значення у вигляді рядків, огортаючи їх у `String()`, що викликає метод `toString()` вузла та повертає перекладений текст.
>
> Якщо вам потрібне значення для нативного HTML-атрибута (наприклад, `alt`, `aria-label`), використовуйте `.value` напряму:
>
> ```javascript
> img.alt = content.viteLogoLabel.value;
> ```

</Step>
<Step number={7} title="Зміна мови вашого контенту" isOptional={true}>

Щоб змінити мову вмісту, використовуйте функцію `setLocale`, надану `useLocale`.

```javascript fileName="src/locale-switcher.js"
const { getLocaleName } = window.Intlayer;
const { useLocale } = window.VanillaIntlayer;

// Використання в src/main.js:
// import { setupLocaleSwitcher } from "./locale-switcher.js";
// setupLocaleSwitcher(document.body);
export function setupLocaleSwitcher(container) {
  const { locale, availableLocales, setLocale, subscribe } = useLocale();

  const select = document.createElement("select");
  select.setAttribute("aria-label", "Мова");

  const render = (currentLocale) => {
    select.innerHTML = availableLocales
      .map(
        (loc) =>
          `<option value="${loc}"${loc === currentLocale ? " selected" : ""}>
            ${getLocaleName(loc)}
          </option>`
      )
      .join("");
  };

  render(locale);
  container.appendChild(select);

  select.addEventListener("change", () => setLocale(select.value));

  // Підтримуємо список у актуальному стані, якщо мову було змінено в іншому місці
  return subscribe((newLocale) => render(newLocale));
}
```

</Step>
<Step number={8} title="Перемикання атрибутів мови та напрямку тексту HTML" isOptional={true}>

Оновлюйте атрибути `lang` та `dir` тегу `<html>` відповідно до поточної локалі для підтримки доступності та SEO.

```javascript fileName="src/main.js"
const { getHTMLTextDir } = window.Intlayer;
const { installIntlayer, useLocale } = window.VanillaIntlayer;

installIntlayer();

const { locale, subscribe } = useLocale();

const setHTMLAttributes = (currentLocale) => {
  document.documentElement.lang = currentLocale;
  document.documentElement.dir = getHTMLTextDir(currentLocale);
};

setHTMLAttributes(locale);
subscribe(setHTMLAttributes);
```

</Step>
<Step number={9} title="Ледаче завантаження словників за мовами" isOptional={true}>

З `dictionary.importMode: "dynamic"` у `intlayer.config.ts` збірка записує по одному JSON-файлу на локаль, а `useDictionaryDynamic` завантажує поточний на вимогу.

```javascript fileName="src/app.js"
const { installIntlayer, useDictionaryDynamic } = window.VanillaIntlayer;

installIntlayer();

const loadLocale = (locale) => () =>
  import(`../.intlayer/dynamic_dictionary/json/app/${locale}.json`, {
    with: { type: "json" },
  }).then((module) => module.default);

const { unsubscribe } = useDictionaryDynamic(
  {
    en: loadLocale("en"),
    fr: loadLocale("fr"),
    es: loadLocale("es"),
  },
  "app"
).onChange((content) => {
  document.querySelector("h1").textContent = String(content.title);
});
```

> Браузер сам запитує ці файли, тож ваш вебсервер має віддавати теку `.intlayer`.

</Step>

</Steps>

### Налаштування TypeScript

Переконайтеся, що ваша конфігурація TypeScript включає типи, що генеруються автоматично.

```json5 fileName="tsconfig.json"
{
  "compilerOptions": {
    // ...
  },
  "include": ["src", ".intlayer/**/*.ts"],
}
```

### Розширення VS Code

Щоб покращити свій досвід розробки з Intlayer, ви можете встановити офіційне **розширення Intlayer VS Code**.

- [Встановити з VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Це розширення забезпечує:

- **Автодоповнення** для ключів перекладів.
- **Виявлення помилок у реальному часі** для відсутніх перекладів.
- **Вбудований передпрогляд** перекладеного контенту.
- **Швидкі дії** для легкого створення та оновлення перекладів.

![F12 на useIntlayer у Home.tsx відкриває файл контенту home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Докладніше про використання розширення див. у [документації розширення Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md).

- [документації розширення Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

### Додаткові можливості

Щоб піти далі, ви можете впровадити [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) або винести ваш контент у зовнішнє середовище за допомогою [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

![Візуальний редактор: вибраний у додатку текст і його значення англійською, французькою та іспанською в бічній панелі](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Поширені запитання

<FAQ>

<Question title="Чи можу я використовувати Intlayer без бандлера або фреймворку?">

Так, саме про це цей посібник. Ви імпортуєте бандл `vanilla-intlayer` прямо в HTML, як показано на кроці 3, ініціалізуєте його в точці входу та читаєте контент через `useIntlayer`. Ні Vite, ні webpack, ні конвеєр збірки не потрібні.

</Question>
<Question title="Скільки i18n додає до ваги моєї сторінки?">

Менше, ніж каталог, що завантажується під час виконання. Контент береться з наперед скомпільованих словників, а з лінивим завантаженням за локалями (крок 9) сторінка завантажує іншу мову лише тоді, коли відвідувач її перемикає. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md), [Динамічні словники: колекції та варіанти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md) і [Бенчмарк i18n-бібліотек: бандл і продуктивність](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [Динамічні словники: колекції та варіанти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [Бенчмарк i18n-бібліотек: бандл і продуктивність](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Чи можу я мігрувати з i18next без переписування скриптів?">

Здебільшого так. Скористайтеся [посібником з міграції i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md), щоб перенести контент. Мігрувати можна й поступово: [плагін синхронізації JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) залишає ваші наявні JSON-каталоги джерелом істини та генерує з них словники Intlayer, тож обидва шари залишаються синхронними, поки ви переносите компоненти по одному.

- [посібника з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)
- [Плагін Sync JSON: збережіть свої i18n-файли JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) зберігає ваші файли `/messages/{locale}/{namespace}.json` як джерело істини та генерує словники Intlayer з них в обох напрямках. [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md) робить те ж саме для gettext каталогів, а [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md) дозволяють розділити контент за мовами замість групування локалей в один файл.

- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. Запустіть `npx intlayer extract`, і Intlayer прочитає ваші файли, витягне призначені для користувача рядки і створить файл `.content` поруч із кожним компонентом, завдяки чому ви переглядаєте diff замість копіювання рядків у каталог вручну. Див. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md).

- [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

Для повністю автоматизованого процесу [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час збірки з кодом JSX, TSX, Vue та Svelte, генеруючи словники після кожної зміни, тож ключі не доводиться вести вручну. Він працює на основі статичного аналізу, тому рядки, що існують лише під час виконання, йому недоступні, і йому потрібно кілька анотацій, щоб відрізнити текст для користувача від логіки застосунку.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, який його оголошує, видобування контенту з компонента та запуск build, fill, test, push і pull з палітри команд або окремої вкладки Intlayer.
- **[Сервер LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: ті самі можливості в будь-якому редакторі з підтримкою LSP: перехід до визначення, пошук усіх посилань, попередній перегляд перекладеного значення при наведенні, автодоповнення ключів і полів та попередження, коли ключ ніде не оголошений. Він також розпізнає виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`, що допомагає під час міграції.
- **[Сервер MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code і ChatGPT, тож асистент відповідає за актуальною документацією, а не навмання, і може сам запускати команди на кшталт `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані skills, такі як `intlayer-config`, `intlayer-cli` та `intlayer-content`, а також по одному на фреймворк, що навчають агента вашого налаштування маршрутизації та типів вузлів контенту.
- **[ESLint-плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: `no-raw-text` позначає захардкоджені рядки; є й інші правила для статичних ключів словників і невикористаного контенту.

</Question>
<Question title="Які є різні рішення для інтернаціоналізації чистого JavaScript сайту?">

- **Написаний вручну об'єкт словника**, зазвичай один JSON-файл на мову, що завантажується через `fetch`: жодних залежностей, але й жодної типізації, правил множини чи сигналу про відсутній переклад.
- **`i18next`** з CDN: зрілий і незалежний від фреймворків, з екосистемою плагінів, але додає власний рантайм і завантаження каталогів.
- **`Intlayer`**: оголошений контент із правилами множини та роду, визначення локалі, підтримка письма справа наліво та ліниве завантаження за локалями, а також CLI, що заповнює відсутні переклади за допомогою ШІ, і візуальний редактор для нерозробників.

Див. [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md).

- [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md)

</Question>
<Question title="Як прочитати переклад і вставити його в DOM?">

Викличте `useIntlayer` з ключем словника та самі запишіть значення у вузол, як показано на кроці 6. Оскільки фреймворку немає, нічого не перерендерюється саме: ви оновлюєте вузли, коли змінюється локаль, про що йдеться на кроці 7.

</Question>
<Question title="Як визначається мова відвідувача?">

З джерел, перелічених у `routing.storage`, наприклад із cookie або `localStorage`, інакше використовується локаль за замовчуванням. Обрана відвідувачем мова зберігається до наступного візиту. Браузерний бандл не читає заголовок `Accept-Language`: для цього потрібен сервер. Див. [довідник конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [довідник конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Question>
<Question title="Як підтримувати мови з написанням справа наліво?">

Про це йдеться на кроці 8. `getHTMLTextDir` повертає `ltr`, `rtl` або `auto` для локалі, тому ви можете прив'язати `lang` і `dir` на кореневому елементі відповідно до активної мови, дозволивши логічним властивостям CSS адаптувати макет.

</Question>
<Question title="Чи завантажують відвідувачі кожну мову?">

Ні, якщо ви цього не бажаєте. Крок 9 описує ліниве завантаження (lazy loading) словників за мовами, тому сторінка завантажує одну мову, а іншу отримує лише тоді, коли відвідувач перемикає мову. Див. [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md).

- [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)

</Question>
<Question title="Як автоматично перекласти додаток за допомогою AI?">

Запустіть `npx intlayer fill`. Утиліта заповнює відсутні переклади через обрану LLM з вашим провайдером та ключем API, а прапорець `--git-diff` обмежує обробку зміненими файлами. Див. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md) та [інтеграцію CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md).

- [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
- [інтеграцію CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md)

</Question>
<Question title="Чи підтримує Intlayer форми множини, стать та форматований текст (rich text)?">

Так: [форми множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md), [контент з урахуванням статі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md), умови, [вставки (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md) та [форматування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/formatters.md) чисел, дат і валют.

- [форми множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md)
- [контент з урахуванням статі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md)
- [вставки (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- [форматування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/formatters.md)

</Question>
<Question title="Як перекладачі можуть редагувати вміст без втручання в код?">

Через [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md), який дозволяє будь-кому редагувати тексти безпосередньо у працюючому додатку, або через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), яка відокремлює вміст і дозволяє оновлювати його без повторного розгортання коду.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Question>
<Question title="Чи є Intlayer безкоштовним та відкритим кодом?">

Так, під ліцензією Apache 2.0, включно з комерційним використанням. Хмарна Studio - це додаткова платна послуга, яку також можна [розгорнути самостійно (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [розгорнути самостійно (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>

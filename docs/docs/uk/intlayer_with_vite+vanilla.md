---
createdAt: 2026-03-23
updatedAt: 2026-12-23
priority: 9
title: "i18n у Vite + Vanilla JS: повний посібник з перекладу"
description: "Налаштування Intlayer у застосунку Vite без фреймворку: перекладіть DOM, перемикайте локаль і зберігайте типізований контент у файлах .content."
keywords:
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Vite
  - Vanilla JS
  - JavaScript
  - TypeScript
  - HTML
slugs:
  - doc
  - environment
  - vite-and-vanilla
applicationTemplate: https://github.com/aymericzip/intlayer-vite-vanilla-template
applicationShowcase: https://vite-vanilla.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Render Markdown with `toHTML()` and import the markdown API from `vanilla-intlayer/markdown`. Правила контенту замість `contentDir` і `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Використання `localize` для локалізованих посилань і навігації"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлення використання API useIntlayer у Solid для прямого доступу до властивостей"
  - version: 8.4.10
    date: 2026-03-23
    changes: "Початкова історія"
author: aymericzip
---

# Перекладіть свій веб-сайт Vite та Vanilla JS за допомогою Intlayer

<Tabs defaultTab="code">
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vite-vanilla-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://vite-vanilla.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо - intlayer-vite-vanilla-template"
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
<Accordion header="Повна підтримка Vite">

**Керування контентом, незалежне від фреймворка**, **підтримка TypeScript** і все потрібне для масштабування інтернаціоналізації (i18n) застосунку на Vite.

</Accordion>
<Accordion header="Розмір бандлу">

Сторінка завантажує лише контент, який використовують її компоненти, а не цілий файл JSON.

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

## Покроковий посібник із налаштування Intlayer у додатку Vite та Vanilla JS

<Steps>
<Step number={1} title="Швидке налаштування з `intlayer init`">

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

Вона визначає ваш фреймворк і пакетний менеджер, а потім:

- встановлює пакети Intlayer для вашого стеку
- створює файл конфігурації `intlayer.config.ts`
- додає типи Intlayer до `tsconfig.json` і `.intlayer` до `.gitignore`
- додає плагін `intlayer()` до `vite.config.ts`
- підключає плагіни Intlayer для лінтера та Prettier, якщо проєкт використовує ESLint, oxlint або Prettier

З прапорцем `--interactive` вона також питає, як локаль відображається у ваших URL і як ви оголошуєте контент, а потім пропонує додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки 2–4 уже виконано: перевірте створені файли й додайте свої локалі до `intlayer.config.ts`, а потім переходьте до кроку 5.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть пакети за допомогою вашого пакетного менеджера:

```bash packageManager="npm"
npm install intlayer vanilla-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer vanilla-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer vanilla-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer vanilla-intlayer
bun add vite-intlayer --dev
```

- **intlayer**
  Основний пакет, який надає інструменти інтернаціоналізації для керування конфігурацією, перекладу, [декларування вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md), транспіляції та [команд CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

- **vanilla-intlayer**
  Пакет, який інтегрує Intlayer із чистими додатками JavaScript / TypeScript. Він надає pub/sub синглтон (`IntlayerClient`) та помічники на основі колбеків (`useIntlayer`, `useLocale` тощо), щоб будь-яка частина вашого додатка могла реагувати на зміни локалі незалежно від фреймворку інтерфейсу.

- **vite-intlayer**
  Включає плагін Vite для інтеграції Intlayer із [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), а також проміжне програмне забезпечення (middleware) для визначення мови користувача, керування файлами cookie та обробки перенаправлень URL-адрес.

</Step>
<Step number={3} title="Конфігурація вашого проекту">

### Архітектура

У цій архітектурі `vanilla-intlayer` або ядро `intlayer` надає API JavaScript для керування перекладами та динамічного оновлення вмісту DOM. Оголошення контенту розміщуються в `src/`.

```bash
.
├── src
│   ├── app.content.ts
│   ├── app.ts
│   ├── counter.ts
│   ├── localized-links.ts
│   ├── locale-switcher.ts
│   ├── main.ts                       # Main script using vanilla-intlayer
│   ├── navigate.ts
│   └── style.css
├── generate-seo.mjs
├── index.html
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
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
      // Ваші інші локалі
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Через цей конфігураційний файл ви можете налаштувати локалізовані URL-адреси, перенаправлення проміжного ПЗ, назви файлів cookie, розташування та розширення ваших декларацій вмісту, вимкнути журнали Intlayer у консолі та багато іншого. Повний список доступних параметрів див. у [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Step>
<Step number={4} title="Інтегруйте Intlayer у вашу конфігурацію Vite">

Додайте плагін intlayer до вашої конфігурації.

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> Плагін Vite `intlayer()` використовується для інтеграції Intlayer із Vite. Він забезпечує побудову файлів декларації вмісту та відстежує їх у режимі розробки. Він визначає змінні середовища Intlayer у додатку Vite. Крім того, він надає псевдоніми (aliases) для оптимізації продуктивності.

</Step>
<Step number={5} title="Запустіть Intlayer у вашій точці входу">

Викличте `installIntlayer()` **перед** візуалізацією будь-якого вмісту, щоб глобальний синглтон локалі був готовий.

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer } from "vanilla-intlayer";

// Має бути викликано перед візуалізацією будь-якого вмісту i18n.
installIntlayer();

// Імпортуйте та запустіть модулі програми.
await import("./app.js");
```

Якщо ви також використовуєте декларації вмісту `md()` (Markdown), встановіть також рендерер markdown:

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer } from "vanilla-intlayer";
import { installIntlayerMarkdown } from "vanilla-intlayer/markdown";

installIntlayer();
installIntlayerMarkdown();

await import("./app.js");
```

</Step>
<Step number={6} title="Декларуйте ваш контент">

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
      es: "Натисніть на логотип Vite, щоб дізнатися більше",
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
        "es": "Натисніть на логотип Vite, щоб дізнатися більше"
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
<Step number={7} title="Використовуйте Intlayer у вашому JavaScript">

`vanilla-intlayer` відображає API поверхні `react-intlayer`: `useIntlayer(key, locale?)` повертає перекладений вміст безпосередньо. Приєднайте `.onChange()` до результату, щоб підписатися на зміни локалі - явний еквівалент перерендерингу в React.

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

// Отримайте початковий контент для поточної локалі.
// Приєднайте .onChange(), щоб отримувати сповіщення при кожній зміні локалі.
const content = useIntlayer("app").onChange((newContent) => {
  // Перерендерить або оновіть лише зачеплені вузли DOM
  document.querySelector<HTMLHeadingElement>("h1")!.textContent = String(
    newContent.title
  );
  document.querySelector<HTMLParagraphElement>(".read-the-docs")!.textContent =
    String(newContent.readTheDocs);
});

// Початковий рендеринг
document.querySelector<HTMLHeadingElement>("h1")!.textContent = String(
  content.title
);
document.querySelector<HTMLParagraphElement>(".read-the-docs")!.textContent =
  String(content.readTheDocs);
```

> Отримуйте доступ до кінцевих значень як до рядків, загорнувши їх у `String()`, що викликає метод `toString()` вузла та повертає перекладений текст.
>
> Якщо вам потрібне значення для нативного атрибута HTML (наприклад, `alt`, `aria-label`), використовуйте безпосередньо `.value`:
>
> ```typescript
> img.alt = content.viteLogoLabel.value;
> ```
>
> Щоб текст лишався редагованим у візуальному редакторі, вставляйте його `toHTML()` через `innerHTML`: екранований текст, обгорнутий у селектор редактора всередині його iframe.
>
> ```typescript
> title.innerHTML = content.title.toHTML();
> ```

</Step>
<Step number={8} title="Змініть мову вашого вмісту" isOptional={true}>

Щоб змінити мову вмісту, використовуйте функцію `setLocale`, надану `useLocale`.

```typescript fileName="src/locale-switcher.ts" codeFormat="typescript"
import { getLocaleName } from "intlayer";
import { useLocale } from "vanilla-intlayer";

export function setupLocaleSwitcher(container: HTMLElement): () => void {
  const { locale, availableLocales, setLocale, subscribe } = useLocale();

  const select = document.createElement("select");
  select.setAttribute("aria-label", "Language");

  const render = (currentLocale: string) => {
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

  select.addEventListener("change", () => setLocale(select.value as any));

  // Тримайте випадаючий список синхронізованим, коли локаль змінюється деінде
  return subscribe((newLocale) => render(newLocale));
}
```

</Step>
<Step number={9} title="Рендеринг вмісту Markdown та HTML" isOptional={true}>

Intlayer підтримує декларації вмісту `md()` та `html()`. У чистому JS скомпільований вихідний код вставляється як необроблений HTML через `innerHTML`.

```typescript fileName="src/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { md, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    // ...
    editNote: md(
      t({
        en: "Edit `src/main.ts` and save to test **HMR**",
        fr: "Modifiez `src/main.ts` et enregistrez pour tester **HMR**",
        es: "Edite `src/main.ts` y guarde para probar **HMR**",
      })
    ),
  },
} satisfies Dictionary;

export default appContent;
```

Скомпілюйте та вставте HTML:

```typescript fileName="src/main.ts" codeFormat="typescript"
import { useIntlayer } from "vanilla-intlayer";
import { installIntlayerMarkdown } from "vanilla-intlayer/markdown";

installIntlayerMarkdown();

const content = useIntlayer("app").onChange((newContent) => {
  const el = document.querySelector<HTMLDivElement>(".edit-note")!;
  el.innerHTML = newContent.editNote.toHTML();
});

document.querySelector<HTMLDivElement>(".edit-note")!.innerHTML =
  content.editNote.toHTML();
```

> [!TIP]
> `content.editNote.toHTML()` повертає Markdown, відрендерений у HTML, з компонентами з `installIntlayerMarkdown`. У візуальному редакторі він обгорнутий у селектор, який робить контент редагованим. `String(content.editNote)` повертає сирий Markdown, який можна передати в `compileMarkdown` (`vanilla-intlayer/markdown`).

> [!WARNING]
> Використовуйте `innerHTML` лише з довіреним вмістом. Якщо markdown надходить від користувача, спочатку очистіть його (наприклад, за допомогою DOMPurify). Ви можете встановити рендерер очищення динамічно:
>
> ```typescript
> import {
>   compileMarkdown,
>   installIntlayerMarkdownDynamic,
> } from "vanilla-intlayer/markdown";
>
> await installIntlayerMarkdownDynamic(async () => {
>   const { default: DOMPurify } = await import("dompurify");
>   return (markdown) => DOMPurify.sanitize(compileMarkdown(markdown));
> });
> ```

</Step>
<Step number={10} title="Додайте локалізовану маршрутизацію (Localized Routing) до свого додатка" isOptional={true}>

Щоб створити унікальні маршрути для кожної мови (корисно для SEO), ви можете використовувати `intlayerProxy` у вашій конфігурації Vite для визначення локалі на стороні сервера.

Налаштуйте його в конфігурації Vite:

> Зверніть увагу, що для використання `intlayerProxy` у продуктовому середовищі вам потрібно перемістити `vite-intlayer` із `devDependencies` до `dependencies`.

> Починаючи з Intlayer v9 `intlayerProxy()` входить до плагіна `intlayer()` і увімкнений за замовчуванням. Якщо `routing.enableProxy` не задано (режим auto), dev- і preview-сервери не виконують перенаправлення за збереженою локаллю. Реєструвати проксі окремо не обов'язково: це залишено для зворотної сумісності та керування порядком плагінів. Щоб вимкнути його, задайте `routing.enableProxy: false`. Див. [примітки до релізу v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v9.md).

- [примітки до випуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v9.md)

```typescript {3,7} fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={11} title="Зміна URL при зміні локалі" isOptional={true}>

Щоб оновити URL браузера при зміні локалі, викличте `useRewriteURL()` після встановлення Intlayer. Функція застосовує ваші правила `routing.rewrite`, тому без них нічого не робить.

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer, useRewriteURL } from "vanilla-intlayer";

installIntlayer();

// Переписує URL негайно та при кожній наступній зміні локалі.
// Повертає функцію скасування підписки для очищення.
const stopRewriteURL = useRewriteURL();
```

</Step>
<Step number={12} title="Перемикання атрибутів мови та напрямку HTML" isOptional={true}>

Оновлюйте атрибути `lang` та `dir` тегу `<html>` відповідно до поточної локалі для підтримки доступності та SEO.

```typescript fileName="src/main.ts" codeFormat="typescript"
import { getHTMLTextDir, type LocalesValues } from "intlayer";
import { installIntlayer, useLocale } from "vanilla-intlayer";

installIntlayer();

const { locale, subscribe } = useLocale();

const setHTMLAttributes = (currentLocale: LocalesValues) => {
  document.documentElement.lang = currentLocale;
  document.documentElement.dir = getHTMLTextDir(currentLocale);
};

setHTMLAttributes(locale);
subscribe(setHTMLAttributes);
```

</Step>
<Step number={13} title="Ліниве завантаження словників за локалями" isOptional={true}>

Для великих додатків ви можете розділити словник кожної локалі на власний фрагмент (chunk). Використовуйте `useDictionaryDynamic` разом із динамічним `import()` від Vite. Ці файли створюються для словників з `importMode: "dynamic"` (задайте `dictionary.importMode` в `intlayer.config.ts`).

```typescript fileName="src/app.ts" codeFormat="typescript"
import { installIntlayer, useDictionaryDynamic } from "vanilla-intlayer";

installIntlayer();

const unsubscribe = useDictionaryDynamic(
  {
    en: () =>
      import("../.intlayer/dynamic_dictionary/json/app/en.json").then(
        (module) => module.default
      ),
    fr: () =>
      import("../.intlayer/dynamic_dictionary/json/app/fr.json").then(
        (module) => module.default
      ),
    es: () =>
      import("../.intlayer/dynamic_dictionary/json/app/es.json").then(
        (module) => module.default
      ),
  },
  "app"
).onChange((content) => {
  document.querySelector("h1")!.textContent = String(content.title);
});
```

> Пакет кожної локалі завантажується лише тоді, коли ця локаль стає активною, а результат кешується - наступні перемикання на ту саму локаль відбуваються миттєво.

</Step>
<Step number={14} title="Отримайте вміст ваших компонентів" isOptional={true}>

Переробляти вручну тисячі наявних файлів довго.

[Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) / [екстрактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) Intlayer перетворює компоненти та витягує з них вміст.

- [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [екстрактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

Для налаштування ви можете додати розділ `compiler` у ваш файл `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Решта вашої конфігурації
  compiler: {
    /**
     * Вказує, чи має бути включений компілятор.
     */
    enabled: true,

    /**
     * Вказує, чи потрібно зберігати компоненти після перетворення.
     * Таким чином компілятор можна запустити лише один раз для перетворення програми, а потім видалити.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Команда Extract'>

Запустіть екстрактор, щоб перетворити ваші компоненти та витягти вміст

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Компілятор Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Починаючи з версії 9, `intlayerCompiler` включено до плагіна `intlayer`. Тому вам не потрібно додавати його вручну.

 </Tab>
 <Tab value='intlayer < 9'>

Оновіть свій `vite.config.ts`, щоб включити плагін `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Зберіть застосунок, щоб перетворити ваші компоненти та витягти вміст

```bash packageManager="npm"
npm run build # Або npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Або pnpm run dev
```

```bash packageManager="yarn"
yarn build # Або yarn dev
```

```bash packageManager="bun"
bun run build # Або bun run dev
```

 </Tab>
</Tabs>
</Step>
<Step number={15} title="Інтернаціоналізовані посилання" isOptional={true}>

`<a href="/about">` веде французьких читачів на англійську сторінку. Функція нижче локалізує посилання контейнера за допомогою `localizeHref` і оновлює їх під час зміни мови:

```typescript fileName="src/localized-links.ts"
import { type LocalesValues, localizeHref } from "intlayer";
import { useLocale } from "vanilla-intlayer";

export const localizeLinks = (container: ParentNode): (() => void) => {
  const { locale, subscribe } = useLocale();

  const update = (currentLocale: LocalesValues) => {
    for (const link of container.querySelectorAll<HTMLAnchorElement>(
      "a[href]"
    )) {
      link.dataset.href ??= link.getAttribute("href") ?? "";
      link.setAttribute("href", localizeHref(link.dataset.href, currentLocale));
    }
  };

  update(locale);

  return subscribe(update);
};
```

Зовнішні посилання, відносні шляхи (`#faq`, `../`) і файли (`/logo.png`) залишаються без змін.

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

У коді локалізуйте адресу призначення так само. З функцією нижче `navigate("/about")` веде на `/fr/about`:

```typescript fileName="src/navigate.ts"
import { localizeHref } from "intlayer";
import { getIntlayerClient } from "vanilla-intlayer";

export const navigate = (path: string) =>
  window.location.assign(localizeHref(path, getIntlayerClient().locale));
```

  </Tab>
  <Tab label="localize()" value="localize">

Обгорніть свою функцію навігації у `localize`: `navigate("/about")` веде на `/fr/about`.

```typescript fileName="src/navigate.ts"
import { localize } from "vanilla-intlayer/navigation";

export const navigate = localize((path: string) =>
  window.location.assign(path)
);
```

- Передайте `locale`, щоб перейти на іншу мову: `localize(navigate, { locale: "es" })("/about")` веде на `/es/about`.

  </Tab>

</Tabs>

</Step>

</Steps>

### (Опційно) Sitemap і robots.txt (генерація під час збірки)

Intlayer надає `generateSitemap` і `getMultilingualUrls` - утиліти для формування багатомовних `sitemap.xml` і `robots.txt` для краулерів та автоматичного запису в `public/`. Зазвичай запускають невеликий Node-скрипт **перед** Vite (наприклад, npm-хуки `predev` / `prebuild`).

#### Sitemap

Генератор sitemap враховує локалі й додає метадані для краулерів.

> Підтримується простір імен `xhtml:link` (hreflang). Замість плоского списку URL Intlayer пов’язує всі мовні версії сторінки в обидва боки (наприклад `/about`, `/fr/about` або `/about?locale=fr` залежно від режиму маршрутизації). Це допомагає пошуковим системам пов'язувати локалізовані URL.

#### Robots.txt

Використовуйте `getMultilingualUrls`, щоб правила `Disallow` покривали всі локалізовані варіанти шляхів.

#### 1. Файл `generate-seo.mjs` у корені проєкту

```javascript fileName="generate-seo.mjs"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateSitemap, getMultilingualUrls } from "intlayer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_URL = (process.env.SITE_URL || "http://localhost:5173").replace(
  /\/$/,
  ""
);

const pathList = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

const sitemapXml = generateSitemap(pathList, {
  siteUrl: SITE_URL,
});
fs.writeFileSync(path.join(__dirname, "public", "sitemap.xml"), sitemapXml);

const getAllMultilingualUrls = (urls) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)));

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  ...disallowedPaths.map((path) => `Disallow: ${path}`),
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
].join("\n");

fs.writeFileSync(path.join(__dirname, "public", "robots.txt"), robotsTxt);

console.log("SEO files generated successfully.");
```

Пакет `intlayer` має бути встановлений. У продакшені задайте `SITE_URL` у середовищі (наприклад у CI).

> Для Node ESM краще `generate-seo.mjs`. Для `generate-seo.js` додайте `"type": "module"` у `package.json` або ввімкніть ESM інакше.

#### 2. Запуск скрипта перед Vite

```json fileName="package.json"
{
  "scripts": {
    "dev": "vite",
    "prebuild": "node generate-seo.mjs",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

Підлаштуйте команди для pnpm або yarn. Той самий скрипт можна запускати з CI або на іншому кроці, якщо це зручніше для вашого процесу.

### Налаштування TypeScript

Підключіть згенеровані типи, щоб отримати автодоповнення й помилки типів для контенту. `intlayer init` робить це за вас:

```json5 fileName="tsconfig.json"
{
  "compilerOptions": {
    // ...
  },
  "include": ["src", ".intlayer/**/*.ts"],
}
```

### Конфігурація Git

Папка `.intlayer` генерується з файлів контенту, тому не додавайте її до Git. `intlayer init` робить це за вас:

```bash
# Ігнорувати файли, згенеровані Intlayer
.intlayer
```

### Розширення VS Code

Щоб покращити свій досвід розробки з Intlayer, ви можете встановити офіційне **розширення Intlayer VS Code**.

- [Встановити з VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Це розширення забезпечує:

- **Автодоповнення** для ключів перекладу.
- **Виявлення помилок у реальному часі** для відсутніх перекладів.
- **Вбудований попередній перегляд** перекладеного вмісту.
- **Швидкі дії** для легкого створення та оновлення перекладів.

![F12 на useIntlayer у Home.tsx відкриває файл контенту home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Докладніше про використання розширення див. у [документації розширення Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md).

- [документації розширення Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

### Додаткові можливості

Щоб піти далі, ви можете впровадити [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) або винести свій контент за допомогою [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

![Візуальний редактор: вибраний у додатку текст і його значення англійською, французькою та іспанською в бічній панелі](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Поширені запитання

<FAQ>

<Question title="Які є різні рішення для інтернаціоналізації додатків Vite та Vanilla JS?">

Vite не має власних обмежень щодо i18n, тому вибір походить з екосистеми Vanilla JS:

- **Написаний вручну об'єкт словника**, імпортований у точку входу: без залежностей, але без типізації, правил множини й будь-якого сигналу про відсутній переклад.
- **`i18next`**: зрілий і незалежний від фреймворка, але додає runtime і завантажує каталоги як JSON.
- **`Intlayer`**: найдосконаліше рішення. Контент оголошується будь-де в кодовій базі ([поруч із кожним компонентом або централізовано](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md)) і компілюється плагіном Vite під час збірки, повністю типізований, з перекладом ШІ, візуальним редактором та Intlayer Studio.

Перевага саме для Vite в тому, що переклади визначаються та проходять tree shaking під час компіляції, а не завантажуються як JSON під час виконання, тож сторінка містить лише ті записи, які рендерить. Див. [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md)
- [Бенчмарк i18n-бібліотек: бандл і продуктивність](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Скільки i18n додає до розміру бандла Vite?">

Значно менше, ніж рішення на основі просторів імен, оскільки сторінка ніколи не завантажує каталог, який вона не рендерить. Компілятор часу збирання замінює виклики `useIntlayer` точними записами словника, а [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md) розділяють залишок за локалями. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Чи можу я мігрувати з i18next без переписування модулів?">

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

Ні. Запустіть `npx intlayer extract`, і Intlayer прочитає ваші файли, витягне призначені для користувача рядки і створить файл `.content` поруч із кожним компонентом, завдяки чому ви переглядаєте diff замість копіювання рядків у каталог вручну. Крок 14 цього посібника описує це.

Для повністю автоматичного процесу [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час збірки: сканує ваш код JSX, TSX, Vue та Svelte за кожної зміни, генерує словники та синхронізує їх через hot module replacement, тож жодних ключів не потрібно підтримувати вручну.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

Варто знати два обмеження перед увімкненням компілятора. Він працює за допомогою статичного аналізу, тому рядки, які існують лише під час виконання, такі як коди помилок API або поля CMS, залишаються недосяжними. І він повинен відрізняти текст для користувача від логіки додатка, як-от `className="active"` або код статусу, що вимагає кількох анотацій у великій кодовій базі. [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) уникає обох проблем, тримаючи вас у курсі.

- [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, який його оголошує, видобування контенту з компонента та запуск build, fill, test, push і pull з палітри команд або окремої вкладки Intlayer.
- **[Сервер LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: ті самі можливості в будь-якому редакторі з підтримкою LSP: перехід до визначення, пошук усіх посилань, попередній перегляд перекладеного значення при наведенні, автодоповнення ключів і полів та попередження, коли ключ ніде не оголошений. Він також розпізнає виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`, що допомагає під час міграції.
- **[Сервер MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code і ChatGPT, тож асистент відповідає за актуальною документацією, а не навмання, і може сам запускати команди на кшталт `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані skills, такі як `intlayer-config`, `intlayer-cli` та `intlayer-content`, а також по одному на фреймворк, що навчають агента вашого налаштування маршрутизації та типів вузлів контенту.
- **[ESLint-плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: `no-raw-text` позначає захардкоджені рядки; є й інші правила для статичних ключів словників і невикористаного контенту.

</Question>
<Question title="Як використовувати перекладений контент у додатку Vanilla JS?">

Ініціалізуйте Intlayer у точці входу, як показано на кроці 5, потім читайте контент через `useIntlayer` і записуйте його в DOM. Тут немає ні фреймворка, ні віртуального DOM, тож ви самі вирішуєте, коли оновлювати вузли. Крок 9 описує рендеринг Markdown і HTML.

</Question>
<Question title="Чи працює Intlayer із сервером розробки Vite та HMR?">

Так. Плагін Vite `intlayer()` стежить за вашими файлами `.content.ts` і під час збереження перебудовує відповідні словники, тож зміни з'являються без перезапуску dev-сервера, а типи водночас генеруються заново, щоб автодоповнення залишалося актуальним.

</Question>
<Question title="Як налаштувати локалізовану маршрутизацію?">

Кроки 10 і 11 описують локалізовані маршрути та зміну URL при перемиканні локалі. `routing.mode` визначає схему URL: `"prefix-no-default"` (за замовчуванням, `/about` та `/fr/about`), `"prefix-all"`, `"no-prefix"` (локаль визначається з cookie, заголовка чи домену) або `"search-params"` (`/about?locale=fr`). Див. [довідник конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [довідник конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Question>
<Question title="Як підтримувати мови з написанням справа наліво, такі як арабська або іврит?">

`getHTMLTextDir` повертає `ltr`, `rtl` або `auto` для локалі, тому ви можете прив'язати `lang` і `dir` на кореневому елементі відповідно до активної мови, дозволивши логічним властивостям CSS адаптувати макет.

</Question>
<Question title="Як керувати SEO метаданими у додатку Vite на стороні клієнта?">

Задайте `lang` і `dir` на елементі `html` за активною локаллю та додайте альтернативи `hreflang` для кожної оголошеної локалі через `getMultilingualUrls`, включно з `x-default`. Для сторінок, які мають надійно індексуватися, краще використовувати попередній або серверний рендеринг.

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
<Question title="Чи можу я завантажувати лише ту мову, яка потрібна відвідувачу?">

Так. Крок 13 описує ліниве завантаження (lazy loading) словників за мовами, тому перше завантаження несе лише одну мову, а інші підвантажуються за потреби. Див. [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md).

- [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)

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

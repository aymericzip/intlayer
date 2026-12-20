---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide куплен GT: стоит ли мигрировать в 2027 году?"
description: "Paraglide JS теперь часть General Translation. Если вы выбрали его ради маленьких бандлов, вот как перейти на Intlayer: верните сообщения прямо в компоненты, доверьте их извлечение компилятору и отдавайте только текущую локаль."
keywords:
  - Paraglide
  - Paraglide JS
  - Миграция
  - General Translation
  - Intlayer
  - Компилятор
  - TanStack Start
  - Интернационализация
  - i18n
  - Размер бандла
  - Блог
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Почему стоит подумать о миграции с Paraglide JS в 2027 году?

Paraglide JS был одной из i18n-библиотек, на которые TanStack направлял пользователей. И официальное руководство по i18n для TanStack Router, и пример `start-i18n-paraglide` построены на нём.

16 ноября 2026 года Paraglide JS присоединился к General Translation (GT). Проект по-прежнему распространяется под лицензией MIT, и существующие приложения продолжают работать. Но курс изменился: [README Paraglide](https://github.com/opral/paraglide-js) теперь рекомендует General Translation для перевода файлов сообщений, а GT предлагает собственные SDK, [`gt-react` или `gt-next`](https://github.com/generaltranslation/gt), если вы хотите вернуть тексты в компоненты.

Риск в том, что в ближайшие месяцы поддержка Paraglide ухудшится. В анонсе говорится, что теперь проект поддерживает команда GT, но не сказано, что его создатель переходит в GT. Никто из Inlang (компании, стоящей за Paraglide.js) не присоединился к GT, потому что почти все прежние основные разработчики Paraglide уже перешли в другие компании.
Кроме того, у GT есть собственный SDK, который нужно продвигать и который в декабре 2026 года всё ещё далёк от зрелости (см. ниже). Исправления багов и уязвимостей обещаны. Однако roadmap ориентирован на CLI перевода, дашборд и инференс GT. Это уже видно по загрузкам: еженедельное число загрузок [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) из npm упало с 1,51 миллиона (7–13 ноября) до 1,32 миллиона (27 ноября – 3 декабря), то есть примерно на 13 %. Во второй период попадает неделя Дня благодарения в США, так что часть падения сезонная.

Это руководство для вас, если вы не хотите зависеть от компании, чей бизнес — продажа переводов. Intlayer генерирует переводы бесплатно, на вашей машине, с вашими собственными API-ключами (OpenAI, Anthropic, Mistral...) или с локальной моделью в Ollama или LM Studio.

<TOC/>

## Что Paraglide делает хорошо

Paraglide компилирует каждое сообщение в отдельную JavaScript-функцию (`m.hero_title()`). Страница импортирует только те функции, которые вызывает, поэтому бандлер может отбросить сообщения других страниц. В [бенчмарке TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md) утечка контента других страниц у Paraglide составляет 0 %, тогда как большинство библиотек отдают один большой JSON на каждую локаль.

- [Бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)

## Чего это стоит

Каждая функция сообщения импортирует текст всех локалей:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Французский посетитель скачивает английскую, испанскую, немецкую... версии каждой строки на странице. При 2 локалях половина переводов — мёртвый груз. При 10 локалях 90 % переведённого контента, отправленного на страницу, никогда не отображается. У Paraglide нет динамического режима, который это исправил бы, а ленивая загрузка по одной функции на сообщение означала бы тысячи запросов.

Вторая цена — `getLocale()`. Без провайдера каждый вызов `m.key()` заново определяет локаль (cookie, хранилище, URL). Страница с 200 строками определяет её 200 раз за один рендер.

Подробнее в статье [Легче ли Intlayer, чем Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/is_intlayer_lighter_than_paraglide.md).

- [Легче ли Intlayer, чем Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/is_intlayer_lighter_than_paraglide.md)

## Создан для Svelte, меньше подходит для React

Paraglide — простой инструмент: он генерирует обычный JavaScript прямо в вашу кодовую базу, поэтому один и тот же результат работает в Svelte, Vue, чистом JS или React. В шаблоне Svelte запись `{m.hero_title()}` идиоматична, и именно в бенчмарке Svelte + Vite его tree shaking работает лучше всего.

- В React вызов функции на каждую строку (`<>{m.hero_title()}</>`) можно считать антипаттерном
- React не знает, что результат зависит от локали, поэтому при её смене ничего не перерендеривается. По умолчанию `setLocale()` из Paraglide перезагружает всю страницу.
- Вызов выполняется заново при каждом рендере каждого компонента, включая определение локали.
- Форматированный контент (ссылка или `<strong>` внутри предложения) не помещается в функцию, возвращающую строку.

Intlayer тоже работает с разными фреймворками, но с отдельной интеграцией для каждого фреймворка и мета-фреймворка, учитывающей особенности его рендеринга: React context и Server Components, ref во Vue, сторы Svelte, сигналы Solid и Angular, а также Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro и серверные фреймворки вроде Express или Hono.

## А что насчёт General Translation?

GT — молодой фреймворк, и его бизнес — ИИ-перевод, раздаваемый с собственного CDN. Мы разобрали production-приложение на `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/t3code_i18n_reverse_engineered.md)) и обнаружили:

- runtime размером **38 КБ** в gzip, примерно вдвое больше, чем `react-i18next`;
- один каталог на локаль для всего приложения, так что **63 %** того, что загружает французский пользователь, относится к экранам, которые он не открывал;
- каждая строка поставляется **дважды**: английский оригинал в коде и перевод в каталоге;
- ключами строк служит хеш английского текста, поэтому исправление опечатки ломает ключ.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/t3code_i18n_reverse_engineered.md)

Если вы выбрали Paraglide из-за размера бандла, GT ведёт в противоположную сторону.

## Почему Intlayer

Intlayer тоже импортирует словари там, где они используются, поэтому контент других страниц не утекает. С `importMode: "dynamic"` он к тому же загружает только текущую локаль, чего Paraglide не умеет. Провайдер читает локаль один раз за рендер, а не по разу на каждую строку, а компилятор позволяет писать обычный текст в JSX и извлекает его на этапе сборки.

TanStack Start, 10 страниц, gzip:

| Конфигурация                       | Средний JS страницы | Сверх базы  | Утечка локалей | Утечка других страниц |
| ---------------------------------- | ------------------- | ----------- | -------------- | --------------------- |
| База (без i18n)                    | 111,0 КБ            | -           | 0,0 %          | 0,0 %                 |
| `paraglide` (любая стратегия)      | 125,1 КБ            | +14,1 КБ    | 49,7 %         | 0,0 %                 |
| `intlayer` (`importMode: dynamic`) | **118,6 КБ**        | **+7,6 КБ** | **0,0 %**      | **0,0 %**             |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Полные данные: [бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md), [бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md).

- [Бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)
- [Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md)

## Сравнение возможностей

| Возможность                             | Intlayer                                                                   | Paraglide JS                                        | General Translation (`gt-react`, `gt-next`)               |
| --------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------- |
| **Кто поддерживает**                    | Команда Intlayer (Apache-2.0)                                              | Команда GT с ноября 2026 года (MIT)                 | GT, компания, продающая ИИ-перевод (SDK под MIT)          |
| **Переводы рядом с компонентами**       | ✅ Файлы контента рядом с компонентом или обычный текст с компилятором     | ❌ Один JSON-файл на локаль                         | ⚠️ Исходный текст в коде, переводы в центральном каталоге |
| **Интеграция с TypeScript**             | ✅ Автогенерируемые типы                                                   | ✅ Типизированные функции сообщений                 | ⚠️ Нет ключей для типизации (хешированный исходный текст) |
| **Обнаружение пропущенных переводов**   | ✅ Ошибки типов, предупреждения сборки, `npx intlayer test` в CI           | ⚠️ Откат на базовую локаль                          | ⚠️ Откат на исходный текст                                |
| **Rich-контент (JSX, Markdown)**        | ✅ Прямая поддержка                                                        | ⚠️ Только строки                                    | ✅ JSX внутри `<T>`                                       |
| **Плюрализация**                        | ✅ `plural()`, `enu()`                                                     | ✅ Варианты                                         | ✅ `<Plural>`, `<Branch>`                                 |
| **Локализованный роутинг**              | ✅ Встроенный, локализованные пути (Next.js, Vite)                         | ✅ `urlPatterns` + rewrite в роутере                | ✅ Через middleware `gt-next`                             |
| **Разделение контента по страницам**    | ✅ По словарям                                                             | ✅ По сообщениям (зависит от бандлера)              | ❌ Один каталог на локаль для всего приложения            |
| **Загрузка только текущей локали**      | ✅ `importMode: "dynamic"` или `"fetch"`                                   | ❌ Все локали внутри каждого сообщения              | ⚠️ Один каталог плюс английский оригинал в коде           |
| **Определение локали**                  | ✅ Один раз, из провайдера                                                 | ⚠️ При каждом вызове сообщения                      | ✅ Один раз, из провайдера                                |
| **Размер runtime (gzip)**               | ~5 КБ                                                                      | 1,8 КБ плюс runtime, генерируемый в ваше приложение | ~38 КБ                                                    |
| **ИИ-перевод**                          | ✅ Бесплатно, с вашим API-ключом или локальной моделью (Ollama, LM Studio) | ⚠️ Не встроен, документация отсылает к сервису GT   | ⚠️ Платный облачный сервис GT                             |
| **Визуальный редактор / CMS**           | ✅ Локальный редактор + опциональная CMS                                   | ⚠️ Приложения inlang                                | ✅ Дашборд GT (облачный)                                  |
| **Расширение VS Code**                  | ✅ Переход к определению, извлечение, inlay hints, переименование ключей   | ⚠️ Sherlock (inlang), через плагин                  | ❌ Не найдено                                             |
| **LSP (Zed, Neovim, другие редакторы)** | ✅ `@intlayer/lsp`                                                         | ❌ Нет                                              | ❌ Нет                                                    |
| **Фреймворки**                          | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, бэкенды и другие  | Любой JS-фреймворк                                  | React, Next.js, React Native, TanStack Start, Vue         |

> Размеры runtime взяты из [бенчмарка TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md) и [анализа T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/t3code_i18n_reverse_engineered.md). См. также [расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md) и [настройку ИИ-провайдера](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [Бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)
- [Анализ T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/t3code_i18n_reverse_engineered.md)
- [Расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [Настройка ИИ-провайдера](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

## Соответствие API

| Paraglide JS                          | Intlayer                                                   |
| ------------------------------------- | ---------------------------------------------------------- |
| `project.inlang/settings.json`        | `intlayer.config.ts`                                       |
| `messages/{locale}.json`              | Обычный текст в компонентах (компилятор) или `.content.ts` |
| `m.hero_title()`                      | `Ship faster` в JSX или `content.title`                    |
| `m.greeting({ name })`                | `Hello {name}` в JSX или `content.greeting({ name })`      |
| `getLocale()` / `setLocale()`         | `useLocale()` из `react-intlayer`                          |
| `localizeHref()`                      | `getLocalizedUrl()` из `intlayer`                          |
| `paraglideMiddleware` в `server.ts`   | Встроено в Vite-плагин `intlayer()`                        |
| `rewrite` в роутере (`deLocalizeUrl`) | Сегмент маршрута `{-$locale}`                              |
| `urlPatterns` (локализованные пути)   | `routing.rewrite` в `intlayer.config.ts`                   |
| `paraglideVitePlugin`                 | `intlayer()` из `vite-intlayer`                            |

## Пошаговая миграция

Примеры ниже используют TanStack Start с React. Те же шаги применимы к Next.js, Svelte, Vue или Astro с соответствующим пакетом Intlayer.

<Steps>
<Step number={1} title="Установите Intlayer">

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

Команда определяет ваш фреймворк, устанавливает `intlayer`, `react-intlayer` и `vite-intlayer` и создаёт `intlayer.config.ts`. Когда появится вопрос, выберите **Compiler**.

</Step>
<Step number={2} title="Перенесите локали и включите компилятор">

Скопируйте локали из `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Замените Vite-плагин и удалите middleware Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

Плагин `intlayer()` включает определение локали и редирект, которые выполнял `paraglideMiddleware`, поэтому можно удалить `src/server.ts` (или вызов middleware в нём) и блок `rewrite` в `src/router.tsx`.

</Step>
<Step number={4} title="Переместите маршруты под {-$locale}">

Paraglide убирает префикс локали с помощью rewrite в роутере. Intlayer вместо этого использует необязательный сегмент маршрута, поэтому TanStack Router знает о локали, а типизированные ссылки продолжают работать:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

В [руководстве по TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_tanstack.md) приведены полный `route.tsx`, корневой layout, локализованная ссылка и переключатель локалей.

- [Руководство по TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Верните строки в компоненты">

Замените каждый вызов `m.key()` английским текстом, который он возвращает:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

Компонент больше не импортирует сообщения и не ссылается на ключи. Для большой кодовой базы дайте этот промпт своему агенту-программисту:

```text
Удали Paraglide JS из этого проекта. Каждый вызов функции сообщения
из "paraglide/messages" (m.key() или m.key({ ... })) замени на английский
текст из messages/en.json. Пиши его прямо в JSX или в виде строкового
литерала в атрибутах. Преобразуй плейсхолдеры {param} в JSX-выражения
({param}) или шаблонные литералы. Удали ставшие ненужными импорты.
Пока не трогай messages/*.json.
```

</Step>
<Step number={6} title="Дайте компилятору извлечь контент">

Запустите dev-сервер или сборку. Компилятор находит в компонентах текст, видимый пользователю (текст JSX, `title`, `placeholder`, `alt`, `aria-label`...), создаёт файл контента рядом с каждым компонентом и заменяет текст вызовом `useIntlayer()` в результате сборки. Ваши исходные файлы остаются такими, какими вы их написали.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Чтобы исключить строку из извлечения (названия брендов, идентификаторы), используйте комментарий `intlayer-ignore-next-line`. См. [документацию компилятора](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md).

- [Документация компилятора](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)

</Step>
<Step number={7} title="Верните существующие переводы">

На этом этапе извлечённые файлы содержат только английский. Ваши французские, испанские... переводы всё ещё лежат в `messages/*.json`. Перенесите их, прежде чем что-либо удалять:

```text
Для каждого файла *.content.json, созданного компилятором Intlayer, найди
английское значение в messages/en.json, возьми соответствующий ключ из
messages/{locale}.json и добавь его в "translation" для каждой локали.
Преобразуй плейсхолдеры {param} в {{param}}.
```

Затем убедитесь, что ничего не пропущено, и переведите остальное со своим API-ключом или локальной моделью:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Удалите Paraglide">

Удалите `project.inlang/`, `messages/`, `src/paraglide/` и зависимость `@inlang/paraglide-js`. Затем откройте визуализатор бандла: каждая страница теперь должна нести только свой контент и только в одной локали.

</Step>
</Steps>

## Предпочитаете явные файлы контента?

Компилятор необязателен. Если вам удобнее хранить контент в файлах, которые вы пишете сами, объявите его рядом с компонентом:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      ru: "Выпускайте приложение на всех языках",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        ru: "Здравствуйте, {{name}}, с возвращением",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Чтобы за один проход преобразовать существующие компоненты в файлы контента, выполните `npx intlayer extract`. Выбрать между двумя подходами поможет статья [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md).

- [Компилятор против декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="Paraglide JS всё ещё поддерживается?">

Да. General Translation заявляет, что Paraglide остаётся бесплатным и под лицензией MIT и что компания продолжит исправлять баги и уязвимости. Новая работа направлена на CLI перевода, дашборд и инференс GT.

</Question>

<Question title="Можно ли оставить файлы messages/*.json вместо их миграции?">

Частично. [Правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "icu"` читают `messages/{locale}.json` как словари Intlayer, и простые сообщения `{param}` работают как есть. Варианты множественного числа Paraglide устроены иначе, их нужно переписать с помощью [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md). Кроме того, у вас останется один большой словарь, и разбиение по страницам будет потеряно.

- [Правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md)

</Question>

<Question title="Изменятся ли мои локализованные URL?">

Нет, если сохранить тот же режим роутинга. `prefix-no-default` даёт `/about` и `/fr/about`, как паттерны стратегии `url` в Paraglide по умолчанию. Локализованные пути (`/fr/a-propos`) задаются в `routing.rewrite`, см. [Пользовательские перезаписи URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/custom_url_rewrites.md).

- [Пользовательские перезаписи URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/custom_url_rewrites.md)

</Question>

<Question title="Можно ли мигрировать по одной странице?">

Да. Paraglide и Intlayer ничего не разделяют во время выполнения, поэтому оба могут работать параллельно, пока вы переносите компоненты. Удалите Paraglide, когда исчезнет последний импорт `m.`.

</Question>

</FAQ>

## Дополнительное чтение

- [Легче ли Intlayer, чем Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/is_intlayer_lighter_than_paraglide.md)
- [i18n в TanStack Start с Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_using_tanstack-start_paraglide.md)
- [Мы провели реверс-инжиниринг i18n в T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/t3code_i18n_reverse_engineered.md)
- [Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [Оптимизация бандла и `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)

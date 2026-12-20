---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide придбано GT: чи варто мігрувати у 2027 році?"
description: "Paraglide JS тепер є частиною General Translation. Якщо ви обрали його заради маленьких бандлів, ось як перейти на Intlayer: поверніть повідомлення прямо в компоненти, довірте їх вилучення компілятору та віддавайте лише поточну локаль."
keywords:
  - Paraglide
  - Paraglide JS
  - Міграція
  - General Translation
  - Intlayer
  - Компілятор
  - TanStack Start
  - Інтернаціоналізація
  - i18n
  - Розмір бандла
  - Блог
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Чому варто подумати про міграцію з Paraglide JS у 2027 році?

Paraglide JS був однією з i18n-бібліотек, на які TanStack спрямовував користувачів. І офіційний посібник з i18n для TanStack Router, і приклад `start-i18n-paraglide` побудовані на ньому.

16 листопада 2026 року Paraglide JS приєднався до General Translation (GT). Проєкт і далі поширюється за ліцензією MIT, а наявні застосунки продовжують працювати. Але курс змінився: [README Paraglide](https://github.com/opral/paraglide-js) тепер рекомендує General Translation для перекладу файлів повідомлень, а GT пропонує власні SDK, [`gt-react` або `gt-next`](https://github.com/generaltranslation/gt), якщо ви хочете повернути тексти в компоненти.

Ризик у тому, що в найближчі місяці підтримка Paraglide погіршиться. В анонсі сказано, що тепер проєкт підтримує команда GT, але не сказано, що його творець переходить до GT. Ніхто з Inlang (компанії, яка стоїть за Paraglide.js) не приєднався до GT, бо майже всі колишні основні розробники Paraglide вже перейшли в інші компанії.
Крім того, GT має власний SDK, який треба просувати і який у грудні 2026 року все ще далекий від зрілості (див. нижче). Виправлення багів і вразливостей обіцяні. Проте roadmap спрямований на CLI перекладу, дашборд та інференс GT. Це вже видно за завантаженнями: щотижневі завантаження [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) з npm впали з 1,51 мільйона (7–13 листопада) до 1,32 мільйона (27 листопада – 3 грудня), тобто приблизно на 13 %. На другий період припадає тиждень Дня подяки у США, тож частина падіння сезонна.

Цей посібник для вас, якщо ви не хочете залежати від компанії, бізнес якої — продаж перекладів. Intlayer генерує переклади безкоштовно, на вашому комп'ютері, з вашими власними API-ключами (OpenAI, Anthropic, Mistral...) або з локальною моделлю в Ollama чи LM Studio.

<TOC/>

## Що Paraglide робить добре

Paraglide компілює кожне повідомлення в окрему JavaScript-функцію (`m.hero_title()`). Сторінка імпортує лише ті функції, які викликає, тому бандлер може відкинути повідомлення інших сторінок. У [бенчмарку TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md) витік контенту інших сторінок у Paraglide становить 0 %, тоді як більшість бібліотек віддають один великий JSON на кожну локаль.

- [Бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)

## Чого це коштує

Кожна функція повідомлення імпортує текст усіх локалей:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Французький відвідувач завантажує англійську, іспанську, німецьку... версії кожного рядка на сторінці. За 2 локалей половина перекладів — мертвий вантаж. За 10 локалей 90 % перекладеного контенту, надісланого на сторінку, ніколи не відображається. У Paraglide немає динамічного режиму, який це виправив би, а ліниве завантаження по одній функції на повідомлення означало б тисячі запитів.

Друга ціна — `getLocale()`. Без провайдера кожен виклик `m.key()` заново визначає локаль (cookie, сховище, URL). Сторінка з 200 рядками визначає її 200 разів за один рендер.

Докладніше у статті [Чи легший Intlayer за Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/is_intlayer_lighter_than_paraglide.md).

- [Чи легший Intlayer за Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/is_intlayer_lighter_than_paraglide.md)

## Створений для Svelte, менше підходить для React

Paraglide — простий інструмент: він генерує звичайний JavaScript прямо у вашу кодову базу, тому той самий результат працює у Svelte, Vue, чистому JS чи React. У шаблоні Svelte запис `{m.hero_title()}` ідіоматичний, і саме в бенчмарку Svelte + Vite його tree shaking працює найкраще.

- У React виклик функції на кожен рядок (`<>{m.hero_title()}</>`) можна вважати антипатерном
- React не знає, що результат залежить від локалі, тому після її зміни нічого не перерендерюється. За замовчуванням `setLocale()` з Paraglide перезавантажує всю сторінку.
- Виклик виконується знову під час кожного рендеру кожного компонента, включно з визначенням локалі.
- Форматований контент (посилання чи `<strong>` усередині речення) не вміщується у функцію, що повертає рядок.

Intlayer теж працює з різними фреймворками, але з окремою інтеграцією для кожного фреймворку та метафреймворку, яка враховує особливості його рендерингу: React context і Server Components, ref у Vue, стори Svelte, сигнали Solid і Angular, а також Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro та серверні фреймворки на кшталт Express чи Hono.

## А що з General Translation?

GT — молодий фреймворк, і його бізнес — ШІ-переклад, який роздається з власного CDN. Ми розібрали production-застосунок на `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/t3code_i18n_reverse_engineered.md)) і виявили:

- runtime розміром **38 КБ** у gzip, приблизно вдвічі більший за `react-i18next`;
- один каталог на локаль для всього застосунку, тож **63 %** того, що завантажує французький користувач, стосується екранів, яких він не відкривав;
- кожен рядок постачається **двічі**: англійський оригінал у коді та переклад у каталозі;
- ключем рядка є хеш англійського тексту, тому виправлення одруківки ламає ключ.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/t3code_i18n_reverse_engineered.md)

Якщо ви обрали Paraglide через розмір бандла, GT веде у протилежний бік.

## Чому Intlayer

Intlayer теж імпортує словники там, де вони використовуються, тому контент інших сторінок не витікає. З `importMode: "dynamic"` він ще й завантажує лише поточну локаль, чого Paraglide не вміє. Провайдер читає локаль один раз за рендер, а не по разу на кожен рядок, а компілятор дозволяє писати звичайний текст у JSX і вилучає його під час збирання.

TanStack Start, 10 сторінок, gzip:

| Конфігурація                       | Середній JS сторінки | Понад базу  | Витік локалей | Витік інших сторінок |
| ---------------------------------- | -------------------- | ----------- | ------------- | -------------------- |
| База (без i18n)                    | 111,0 КБ             | -           | 0,0 %         | 0,0 %                |
| `paraglide` (будь-яка стратегія)   | 125,1 КБ             | +14,1 КБ    | 49,7 %        | 0,0 %                |
| `intlayer` (`importMode: dynamic`) | **118,6 КБ**         | **+7,6 КБ** | **0,0 %**     | **0,0 %**            |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Повні дані: [бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md), [бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md).

- [Бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)
- [Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)

## Порівняння можливостей

| Можливість                            | Intlayer                                                                     | Paraglide JS                                          | General Translation (`gt-react`, `gt-next`)                 |
| ------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------- |
| **Хто підтримує**                     | Команда Intlayer (Apache-2.0)                                                | Команда GT з листопада 2026 року (MIT)                | GT, компанія, що продає ШІ-переклад (SDK під MIT)           |
| **Переклади поруч із компонентами**   | ✅ Файли контенту поруч із компонентом або звичайний текст із компілятором   | ❌ Один JSON-файл на локаль                           | ⚠️ Вихідний текст у коді, переклади в центральному каталозі |
| **Інтеграція з TypeScript**           | ✅ Автогенеровані типи                                                       | ✅ Типізовані функції повідомлень                     | ⚠️ Немає ключів для типізації (хешований вихідний текст)    |
| **Виявлення відсутніх перекладів**    | ✅ Помилки типів, попередження збирання, `npx intlayer test` у CI            | ⚠️ Відкат на базову локаль                            | ⚠️ Відкат на вихідний текст                                 |
| **Rich-контент (JSX, Markdown)**      | ✅ Пряма підтримка                                                           | ⚠️ Лише рядки                                         | ✅ JSX усередині `<T>`                                      |
| **Плюралізація**                      | ✅ `plural()`, `enu()`                                                       | ✅ Варіанти                                           | ✅ `<Plural>`, `<Branch>`                                   |
| **Локалізований роутинг**             | ✅ Вбудований, локалізовані шляхи (Next.js, Vite)                            | ✅ `urlPatterns` + rewrite у роутері                  | ✅ Через middleware `gt-next`                               |
| **Розділення контенту за сторінками** | ✅ За словниками                                                             | ✅ За повідомленнями (залежить від бандлера)          | ❌ Один каталог на локаль для всього застосунку             |
| **Завантаження лише поточної локалі** | ✅ `importMode: "dynamic"` або `"fetch"`                                     | ❌ Усі локалі всередині кожного повідомлення          | ⚠️ Один каталог плюс англійський оригінал у коді            |
| **Визначення локалі**                 | ✅ Один раз, із провайдера                                                   | ⚠️ Під час кожного виклику повідомлення               | ✅ Один раз, із провайдера                                  |
| **Розмір runtime (gzip)**             | ~5 КБ                                                                        | 1,8 КБ плюс runtime, що генерується у ваш застосунок  | ~38 КБ                                                      |
| **ШІ-переклад**                       | ✅ Безкоштовно, з вашим API-ключем або локальною моделлю (Ollama, LM Studio) | ⚠️ Не вбудований, документація відсилає до сервісу GT | ⚠️ Платний хмарний сервіс GT                                |
| **Візуальний редактор / CMS**         | ✅ Локальний редактор + опціональна CMS                                      | ⚠️ Застосунки inlang                                  | ✅ Дашборд GT (хмарний)                                     |
| **Розширення VS Code**                | ✅ Перехід до визначення, вилучення, inlay hints, перейменування ключів      | ⚠️ Sherlock (inlang), через плагін                    | ❌ Не знайдено                                              |
| **LSP (Zed, Neovim, інші редактори)** | ✅ `@intlayer/lsp`                                                           | ❌ Ні                                                 | ❌ Ні                                                       |
| **Фреймворки**                        | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, бекенди та інші     | Будь-який JS-фреймворк                                | React, Next.js, React Native, TanStack Start, Vue           |

> Розміри runtime взято з [бенчмарку TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md) та [аналізу T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/t3code_i18n_reverse_engineered.md). Див. також [розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md) та [налаштування ШІ-провайдера](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [Бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)
- [Аналіз T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/t3code_i18n_reverse_engineered.md)
- [Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [Налаштування ШІ-провайдера](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

## Відповідність API

| Paraglide JS                          | Intlayer                                                     |
| ------------------------------------- | ------------------------------------------------------------ |
| `project.inlang/settings.json`        | `intlayer.config.ts`                                         |
| `messages/{locale}.json`              | Звичайний текст у компонентах (компілятор) або `.content.ts` |
| `m.hero_title()`                      | `Ship faster` у JSX або `content.title`                      |
| `m.greeting({ name })`                | `Hello {name}` у JSX або `content.greeting({ name })`        |
| `getLocale()` / `setLocale()`         | `useLocale()` з `react-intlayer`                             |
| `localizeHref()`                      | `getLocalizedUrl()` з `intlayer`                             |
| `paraglideMiddleware` у `server.ts`   | Вбудовано у Vite-плагін `intlayer()`                         |
| `rewrite` у роутері (`deLocalizeUrl`) | Сегмент маршруту `{-$locale}`                                |
| `urlPatterns` (локалізовані шляхи)    | `routing.rewrite` у `intlayer.config.ts`                     |
| `paraglideVitePlugin`                 | `intlayer()` з `vite-intlayer`                               |

## Покрокова міграція

У прикладах нижче використано TanStack Start із React. Ті самі кроки застосовні до Next.js, Svelte, Vue чи Astro з відповідним пакетом Intlayer.

<Steps>
<Step number={1} title="Встановіть Intlayer">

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

Команда визначає ваш фреймворк, встановлює `intlayer`, `react-intlayer` і `vite-intlayer` та створює `intlayer.config.ts`. Коли з'явиться запитання, виберіть **Compiler**.

</Step>
<Step number={2} title="Перенесіть локалі та увімкніть компілятор">

Скопіюйте локалі з `project.inlang/settings.json`:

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
<Step number={3} title="Замініть Vite-плагін і видаліть middleware Paraglide">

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

Плагін `intlayer()` містить визначення локалі та редирект, які виконував `paraglideMiddleware`, тож можна видалити `src/server.ts` (або виклик middleware в ньому) і блок `rewrite` у `src/router.tsx`.

</Step>
<Step number={4} title="Перемістіть маршрути під {-$locale}">

Paraglide прибирає префікс локалі за допомогою rewrite у роутері. Intlayer натомість використовує необов'язковий сегмент маршруту, тому TanStack Router знає про локаль, а типізовані посилання й далі працюють:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

У [посібнику з TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_tanstack.md) наведено повний `route.tsx`, кореневий layout, локалізоване посилання та перемикач локалей.

- [Посібник з TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Поверніть рядки в компоненти">

Замініть кожен виклик `m.key()` англійським текстом, який він повертає:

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

Компонент більше не імпортує повідомлення і не посилається на ключі. Для великої кодової бази дайте цей промпт своєму агенту-програмісту:

```text
Видали Paraglide JS із цього проєкту. Кожен виклик функції повідомлення
з "paraglide/messages" (m.key() або m.key({ ... })) заміни на англійський
текст із messages/en.json. Пиши його прямо в JSX або як рядковий літерал
в атрибутах. Перетвори плейсхолдери {param} на JSX-вирази ({param}) або
шаблонні літерали. Видали імпорти, які стали непотрібними.
Поки не чіпай messages/*.json.
```

</Step>
<Step number={6} title="Дайте компілятору вилучити контент">

Запустіть dev-сервер або збирання. Компілятор знаходить у компонентах текст, видимий користувачеві (текст JSX, `title`, `placeholder`, `alt`, `aria-label`...), створює файл контенту поруч із кожним компонентом і замінює текст викликом `useIntlayer()` у результаті збирання. Ваші вихідні файли залишаються такими, якими ви їх написали.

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

Щоб виключити рядок із вилучення (назви брендів, ідентифікатори), використайте коментар `intlayer-ignore-next-line`. Див. [документацію компілятора](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md).

- [Документація компілятора](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

</Step>
<Step number={7} title="Поверніть наявні переклади">

На цьому етапі вилучені файли містять лише англійську. Ваші французькі, іспанські... переклади досі лежать у `messages/*.json`. Перенесіть їх, перш ніж щось видаляти:

```text
Для кожного файлу *.content.json, створеного компілятором Intlayer, знайди
англійське значення в messages/en.json, візьми відповідний ключ із
messages/{locale}.json і додай його в "translation" для кожної локалі.
Перетвори плейсхолдери {param} на {{param}}.
```

Потім переконайтеся, що нічого не пропущено, і перекладіть решту зі своїм API-ключем або локальною моделлю:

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
<Step number={8} title="Видаліть Paraglide">

Видаліть `project.inlang/`, `messages/`, `src/paraglide/` і залежність `@inlang/paraglide-js`. Потім відкрийте візуалізатор бандла: кожна сторінка тепер має нести лише власний контент і лише в одній локалі.

</Step>
</Steps>

## Віддаєте перевагу явним файлам контенту?

Компілятор необов'язковий. Якщо вам зручніше тримати контент у файлах, які ви пишете самі, оголосіть його поруч із компонентом:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      uk: "Випускайте застосунок усіма мовами",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        uk: "Вітаємо, {{name}}, з поверненням",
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

Щоб за один прохід перетворити наявні компоненти на файли контенту, виконайте `npx intlayer extract`. Обрати між двома підходами допоможе стаття [Компіляторне i18n vs декларативне i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md).

- [Компіляторне i18n vs декларативне i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="Чи підтримується ще Paraglide JS?">

Так. General Translation заявляє, що Paraglide залишається безкоштовним і під ліцензією MIT та що компанія й надалі виправлятиме баги та вразливості. Нова робота спрямована на CLI перекладу, дашборд та інференс GT.

</Question>

<Question title="Чи можна залишити файли messages/*.json замість того, щоб мігрувати їх?">

Частково. [Правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "icu"` читає `messages/{locale}.json` як словники Intlayer, і прості повідомлення `{param}` працюють як є. Варіанти множини Paraglide мають іншу форму, і їх треба переписати за допомогою [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md). Крім того, у вас залишиться один великий словник, і розбиття за сторінками буде втрачено.

- [Правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md)

</Question>

<Question title="Чи зміняться мої локалізовані URL?">

Ні, якщо зберегти той самий режим роутингу. `prefix-no-default` дає `/about` і `/fr/about`, як шаблони стратегії `url` у Paraglide за замовчуванням. Локалізовані шляхи (`/fr/a-propos`) задаються в `routing.rewrite`, див. [Користувацькі перезаписи URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/custom_url_rewrites.md).

- [Користувацькі перезаписи URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/custom_url_rewrites.md)

</Question>

<Question title="Чи можна мігрувати по одній сторінці?">

Так. Paraglide та Intlayer нічого не ділять під час виконання, тому обидва можуть працювати паралельно, поки ви переносите компоненти. Видаліть Paraglide, коли зникне останній імпорт `m.`.

</Question>

</FAQ>

## Додаткове читання

- [Чи легший Intlayer за Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/is_intlayer_lighter_than_paraglide.md)
- [i18n у TanStack Start з Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_using_tanstack-start_paraglide.md)
- [Ми провели реверс-інжиніринг i18n у T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/t3code_i18n_reverse_engineered.md)
- [Компілятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [Оптимізація бандла та `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)

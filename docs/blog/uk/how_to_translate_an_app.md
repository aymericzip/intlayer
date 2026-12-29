---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Як перекласти застосунок: порівняння 5 рішень (2027)"
description: "Як перекласти застосунок кількома мовами: бібліотека i18n, компілятор, ШІ-агент, віджет для сайту чи платформа перекладів. Переваги, обмеження та кроки."
keywords:
  - як перекласти застосунок
  - перекласти мій додаток
  - перекласти застосунок кількома мовами
  - зробити застосунок багатомовним
  - перекласти сайт
  - переклад застосунків
  - переклад за допомогою ШІ
  - React
  - Next.js
  - Vue
  - Intlayer
  - Інтернаціоналізація
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Як перекласти застосунок кількома мовами

Щоб перекласти застосунок, винесіть тексти з коду, перекладіть їх кожною мовою й показуйте кожному користувачеві потрібну версію. Для вебзастосунку, який ви підтримуєте, візьміть бібліотеку i18n, а перші переклади доручіть ШІ. Якщо змінювати код не можна, використайте віджет перекладу.

З Intlayer, open source бібліотекою, яку я розробляю, наявному JavaScript-застосунку потрібні чотири команди:

```bash
npx intlayer init     # визначає фреймворк і встановлює пакети
npx intlayer extract  # переносить захардкоджений текст у файли контенту
npx intlayer fill     # перекладає відсутнє за допомогою ШІ
npx intlayer test     # показує, яких перекладів ще бракує
```

Якщо застосунок уже використовує `next-intl`, `i18next` чи іншу бібліотеку i18n, можна [залишити її та додати Intlayer поверх](#додати-intlayer-поверх-поточноі-бібліотеки-i18n).

<TOC/>

## Яке рішення підходить вашому застосунку?

| Рішення                     | Приклади                                                           | Підходить для                               | Головне обмеження                                          |
| :-------------------------- | :----------------------------------------------------------------- | :------------------------------------------ | :--------------------------------------------------------- |
| Бібліотека i18n             | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Застосунки, які ви підтримуєте              | Тексти треба винести з компонентів                         |
| Компілятор або екстрактор   | Intlayer, Lingo.dev, `i18next-cli`                                 | Наявні застосунки із захардкодженим текстом | Пошук евристичний, перевіряйте результат                   |
| ШІ-агент для коду           | Claude Code, Cursor, Codex                                         | Налаштування замість вас                    | Може пропустити рядки, якщо немає перевірки                |
| Віджет або проксі для сайту | Weglot, Localize                                                   | Сайти, код яких не можна змінити            | Підписка, а переклади зберігаються поза вашим репозиторієм |
| Платформа перекладів        | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Команди з перекладачами                     | Бібліотека i18n у застосунку все одно потрібна             |

Рішення можна поєднувати. Поширений варіант: бібліотека i18n, ШІ для чернетки й людина, яка перевіряє важливі сторінки.

Нативні мобільні застосунки мають власні формати: String Catalogs у Xcode, `strings.xml` в Android і файли ARB у Flutter. Для React Native є [посібник з React Native та Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_react_native+expo.md).

## Чи варто писати власне рішення для i18n?

Я раджу взяти готове. JSON-файл на кожну мову та функція `t()` пишуться за пів дня, і це цікавий спосіб зрозуміти, як працює i18n. Але в продакшені доведеться підтримувати все, що йде далі:

- визначення мови, cookie та редиректи
- локалізовані URL, `hreflang` і карти сайту
- множина, дати, числа та мови з письмом справа наліво
- серверний рендеринг без помилок гідратації
- завантаження лише поточної мови, щоб сторінки залишалися легкими
- пошук відсутніх перекладів раніше, ніж їх помітять користувачі

Мейнтейнери бібліотек i18n працюють над цими випадками роками. Коли інший користувач повідомляє про баг чи повільну сторінку, ви отримуєте виправлення з наступним оновленням. Лише в Intlayer близько 9 000 комітів (8 980 станом на грудень 2026 року), а його [дані про тести й релізи](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/is_intlayer_stable.md) відкриті. `i18next` підтримується з 2011 року. Яку б бібліотеку ви не вибрали, ви спираєтеся на цю роботу, а не повторюєте її.

## 1. Використати бібліотеку i18n

Бібліотека i18n зберігає кожен текст по одному разу на мову й виводить той, що підходить користувачеві. Вона також обробляє множину, дати й, залежно від бібліотеки, локалізовані URL на кшталт `/fr/about`.

У більшості бібліотек ви замінюєте кожен текст ключем і ведете по одному JSON-файлу на мову. В Intlayer переклади лежать у файлі поруч із компонентом:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      uk: "З поверненням",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Як вибрати бібліотеку для вашого фреймворку:

- [Як вибрати бібліотеку i18n для React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_react_i18n_library.md)
- [Як вибрати бібліотеку i18n для Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_vue_i18n_library.md)
- [Як вибрати бібліотеку i18n для Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_svelte_i18n_library.md)
- [Як вибрати бібліотеку i18n для Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_solid_i18n_library.md)
- [Порівняння бібліотек i18n для Angular](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Витягнути тексти автоматично

У наявному застосунку знайти весь захардкоджений текст довше, ніж перекласти його. Цю роботу беруть на себе два види інструментів:

- Екстрактори переписують код один раз. `i18next-cli instrument` обгортає текст у виклики `t()`, а `intlayer extract` переносить його у файли контенту.
- Компілятори працюють під час збірки, тож у компонентах ви й далі пишете звичайний текст. Так влаштовані [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) і Lingo.dev.

І ті, й інші вгадують, які рядки бачить користувач. Перегляньте diff і будьте готові самі обробити тексти, що з'являються лише в рантаймі, як-от помилки API.

- [Як зробити наявний застосунок Next.js багатомовним](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/transform_existing_nextjs_app_using_compiler.md)
- [Як зробити наявний застосунок на Vite та React багатомовним](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/transform_existing_vite_react_app_using_compiler.md)
- [i18n через компілятор чи декларативна](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)

## 3. Доручити ШІ-агенту

«Переклади мій застосунок» надто розпливчастий промпт. Вкажіть мови, слова, які не треба перекладати, і перевірку, яка доведе, що роботу завершено:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Якщо агент перекладає файли сам, API-ключ для `intlayer fill` не потрібен. [Навички для агентів](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md) та [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md) дають йому актуальну документацію.

- [Яку бібліотеку i18n мають рекомендувати ШІ-агенти?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/best_i18n_library_for_ai_agents.md)

## 4. Додати віджет перекладу

Віджет або проксі перекладає вже відрендерену сторінку, тому код майже не змінюється. Це підходить для маркетингового сайту на конструкторі або для сайту, який нікому задеплоїти заново.

Перед підпискою перевірте три речі: як ціна зростає з кількістю слів і мов, чи отримує кожна мова власний URL, доступний для індексації, і що буде з перекладами після скасування. Для сторінок за логіном подивіться також, які дані читає сервіс.

## 5. Працювати з перекладачами на платформі

Система керування перекладами (TMS) дає перекладачам інтерфейс, етап перевірки та історію. Вона синхронізується з файлами перекладів застосунку, але не виводить їх, тож рішення 1 усе одно потрібне.

Вона виправдовує себе, коли тексти редагують кілька людей. Для сольного проєкту достатньо файлів перекладів у Git.

- [Що таке система керування перекладами?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/translation_management_system.md)
- [Інструменти локалізації для JavaScript-застосунків](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/software_localization_tools.md)

## Додати Intlayer поверх поточної бібліотеки i18n

Вибирати між поточною бібліотекою i18n та Intlayer не потрібно. Їх можна використовувати разом у два способи.

![Intlayer працює з наявними бібліотеками i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Залишити бібліотеку й перекладати за допомогою Intlayer.** Вкажіть Intlayer свої файли повідомлень через [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md). `intlayer fill` доповнює ваші файли JSON або PO, `intlayer test` знаходить прогалини, а застосунок і далі працює на початковій бібліотеці.

**Залишити код і замінити рушій.** [Compat-адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md) повторює API вашої бібліотеки та віддає контент з Intlayer. Виклики `useTranslations()` або `t()` і файли повідомлень залишаються, а переходити на `useIntlayer` можна по одному компоненту.

`npx intlayer init` визначає бібліотеку, встановлює відповідний адаптер і пише конфіг. Для першого варіанта скористайтеся посібником «без адаптера» для вашої бібліотеки.

| Ваша бібліотека | Без адаптера                                                                                             | Compat-адаптер                                                                                   |
| :-------------- | :------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `next-intl`     | [Посібник](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_next-intl.md)     | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md)     |
| `next-i18next`  | [Посібник](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_next-i18next.md)  | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-i18next.md)  |
| `react-i18next` | [Посібник](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_react-i18next.md) | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md) |
| `i18next`       | [Посібник](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_i18next.md)       | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/i18next.md)       |
| `react-intl`    | [Посібник](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_react-intl.md)    | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-intl.md)    |
| `vue-i18n`      | [Посібник](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_vue-i18n.md)      | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                          | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                          | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                          | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                          | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/ngx-translate.md) |

Для Paraglide адаптера немає, але є [посібник з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/migrate_from_paraglide_to_intlayer.md). Віджети на кшталт Weglot зберігають переклади у своєму сервісі, тому адаптер не може їх прочитати.

## Переклад наявного застосунку крок за кроком

<Steps>
<Step number={1} title="Налаштуйте проєкт">

Виконайте в корені проєкту:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Потім вкажіть мови та провайдера ШІ:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` пояснює моделі, що робить ваш застосунок. Це допомагає з короткими підписами на кшталт «Save» чи «Home».

</Step>
<Step number={2} title="Витягніть тексти">

```bash
npx intlayer extract
```

Виберіть компоненти для перетворення. Почніть з однієї сторінки й переконайтеся, що вона й далі рендериться, перш ніж братися за решту.

</Step>
<Step number={3} title="Перекладіть">

```bash
npx intlayer fill
```

![Команда npx intlayer fill перекладає заголовок англійською, французькою та іспанською](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

Команда перекладає відсутній контент і зберігає наявні переклади. Ви платите своєму провайдеру ШІ за токени або запускаєте локальну модель через Ollama.

</Step>
<Step number={4} title="Перевірте результат">

```bash
npx intlayer test
```

Попросіть носія мови прочитати найважливіші сторінки: головну, ціни, оплату та юридичні тексти. Перевірте й кнопки, з яких вилазить текст: німецький і французький часто довші за англійський.

</Step>
<Step number={5} title="Допоможіть користувачам і пошуковикам знайти кожну мову">

Додайте перемикач мови, дайте кожній мові власний URL і оголосіть посилання `hreflang`. Код описано в посібнику для вашого фреймворку.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
- [Vite та React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_tanstack.md)
- [Vite та Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_astro.md)
- [Посібник з hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Поширені запитання

<FAQ>

<Question title="Як перекласти застосунок безкоштовно?">

Візьміть open source бібліотеку i18n і напишіть переклади самі або доручіть їх ШІ-агенту, за якого вже платите, чи локальній моделі. Бібліотека та CLI Intlayer безкоштовні за ліцензією Apache 2.0, а `intlayer fill` працює з Ollama, тож перекладати можна без платного API.

</Question>
<Question title="Чи можна перекласти застосунок, не переписуючи код?">

Так. Компілятор витягує тексти під час збірки, а в компонентах залишається звичайний текст. Віджет майже не зачіпає код, але тоді переклади залежать від зовнішнього сервісу.

</Question>
<Question title="Чи можуть ChatGPT або Claude перекласти мій застосунок?">

Так, обидва можуть перекласти ваші файли перекладів. Повідомте моделі призначення застосунку та список слів, які не треба перекладати, а потім запустіть перевірку, наприклад `intlayer test`: у великих файлах моделі можуть пропускати рядки.

</Question>
<Question title="Писати власну систему перекладів чи взяти бібліотеку?">

Для всього, що йде в продакшен, беріть бібліотеку. Функція пошуку за ключем пишеться швидко, але проблеми виникають з URL для мов, cookie, множиною, серверним рендерингом і SEO, а готові бібліотеки це вже вміють.

</Question>
<Question title="Чи можна використовувати Intlayer з next-intl або i18next?">

Так. Intlayer може доповнювати ваші файли повідомлень, поки їх виводить ваша бібліотека, або замінити рушій за тим самим API через compat-адаптер. В обох випадках виклики перекладу не змінюються.

</Question>
<Question title="Якими мовами перекладати застосунок насамперед?">

Подивіться в аналітиці країни та мови браузерів і почніть з однієї-двох мов, які вже приводять користувачів. Щоб додати мову пізніше, потрібен один рядок у конфізі та новий запуск `intlayer fill`.

</Question>

</FAQ>

---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Как перевести приложение: сравнение 5 решений (2027)"
description: "Как перевести приложение на несколько языков: библиотека i18n, компилятор, ИИ-агент, виджет для сайта или платформа переводов. Плюсы, ограничения и шаги."
keywords:
  - как перевести приложение
  - перевести моё приложение
  - перевести приложение на несколько языков
  - сделать приложение многоязычным
  - перевести сайт
  - перевод приложений
  - перевод с помощью ИИ
  - React
  - Next.js
  - Vue
  - Intlayer
  - Интернационализация
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Как перевести приложение на несколько языков

Чтобы перевести приложение, вынесите тексты из кода, переведите их на каждый язык и показывайте каждому пользователю нужную версию. Для веб-приложения, которое вы поддерживаете, возьмите библиотеку i18n, а первые переводы поручите ИИ. Если менять код нельзя, используйте виджет перевода.

С Intlayer, open source библиотекой, которую я разрабатываю, существующему JavaScript-приложению нужны четыре команды:

```bash
npx intlayer init     # определяет фреймворк и устанавливает пакеты
npx intlayer extract  # переносит захардкоженный текст в файлы контента
npx intlayer fill     # переводит недостающее с помощью ИИ
npx intlayer test     # показывает, каких переводов ещё не хватает
```

Если приложение уже использует `next-intl`, `i18next` или другую библиотеку i18n, можно [оставить её и добавить Intlayer поверх](#добавить-intlayer-поверх-текущеи-библиотеки-i18n).

<TOC/>

## Какое решение подходит вашему приложению?

| Решение                     | Примеры                                                            | Подходит для                                     | Главное ограничение                                  |
| :-------------------------- | :----------------------------------------------------------------- | :----------------------------------------------- | :--------------------------------------------------- |
| Библиотека i18n             | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Приложения, которые вы поддерживаете             | Тексты нужно вынести из компонентов                  |
| Компилятор или экстрактор   | Intlayer, Lingo.dev, `i18next-cli`                                 | Существующие приложения с захардкоженным текстом | Поиск эвристический, проверяйте результат            |
| ИИ-агент для кода           | Claude Code, Cursor, Codex                                         | Настройка вместо вас                             | Может пропустить строки, если нет проверки           |
| Виджет или прокси для сайта | Weglot, Localize                                                   | Сайты, код которых нельзя менять                 | Подписка, а переводы хранятся вне вашего репозитория |
| Платформа переводов         | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Команды с переводчиками                          | Библиотека i18n в приложении всё равно нужна         |

Решения можно сочетать. Частый вариант: библиотека i18n, ИИ для черновика и человек, который проверяет важные страницы.

У нативных мобильных приложений свои форматы: String Catalogs в Xcode, `strings.xml` в Android и файлы ARB во Flutter. Для React Native есть [руководство по React Native и Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_react_native+expo.md).

## Стоит ли писать своё решение для i18n?

Я рекомендую взять готовое. JSON-файл на каждый язык и функция `t()` пишутся за полдня, и это интересный способ понять, как устроена i18n. Но в продакшене придётся поддерживать всё, что идёт следом:

- определение языка, cookie и редиректы
- локализованные URL, `hreflang` и карты сайта
- множественное число, даты, числа и языки с письмом справа налево
- серверный рендеринг без ошибок гидратации
- загрузка только текущего языка, чтобы страницы оставались лёгкими
- поиск недостающих переводов раньше, чем их заметят пользователи

Мейнтейнеры библиотек i18n занимаются этими случаями годами. Когда другой пользователь сообщает о баге или медленной странице, вы получаете исправление со следующим обновлением. Только в Intlayer около 9 000 коммитов (8 980 на декабрь 2026 года), а его [данные о тестах и релизах](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/is_intlayer_stable.md) открыты. `i18next` поддерживается с 2011 года. Какую бы библиотеку вы ни выбрали, вы опираетесь на эту работу, а не повторяете её.

## 1. Использовать библиотеку i18n

Библиотека i18n хранит каждый текст по одному разу на язык и выводит тот, что подходит пользователю. Она также обрабатывает множественное число, даты и, в зависимости от библиотеки, локализованные URL вроде `/fr/about`.

В большинстве библиотек вы заменяете каждый текст ключом и ведёте по одному JSON-файлу на язык. В Intlayer переводы лежат в файле рядом с компонентом:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      ru: "С возвращением",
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

Как выбрать библиотеку для вашего фреймворка:

- [Как выбрать библиотеку i18n для React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_react_i18n_library.md)
- [Как выбрать библиотеку i18n для Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_vue_i18n_library.md)
- [Как выбрать библиотеку i18n для Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_svelte_i18n_library.md)
- [Как выбрать библиотеку i18n для Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_solid_i18n_library.md)
- [Сравнение библиотек i18n для Angular](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Извлечь тексты автоматически

В существующем приложении найти весь захардкоженный текст дольше, чем перевести его. Эту работу берут на себя два вида инструментов:

- Экстракторы переписывают код один раз. `i18next-cli instrument` оборачивает текст в вызовы `t()`, а `intlayer extract` переносит его в файлы контента.
- Компиляторы работают во время сборки, поэтому в компонентах вы продолжаете писать обычный текст. Так устроены [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) и Lingo.dev.

И те и другие угадывают, какие строки видит пользователь. Просмотрите diff и будьте готовы сами обработать тексты, которые появляются только в рантайме, например ошибки API.

- [Как сделать существующее приложение Next.js многоязычным](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/transform_existing_nextjs_app_using_compiler.md)
- [Как сделать существующее приложение на Vite и React многоязычным](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/transform_existing_vite_react_app_using_compiler.md)
- [i18n через компилятор или декларативная](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/compiler_vs_declarative_i18n.md)

## 3. Поручить ИИ-агенту

«Переведи моё приложение» слишком расплывчатый промпт. Укажите языки, слова, которые нельзя переводить, и проверку, которая докажет, что работа закончена:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Если агент переводит файлы сам, API-ключ для `intlayer fill` не нужен. [Навыки для агентов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md) и [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md) дают ему актуальную документацию.

- [Какую библиотеку i18n должны рекомендовать ИИ-агенты?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/best_i18n_library_for_ai_agents.md)

## 4. Добавить виджет перевода

Виджет или прокси переводит уже отрендеренную страницу, поэтому код почти не меняется. Это подходит для маркетингового сайта на конструкторе или для сайта, который некому задеплоить заново.

Перед подпиской проверьте три вещи: как цена растёт с числом слов и языков, получает ли каждый язык собственный URL, доступный для индексации, и что будет с переводами после отмены. Для страниц за логином посмотрите ещё, какие данные читает сервис.

## 5. Работать с переводчиками на платформе

Система управления переводами (TMS) даёт переводчикам интерфейс, этап проверки и историю. Она синхронизируется с файлами переводов приложения, но не выводит их, поэтому решение 1 всё равно нужно.

Она окупается, когда тексты правят несколько человек. Для сольного проекта достаточно файлов переводов в Git.

- [Что такое система управления переводами?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/translation_management_system.md)
- [Инструменты локализации для JavaScript-приложений](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/software_localization_tools.md)

## Добавить Intlayer поверх текущей библиотеки i18n

Выбирать между текущей библиотекой i18n и Intlayer не нужно. Их можно использовать вместе двумя способами.

![Intlayer работает с существующими библиотеками i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Оставить библиотеку и переводить с помощью Intlayer.** Укажите Intlayer свои файлы сообщений через [правило контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md). `intlayer fill` дополняет ваши файлы JSON или PO, `intlayer test` находит пробелы, а приложение по-прежнему работает на исходной библиотеке.

**Оставить код и заменить движок.** [Compat-адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) повторяет API вашей библиотеки и отдаёт контент из Intlayer. Вызовы `useTranslations()` или `t()` и файлы сообщений остаются, а переходить на `useIntlayer` можно по одному компоненту.

`npx intlayer init` определяет библиотеку, устанавливает подходящий адаптер и пишет конфиг. Для первого варианта следуйте руководству «без адаптера» для вашей библиотеки.

| Ваша библиотека | Без адаптера                                                                                                | Compat-адаптер                                                                                   |
| :-------------- | :---------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `next-intl`     | [Руководство](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-intl.md)     | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md)     |
| `next-i18next`  | [Руководство](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-i18next.md)  | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-i18next.md)  |
| `react-i18next` | [Руководство](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_react-i18next.md) | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-i18next.md) |
| `i18next`       | [Руководство](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_i18next.md)       | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/i18next.md)       |
| `react-intl`    | [Руководство](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_react-intl.md)    | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-intl.md)    |
| `vue-i18n`      | [Руководство](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_vue-i18n.md)      | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                             | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                             | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                             | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                             | [Адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/ngx-translate.md) |

Для Paraglide адаптера нет, но есть [руководство по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/migrate_from_paraglide_to_intlayer.md). Виджеты вроде Weglot хранят переводы в своём сервисе, поэтому адаптер не может их прочитать.

## Перевод существующего приложения шаг за шагом

<Steps>
<Step number={1} title="Настройте проект">

Выполните в корне проекта:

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

Затем укажите языки и провайдера ИИ:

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

`applicationContext` объясняет модели, что делает ваше приложение. Это помогает с короткими подписями вроде «Save» или «Home».

</Step>
<Step number={2} title="Извлеките тексты">

```bash
npx intlayer extract
```

Выберите компоненты для преобразования. Начните с одной страницы и убедитесь, что она по-прежнему рендерится, прежде чем браться за остальные.

</Step>
<Step number={3} title="Переведите">

```bash
npx intlayer fill
```

![Команда npx intlayer fill переводит заголовок на английский, французский и испанский](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

Команда переводит недостающий контент и сохраняет существующие переводы. Вы платите своему провайдеру ИИ за токены или запускаете локальную модель через Ollama.

</Step>
<Step number={4} title="Проверьте результат">

```bash
npx intlayer test
```

Попросите носителя языка прочитать самые важные страницы: главную, цены, оплату и юридические тексты. Проверьте и кнопки, из которых вылезает текст: немецкий и французский часто длиннее английского.

</Step>
<Step number={5} title="Помогите пользователям и поисковикам найти каждый язык">

Добавьте переключатель языка, дайте каждому языку свой URL и объявите ссылки `hreflang`. Код описан в руководстве для вашего фреймворка.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
- [Vite и React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_tanstack.md)
- [Vite и Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_astro.md)
- [Руководство по hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Частые вопросы

<FAQ>

<Question title="Как перевести приложение бесплатно?">

Возьмите open source библиотеку i18n и напишите переводы сами либо поручите их ИИ-агенту, за которого уже платите, или локальной модели. Библиотека и CLI Intlayer бесплатны по лицензии Apache 2.0, а `intlayer fill` работает с Ollama, так что переводить можно без платного API.

</Question>
<Question title="Можно ли перевести приложение, не переписывая код?">

Да. Компилятор извлекает тексты при сборке, а в компонентах остаётся обычный текст. Виджет почти не затрагивает код, но тогда переводы зависят от внешнего сервиса.

</Question>
<Question title="Могут ли ChatGPT или Claude перевести моё приложение?">

Да, оба могут перевести ваши файлы переводов. Сообщите модели назначение приложения и список слов, которые нельзя переводить, а затем запустите проверку, например `intlayer test`: в больших файлах модели могут пропускать строки.

</Question>
<Question title="Писать свою систему переводов или взять библиотеку?">

Для всего, что идёт в продакшен, берите библиотеку. Функция поиска по ключу пишется быстро, но проблемы возникают с URL для языков, cookie, множественным числом, серверным рендерингом и SEO, а готовые библиотеки это уже умеют.

</Question>
<Question title="Можно ли использовать Intlayer с next-intl или i18next?">

Да. Intlayer может дополнять ваши файлы сообщений, пока их выводит ваша библиотека, или заменить движок за тем же API через compat-адаптер. В обоих случаях вызовы перевода не меняются.

</Question>
<Question title="На какие языки переводить приложение в первую очередь?">

Посмотрите в аналитике страны и языки браузеров и начните с одного-двух языков, которые уже приводят пользователей. Чтобы добавить язык позже, нужна одна строка в конфиге и новый запуск `intlayer fill`.

</Question>

</FAQ>

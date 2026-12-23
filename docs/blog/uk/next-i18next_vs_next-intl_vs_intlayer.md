---
createdAt: 2025-08-23
updatedAt: 2026-12-10
priority: 9
title: "next-intl vs next-i18next vs Intlayer (порівняння 2026)"
description: "next-intl, next-i18next 16 та Intlayer у Next.js 16 App Router: серверні компоненти, proxy.ts, розмір бандла, витік контенту й типізовані ключі."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - Інтернаціоналізація
  - Блог
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: яку i18n-бібліотеку для Next.js обрати у 2026?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Усі три бібліотеки перекладають застосунок на Next.js 16 App Router, разом із серверними компонентами та `proxy.ts`. Вони відрізняються тим, де живе контент, скільки його потрапляє в браузер і скільки типізації та розбиття вам доводиться налаштовувати самостійно.

Для повного налаштування дивіться [посібник з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_using_next-intl.md) або [посібник з next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_using_next-i18next.md).

- [Посібник з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_using_next-intl.md)
- [Посібник з next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_using_next-i18next.md)

<TOC/>

## Коротко

- **Ви вже на next-i18next або i18next**: залишайтеся на next-i18next. Версія 16 підтримує App Router (`getT()` у серверних компонентах, `useT()` у клієнтських компонентах, `createProxy()` для `proxy.ts`) разом з усією екосистемою плагінів i18next.
- **Новий застосунок на App Router, найкраще задокументований варіант**: next-intl. Його `useTranslations` працює в клієнтських компонентах і в неасинхронних серверних компонентах, а ICU-повідомлення він читає нативно.
- **Багато сторінок і локалей, і вам важливо, що завантажує кожна сторінка**: Intlayer. У бенчмарку Next.js лише `next-intlayer` і два його compat-адаптери тримали кожну сторінку на 0% контенту з інших сторінок і 0% з інших локалей без ручного розбиття повідомлень. Коли повідомлення завантажувалися в layout, next-intl і next-i18next надсилали близько 90% контенту, що належить іншим сторінкам.
- **Типізовані ключі, які не треба підтримувати**: Intlayer генерує типи з файлів контенту. next-intl (через `AppConfig`) та i18next (через `CustomTypeOptions`) типізують ключі з декларації, яку ви тримаєте синхронізованою вручну.
- **Переклади надходять як ICU JSON від TMS або агенції**: next-intl. next-i18next потребує плагіна `i18next-icu`. Intlayer читає ICU з `format: "icu"`, але його покомпонентним файлам потрібен tooling, перш ніж перекладач зможе отримати один каталог.

Обмеження Intlayer: він потребує плагіна збірки, його екосистема менша, а контент, розкиданий по компонентах, складніше передати в TMS. Його compat-адаптери зберігають API next-intl або next-i18next, тож міграція не починається з переписування (див. часті запитання).

## Порівняння можливостей

| Можливість                         | `next-intl`                                                     | `next-i18next` 16                  | Intlayer (`next-intlayer`)                                    |
| :--------------------------------- | :-------------------------------------------------------------- | :--------------------------------- | :------------------------------------------------------------ |
| Де живе контент                    | Один JSON на локаль                                             | JSON на локаль і простір імен      | `.content.ts` (або JSON, Markdown) поруч із компонентами      |
| Серверні компоненти                | `useTranslations` (синхронний), `getTranslations` (асинхронний) | `getT()` (з `await`)               | `useIntlayer` (синхронний)                                    |
| Клієнтські компоненти              | `useTranslations`                                               | `useT()`                           | `useIntlayer`, той самий імпорт, що й на сервері              |
| Маршрутизація локалей у `proxy.ts` | `createMiddleware(routing)`                                     | `createProxy(config)`              | `intlayerProxy`                                               |
| Завантаження контенту сторінки     | Вручну: підмножина повідомлень для кожного маршруту             | Вручну: простори імен для сторінки | Автоматично, це робить плагін збірки                          |
| Типізовані ключі                   | Опційно (`AppConfig`)                                           | Опційно (`CustomTypeOptions`)      | Генеруються за замовчуванням                                  |
| Відсутні переклади                 | Fallback під час виконання                                      | Fallback під час виконання         | Попередження під час збірки, `npx intlayer content test` у CI |
| ICU-повідомлення                   | Нативно                                                         | Плагін `i18next-icu`               | `format: "icu"`                                               |
| Rich text                          | `t.rich`                                                        | `<Trans>`                          | JSX, Markdown і HTML у контенті                               |
| hreflang / sitemap                 | Заголовок `Link` з альтернативами, sitemap вручну               | Вручну                             | Хелпер `getMultilingualUrls`                                  |
| Переклад через ШІ                  | Не вбудовано                                                    | Не вбудовано                       | `intlayer fill` з вашим власним API-ключем                    |
| Візуальне редагування              | Через зовнішню TMS                                              | Через зовнішню TMS                 | Локальний візуальний редактор, опційна CMS                    |
| Екосистема                         | Велика                                                          | Найбільша (i18next)                | Менша                                                         |

## Розмір бандла і витік контенту

[Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md) збирає той самий застосунок на App Router з 10 сторінками та 10 локалями з кожною бібліотекою і вимірює, що завантажує сторінка. Версії в цьому прогоні: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Ключові показники (gzip):

| Конфігурація                        | Розмір бібліотеки | Середній JS сторінки | Витік інших локалей | Витік інших сторінок | Середнє на компонент |
| :---------------------------------- | ----------------: | -------------------: | ------------------: | -------------------: | -------------------: |
| База (без i18n)                     |                 - |             141.0 KB |                0.0% |                 0.0% |               0.9 KB |
| `next-intl` (static)                |           14.7 KB |             153.6 KB |                4.2% |                89.8% |              21.8 KB |
| `next-intl` (dynamic)               |           14.7 KB |             153.6 KB |                9.7% |                89.9% |              21.8 KB |
| `@intlayer/next-intl` (compat)      |            8.0 KB |             148.7 KB |                0.0% |                 0.0% |               8.1 KB |
| `next-i18next` (static)             |           19.7 KB |             218.5 KB |                0.0% |                89.8% |              78.5 KB |
| `next-i18next` (dynamic)            |           19.7 KB |             169.5 KB |               50.0% |                89.8% |              26.1 KB |
| `@intlayer/next-i18next` (compat)   |            9.4 KB |             150.7 KB |                0.0% |                 0.0% |               9.7 KB |
| `next-intlayer` (нативний Intlayer) |            5.5 KB |             141.3 KB |                0.0% |                 0.0% |               6.9 KB |

«Витік інших сторінок» це частка перекладеного контенту на сторінці, яка належить іншим маршрутам. «Витік інших локалей» це частка, написана іншими мовами. У застосунку з 10 сторінками та 10 локалями надсилання всього підряд означає, що одне відвідування завантажує до 100 разів більше контенту, ніж рендерить.

![Теоретичний витік контенту залежно від архітектури](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl і next-i18next**: коли повідомлення завантажуються в layout, близько 90% контенту, який отримує сторінка, належить іншим сторінкам. Обмеження за маршрутом це прибирає (`pick` перед `NextIntlClientProvider`, простори імен у next-i18next), але ніщо цього не вимагає. Спільний компонент, що читає ключ з `common`, робить `common` залежністю кожного маршруту.
- **next-i18next з динамічним завантаженням** у цьому прогоні все одно надсилав 50% контенту з інших локалей. У layout викликайте `getResources(i18n, namespaces, languages)` з явними аргументами: без них у HTML серіалізується кожна мова.
- **Intlayer** визначає контент для кожного компонента під час збірки, тож сторінка несе власний контент своєю локаллю і нічого більше. Ціна: плагін збірки (`@intlayer/swc` або `@intlayer/babel`) і `importMode: "dynamic"` у конфігурації.

Сирі результати лежать у [репозиторії бенчмарку](https://github.com/intlayer-org/benchmark-i18n).

## Server Components і proxy.ts

Усі три бібліотеки нативно підтримують серверні компоненти App Router. Відрізняється форма API:

- **next-intl**: `useTranslations` працює в неасинхронних серверних компонентах. `getTranslations` покриває асинхронні компоненти та `generateMetadata`.
- **next-i18next 16**: `getT()` з `next-i18next/server` викликається з `await` у серверних компонентах, а `useT()` з `next-i18next/client` обслуговує клієнтські компоненти. Компонент, спільний для обох дерев, мусить обрати щось одне.
- **Intlayer**: `useIntlayer` синхронний на сервері. Починаючи з 9.4, той самий імпорт з `next-intlayer` працює і в серверних, і в клієнтських компонентах.

Той самий серверний компонент у кожній бібліотеці:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ uk: "Лічильник", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 перейменував `middleware.ts` на `proxy.ts`. Визначення локалі та редиректи в кожній бібліотеці:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Локалі та режим маршрутизації задаються в `intlayer.config.ts`.

  </Tab>
</Tabs>

## Організація контенту і робота з TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Центральні каталоги (next-intl, next-i18next) легко експортувати в TMS, як-от Crowdin, Phrase або Lokalise, і інтеграції вже існують. Ціна проявляється, коли застосунок росте: один спільний файл на локаль, ключі, які ніхто не наважується видалити, і обмеження за маршрутами, яке доводиться підтримувати вручну.

Intlayer кладе кожен словник поруч із його компонентом, тож контент переміщується й видаляється разом із кодом. Компроміс у TMS: інструменту, який очікує один плоский JSON на локаль, потрібен крок експорту. Intlayer сам покриває цей процес: `intlayer fill` (переклад через ШІ з вашим власним ключем), візуальний редактор і CLI, який повідомляє про відсутні переклади в CI.

## Популярність і активність

[![Графік історії зірок](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer це монорепозиторій, тож його кількість комітів охоплює кожен пакет для фреймворків, CLI і документацію. Сприймайте її як ознаку активності, а не якості.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Завантаження грають на руку бібліотекам, які вийшли першими: кожен проєкт, що обрав їх роки тому, досі встановлює їх при кожному запуску CI. ШІ-асистенти це посилюють, бо пропонують ті бібліотеки, які найчастіше бачили під час навчання.

## Висновок

Усі три бібліотеки покривають App Router. next-i18next зберігає екосистему i18next і звички команди, що з нею пов'язані. next-intl лишається найпростішим добре задокументованим вибором, коли застосунок малий або середній, а каталоги централізовані. Intlayer сам робить розбиття за сторінками, типи ключів і перевірку відсутніх перекладів, ціною плагіна збірки та молодшої екосистеми.

## Часті запитання

<FAQ>

<Question title="next-intl чи i18next для Next.js App Router?">

Обидві підходять. next-intl створено для App Router: одна конфігурація запиту, `useTranslations` з обох боків і ICU-повідомлення. i18next через next-i18next 16 дає більшу екосистему плагінів і той самий API, що й `react-i18next`. Обирайте його, якщо ваша команда або інші ваші застосунки вже використовують i18next.

</Question>

<Question title="Чи підтримує next-i18next серверні компоненти?">

Так, нативно з версії 16. Використовуйте `getT()` з `next-i18next/server` у серверних компонентах, `useT()` і `I18nProvider` з `next-i18next/client` у клієнтських компонентах і `createProxy()` з `next-i18next/proxy` для маршрутизації. API для Pages Router переїхав у `next-i18next/pages`. Посібники, написані до версії 16, підключають `i18next` і `react-i18next` вручну, а це більше не потрібно.

</Question>

<Question title="Яка з них має найменший бандл?">

У бенчмарку вище i18n-runtime важив 5.5 KB у `next-intlayer`, 14.7 KB у next-intl і 19.7 KB у next-i18next (gzip). Сторінки в середньому важили в найкращому разі 141.3 KB, 153.6 KB і 169.5 KB відповідно, проти 141.0 KB без i18n. Обмеження контенту важить більше, ніж розмір runtime: дивіться на стовпці витоку.

</Question>

<Question title="Чи можна мігрувати з next-intl або next-i18next без переписування компонентів?">

Здебільшого так. `@intlayer/next-intl` зберігає `useTranslations` і `getTranslations`, а `@intlayer/next-i18next` зберігає `getT`, `useT` і `createProxy`. Обидва читають ваші наявні повідомлення, і в бенчмарку обидва досягли 0% витоку з меншим runtime, ніж в оригінальної бібліотеки.

- [Compat-адаптер `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md)
- [Compat-адаптер `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-i18next.md)

</Question>

<Question title="Які бібліотеки підтримують proxy.ts з Next.js 16?">

Усі три. `createMiddleware` з next-intl експортується з `proxy.ts` без змін. next-i18next 16 надає `createProxy` і зберігає `createMiddleware` для Next.js 15 і старіших. Intlayer експортує `intlayerProxy`.

</Question>

</FAQ>

## Що далі

<iframe title="Усе про i18n: повний посібник з інтернаціоналізації вебу" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Огляд бенчмарків i18n, усі фреймворки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)
- [Налаштування Intlayer у Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18next_vs_intlayer.md)
- [Як обрати i18n-бібліотеку для React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_react_i18n_library.md)
- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

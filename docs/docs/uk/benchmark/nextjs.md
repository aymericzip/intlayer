---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: Найкраще i18n рішення для Next.js у 2027 році - Звіт бенчмарку
description: Порівняйте бібліотеки інтернаціоналізації (i18n) для Next.js, такі як next-intl, next-i18next та Intlayer. Детальний звіт про продуктивність за розміром бандла, витоком та реактивністю.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - продуктивність
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Оновлення результатів бенчмарку"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Оновлення результатів бенчмарку"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Оновлення результатів бенчмарку"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Додати порівняння зірок GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Ініціалізація бенчмарку"
---

# Бібліотеки i18n для Next.js - Звіт бенчмарку 2027

Я зібрав той самий застосунок на Next.js (10 сторінок, 10 мов) з кожною i18n-бібліотекою і виміряв, що завантажує браузер.

## TL;DR

- **Найлегші сторінки**: `next-intlayer` та `next-translate` додають від 1 до 2 КБ до застосунку без i18n.
- **Наймодніша**: `next-intl`. Вона важка (~2,6× розміру `next-intlayer`), і її складно оптимізувати у великому застосунку.
- **Популярна, з безліччю плагінів**: `next-i18next`. Ця бібліотека теж важка (~4,1× `next-intlayer`).
- **Уникайте**: `gt-next` та `lingo.dev` через серйозні проблеми з продуктивністю, vendor lock-in і баги, що ламають збірку.

![JavaScript, завантажений на сторінку, для 13 варіантів i18n у Next.js, static і scoped dynamic: від 145,2 КБ з next-intlayer до 281,4 КБ з tolgee, проти 144,3 КБ без i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Зміст

<Toc/>

## Інтерактивний бенчмарк

<I18nBenchmark framework="nextjs" vertical/>

Цифри зі звіту від 5 грудня 2026 року: [повні дані](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [вихідний код](https://github.com/intlayer-org/benchmark-i18n).

## Чому i18n робить сторінки важчими

Сторінці потрібен лише її власний текст мовою відвідувача. Але в її бандл часто потрапляє текст ще двох видів:

- **Інші мови**: контент `/fr/about`, коли ви відкриваєте `/en/about`.
- **Інші сторінки**: контент `/en/contact`, коли ви відкриваєте `/en/about`.

У найгіршому випадку сторінка стає майже у 2× більшою. Обсяг витоку залежить від стратегії завантаження:

| Стратегія          | Завантажений контент           | Компроміс                                             |
| :----------------- | :----------------------------- | :---------------------------------------------------- |
| **Static**         | Усі сторінки, усі мови         | Просто, без зайвих запитів, найбільший бандл          |
| **Dynamic**        | Усі сторінки, поточна мова     | Один додатковий запит, добре за великої кількості мов |
| **Scoped static**  | Поточна сторінка, усі мови     | Контент розділено за namespace, без зайвих запитів    |
| **Scoped dynamic** | Поточна сторінка, поточна мова | Найменше завантаження, один додатковий запит          |

![Теоретичний витік контенту для 10 сторінок 10 мовами: 30 КБ, коли контент scoped і динамічний, 300 КБ, якщо є лише одне з двох, 3000 КБ, якщо немає жодного](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Поділ за мовами

Next.js не вважає `locale` константою під час збірки, навіть із `[locale]/page.tsx` та `generateStaticParams`. Тому Webpack і Turbopack можуть покласти всі мови в кожну сторінку. Цього дозволяє уникнути динамічний імпорт:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Тоді Next.js створює по одному JS-файлу на мову, і браузер отримує його окремим HTTP-запитом. `Tolgee` (`fetch()` для JSON-файлів у `/public`) та `next-translate` (`getStaticProps`) теж коштують одного додаткового запиту.

### Поділ за сторінками

За `t('my-object.my-key')` бібліотеці зазвичай потрібен увесь JSON, щоб знайти ключ, тож надсилається і невикористаний контент. Бібліотеки вирішують це трьома способами:

| Підхід                                                                    | Бібліотеки                                                                    |
| :------------------------------------------------------------------------ | :---------------------------------------------------------------------------- |
| Ви оголошуєте namespaces, які завантажує кожна сторінка                   | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Кожен ключ стає функцією до збірки, і бандлер може видалити невикористані | `Paraglide`                                                                   |
| Збірка замінює `useIntlayer('my-key')` його контентом                     | `Intlayer`                                                                    |

## Огляд бібліотек

Це моя думка після інтеграції кожної бібліотеки у версії, вказаній у заголовку. Розміри взято з останнього звіту.

### Рішення, яких варто уникати

Обидва поєднують vendor lock-in із засміченням вашої кодової бази. Попри багато годин, я так і не зміг змусити їх працювати ні на Next.js, ні на TanStack Start.

#### gt-next (11.1.24)

- Додає близько 55 КБ до сторінки у 144 КБ.
- `Quota Exceeded, please upgrade your plan` під час найпершої збірки.
- Переклади не рендеряться: `Error: <T> used on the client-side outside of <GTProvider>`, що схоже на баг бібліотеки.
- Застосунок падав із `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Мейнтейнер виправив це протягом 24 годин після [мого повідомлення](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Блокує статичний рендеринг сторінок Next.js.

#### @lingo.dev/compiler (0.4.12)

- Перевищення квоти ШІ блокує збірку, тож без оплати в продакшн не вийти.
- Компілятор пропустив майже 40% контенту. Мені довелося переписати кожен `.map` у пласкі блоки компонентів.
- CLI працює з багами й раніше без причини скидав файл конфігурації.
- Додавання контенту стирало згенеровані під час збірки JSON-файли: жменька нових ключів могла знищити понад 300 наявних.

### Експериментальні рішення

#### wuchale (0.26.6)

Ідея цікава, але поки нежиттєздатна. Я зіткнувся з проблемами реактивності й мусив примусово перерендерювати провайдер. Документація доволі незрозуміла, що ускладнює старт.

#### @inlang/paraglide-js (2.15.1)

Підхід інноваційний і добре продуманий, але рекламований tree-shaking не спрацював у моїх проєктах на Next.js і TanStack Start. Робочий процес теж складніший, ніж в інших варіантів, а сам інструмент, схоже, більше орієнтований на Vite, ніж на Next.js.

- Усі мови залишаються в бандлі, і завантажити їх ліниво (lazy loading) не можна, тож сторінки ростуть із кожною доданою мовою.
- Немає сховища (наприклад, контексту React) для поточної локалі. Кожен вузол читає її з cookie або localStorage, і ця зайва робота шкодить реактивності компонентів.
- Мені не подобається, що JS-файли треба перегенеровувати перед кожним push: це постійний ризик merge-конфліктів.

Розмір бібліотеки близький до нуля, бо код генерується у вашій кодовій базі й містить лише потрібну логіку. Intlayer досягає схожого результату за допомогою змінних середовища, які підставляються під час збірки. У підсумку обидві бібліотеки у 2,6-9 разів легші, ніж `next-intl` та `next-i18next`. Детальніше: [Чи легший Intlayer за Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/is_intlayer_lighter_than_paraglide.md)

### Прийнятні рішення

#### @tolgee/react (7.2.0)

Вирішує багато з описаних проблем, але впровадити його мені було складніше, ніж подібні інструменти. Типобезпеки немає: довелося обгорнути його функції, щоб знаходити відсутні ключі. Бібліотека відносно важка (14,3 КБ, ~2,8× `next-intlayer`).

#### next-intl (4.14.2)

Наймодніший варіант і той, який ШІ-агенти просувають найбільше, як на мене, даремно. Почати легко, але обмежити витік складно: поєднання динамічного завантаження, namespaces і типів TypeScript сильно сповільнює розробку. `NextIntlClientProvider` і `useTranslations` важать 13,2 КБ (~2,6× `next-intlayer`).

Раніше вона блокувала статичний рендеринг. Хелпер `setRequestLocale()`, схоже, вирішує це для централізованих файлів на кшталт `en.json`, але статичний рендеринг усе ще ламається, коли контент розділено на namespaces на кшталт `en/shared.json`.

#### next-i18next (16.3.0)

Мабуть, найпопулярніший варіант, бо був одним із перших, з безліччю плагінів від спільноти. Має ті самі основні недоліки, що й `next-intl`, а `I18nProvider` разом із `useTranslation` важить 21,3 КБ (~4,1× `next-intlayer`). Він використовує власний формат повідомлень, а `next-intl` використовує ICU MessageFormat.

#### next-international (1.3.1)

Мало відрізняється від `next-intl` чи `next-i18next`. Функція `scopedT()` для перекладів одного namespace практично не впливає на розмір бандла.

#### @lingui/core (6.6.0)

Її часто хвалять. Процес `lingui extract` / `lingui compile` здався мені складнішим за альтернативи, без явної переваги. Непослідовні синтаксиси (`t()`, `t''`, `i18n.t()`, `<Trans>`) до того ж плутають ШІ.

### Рекомендації

#### next-translate (3.2.0)

Моя головна рекомендація, якщо вам подобається API у стилі `t()`, і одна з найлегших бібліотек (3,2 КБ). `next-translate-plugin` завантажує namespaces через `getStaticProps`. Оголошувати їх для кожної сторінки в конфігу простіше в підтримці, ніж у `next-intl` чи `next-i18next`.

У версії `3.1.2` статичний рендеринг не працював: Next.js переходив на динамічний.

#### next-intlayer (9.5.10)

Це моє власне рішення, тож оцінювати його я не буду.

### Особиста нотатка про t()

Більшість i18n-бібліотек сходяться на `const t = useTranslation('xx')` та `<>{t('xx.xx')}</>`. Впровадження функції як `ReactNode` у React, на мою думку, антипатерн. Воно додає зайву складність і трохи виконання JavaScript, хай і ледь помітного.

## Популярність та активність

### Зірки на GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Коміти

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer - це монорепозиторій: до його рахунку входять пакети для всіх фреймворків, CLI та документація.

### Завантаження npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Завантаження сприяють найстарішим бібліотекам: їх досі встановлює кожен проєкт, що обрав їх багато років тому, і кожен запуск CI. ШІ-асистенти посилюють ефект: за замовчуванням вони пропонують `next-intl` або `i18next`, бо найчастіше бачили їх під час навчання. Порівнюйте за бенчмарком, а не за завантаженнями.

## Методологія

Застосунок працює на Next.js `16.5.0` з App Router. Кожну сторінку відкривали в реальному браузері, розміри вказано в gzip. Розмір бібліотеки - це вартість провайдера та хуків у порожньому компоненті, до будь-яких перекладів.

Для цього бенчмарку ми порівняли наступні бібліотеки:

- `Base App` (Без бібліотеки i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Це версії, які я оцінював. У грудневому звіті виміряно новіші.

`wuchale` розглянуто вище, але у звіті немає її цифр для Next.js. Якщо час гідратації не вказано, бібліотека не дала надійного значення.

## Перевірте свій застосунок

Безкоштовний [i18n SEO-сканер](https://intlayer.org/i18n-seo-scanner) перевіряє ваші власні сторінки на ці проблеми.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Інші бенчмарки: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md). Про те, звідки взялися ці бібліотеки, читайте в [історії i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md).

---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl у Next.js 16: налаштування з App Router"
description: "Налаштуйте next-intl у Next.js 16 з next/root-params і proxy.ts, дізнайтеся про відмінності в Next.js 14 і 15 та автоматизуйте переклади з Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - інтернаціоналізація
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Як налаштувати next-intl у Next.js 16 (App Router)

Починаючи з Next.js 16.3, next-intl читає локаль із `next/root-params`. Сторінки залишаються статичними без `setRequestLocale`. У першій частині ми це налаштуємо, у другій Intlayer витягне й перекладе контент того самого застосунку.

## Зміст

<TOC/>

## Що змінюється залежно від версії Next.js

| Next.js         | Файл маршрутизації | Як next-intl читає локаль            | Щоб сторінки були статичними                                                      |
| :-------------- | :----------------- | :----------------------------------- | :-------------------------------------------------------------------------------- |
| 16.3+           | `proxy.ts`         | `next/root-params`                   | `generateStaticParams` у кореневому layout                                        |
| 16.0–16.2       | `proxy.ts`         | `next/root-params`, за прапорцем     | `generateStaticParams` у кореневому layout                                        |
| 15.5            | `middleware.ts`    | `next/root-params`, за прапорцем     | `generateStaticParams` у кореневому layout                                        |
| До 15.4 включно | `middleware.ts`    | `requestLocale`, надсилає middleware | `generateStaticParams` і `setRequestLocale` у кожному layout і на кожній сторінці |

Прапорець: `experimental: { rootParams: true }` у `next.config.ts`. `requestLocale` і `setRequestLocale` досі працюють у нових версіях, але next-intl тепер називає їх legacy.

## Частина 1: налаштування next-intl

Якщо налаштування пише ШІ-агент, дайте йому цей промпт і перевірте результат за кроками нижче:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="Встановіть next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Потім підключіть плагін. Він сам знаходить `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Оголосіть локалі та proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Proxy бере локаль з URL, потім із cookie `NEXT_LOCALE`, потім із мови браузера.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Завантажте повідомлення через getRequestConfig">

Створіть по одному JSON-файлу на локаль. Перший рівень ключів задає namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

Їх завантажує request config. Саме цей файл залежить від версії Next.js.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 і новіші'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` отримує назву від папки `[locale]`. До 16.3 увімкніть прапорець `rootParams`, інакше збірка впаде на цьому імпорті.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 і старіші'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Викликайте `setRequestLocale(locale)` у кожному layout і на кожній сторінці до будь-якої іншої функції next-intl. Сторінка без цього виклику рендериться під час кожного запиту.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Перенесіть маршрути в app/[locale]">

`[locale]/layout.tsx` має бути кореневим layout, тобто тим, що рендерить `<html>`. Інакше `locale` не буде root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` надсилає в браузер усі повідомлення, зокрема повідомлення інших сторінок. У великому застосунку передайте йому проп `messages` лише з тими namespace, які потрібні сторінці.

</Step>
<Step number={5} title="Читайте повідомлення: useTranslations vs getTranslations">

| Де                                                | API                                                     |
| :------------------------------------------------ | :------------------------------------------------------ |
| Асинхронні Server Components, `generateMetadata`  | `await getTranslations("about")`                        |
| Client Components, неасинхронні Server Components | `useTranslations("about")`                              |
| Server Actions, Route Handlers                    | `await getTranslations({ locale, namespace: "about" })` |

У Server Actions і Route Handlers немає root params, тож передавайте туди локаль самостійно.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Запустіть `next build`, щоб перевірити результат. Кожна сторінка має бути в списку по одному разу на локаль із символом `●`. Символ `ƒ` означає, що вона рендериться під час кожного запиту.

Про `hreflang`, sitemap і `robots.txt` читайте в статті [Інтернаціоналізація та SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/internationalization_and_SEO.md).

- [Інтернаціоналізація та SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/internationalization_and_SEO.md)

## Частина 2: автоматизація контенту з Intlayer

next-intl показує ваші повідомлення. Писати ключі, переносити рядки в JSON і перекладати кожен файл усе одно доводиться вам. Intlayer може взяти цю роботу на себе, не замінюючи ваші виклики `useTranslations`.

<Steps>
<Step number={1} title="Запустіть intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Команда знаходить next-intl і змінює чотири речі:

| Що                   | Зміна                                                                                                   |
| :------------------- | :------------------------------------------------------------------------------------------------------ |
| Пакети               | Додає `intlayer`, `next-intlayer` і `@intlayer/next-intl` та переносить `next-intl` у `devDependencies` |
| `next.config.ts`     | Імпортує плагін із `@intlayer/next-intl/plugin`                                                         |
| `intlayer.config.ts` | Новий файл із вашими локалями та шляхом до JSON-повідомлень                                             |
| Типи, `.gitignore`   | Додає згенеровану папку `.intlayer`                                                                     |

Ваші компоненти, маршрути та JSON-файли залишаються без змін.

</Step>
<Step number={2} title="Перевірте маршрутизацію">

[Адаптер `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md) відповідає на імпорти `next-intl` у вашому коді. Після `init` перевірте два моменти:

- У `intlayer.config.ts` задайте для `routing.enableProxy` значення `true`. Ваш `proxy.ts` тепер працює через Intlayer і нічого не робить, поки там `false`.
- Адаптер поки не читає `next/root-params`. Викликайте `setRequestLocale` у layout і на сторінках, щоб вони залишалися статичними, як у Next.js 15.4.

- [Адаптер `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md)

</Step>
<Step number={3} title="Витягніть захардкоджений текст">

Напишіть компонент зі звичайним текстом, потім запустіть:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Текст потрапляє у файл контенту, і компонент читає його звідти:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

За замовчуванням текст потрапляє у файл `.content.ts` поруч із компонентом. Щоб тримати все в JSON-файлах next-intl, додайте [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md)

</Step>
<Step number={4} title="Або довірте це компілятору">

[Компілятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) витягує текст під час збірки Next.js і не чіпає ваші компоненти. Встановіть `@intlayer/babel` і ввімкніть його:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Ви хочете                                                  | Використовуйте     |
| :--------------------------------------------------------- | :----------------- |
| Перевіряти кожну зміну або впорядкувати наявний застосунок | `intlayer extract` |
| Писати звичайний текст і ніколи не керувати ключами        | Компілятор         |

- [Компілятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

</Step>
<Step number={5} title="Перекладіть те, чого бракує">

```bash
npx intlayer fill
```

`fill` перекладає відсутні локалі за допомогою ШІ-провайдера та ключа з `intlayer.config.ts` і зберігає наявні переклади. Запускайте команду перед продакшн-збіркою: новий файл контенту має лише локаль за замовчуванням, і TypeScript відхиляє його, поки немає решти. `npx intlayer test` показує, чого бракує, наприклад у вашому CI.

- [Команда `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
- [Команда `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/test.md)

</Step>
<Step number={6} title="Налаштуйте редактор і агента">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md) розуміє `useTranslations` і `getTranslations`. Наведіть курсор на ключ, щоб прочитати його переклади, клацніть, щоб відкрити повідомлення, і витягніть текст через підказку в кінці рядка.

[Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md) і [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md) дають вашому ШІ-агенту документацію та команди Intlayer, тож його можна попросити: «витягни й переклади сторінку з цінами».

- [Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Skills для агентів](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)
- [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)

</Step>
</Steps>

[Шаблон next-intl](https://github.com/aymericzip/next-intl-template) містить готовий застосунок, який працює на адаптері.

## Розмір бандла: next-intl та адаптер

[Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md) збирає той самий застосунок на 10 сторінок і 10 локалей з кожною конфігурацією (`next-intl` 4.14.2) і вимірює, що потрапляє в браузер.

- [Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Ключові показники (gzip):

| Конфігурація                        | Розмір бібліотеки | Середній JS сторінки | Витік інших локалей | Витік інших сторінок |
| :---------------------------------- | ----------------: | -------------------: | ------------------: | -------------------: |
| База (без i18n)                     |                 - |             141.0 KB |                0.0% |                 0.0% |
| `next-intl`                         |           14.7 KB |             153.6 KB |                4.2% |                89.8% |
| `@intlayer/next-intl` (compat)      |            8.0 KB |             148.7 KB |                0.0% |                 0.0% |
| `next-intlayer` (нативний Intlayer) |            5.5 KB |             141.3 KB |                0.0% |                 0.0% |

У варіанті з `next-intl` усі повідомлення завантажуються у спільному layout. Тому 89.8% тексту, надісланого на сторінку, належить іншим сторінкам.

## Часті запитання

<FAQ>

<Question title="Чи потрібен ще setRequestLocale з next-intl?">

Починаючи з Next.js 16.3, ні, якщо `src/i18n/request.ts` читає локаль із `next/root-params`. У версіях від 15.5 до 16.2 спершу ввімкніть `experimental.rootParams`. У старіших версіях викликайте його в кожному layout і на кожній сторінці, які мають бути статичними.

</Question>

<Question title="Чи працює next-intl з Next.js 16 і proxy.ts?">

Так. Next.js 16 перейменовує `middleware.ts` на `proxy.ts`. Вміст файлу не змінюється.

</Question>

<Question title="Чи потрібен мені NextIntlClientProvider?">

Лише для Client Components, які викликають хуки next-intl. Server Components читають request config напряму.

</Question>

<Question title="Чи треба переписувати код next-intl, щоб використовувати Intlayer?">

Ні. `@intlayer/next-intl` має той самий API, тож виклики `useTranslations` і `getTranslations` залишаються. Можна переходити на `useIntlayer` по одному компоненту або не переходити зовсім.

</Question>

<Question title="next-intl чи next-i18next?">

Обидва працюють з App Router. next-intl використовує повідомлення ICU, next-i18next використовує формат і плагіни i18next. Див. [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Що далі

- [Міграція з next-intl на Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer з Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
- [Довідник з `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)
- [Набір бенчмарків i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Власні домени: окремий домен для кожної локалі"
description: Дізнайтеся, як налаштувати маршрутизацію локалей на основі доменів в Intlayer для обслуговування різних локалей з виділених імен хостів.
keywords:
  - Власні домени
  - Доменна маршрутизація
  - Маршрутизація
  - Інтернаціоналізація
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Тип значення, яке повертають getLocalizedUrl і getLocalizedPath, звужується за routing.domains, а sitemap отримує альтернативні посилання з урахуванням доменів."
  - version: 8.7.0
    date: 2026-04-03
    changes: "Додано маршрутизацію локалей на основі доменів через конфігурацію routing.domains."
author: aymericzip
---

# Власні домени

Intlayer підтримує маршрутизацію локалей на основі доменів, що дозволяє обслуговувати певні локалі з виділених імен хостів. Наприклад, китайські відвідувачі можуть бути спрямовані на `intlayer.cn` замість `intlayer.org/zh`.

## Як це працює

Карта `domains` у `routing` пов'язує кожну локаль з ім'ям хоста. Intlayer використовує цю карту у двох місцях:

1. **Генерація URL** (`getLocalizedUrl`): коли цільова локаль знаходиться на _іншому_ домені, ніж поточна сторінка, повертається абсолютний URL (наприклад, `https://intlayer.cn/about`). Коли обидва домени збігаються, повертається відносний URL (наприклад, `/fr/about`).
2. **Серверний проксі** (Next.js та Vite): вхідні запити перенаправляються або перезаписуються на основі домену, на який вони надходять.

### Ексклюзивні та спільні домени

- **Ексклюзивний домен** - лише одна локаль відображається на це ім'я хоста (наприклад, `zh → intlayer.cn`). Сам домен ідентифікує локаль, тому префікс локалі не додається до шляху. `https://intlayer.cn/about` обслуговує китайський контент.
- **Спільний домен** - кілька локалей відображаються на одне й те саме ім'я хоста (наприклад, і `en`, і `fr` відображаються на `intlayer.org`). Застосовується звичайна маршрутизація на основі префіксів. `intlayer.org/fr/about` обслуговує французький контент.

## Конфігурація

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Спільний домен - en та fr використовують префіксну маршрутизацію на intlayer.org
      en: "intlayer.org",
      // Ексклюзивний домен - zh має власне ім'я хоста, префікс /zh/ не потрібен
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

Локалі, які не вказані в `domains`, продовжують використовувати стандартну префіксну маршрутизацію без будь-якого перевизначення домену.

## Генерація URL

### Локаль на тому самому домені (відносний URL)

```ts
// Поточна сторінка: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (локаль за замовчуванням, без префікса)
```

### Міждоменна локаль (абсолютний URL)

```ts
// Поточна сторінка: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about"  (ексклюзивний домен, без префікса /zh/)
```

### Обслуговування з власного домену локалі

```ts
// Поточна сторінка: intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about"  (вже на правильному домені - відносний URL)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about"  (міждоменне посилання назад на intlayer.org)
```

### Автоматичне визначення поточного домену

`currentDomain` є необов'язковим. Якщо його пропущено, `getLocalizedUrl` вирішує його в такому порядку:

1. Ім'я хоста з абсолютного вхідного URL (наприклад, `https://intlayer.org/about` → `intlayer.org`).
2. `window.location.hostname` у браузерному середовищі.
3. Якщо жоден варіант не доступний (SSR, статична генерація), повертається абсолютний URL на домені локалі: це безпечний резервний варіант. Відносному URL тут довіряти не можна: префікс локалі з ексклюзивним доменом уже прибрано, тож на домені, що віддає сторінку, він привів би до хибної локалі.

```ts
// Браузер - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about"  (автоматично визначено з window)

// З абсолютного URL - домен визначено автоматично
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### `getMultilingualUrls` з доменами

`getMultilingualUrls` викликає `getLocalizedUrl` для кожної локалі, тому він створює суміш відносних та абсолютних URL залежно від домену зухника:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

Ці абсолютні URL готові до використання в тегах `<link rel="alternate" hreflang="...">` для SEO.

## Висновок типів

`routing.domains` серіалізується в згенерований модуль доповнення, тому
`getLocalizedUrl` та `getLocalizedPath` звужують їхній тип повернення до точної
URL-адреси, яка розв'язується локаллю, маршрутизованою доменом, включаючи пригнічення префіксу.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (ніколи не походження, і без префіксу /zh/)
```

Тип URL це **об'єднання** двох значень, які може повернути функція: абсолютна
URL-адреса на домені локалі та відносна адреса, яку вона повертає, коли сторінка, що
відображається, вже знаходиться на цьому домені. `getLocalizedPath` не має такої
неоднозначності, вона ніколи не передає походження, тому вона залишається одним
літералом.

Локалі, які поділяють домен, також зберігають свій звичайний префікс у типі:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> Відновіть типи (`npx intlayer build` або будь-який запуск dev сервера) після
> зміни `routing.domains`, звуження походить від згенерованого
> `__RoutingRegistry`, а не від самого файлу конфігурації.

## Поведінка проксі

### Next.js

Посередник (middleware) `intlayerProxy` автоматично обробляє доменну маршрутизацію. Додайте його до вашого `middleware.ts`:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Перенаправлення (Redirect)** - запит надходить на неправильний домен для даного префікса локалі:

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**Перезапис (Rewrite)** - запит надходить на ексклюзивний домен локалі без префікса:

```
GET intlayer.cn/about
→ перезапис на /zh/about  (тільки внутрішня маршрутизація Next.js, URL залишається чистим)
```

### Vite

Плагін Vite `intlayerProxy` застосовує ту саму логіку під час розробки:

> З Intlayer v9, `intlayerProxy()` інтегрований безпосередньо в плагін `intlayer()` і включений за замовчуванням через опцію `routing.enableProxy` (`true` за замовчуванням). Окреме реєстрування, як показано нижче, тепер необов'язкове, воно зберігається для зворотної сумісності та для налаштувань, яким потрібно контролювати порядок плагінів. Встановіть `routing.enableProxy: false`, щоб відмовитися від цієї функції. Див.

- [примітки до версії v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v9.md)

```typescript fileName="vite.config.ts"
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

> **Примітка**: під час локальної розробки ви зазвичай перебуваєте на `localhost`, тому міждоменні перенаправлення будуть вказувати на живі домени, а не на інший локальний порт. Використовуйте перевизначення файлу hosts (наприклад, `127.0.0.1 intlayer.cn`) або зворотний проксі, якщо вам потрібно протестувати багатодоменну маршрутизацію локально.

## Перемикач локалей (Locale Switcher)

Хук `useLocale` з `next-intlayer` автоматично обробляє навігацію з урахуванням домену. Коли користувач перемикається на локаль на іншому домені, хук виконує повну навігацію по сторінці (`window.location.href`) замість зміни стану роутера на стороні клієнта, оскільки роутер Next.js не може переходити між різними джерелами (origins).

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {localeEl.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

Жодних додаткових налаштувань не потрібно - `useLocale` внутрішньо визначає `window.location.hostname` і обирає між `router.replace` (той самий домен) та `window.location.href` (інший домен).

## SEO: альтернативні посилання `hreflang`

Маршрутизація на основі доменів часто використовується разом із `hreflang`, щоб повідомити пошуковим системам, який URL індексувати для кожної мови. Використовуйте `getMultilingualUrls` для генерації повного набору альтернативних URL:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // наприклад, "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

Це створює:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## Основні утиліти

| Утиліта                                           | Опис                                                                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | Повертає відносний або абсолютний URL залежно від того, чи знаходиться цільова локаль на поточному домені. |
| `getMultilingualUrls(url, { currentDomain })`     | Повертає карту локалізованих URL за ключем локалі, змішуючи відносні та абсолютні за потреби.              |
| `getPrefix(locale, { domains })`                  | Повертає порожній префікс для локалей з ексклюзивним доменом, інакше - звичайний префікс.                  |
| `getLocalizedPath(path, locale, { domains })`     | Повертає шлях, що обслуговується на домені локалі, без префікса й ніколи з origin.                         |
| `generateSitemap(entries, { domains })`           | Створює альтернативні посилання `hreflang` на власний домен кожної локалі.                                 |

## Поширені запитання

<FAQ>

<Question title="Чи можна використовувати піддомени на кшталт fr.example.com для кожної мови в Intlayer?">

Так. Кожне значення `routing.domains` це hostname, тому піддомен працює як окремий домен. З `{ en: "example.com", fr: "fr.example.com" }` французькі сторінки віддаються з `fr.example.com` без префікса `/fr`, бо цей hostname належить одній локалі. Спрямуйте кожен піддомен на той самий застосунок, і proxy Intlayer визначить локаль за hostname запиту.

</Question>

<Question title="Що обрати для багатомовного сайту: окремі домени, піддомени чи підтеки?">

Intlayer підтримує всі три варіанти. Підтеки (`/fr/about`) використовуються за замовчуванням і потребують одного hostname. Піддомени (`fr.example.com`) і домени країн (`example.fr`) налаштовуються через `routing.domains` і потребують налаштування DNS та хостингу для кожного hostname. Пошукові системи приймають будь-яку структуру, якщо сторінки оголошують альтернативи `hreflang`. Їх можна й поєднувати: дати одній локалі власний домен, а інші залишити на префіксах. Див. [конфігурацію маршрутизації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

</Question>

<Question title="Чи переноситься обрана користувачем мова між доменами локалей?">

З префіксною маршрутизацією домен, прив'язаний до однієї локалі, вирішує сам: `intlayer.cn/about` віддає китайську незалежно від раніше збереженої локалі. Браузери також обмежують cookies і `localStorage` їхнім host, тому вибір, збережений на `intlayer.org`, не читається на `intlayer.cn`. Використовуйте перемикач локалі з посиланням на цільовий домен, що `useLocale` з `next-intlayer` робить за вас.

</Question>

</FAQ>

---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: Документация функции getIntlayer | intlayer
description: "Используйте getIntlayer, чтобы читать контент словаря для локали где угодно: синхронно или через await, чтобы загрузить только одну локаль по требованию."
keywords:
  - getIntlayer
  - dictionary
  - content
  - selector
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayer
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Результат можно получить через await, чтобы загрузить одну локаль по требованию; заменяет getIntlayerAsync"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Без локали используется локаль запроса или сохранённая локаль, прежде чем локаль по умолчанию"
  - version: 9.4.0
    date: 2026-08-23
    changes: "Первоначальная документация"
author: aymericzip
---

# Документация: функция `getIntlayer` в `intlayer`

## Описание

Функция `getIntlayer` выбирает один словарь по его ключу и возвращает его содержимое, интерпретированное для заданной локали. Это независимый от фреймворка эквивалент хука `useIntlayer`: то же содержимое, те же селекторы, но пригодный для использования везде, где React контекст недоступен, скрипты Node, серверные функции, загрузчики маршрутов, построители метаданных, обработчики Express/Fastify, тесты.

Функция читает словари, созданные Intlayer в `.intlayer/`, поэтому аргумент `key` типизирован и автодополняется на основе ваших объявлений содержимого, а возвращаемый объект полностью типизирован вплоть до каждого листового узла.

**Основные возможности:**

- Типизированные ключи словарей и типизированное возвращаемое содержимое
- Интерпретирует каждый узел содержимого (`t()`, `enu()`, `cond()`, `insert()`, `nest()`, `md()`, `html()`, `file()`, `gender()`)
- Принимает локаль или объект селектора (коллекции, варианты)
- Синхронное чтение или await для загрузки одной локали по требованию
- Результаты кэшируются для каждой комбинации `key + locale + selector`
- В режиме разработки откатывается на безопасный прокси при отсутствии словаря вместо краша

## Сигнатура функции

```typescript
getIntlayer(
  key: DictionaryKeys,                        // Обязательно
  localeOrSelector?: LocalesValues | DictionarySelector, // Опционально
  plugins?: Plugins[]                         // Опционально
): AwaitableContent<DeepTransformContent<...>>
```

## Параметры

- `key: DictionaryKeys`
  - **Описание**: Ключ словаря для чтения, объявленный в ваших файлах контента.
  - **Тип**: `DictionaryKeys`, объединение всех объявленных ключей словаря.
  - **Обязательно**: Да

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Описание**: Локаль для интерпретации контента или объект селектора для [динамических словарей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md).
    - `'fr'`: локаль
    - `{ item: 2 }`: элемент [коллекции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/collections.md) (опустите `item` чтобы получить все элементы как массив)
    - `{ variant: 'black-friday' }`: именованный [вариант](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/variants.md) (опустите для `default` варианта)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: структурированный вариант
    - Любой селектор может содержать локаль: `{ item: 2, locale: 'fr' }`
  - **Тип**: `LocalesValues | DictionarySelector`
  - **Обязательно**: Нет (необязательно). Если не указана, см. [Без локали](#без-локали).

- `plugins: Plugins[]`
  - **Описание**: Пользовательские трансформеры узлов, заменяющие базовые плагины интерпретатора. Только для продвинутого использования; опустите для сохранения поведения по умолчанию.
  - **Тип**: `Plugins[]`
  - **Обязательно**: Нет (необязательно)

### Возвращаемое значение

- **Тип**: Интерпретированное содержимое словаря, типизированное из вашего объявления.
- **Описание**: Объект, отражающий поле `content` вашего словаря, где каждый узел Intlayer разрешен на его финальное значение для запрошенной локали. Его также можно получить через `await`, что возвращает простой объект контента, см. [Ожидание контента через await](#ожидание-контента-через-await).

## Пример использования

### Базовое использование

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      ru: "Привет",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "fr"); // "Bonjour"
```

### Без локали

Если локаль не передана, `getIntlayer` не переходит сразу к локали по умолчанию. Она определяет локаль в следующем порядке:

1. **Локаль текущего запроса**, на сервере, когда его обрабатывает интеграция Intlayer: middleware `express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `adonis-intlayer` и `elysia-intlayer`, middleware `remix-intlayer` и `astro-intlayer`, а также `IntlayerProvider` / `setLocale` в React Server Components. Каждый запрос определяется по его собственным cookies и заголовкам, поэтому одновременные пользователи никогда не делят одну локаль.
2. **Локаль, сохранённая в браузере** (cookie, `localStorage`, `sessionStorage`), которую сохраняет переключатель языка.
3. **`defaultLocale`**, объявленная в вашей [конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // Локаль запроса, иначе сохранённая, иначе локаль по умолчанию
```

То же определение применяется к `getDictionary`, к вызовам, которые переписывают [плагины сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md), и к `useIntlayer` / `useDictionaryDynamic`, отрендеренным вне провайдера. Явно переданная локаль всегда имеет приоритет.

- [плагины сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)

> `getIntlayer` не реактивна: после смены локали вызовите её снова, чтобы прочитать новую локаль. На странице с серверным рендерингом вызов вне любого провайдера рендерит локаль по умолчанию на сервере и сохранённую локаль в браузере, что может вызвать hydration mismatch. В этом случае подключите провайдер вашего фреймворка или передайте локаль.

### Ожидание контента через await

Результат `getIntlayer` можно получить через `await`.

```ts
const content = getIntlayer("my-key", "fr"); // Получает контент на французском, со всеми локалями в чанке, загружаемом страницей

const content = await getIntlayer("my-key", "fr"); // Получает контент на французском через динамический импорт, загружая в чанке только нужную локаль
```

- **Загружается только запрошенная локаль.** Для словарей в [режиме импорта](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md#режим-импорта-(import-mode)>) `dynamic` или `fetch` [плагины сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md) переписывают `await getIntlayer(...)`, `getIntlayer(...).then(...)` и `Promise.all([getIntlayer(...), ...])` так, чтобы загружался чанк словаря для этой локали, а не все локали в бандле. Остальные вызовы и словари `static` по-прежнему читают словарь из бандла.

- [режим импорта](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md#режим-импорта-(import-mode)>)
- [плагины сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)

> Используйте это там, где контент читается вне рендеринга: генераторы метаданных, `head` маршрутов, загрузчики, серверные функции.

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

Читайте несколько словарей параллельно через `Promise.all`, а не ожидайте каждый по очереди:

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> `await` возвращает простой объект контента. Значение, возвращённое без `await`, остаётся доступным для синхронного чтения, поэтому существующий код не меняется.
>
> Чтобы привести тип результата, приводите полученное через await значение (`(await getIntlayer('doc-data', locale)) as Section`) или приводите к `PromiseLike<Section>` внутри `Promise.all`.

### Внутри обработчика сервера

```typescript fileName="src/routes/greeting.ts" codeFormat="typescript"
import { getIntlayer, getLocale } from "intlayer";

export const greetingHandler = async (request: Request) => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name) ?? undefined,
  });

  const { title } = getIntlayer("app", locale);

  return Response.json({ title });
};
```

### С селектором (коллекции и варианты)

```typescript
import { getIntlayer } from "intlayer";

// Один элемент коллекции
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// Все элементы коллекции, как упорядоченный массив
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// Именованный вариант
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## Примечания о поведении

### Кеширование

Результаты кешируются на уровне модуля с ключом `key + locale + selector`. Повторные вызовы `getIntlayer("app", "fr")` интерпретируют словарь один раз и впоследствии возвращают тот же объект.

### Отсутствующие словари

В процессе разработки запрос ключа, для которого не был сгенерирован словарь, регистрирует предупреждение один раз и возвращает безопасный резервный прокси: чтение `content.title` возвращает строку `"app.title"` вместо выброса ошибки. Это позволяет странице оставаться функциональной во время исправления недостающей декларации. Запустите сборку Intlayer (или сервер разработки), чтобы словарь был сгенерирован.

### Размер бандла

При синхронном чтении `getIntlayer` читает объединённый словарь, который содержит **все** локали. В клиентских бандлах [плагины сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md) переписывают вызов так, чтобы отправлялось только необходимое содержимое. Чтобы загрузить одну локаль по требованию, [используйте await для вызова](#ожидание-контента-через-await).

- [плагины сборки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)

## Связанные функции

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useIntlayer.md)

## TypeScript

```typescript
function getIntlayer<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;

/** Читается синхронно, а через await возвращает тот же контент */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```

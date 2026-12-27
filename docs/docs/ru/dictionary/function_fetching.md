---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Function fetching: загрузка контента из функций"
description: "Объявляйте контент Intlayer из синхронных или асинхронных функций, например чтобы получать переводы из API при сборке."
keywords:
  - Получение данных через функции
  - Интернационализация
  - Документация
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Получение данных через функции

Поле контента может быть синхронной или асинхронной функцией. Intlayer выполняет её при сборке и сохраняет результат: это должен быть объект JSON или простое значение, например строка или число.

> Внимание: получение данных через функции в настоящее время недоступно в объявлениях контента в формате JSON и в файлах удалённых объявлений контента.

## Объявления функций

Синхронная функция:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Это контент, сгенерированный функцией"
  }
}
```

Функция `text` возвращает строку. Отобразите её в React с помощью пакета-интерпретатора, например `react-intlayer`.

## Асинхронное получение данных функцией

Асинхронная функция может получать данные из внешнего источника или возвращать мок-данные.

Эта имитирует запрос к серверу:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Ждём 200 мс, чтобы имитировать запрос к серверу
  return await setTimeout(200).then(() => "Это контент, полученный с сервера");
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Невозможно получить контент из JSON-файла, используйте вместо этого файл .ts или .js
```

`fakeFetch` ждёт, имитируя время ответа сервера. Intlayer выполняет её и использует результат как контент `text`.

## Получение удалённого контента

Полю контента можно присвоить и промис. Intlayer дождётся его при сборке словарей и подставит полученное значение:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Невозможно получить контент из JSON-файла, используйте вместо этого файл .ts или .js
```

> Запрос выполняется во время сборки, поэтому полученные данные это снимок, встроенный в словарь. Пересоберите словари, чтобы обновить их.

## Использование контента на основе функций в React-компонентах

В React-компоненте вызовите `useIntlayer` из `react-intlayer` с идентификатором контента:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Вывод: Это содержимое, сгенерированное функцией */}
      <p>{asyncFunctionContent.text}</p>
      {/* Вывод: Это содержимое, полученное с сервера */}
    </div>
  );
};

export default MyComponent;
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Как обновить переводы, полученные из API?">

Пересоберите словари, например командой `npx intlayer build`, или сделайте повторный деплой. Функция выполняется во время сборки, и её результат - это снимок, поэтому изменения в API не доходят до работающего приложения. Если редакторам нужно публиковать изменения без деплоя, используйте [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md) с Intlayer Studio.

</Question>

<Question title="Может ли функция контента получить текущую локаль?">

Нет. Intlayer вызывает её без аргументов, один раз для словаря. Верните узел `t()` со всеми языками, и читающий компонент выберет нужный.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Можно ли использовать API-ключ внутри функции контента?">

Да, читайте его из `process.env`. Функция выполняется в Node.js на машине, собирающей словари, и сохраняется только её результат, поэтому ключ не попадает в клиентский бандл, если вы его не вернёте. Убедитесь, что переменная задана и в окружении сборки CI или хостинга.

</Question>

<Question title="Что будет, если запрос к API упадёт во время сборки?">

Если функция бросает исключение или promise отклоняется, Intlayer записывает ошибку в лог и не включает этот словарь, в том числе его статические поля. Перехватывайте ошибки внутри функции и возвращайте fallback-текст, когда контент должен существовать всегда. Проверяйте и HTTP-статус: `fetch` не отклоняет promise при 404 или 500.

</Question>

</FAQ>

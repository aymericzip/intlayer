---
createdAt: 2024-08-11
updatedAt: 2026-12-25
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

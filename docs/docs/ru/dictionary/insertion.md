---
createdAt: 2025-03-13
updatedAt: 2026-12-25
priority: 8
title: "Вставка: переменные в переведённом контенте"
description: "Вставляйте динамические значения в переведённые строки с узлом insert() в Intlayer и {{плейсхолдерами}}, типизированными из объявления контента."
keywords:
  - Вставка
  - Динамический контент
  - Заполнители
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Примеры JSON используют ключ `$insert`, который заменяет `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Автоматическое оформление содержимого вставки"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Вставка контента / Вставка в Intlayer

## Как работает вставка

Функция `insert` отмечает в строке плейсхолдеры, такие как `{{name}}` или `{{age}}`, которые приложение заполняет во время выполнения.

С React Intlayer или Next Intlayer передайте объект со значением для каждого плейсхолдера. Intlayer отрендерит строку с подстановками.

## Настройка вставки контента

Объявляйте вставки в модуле контента.

<Tabs>
  <Tab label="Ручная обертка" value="manual-wrapping">
    Объявите вставку функцией `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("Привет, меня зовут {{name}} и мне {{age}} лет!"),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Привет, меня зовут {{name}} и мне {{age}} лет!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Автоматическое обнаружение" value="automatic-detection">
    Строки с маркерами вставки, такими как `{{name}}`, Intlayer преобразует автоматически.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Привет, меня зовут {{name}} и мне {{age}} лет!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Привет, меня зовут {{name}} и мне {{age}} лет!",
      },
    }
    ```

  </Tab>
</Tabs>

> В файлах `.content.json` и `.content.yaml` ключ `$insert` объявляет вставку, как `insert()` в TypeScript. Его значение: строка или узел, который её возвращает, например `{ "$insert": { "$t": { … } } }`. См. [Узлы контента в JSON и YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md#узлы-контента-в-json-и-yaml).

## Использование вставочного контента с React Intlayer

В React-компоненте получите ключ через `useIntlayer` из `react-intlayer` и вызовите вставку с объектом, сопоставляющим каждому плейсхолдеру значение.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Вывод: "Привет, меня зовут John и мне 30 лет!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Вы можете повторно использовать ту же вставку с разными значениями */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Дополнительные ресурсы

Связанная документация:

- [Документация Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Документация React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)
- [Документация Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_15.md)

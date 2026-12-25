---
createdAt: 2025-03-13
updatedAt: 2026-12-25
priority: 8
title: "Вставлення: змінні в перекладеному контенті"
description: "Вставляйте динамічні значення в перекладені рядки за допомогою вузла insert() в Intlayer і {{плейсхолдерів}}, типізованих з оголошення контенту."
keywords:
  - Вставлення
  - Динамічний вміст
  - Заповнювачі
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
    changes: "У JSON-прикладах використовується ключ `$insert`, який замінює `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Автоматичне оформлення вмісту вставки"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Вміст вставлень / Вставлення в Intlayer

## Як працює вставлення

Функція `insert` позначає в рядку плейсхолдери, як-от `{{name}}` або `{{age}}`, які застосунок заповнює під час виконання.

З React Intlayer або Next Intlayer передайте об'єкт зі значенням для кожного плейсхолдера. Intlayer відрендерить рядок із підстановками.

## Налаштування Insertion-контенту

Оголошуйте вставки в модулі контенту.

<Tabs>
  <Tab label="Ручне обгортання" value="manual-wrapping">
    Оголосіть вставку функцією `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("Привіт, мене звати {{name}} і мені {{age}} років!"),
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
          "$insert": "Привіт, мене звати {{name}} і мені {{age}} років!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Автоматичне виявлення" value="automatic-detection">
    Рядки з маркерами вставки, як-от `{{name}}`, Intlayer перетворює автоматично.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Привіт, мене звати {{name}} і мені {{age}} років!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Привіт, мене звати {{name}} і мені {{age}} років!",
      },
    }
    ```

  </Tab>
</Tabs>

> У файлах `.content.json` і `.content.yaml` ключ `$insert` оголошує вставку, як це робить `insert()` у TypeScript. Його значення: рядок або вузол, який повертає рядок, наприклад `{ "$insert": { "$t": { … } } }`. Див. [Вузли контенту в JSON і YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md#вузли-контенту-в-json-і-yaml).

## Використання вставного контенту з React Intlayer

У React-компоненті отримайте ключ через `useIntlayer` з `react-intlayer` і викличте вставку з об'єктом, що зіставляє кожен плейсхолдер зі значенням.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Виведе: "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Ви можете повторно використовувати ту саму вставку з різними значеннями */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Додаткові ресурси

Пов'язана документація:

- [Документація Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Документація Intlayer для React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)
- [Документація Intlayer для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md)

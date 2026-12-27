---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Function fetching: завантаження контенту з функцій"
description: "Оголошуйте контент Intlayer із синхронних чи асинхронних функцій, наприклад щоб отримувати переклади з API під час збирання."
keywords:
  - Отримання через функції
  - Інтернаціоналізація
  - Документація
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
    changes: "Ініціалізація історії"
author: aymericzip
---

# Отримання через функції

Поле контенту може бути синхронною або асинхронною функцією. Intlayer виконує її під час збірки та зберігає результат: це має бути об'єкт JSON або просте значення, як-от рядок чи число.

> Увага: функціональне отримання контенту наразі недоступне в JSON-оголошеннях контенту та у віддалених деклараційних файлах контенту.

## Оголошення функцій

Синхронна функція:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "Це контент, який повертається функцією",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Це вміст, відрендерений функцією"
  }
}
```

Функція `text` повертає рядок. Відобразіть його в React за допомогою пакета-інтерпретатора, як-от `react-intlayer`.

## Асинхронне отримання даних функцією

Асинхронна функція може отримувати дані із зовнішнього джерела або повертати мок-дані.

Ця імітує запит до сервера:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Почекайте 200 мс, щоб симулювати запит до сервера
  return await setTimeout(200).then(() => "Це вміст, отриманий із сервера");
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Неможливо отримати вміст із JSON-файлу, використовуйте натомість .ts або .js файл
```

`fakeFetch` чекає, імітуючи час відповіді сервера. Intlayer виконує її та використовує результат як контент `text`.

## Отримання віддаленого вмісту

Полю контенту можна також присвоїти проміс. Intlayer дочекається його під час збірки словників і підставить отримане значення:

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
Неможливо отримати вміст із JSON-файлу, використовуйте натомість .ts або .js файл
```

> Запит виконується під час збирання, тому отримані дані це знімок, вбудований у словник. Перезберіть словники, щоб оновити його.

## Використання контенту на основі функцій у React-компонентах

У React-компоненті викличте `useIntlayer` з `react-intlayer` з ідентифікатором контенту:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Вивід: Це вміст, відрендерений функцією */}
      <p>{asyncFunctionContent.text}</p>
      {/* Вивід: Це вміст, отриманий із сервера */}
    </div>
  );
};

export default MyComponent;
```

## Поширені запитання

<FAQ>

<Question title="Як оновити переклади, отримані з API?">

Перезберіть словники, наприклад через `npx intlayer build`, або зробіть redeploy. Функція виконується під час збирання, а її результат це знімок, тому зміна у вашому API не доходить до запущеного застосунку. Якщо редакторам потрібно публікувати зміни без деплою, використовуйте [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md) з Intlayer Studio.

</Question>

<Question title="Чи може функція контенту отримати поточну локаль?">

Ні. Intlayer викликає її без аргументів, один раз для словника. Поверніть вузол `t()` з усіма мовами, а компонент, що читає, обере потрібну.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Чи можна використовувати API-ключ у функції контенту?">

Так, читайте його з `process.env`. Функція виконується в Node.js на машині, яка збирає словники, і зберігається лише значення, яке вона повертає, тому ключ не потрапляє в клієнтський бандл, якщо ви його не повернете. Переконайтеся, що змінна також визначена в середовищі збирання CI або хостингу.

</Question>

<Question title="Що буде, якщо запит до API не вдасться під час збирання?">

Якщо функція кидає помилку або promise відхиляється, Intlayer логує помилку і не включає цей словник, разом із його статичними полями. Перехоплюйте помилки всередині функції та повертайте резервний текст, коли контент має існувати завжди. Також перевіряйте HTTP-статус, адже `fetch` не відхиляється на 404 чи 500.

</Question>

</FAQ>

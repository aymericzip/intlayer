---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Контент із файлів: вбудовування зовнішніх файлів"
description: "Вбудовуйте зовнішні файли, як-от markdown чи текст, у словники Intlayer за допомогою функції file(), синхронно з вихідним файлом."
keywords:
  - Файл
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
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "У JSON-прикладах використовується ключ `$file`, який замінює `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Вміст файлу / Вбудовування файлів в Intlayer

Функція `file()` вбудовує зовнішній файл у словник. Intlayer знає вихідний файл, тому вона працює з Intlayer Visual Editor та Studio.

## Чому використовувати `file` замість `import`, `require` або `fs`?

На відміну від `import`, `require` чи `fs`, `file` пов'язує файл зі словником. Intlayer відстежує його та оновлює контент під час редагування файлу, що краще інтегрується з Visual Editor та Studio.

## Налаштування вмісту файлу

Викличте `file()` у файлі контенту:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> У файлах `.content.json` і `.content.yaml` ключ `$file` містить шлях до файлу, як це робить `file()` у TypeScript. Див. [Вузли контенту в JSON і YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md#вузли-контенту-в-json-і-yaml).

## Використання вмісту файлу в React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Отримайте його через `useIntlayer` з `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

У Client Component отримайте його через `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Отримайте його через `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Отримайте його через `useIntlayer`, а до store звертайтеся через `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Отримайте його через `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Отримайте його через `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Отримайте його через `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

У `vanilla-intlayer` отримайте його через `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## Приклад багатомовного Markdown

Поєднайте `file` з `t()` та `md()`, щоб оголосити окремий редагований Markdown-файл для кожної мови:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

Контент залежить від мови користувача. Visual Editor та Studio розпізнають, що він походить із цих Markdown-файлів, і дають змогу їх редагувати.

## Різні типи шляхів

`file` приймає три види шляхів:

- `file("./path/to/file.txt")` - Відносний шлях відносно поточного файлу
- `file("path/to/file.txt")` - Відносний шлях відносно кореневої директорії проєкту
- `file("/users/username/path/to/file.txt")` - Абсолютний шлях

## Як Intlayer обробляє вміст файлу

`file` читає файл модулем `fs` з Node.js і вставляє його у словник. З Visual Editor або Studio Intlayer відстежує зв'язок між ними, тож може:

- Розпізнавати, що вміст походить із конкретного файлу.
- Автоматично оновлювати вміст словника при редагуванні пов’язаного файлу.
- Забезпечте синхронізацію між файлом та словником, зберігаючи цілісність вмісту.

## Поширені запитання

<FAQ>

<Question title="Чи працює функція Intlayer `file()` у браузері?">

Так, бо браузер ніколи не читає файл. `file()` виконується в Node.js, коли Intlayer збирає словники: вона читає файл як текст UTF-8 і зберігає його у словнику. Ваш React, Vue або Svelte компонент отримує string, без модуля `fs` чи loader bundler на клієнті.

</Question>

<Question title="Що буде, якщо файл, переданий у `file()`, не існує?">

Оголошення контенту не завантажується з помилкою `File not found` у виводі збирання, і словник із цього файлу не збирається. Перевірте, як записано шлях: `./` та `../` резолвляться від файлу контенту, шлях без них від кореня проєкту, а абсолютний шлях працює лише на машинах з однаковою структурою тек.

</Question>

<Question title="Чи збільшують бандл великі файли, завантажені через `file()`?">

Так, текст файлу стає частиною словника, тому довга стаття важить стільки ж, ніби ви написали її прямо в оголошенні, по разу на кожну мову. Для довгих документів задайте `importMode: 'dynamic'` у словнику, щоб завантажувати його на вимогу і лише для поточної локалі. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md).

</Question>

</FAQ>

## Додаткові ресурси

- [Документація Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Документація Intlayer для React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)
- [Документація Intlayer для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md)
- [Документація з Markdown-контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- [Документація з перекладу контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/translation.md)

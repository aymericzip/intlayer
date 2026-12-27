---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Контент из файлов: встраивание внешних файлов"
description: "Встраивайте внешние файлы, например markdown или текст, в словари Intlayer с функцией file(), синхронно с исходным файлом."
keywords:
  - Файл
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
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Примеры JSON используют ключ `$file`, который заменяет `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Содержимое файлов / Встраивание файлов в Intlayer

Функция `file()` встраивает внешний файл в словарь. Intlayer знает исходный файл, поэтому она работает с Intlayer Visual Editor и Studio.

## Как работает встраивание файлов

В отличие от `import`, `require` или `fs`, `file` связывает файл со словарём. Intlayer отслеживает его и обновляет контент при редактировании файла, что лучше интегрируется с Visual Editor и Studio.

## Настройка содержимого файла

Вызовите `file()` в файле контента:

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

> В файлах `.content.json` и `.content.yaml` ключ `$file` содержит путь к файлу, как `file()` в TypeScript. См. [Узлы контента в JSON и YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md#узлы-контента-в-json-и-yaml).

## Использование содержимого файла в React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Получите его через `useIntlayer` из `react-intlayer`:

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

В Client Component получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`, а к store обращайтесь через `$`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

В `vanilla-intlayer` получите его через `useIntlayer`:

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

## Пример многоязычного Markdown

Объедините `file` с `t()` и `md()`, чтобы объявить по редактируемому Markdown-файлу на каждый язык:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        ru: file("src/components/test.ru.md"),
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

Контент зависит от языка пользователя. Visual Editor и Studio распознают, что он берётся из этих Markdown-файлов, и позволяют их редактировать.

## Различные типы путей

`file` принимает три вида путей:

- `file("./path/to/file.txt")` - Относительный путь к текущему файлу
- `file("path/to/file.txt")` - Относительный путь к корневому каталогу проекта
- `file("/users/username/path/to/file.txt")` - Абсолютный путь

## Как Intlayer обрабатывает содержимое файлов

`file` читает файл модулем `fs` из Node.js и вставляет его в словарь. С Visual Editor или Studio Intlayer отслеживает связь между ними и может:

- Распознавать, что контент происходит из конкретного файла.
- Автоматически обновлять содержимое словаря при редактировании связанного файла.
- Обеспечивать синхронизацию между файлом и словарём, сохраняя целостность содержимого.

## Часто задаваемые вопросы

<FAQ>

<Question title="Работает ли функция Intlayer `file()` в браузере?">

Да, потому что браузер никогда не читает файл. `file()` выполняется в Node.js, когда Intlayer собирает словари: она читает файл как текст в UTF-8 и сохраняет этот текст в словаре. Ваш компонент React, Vue или Svelte получает строку, без модуля `fs` и без loader бандлера на клиенте.

</Question>

<Question title="Что будет, если файла, переданного в `file()`, не существует?">

Объявление контента не загрузится с ошибкой `File not found` в выводе сборки, и словарь из этого файла не соберётся. Проверьте, как написан путь: `./` и `../` разрешаются от файла контента, путь без них - от корня проекта, а абсолютный путь работает только на машинах с той же структурой папок.

</Question>

<Question title="Увеличивают ли большие файлы, загруженные через `file()`, размер бандла?">

Да, текст файла становится частью словаря, так что длинная статья весит столько же, как если бы вы написали её прямо в коде, по разу на каждый язык. Для длинных документов задайте в словаре `importMode: 'dynamic'`, чтобы загружать его по требованию и только для текущей локали. См. [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md).

</Question>

</FAQ>

## Дополнительные ресурсы

- [Документация Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Документация React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)
- [Документация Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_15.md)
- [Документация по содержимому Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md)
- [Документация по содержимому перевода](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/translation.md)

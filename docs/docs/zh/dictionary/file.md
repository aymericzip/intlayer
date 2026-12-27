---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "文件内容：嵌入外部文件"
description: "使用 file() 函数将 Markdown 或文本等外部文件嵌入 Intlayer 字典，并与源文件保持同步。"
keywords:
  - 文件
  - 国际化
  - 文档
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
    changes: "JSON 示例使用取代 `nodeType` 的 `$file` 键"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史记录"
author: aymericzip
---

# 文件内容 / 在 Intlayer 中嵌入文件

`file()` 函数将外部文件嵌入字典。Intlayer 知道源文件，因此可配合 Intlayer Visual Editor 和 Studio 使用。

## 文件嵌入的工作原理

与 `import`、`require` 或 `fs` 不同，`file` 会将文件与字典关联。Intlayer 会跟踪该文件，并在您编辑时更新内容，因此与 Visual Editor 和 Studio 的集成更好。

## 设置文件内容

在内容文件中调用 `file()`：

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

> 在 `.content.json` 和 `.content.yaml` 文件中，`$file` 键保存文件的路径，与 TypeScript 中的 `file()` 相同。参见[JSON 和 YAML 中的内容节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#json-和-yaml-中的内容节点)。

## 在各框架中使用文件内容

<Tabs group="framework">
  <Tab label="React" value="react">

通过 `react-intlayer` 的 `useIntlayer` 读取：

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

在 Client Component 中，通过 `useIntlayer` 读取：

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

通过 `useIntlayer` 读取：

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

通过 `useIntlayer` 读取，并用 `$` 访问 store：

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

通过 `useIntlayer` 读取：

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

通过 `useIntlayer` 读取：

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

通过 `useIntlayer` 读取：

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

在 `vanilla-intlayer` 中，通过 `useIntlayer` 读取：

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// 初始渲染
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## 多语言 Markdown 示例

将 `file` 与 `t()`、`md()` 结合，为每种语言声明一个可编辑的 Markdown 文件：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        zh: file("src/components/test.zh.md"),
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

内容随用户语言而变。Visual Editor 和 Studio 能识别内容来自这些 Markdown 文件，并保持其可编辑。

## 不同类型的路径

`file` 接受三种路径：

- `file("./path/to/file.txt")` - 相对于当前文件的路径
- `file("path/to/file.txt")` - 相对于项目根目录的路径
- `file("/users/username/path/to/file.txt")` - 绝对路径

## Intlayer 如何处理文件内容

`file` 使用 Node.js 的 `fs` 模块读取文件并插入字典。配合 Visual Editor 或 Studio 时，Intlayer 会跟踪两者的关联，从而可以：

- 识别内容来源于特定文件。
- 当关联文件被编辑时，自动更新字典内容。
- 确保文件与字典之间的同步，保持内容的完整性。

## 常见问题

<FAQ>

<Question title="Intlayer 的 `file()` 函数能在浏览器中工作吗？">

能，因为浏览器从不读取该文件。`file()` 在 Intlayer 构建字典时于 Node.js 中运行：它以 UTF-8 文本读取文件，并把文本存入字典。你的 React、Vue 或 Svelte 组件收到的是字符串，客户端无需 `fs` 模块或 bundler loader。

</Question>

<Question title="如果传给 `file()` 的文件不存在会怎样？">

内容声明会加载失败，构建输出中出现 `File not found` 错误，并且不会用该文件构建字典。检查路径写法：`./` 和 `../` 相对内容文件解析，不带它们的路径相对项目根目录解析，绝对路径只在目录结构相同的机器上有效。

</Question>

<Question title="用 `file()` 加载大文件会增大 bundle 体积吗？">

会，文件的文本会成为字典的一部分，因此一篇长文章的体积和你直接内联写它一样，每种语言一份。对于长文档，在字典上设置 `importMode: 'dynamic'`，即可按需且只为当前 locale 加载。参阅 [bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)。

</Question>

</FAQ>

## 额外资源

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [React Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [Next Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)
- [Markdown 内容文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)
- [翻译内容文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/translation.md)

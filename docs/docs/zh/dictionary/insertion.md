---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "插值：翻译内容中的变量"
description: "使用 Intlayer 的 insert() 节点和 {{占位符}} 向翻译文本中插入动态值，类型来自内容声明。"
keywords:
  - 插入
  - 动态内容
  - 占位符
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
    changes: "JSON 示例使用取代 `nodeType` 的 `$insert` 键"
  - version: 8.0.0
    date: 2026-01-18
    changes: "自动装饰插入内容"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 插入内容 / Intlayer 中的插入

## 插入的工作原理

`insert` 函数用于标记字符串中的占位符（例如 `{{name}}` 或 `{{age}}`），由应用在运行时填充。

在 React Intlayer 或 Next Intlayer 中，传入包含各占位符值的对象，Intlayer 即渲染替换后的字符串。

## 设置插入内容

在内容模块中声明插入。

<Tabs>
  <Tab label="手动包裹" value="manual-wrapping">
    使用 `insert` 函数声明插入。

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "你好，我的名字是 {{name}}，我今年 {{age}} 岁！"
        ),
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
          "$insert": "你好，我的名字是 {{name}}，我今年 {{age}} 岁！",
        },
      },
    }
    ```

  </Tab>
  <Tab label="自动检测" value="automatic-detection">
    包含 `{{name}}` 这类插入标记的字符串会被 Intlayer 自动转换。

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "你好，我的名字是 {{name}}，我今年 {{age}} 岁！",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "你好，我的名字是 {{name}}，我今年 {{age}} 岁！",
      },
    }
    ```

  </Tab>
</Tabs>

> 在 `.content.json` 和 `.content.yaml` 文件中，`$insert` 键声明插入，与 TypeScript 中的 `insert()` 相同。其值为字符串，或生成字符串的节点，例如 `{ "$insert": { "$t": { … } } }`。参见[JSON 和 YAML 中的内容节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#json-和-yaml-中的内容节点)。

## 在 React Intlayer 中使用插入内容

在 React 组件中，用 `react-intlayer` 的 `useIntlayer` 读取键，再传入将占位符映射到值的对象来调用插入。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* 输出: "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* 您可以使用不同的值重复使用相同的插入内容 */
tsx fileName="**/*.tsx" codeFormat="typescript"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* 输出: "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* 你可以用不同的值重复使用相同的插入内容 */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## 常见问题

<FAQ>

<Question title="在 Intlayer 中如何向翻译字符串添加变量？">

用 `insert()` 包裹 `t()`。每种语言按语法需要放置占位符：

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

在组件中调用 `greeting({ name: "Alice" })`。TypeScript 由此知道该节点需要哪些占位符名称。

</Question>

<Question title="如果缺少占位符的值会怎样？">

Intlayer 会用空字符串替换占位符，因此屏幕上不会出现花括号，但句子可能读起来别扭。使用 TypeScript 时，生成的类型会列出所需的占位符名称，并对遗漏的调用报错。来自 API 的值在运行时仍可能是 `undefined`，请在传入前给它们设默认值。

</Question>

</FAQ>

## 附加资源

相关文档：

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [React Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [Next Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)

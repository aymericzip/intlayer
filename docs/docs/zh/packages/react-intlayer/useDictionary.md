---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: useDictionary Hook - React Intlayer 文档
description: "在 React 中使用 useDictionary 解析你自己声明的字典对象，解析其中的翻译、枚举等内容。"
keywords:
  - useDictionary
  - React
  - Hook
  - intlayer
  - 本地化
  - i18n
  - 字典
  - 翻译
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# useDictionary Hook 文档

`useDictionary` Hook 用于处理类似字典的对象（包含 key 和 content），并处理其中的翻译、枚举等。`useIntlayer` 面向生成的字典声明，而 `useDictionary` 更灵活，可用于任何符合字典结构的对象。

## 用法

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## 说明

该 Hook 执行以下任务：

1. **语言检测**：使用 `IntlayerProvider` 上下文中的当前语言。
2. **翻译处理**：根据检测到的语言解析内容，处理对象中的 `t()`、`enu()` 等定义。
3. **灵活的内容**：直接处理传入的对象，适用于不属于预构建字典的对象。结果按字典的 `key` 和语言缓存（memoize），因此仅修改 `content` 不会重新计算。

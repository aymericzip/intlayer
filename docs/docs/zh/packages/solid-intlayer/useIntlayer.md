---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: useIntlayer Hook 文档 | solid-intlayer
description: "在 Solid 中使用 useIntlayer 按键读取字典的本地化内容，返回随语言变化而更新的响应式值。"
keywords:
  - useIntlayer
  - 字典
  - Intlayer
  - intlayer
  - 国际化
  - 文档
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "每个读取 hook 的第二个参数都可以是返回 locale 或选择器的函数"
  - version: 8.9.0
    date: 2026-05-04
    changes: "更新 Solid useIntlayer API 用法以直接访问属性"
  - version: 8.0.0
    date: 2026-01-21
    changes: "为所有导出项统一文档"
author: aymericzip
---

# useIntlayer Hook 文档

`useIntlayer` hook 允许你通过键从字典中检索本地化内容。在 Solid 中，该 hook 返回一个响应式的 **accessor** 函数，会在 locale 变化时自动更新。

## 用法

```tsx
import { useIntlayer } from "solid-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## 描述

该 hook 执行以下任务：

1. **Locale Detection**：它使用 `IntlayerProvider` 上下文中的当前 locale。
2. **Dictionary Injection**：它会自动注入与所提供 key 对应的字典内容，使用由 Intlayer 编译器生成的优化声明。
3. **Reactivity**：它返回一个 Solid 的 accessor (`Accessor<T>`)，当全局 locale 状态改变时会自动重新计算。
4. **翻译处理**：它根据检测到的 locale 解析内容，处理字典中任何 `t()`、`enu()` 等定义。

## 参数

- **key**：字典的唯一键（在你的内容声明文件中定义）。
- **localeOrSelector**（可选）：一个 locale、一个选择器（`{ variant }`、`{ item }`，可附带 `locale`），或返回其中之一的函数。

## 响应式选择器

Solid 组件的函数体只执行一次。要跟随某个 signal，请传入一个函数：hook 会在其响应式作用域中调用它，因此 signal 变化时内容会更新。

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## 返回值

一个 accessor 函数（`() => Content`），返回本地化后的内容。

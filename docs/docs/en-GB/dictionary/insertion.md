---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Insertion: Variables in Translated Content"
description: "Insert dynamic values into translated strings with Intlayer's insert() node and {{placeholders}}, typed from your content declaration."
keywords:
  - Insertion
  - Dynamic Content
  - Placeholders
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
    changes: "JSON examples use the `$insert` key, which replaces `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Automatic decoration of insertion content"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initial history"
author: aymericzip
---

# Insertion Content / Insertion in Intlayer

## How Insertion Works

The `insert` function marks placeholders in a string, such as `{{name}}` or `{{age}}`, that your application fills at runtime.

With React Intlayer or Next Intlayer, pass an object with a value for each placeholder. Intlayer renders the string with them replaced.

## Setting Up Insertion Content

Declare insertions in a content module.

<Tabs>
  <Tab label="Manual Wrapping" value="manual-wrapping">
    Declare the insertion with the `insert` function.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "Hello, my name is {{name}} and I am {{age}} years old!"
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
          "$insert": "Hello, my name is {{name}} and I am {{age}} years old!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Automatic Detection" value="automatic-detection">
    Intlayer automatically transforms strings that contain insertion markers such as `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Hello, my name is {{name}} and I am {{age}} years old!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Hello, my name is {{name}} and I am {{age}} years old!",
      },
    }
    ```

  </Tab>
</Tabs>

> In `.content.json` and `.content.yaml` files, the `$insert` key declares an insertion, as `insert()` does in TypeScript. Its value is a string or a node that produces one, such as `{ "$insert": { "$t": { … } } }`. See [Content nodes in JSON and YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md#content-nodes-in-json-and-yaml).

## Using Insertion Content with React Intlayer

In a React component, read the key with `useIntlayer` from `react-intlayer`, then call the insertion with an object that maps each placeholder to its value.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* You can reuse the same insertion with different values */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Frequently Asked Questions

<FAQ>

<Question title="How do I add a variable to a translated string in Intlayer?">

Wrap `t()` with `insert()`. Each language places the placeholder where its grammar needs it:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

In your component, call `greeting({ name: "Alice" })`. TypeScript then knows which placeholder names the node expects.

</Question>

<Question title="What happens if a placeholder value is missing?">

Intlayer replaces the placeholder with an empty string, so the braces do not appear on screen but the sentence may read oddly. With TypeScript, the generated types list the expected placeholder names and report a call that omits one. Values coming from an API can still be `undefined` at runtime, so give them a default before passing them.

</Question>

</FAQ>

## Additional Resources

Related documentation:

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_15.md)

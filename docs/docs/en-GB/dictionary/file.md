---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "File Content: Embed External Files"
description: "Embed external files such as markdown or text into your Intlayer dictionaries with the file() function, kept in sync with the source file."
keywords:
  - File
  - Internationalisation
  - Documentation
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
    changes: "JSON examples use the `$file` key, which replaces `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initial history"
author: aymericzip
---

# File Content / Embedding Files in Intlayer

The `file()` function embeds an external file in a dictionary. Intlayer knows the source file, so it works with the Intlayer Visual Editor and Studio.

## How File Embedding Works

Unlike `import`, `require` or `fs`, `file` links the file to the dictionary. Intlayer tracks it and updates the content when you edit the file, which integrates better with the Visual Editor and Studio.

## Setting Up File Content

Call `file()` in a content file:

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

> In `.content.json` and `.content.yaml` files, the `$file` key holds the path of the file, as `file()` does in TypeScript. See [Content nodes in JSON and YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md#content-nodes-in-json-and-yaml).

## Using File Content in React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Read it with `useIntlayer` from `react-intlayer`:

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

In a Client Component, read it with `useIntlayer`:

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

Read it with `useIntlayer`:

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

Read it with `useIntlayer`, and access the store with `$`:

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

Read it with `useIntlayer`:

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

Read it with `useIntlayer`:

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

Read it with `useIntlayer`:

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

With `vanilla-intlayer`, read it with `useIntlayer`:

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

## Multilingual Markdown Example

Combine `file` with `t()` and `md()` to declare one editable Markdown file per language:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        "en-GB": file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

The content follows the user's language. The Visual Editor and Studio recognise that it comes from these Markdown files and keep them editable.

## Different types of paths

`file` accepts three kinds of path:

- `file("./path/to/file.txt")` - Relative path to the current file
- `file("path/to/file.txt")` - Relative path to the project root directory
- `file("/users/username/path/to/file.txt")` - Absolute path

## How Intlayer Handles File Content

`file` reads the file with the Node.js `fs` module and inserts it into the dictionary. With the Visual Editor or Studio, Intlayer tracks the link between the two, so it can:

- Recognise that the content originates from a specific file.
- Automatically update the dictionary content when the linked file is edited.
- Ensure synchronisation between the file and the dictionary, preserving the integrity of the content.

## Frequently Asked Questions

<FAQ>

<Question title="Does the Intlayer `file()` function work in the browser?">

Yes, because the browser never reads the file. `file()` runs in Node.js when Intlayer builds your dictionaries: it reads the file as UTF-8 text and stores that text in the dictionary. Your React, Vue or Svelte component receives a string, with no `fs` module or bundler loader on the client.

</Question>

<Question title="What happens if the file passed to `file()` does not exist?">

The content declaration fails to load with a `File not found` error in the build output, and its dictionary is not built from that file. Check how the path is written: `./` and `../` resolve from the content file, a path without them resolves from the project root, and an absolute path only works on machines with the same folder layout.

</Question>

<Question title="Do large files loaded with `file()` increase my bundle size?">

Yes, the text of the file becomes part of the dictionary, so a long article weighs as much as if you had written it inline, once per language. For long documents, set `importMode: 'dynamic'` on the dictionary to load it on demand and only for the current locale. See [bundle optimisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md).

</Question>

</FAQ>

## Additional Resources

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_15.md)
- [Markdown Content Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md)
- [Translation Content Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/translation.md)

---
createdAt: 2026-07-30
updatedAt: 2026-12-26
priority: 8
title: "Select-Based Content in Intlayer"
description: "Pick content from an arbitrary string value with Intlayer's select node, a switch-like alternative for statuses, roles or variants."
keywords:
  - Select-Based Content
  - Switch Content
  - ICU select
  - Dynamic Rendering
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - select
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON examples use the `$select` key, which replaces `nodeType`"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Introduce select based content"
author: aymericzip
---

# Select-Based Content / Select in Intlayer

## How Select Works

The `select` function maps arbitrary string values to content, like an ICU `{value, select, …}` message or a `switch` statement.

Use `select` when the discriminant is a free-form string, a status, a plan, a platform, a role. For the other discriminants, Intlayer provides dedicated nodes:

| Discriminant           | Node       |
| ---------------------- | ---------- |
| A quantity             | `enu()`    |
| A boolean              | `cond()`   |
| A gender               | `gender()` |
| Any other string value | `select()` |

## Setting Up Select-Based Content

Declare the cases in a content file:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { select, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: "This post is a draft",
      published: "This post is live",
      scheduled: "This post is scheduled",
      fallback: "Unknown status", // Optional
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "publishStatus": {
      "$select": {
        "draft": "This post is a draft",
        "published": "This post is live",
        "scheduled": "This post is scheduled",
        "fallback": "Unknown status", // Optional
      },
    },
  },
}
```

> In `.content.json` and `.content.yaml` files, the `$select` key declares a select node, as `select()` does in TypeScript. See [Content nodes in JSON and YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md#content-nodes-in-json-and-yaml).

> Without a `fallback`, an unmatched value returns the `other` case if declared, otherwise the last declared case. This matches `cond()` and `gender()`.

### Type safety

The accepted argument is inferred from the declared cases:

- Without a `fallback`, only the declared cases are accepted, a typo is a type error.
- With a `fallback`, any string is accepted (the fallback covers the unmatched values) while the declared cases still autocomplete.

## Why not a plain object?

It is tempting to declare a plain object and index it with the runtime value:

```tsx
// ❌ Do not do this
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus[publishType]}</p>;
```

The Intlayer compiler analyses your source to prune unused content and minify the remaining keys. A dynamic computed access (`obj[expr]`) cannot be resolved statically, so the whole branch is marked opaque: it is kept in the bundle and its keys stay un-minified.

With `select()`, the case resolution happens inside a function call rather than as a property access. The compiler sees a single static field access and optimises the node exactly like `enu()`, `cond()` or `gender()`:

```tsx
// ✅ Do this
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus(publishType)}</p>;
```

## Using Select-Based Content

<Tabs group="framework">
  <Tab label="React" value="react">

Pass the value to the node returned by `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: This post is a draft */
          publishStatus("draft")
        }
      </p>
      <p>
        {
          /* Output: This post is live */
          publishStatus("published")
        }
      </p>
      <p>
        {
          /* Output: Unknown status */
          publishStatus("archived")
        }
      </p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Pass the value to the node returned by `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Vue" value="vue">

Pass the value to the node returned by `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { publishStatus } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ publishStatus("draft") }}</p>
    <p>{{ publishStatus("published") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

The store is accessed with `$`. Pass the value to the node returned by `useIntlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.publishStatus("draft")}</p>
  <p>{$content.publishStatus("published")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Pass the value to the node returned by `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Solid" value="solid">

Pass the value to the node returned by `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const PostStatus: Component = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Angular" value="angular">

Pass the value to the node returned by `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-post-status",
  template: `
    <div>
      <p>{{ content().publishStatus("draft") }}</p>
      <p>{{ content().publishStatus("published") }}</p>
    </div>
  `,
})
export class PostStatusComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Pass the value to the node returned by `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("status")!.textContent =
    newContent.publishStatus("draft");
});

// Initial render
document.getElementById("status")!.textContent = content.publishStatus("draft");
```

  </Tab>
</Tabs>

## Combining Select with Other Nodes

Each case holds a full content node, so `select` composes with `t()`, `insert()`, `md()` and the others:

```typescript fileName="**/*.content.ts" codeFormat="typescript"
import { insert, select, t, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: insert(
        t({
          en: "{{name}} saved a draft",
          fr: "{{name}} a enregistré un brouillon",
        })
      ),
      published: insert(
        t({
          en: "{{name}} published the post",
          fr: "{{name}} a publié l’article",
        })
      ),
      fallback: insert(
        t({
          en: "{{name}} updated the post",
          fr: "{{name}} a mis à jour l’article",
        })
      ),
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```tsx
publishStatus("draft")({ name: "Alice" }); // Output: Alice saved a draft
```

## Migrating from ICU `select`

Messages using the ICU `select` argument are imported as `select` nodes:

```text
{publishType, select, draft {draft} published {published} other {Unknown}}
```

becomes

```typescript
select(
  {
    draft: "draft",
    published: "published",
    fallback: "Unknown",
  },
  "publishType"
);
```

The ICU `other` case is renamed to `fallback`, which is Intlayer's canonical name for a catch-all. The second argument of `select()`, or the `$variable` attribute in a `.content.json` file, records the ICU variable name, so the message round-trips back to the exact same ICU string when exported:

```json
{
  "$select": {
    "draft": "draft",
    "published": "published",
    "fallback": "Unknown"
  },
  "$variable": "publishType"
}
```

> An ICU `select` whose cases are gender values (`male` / `female` / `other`) is imported as a [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/gender.md) node instead.

- [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/gender.md)

## Frequently Asked Questions

<FAQ>

<Question title="How do I translate a status or enum value from my API in React?">

Declare one `select()` case per value, with `t()` inside each, then call the node with the value you received, as in `publishStatus(post.status)`. If TypeScript types that value as a plain `string`, add a `fallback` case: the node then accepts any string and shows the fallback text for values you have not declared.

</Question>

<Question title="Can I select content on two values, such as a role and a status?">

Yes. Nest one `select()` inside the cases of another, then call the result once per value, outer value first:

```ts
// content: select({ admin: select({ draft: "Publish" }), fallback: select({ draft: "Wait for review" }) })
action(role)(status);
```

Each level has its own cases and its own `fallback`.

</Question>

</FAQ>

## Additional Resources

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_15.md)

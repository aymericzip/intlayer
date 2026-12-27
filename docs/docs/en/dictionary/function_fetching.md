---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Function Fetching: Load Content from Functions"
description: "Declare Intlayer content from synchronous or asynchronous functions, for example to fetch translations from an API at build time."
keywords:
  - Function Fetching
  - Internationalization
  - Documentation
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
    changes: "Init history"
author: aymericzip
---

# Function Fetching

A content field can be a synchronous or asynchronous function. Intlayer runs it at build time and stores the result, which must be a JSON object or a simple value such as a string or number.

> Warning: function fetching is currently not available in JSON content declaration and distant content declarations files.

## Function Declarations

A synchronous function:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "This is the content rendered by a function"
  }
}
```

The `text` function returns a string. Render it in React with an interpreter package such as `react-intlayer`.

## Asynchronous Function Fetching

An asynchronous function can fetch data from an external source, or return mock data.

This one simulates a server fetch:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Wait for 200ms to simulate a fetch from the server
  return await setTimeout(200).then(
    () => "This is the content fetched from the server"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
No way to fetch content from a JSON file, use a .ts or .js file instead
```

`fakeFetch` waits to mimic server response time. Intlayer runs it and uses the result as the `text` content.

## Fetching Remote Content

You can also assign a promise to a content field. Intlayer awaits it while building the dictionaries and inlines the resolved value:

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
No way to fetch content from a JSON file, use a .ts or .js file instead
```

> The request runs at build time, so the fetched data is a snapshot embedded in the dictionary. Rebuild your dictionaries to refresh it.

## Using Function-Based Content in React Components

In a React component, call `useIntlayer` from `react-intlayer` with the content ID:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Output: This is the content rendered by a function */}
      <p>{asyncFunctionContent.text}</p>
      {/* Output: This is the content fetched from the server */}
    </div>
  );
};

export default MyComponent;
```

## Frequently Asked Questions

<FAQ>

<Question title="How do I refresh translations fetched from an API?">

Rebuild the dictionaries, for example with `npx intlayer build`, or redeploy. The function runs during the build and its result is a snapshot, so a change in your API does not reach a running app. If editors need to publish changes without a deploy, use [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md) with Intlayer Studio.

</Question>

<Question title="Can a content function receive the current locale?">

No. Intlayer calls it without arguments, once for the dictionary. Return a `t()` node holding every language, and the reading component picks the right one.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Can I use an API key inside a content function?">

Yes, read it from `process.env`. The function runs in Node.js on the machine that builds the dictionaries, and only its return value is stored, so the key does not reach the client bundle unless you return it. Make sure the variable is also defined in your CI or hosting build environment.

</Question>

<Question title="What happens if the API request fails during the build?">

If the function throws or the promise rejects, Intlayer logs the error and leaves that dictionary out, including its static fields. Catch errors inside the function and return fallback text when the content must always exist. Also check the HTTP status, since `fetch` does not reject on a 404 or a 500.

</Question>

</FAQ>

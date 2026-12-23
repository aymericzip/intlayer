---
createdAt: 2025-02-07
updatedAt: 2026-12-22
priority: 8
title: "Content Declaration Files (.content.ts)"
description: "Declare your multilingual content in .content files next to your components: supported formats, file extensions and how Intlayer discovers them."
keywords:
  - Content File
  - Documentation
  - Intlayer
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Document the `$` syntax of content nodes in JSON and YAML files"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Link the schema validation guide"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Introduce select content"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Add support of YAML and Markdown file formats"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Add `plural` content node type"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Add `html` content node type. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Add `location` and `schema` dictionary options"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Add ICU and i18next format support"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Add fields documentation"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Content File

<iframe title="i18n, Markdown, JSON… one single solution to manage it all | Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/1VHgSY_j9_I?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## What is a Content File?

A content file in Intlayer is a file that contains dictionary definitions.  
These files declare your application's text content, translations, and resources.  
Content files are processed by Intlayer to generate dictionaries.

The dictionaries will be the final result that your application will import using the `useIntlayer` hook.

### Key Concepts

#### Dictionary

A dictionary is a structured collection of content organised by keys. Each dictionary contains:

- **Key**: A unique identifier for the dictionary
- **Content**: The actual content values (text, numbers, objects, etc.)
- **Metadata**: Additional information like title, description, tags, etc.

#### Content File

Content file example:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: never;
  htmlContent: never;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Hello World",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      "en-GB": "English content (UK)",
      en: "English content",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "Less than minus one car",
      "-1": "Minus one car",
      "0": "No cars",
      "1": "One car",
      ">5": "Some cars",
      ">19": "Many cars",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "Validation is enabled",
      false: "Validation is disabled",
    }),
    selectContent: select({
      draft: "This post is a draft",
      published: "This post is live",
      fallback: "Unknown status",
    }),
    genderContent: gender({
      male: "He is a developer",
      female: "She is a developer",
      fallback: "They are a developer",
    }),
    insertionContent: insert("Hello {{name}}!"),
    nestedContent: nest(
      "navbar", // The key of the dictionary to nest
      "login.button" // [Optional] The path to the content to nest
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Markdown Example"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Only available using `react-intlayer` or `next-intlayer`
     */
    jsxContent: <h1>My title</h1>,
  },
} satisfies Dictionary<Content>; // [optional] Dictionary is generic and allows you to strengthen the formatting of your dictionary
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Hello World",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "No cars",
        "1": "One car",
        "<-1": "Less than minus one car",
        "-1": "Minus one car",
        ">5": "Some cars",
        ">19": "Many cars",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "Validation is enabled",
        "false": "Validation is disabled",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "This post is a draft",
        "published": "This post is live",
        "fallback": "Unknown status",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "He is a developer",
        "female": "She is a developer",
        "fallback": "They are a developer",
      },
    },
    "insertionContent": {
      "$insert": "Hello {{name}}!",
    },
    "nestedContent": {
      "$nest": "app",
    },
    "markdownContent": {
      "$md": "# Markdown Example",
    },
    "htmlContent": {
      "$html": "<p>Hello <strong>World</strong></p>",
    },
    "fileContent": {
      "$file": "./path/to/file.txt",
    },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["My title"],
      },
    },
  },
}
```

#### Content Nodes

Content nodes are the building blocks of dictionary content. They can be:

- **Primitive values**: strings, numbers, booleans, null, undefined
- **Typed nodes**: Special content types such as translations, conditions, markdown, etc.
- **Functions**: Dynamic content that can be evaluated at runtime [see Function Fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/function_fetching.md)
- **Plural Content**: See Plural Content [See Plural Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md)
- **Nested content**: References to other dictionaries

#### Content Types

Intlayer supports various content types through typed nodes:

- **Translation Content**: Multilingual text with locale-specific values [see Translation Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/translation.md)
- **Condition Content**: Conditional content based on boolean expressions [see Condition Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/condition.md)
- **Enumeration Content**: Content that varies based on enumerated values [see Enumeration Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/enumeration.md)
- **Insertion Content**: Content that can be inserted into other content [see Insertion Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md)
- **Markdown Content**: Rich text content in Markdown format [see Markdown Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md)
- **HTML Content**: Rich HTML content with optional custom components [see HTML Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/html.md)
- **Nested Content**: References to other dictionaries [see Nested Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/nesting.md)
- **Gender Content**: Content that varies based on gender [see Gender Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/gender.md)
- **Select Content**: Content that varies based on an arbitrary string value [see Select Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/select.md)
- **File Content**: References to external files [see File Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/file.md)

## Dictionary Structure

A dictionary in Intlayer is defined by the `Dictionary` type and contains several properties that control its behaviour:

### Required Properties

#### `key` (string)

The identifier for the dictionary. If multiple dictionaries have the same key, Intlayer will merge them automatically.

> Use kebab-case naming convention (e.g., `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

The `content` property contains the actual dictionary data and supports:

- **Primitive values**: strings, numbers, booleans, null, undefined
- **Typed nodes**: Special content types using Intlayer's helper functions
- **Nested objects**: Complex data structures
- **Arrays**: Collections of content
- **Functions**: Dynamic content evaluation

### Optional Properties

#### `title` (string)

Human-readable title for the dictionary that helps identify it in editors and CMS systems. This is particularly useful when managing large numbers of dictionaries or when working with content management interfaces.

**Example:**

```typescript
{
  key: "about-page-meta",
  title: "About Page Metadata",
  content: { /* ... */ }
}
```

#### `description` (string)

Detailed description explaining the dictionary's purpose, usage guidelines, and any special considerations. This description is also used as context for AI-powered translation generation, making it valuable for maintaining translation quality and consistency.

**Example:**

```typescript
{
  key: "about-page-meta",
  description: [
    "This dictionary manages the metadata of the About Page",
    "Consider good practices for SEO:",
    "- The title should be between 50 and 60 characters",
    "- The description should be between 150 and 160 characters",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Array of strings for categorising and organising dictionaries. Tags provide additional context and can be used for filtering, searching, or organising dictionaries in editors and CMS systems.

**Example:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Specifies the formatter to use for the dictionary content. This allows using different message formatting syntaxes.

- `'intlayer'`: The default Intlayer formatter.
- `'icu'`: Uses ICU message formatting.
- `'i18next'`: Uses i18next message formatting.

**Example:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Transforms the dictionary into a per-locale dictionary where each field declared in the content will be automatically transformed into a translation node. When this property is set:

- The dictionary is treated as a single-locale dictionary
- Each field becomes a translation node for that specific locale
- You should NOT use translation nodes (`t()`) in the content when using this property
- If missing, the dictionary will be treated as a multilingual dictionary

> See [Per-Locale Content Declaration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md) for more information.

- [Per-Locale Content Declaration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md)

**Example:**

```jsonc
// Per-locale dictionary
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // This becomes a translation node for 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

The name of a schema declared in the `schemas` field of your Intlayer configuration. If set, the content is validated against this schema for every locale at build time, and typed from it in your editor. See [Validate dictionaries with schemas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/schema.md).

**Example:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('local' | 'remote' | 'hybrid' | string)

Indicates the location of the dictionary and controls how it synchronises with the CMS:

- `'local'`: The dictionary is managed locally only. It will not be pushed to the remote CMS. Use this for content that should remain in your codebase.
- `'remote'`: The dictionary is managed remotely only. Once pushed to the CMS, it will be detached from the local file. At content load time, the remote dictionary will be pulled from the CMS. A `.content` file with `remote` location will be ignored after the initial push.
- `'hybrid'`: The dictionary is managed both locally and remotely. Once pushed to the CMS, it will stay synchronised, changes from the local file are pushed to the CMS, and remote changes can be pulled back to the local file.
- `string` (e.g., `'plugin'`): The dictionary is managed by a plugin or a custom source. When you try to push it, the system will ask you what to do.

**Example:**

```typescript
{
  key: "about-page",
  location: "local", // Content stays in your codebase only
  content: {
    title: "About Us"
  }
}
```

#### `autoFill` (AutoFill)

Instructions for automatically filling dictionary content from external sources. This can be configured globally in `intlayer.config.ts` or per dictionary. Supports multiple formats:

- **`true`**: Enable auto-fill for all locales
- **`string`**: Path to a single file or template with variables
- **`object`**: Per-locale file paths

**Examples:**

```jsonc
// Enable for all locales
{
  "autoFill": true
}
// Single file
{
  "autoFill": "./translations/aboutPage.content.json"
}
// Template with variables
{
  "autoFill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Fine per-locale configuration
{
  "autoFill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Available variables:**

- `{{locale}}` – Locale code (e.g. `fr`, `es`)
- `{{fileName}}` – File name (e.g. `example`)
- `{{key}}` – Dictionary key (e.g. `example`)

> See [Auto-Fill Configuration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/autoFill.md) for more information.

- [Auto-Fill Configuration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/autoFill.md)

##### `priority` (number)

Indicates the priority of the dictionary for conflict resolution. When multiple dictionaries have the same key, the dictionary with the highest priority number will override the others. This is useful for managing content hierarchies and overrides.

**Example:**

```typescript
// Base dictionary
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// Override dictionary
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Welcome to our premium service!" }
}
// This will override the base dictionary
```

#### `item` (number)

Used in conjunction with Collections, this field defines the item's position in a collection. It allows you to build ordered collections of localised items selectable by index at runtime.

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md)

**Example:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

> See [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md) for more information.

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md)

#### `variant` (string)

Used in conjunction with Variants, this field defines named content alternatives. It allows you to switch between different variations of the same dictionary key at runtime without code changes (e.g., for A/B testing, seasonal banners). If not provided, it is considered as the default variant.

- [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md)

**Example:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

> See [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md) for more information.

- [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md)

### Studio Properties

#### `version` (string)

Version identifier for remote dictionaries. Helps track which version of the dictionary is currently being used, especially useful when working with remote content management systems.

#### `importMode` ('static' | 'dynamic' | 'fetch')

The import mode determines how your dictionary is imported in your application.

- `'static'`: The dictionary is imported statically at build time. This is the default mode.
- `'dynamic'`: The dictionary is imported dynamically at runtime using the suspense API.
- `'fetch'`: The dictionary is imported dynamically using the Live Content API.

If set, this property overrides the global `importMode` defined in `the `dictionary`property of`intlayer.config.ts``.

### System Properties (Auto-generated)

These properties are automatically generated by Intlayer and should not be manually modified:

#### `$schema` (string)

JSON schema used for validation of the dictionary structure. Automatically added by Intlayer to ensure dictionary integrity.

#### `id` (string)

For remote dictionaries, this is the unique identifier of the dictionary on the remote server. Used for fetching and managing remote content.

#### `projectIds` (string[])

For remote dictionaries, this array contains the IDs of the projects that can use this dictionary. A remote dictionary can be shared between multiple projects.

#### `localId` (LocalDictionaryId)

Unique identifier for local dictionaries. Auto-generated by Intlayer to help identify the dictionary and determine if it is local or remote, along with its location.

#### `localIds` (LocalDictionaryId[])

For merged dictionaries, this array contains the IDs of all dictionaries that were merged together. Useful for tracking the source of merged content.

#### `filePath` (string)

The file path of the local dictionary, indicating which `.content` file the dictionary was generated from. Helps with debugging and source tracking.

#### `versions` (string[])

For remote dictionaries, this array contains all available versions of the dictionary. Helps track which versions are available for use.

#### `autoFilled` (true)

Indicates whether the dictionary has been auto-filled from external sources. In case of conflicts, base dictionaries will override auto-filled dictionaries.

## Content Node Types

Intlayer provides several specialised content node types that extend basic primitive values:

### Translation Content (`t`)

Multilingual content that varies by locale:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

> See [Translation Content (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/translation.md) for more information.

- [Translation Content (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/translation.md)

### Condition Content (`cond`)

Content that changes based on boolean conditions:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

> See [Condition Content (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/condition.md) for more information.

- [Condition Content (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/condition.md)

### Enumeration Content (`enu`)

Content that varies based on enumerated values:

```typescript
import { enu } from "intlayer";

statusContent: enu({
  pending: "Your request is pending",
  approved: "Your request has been approved",
  rejected: "Your request has been rejected",
});
```

> See [Enumeration Content (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/enumeration.md) for more information.

- [Enumeration Content (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/enumeration.md)

### Plural Content (`plural`)

Content that varies based on plural rules:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

> See [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md) for more information.

- [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md)

### Insertion Content (`insert`)

Content that can be inserted into other content:

```typescript
import { insert } from "intlayer";

insertionContent: insert("This text can be inserted anywhere");
```

> See [Insertion Content (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md) for more information.

- [Insertion Content (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md)

### Nested Content (`nest`)

References to other dictionaries:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

> See [Nested Content (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/nesting.md) for more information.

- [Nested Content (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/nesting.md)

### Markdown Content (`md`)

Rich text content in Markdown format:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# Welcome\n\nThis is **bold** text with [links](https://example.com)"
);
```

> See [Markdown Content (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md) for more information.

- [Markdown Content (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md)

### HTML Content (`html`)

Rich HTML content that can use standard tags or custom components:

```typescript
import { html, file, t } from "intlayer";

// Inline HTML
htmlContent: html("<p>Hello <strong>World</strong></p>");

// Per-locale HTML from external files
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  "en-GB": html(file("./content.en-GB.html")),
});
```

> See [HTML Content (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/html.md) for more information.

- [HTML Content (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/html.md)

### Gender Content (`gender`)

Content that varies based on gender:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "He is a developer",
  female: "She is a developer",
  fallback: "They are a developer",
});
```

> See [Gender Content (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/gender.md) for more information.

- [Gender Content (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/gender.md)

### Select Content (`select`)

Content that varies based on an arbitrary string value, the equivalent of an ICU `select`:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Use `select` when the discriminant is neither a quantity (`enu`), a boolean (`cond`), nor a gender (`gender`). Prefer it over indexing a regular object with a runtime value: the Intlayer compiler cannot statically resolve dynamically computed access.

> See [Select Content (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/select.md) for more information.

- [Select Content (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/select.md)

### File Content (`file`)

References to external files:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

> See [File Content (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/file.md) for more information.

- [File Content (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/file.md)

## Creating Content Files

### Basic Content File Structure

A content file exports a default object that satisfies the `Dictionary` type:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Welcome Page Content",
  description:
    "Content for the main welcome page including hero section and features",
  tags: ["page", "welcome", "homepage"],
  content: {
    hero: {
      title: t({
        "en-GB": "Welcome to Our Platform",
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        "en-GB": "Build amazing applications with ease",
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          "en-GB": "Get Started",
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          "en-GB": "Sign Up",
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          "en-GB": "Easy to Use",
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          "en-GB": "Intuitive interface for all skill levels",
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### JSON Content File

You can also create content files in JSON format:

```json
{
  "key": "welcome-page",
  "title": "Welcome Page Content",
  "description": "Content for the main welcome page",
  "tags": ["page", "welcome"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en-GB": "Welcome to Our Platform",
          "en": "Welcome to Our Platform",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en-GB": "Build amazing applications with ease",
          "en": "Build amazing applications with ease",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Content nodes in JSON and YAML

In `.content.json` and `.content.yaml` files, a content node is an object holding one `$` key, named after the function you call in TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **One node key per object.** The options of a node are `$` attributes next to it: `$variable` on `$plural` and `$select`, `$path` on `$nest`.
- **Nodes nest.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` is a translated insertion.
- **Every `$` key inside `content` is syntax.** An unknown `$` key, a node key next to a plain field, two node keys in one object, or an attribute on the wrong node is an error that gives the file and the content path (`content.title.$t.en`).
- **Escape fields starting with `$`.** Write `"$$price"` to declare the field `$price`. `$schema` at the root of the file is not concerned.
- **Insertion stays explicit.** A string holding `{{name}}` stays a string unless you wrap it in `$insert` or enable `contentAutoTransformation`.

> Files written in the v9 form, `{ "nodeType": "translation", "translation": { … } }`, are converted by `npx intlayer upgrade`. See the [v10 migration notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/releases/v10.md#content-nodes-use-the-dollar-syntax).

### Markdown Content File

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### YAML Content File

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### Per-Locale Content Files

For per-locale dictionaries, specify the `locale` property:

```typescript fileName="welcome-page.en-GB.content.ts"
export default {
  key: "welcome-page",
  locale: "en-GB",
  content: {
    hero: {
      title: "Welcome to Our Platform",
      subtitle: "Build amazing applications with ease",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Content File Extensions

Intlayer allows you to customise the extensions for your content declaration files. This customisation provides flexibility in managing large-scale projects and helps to avoid conflicts with other modules.

### Default Extensions

By default, Intlayer watches all files with the following extensions for content declarations:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.mjx`
- `.content.cjs`
- `.content.cjx`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

These default extensions are suitable for most applications. However, when you have specific requirements, you can define custom extensions to streamline the build process and reduce the risk of conflicts with other components.

> To customise the file extensions Intlayer uses to identify content declaration files, you can specify them in the Intlayer configuration file. This approach is beneficial for large-scale projects where limiting the scope of the watch process improves build performance.

## Advanced Concepts

### Dictionary Merging

When multiple dictionaries have the same key, Intlayer automatically merges them. The merging behaviour depends on several factors:

- **Priority**: Dictionaries with higher `priority` values override those with lower values
- **Auto-fill vs Base**: Base dictionaries override auto-filled dictionaries
- **Location**: Local dictionaries override remote dictionaries (when priorities are equal)

### Type Safety

Intlayer provides full TypeScript support for content files:

```typescript
// Define your content type
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Use it in your dictionary
export default {
  key: "welcome-page",
  content: {
    // TypeScript will provide autocomplete and type checking
    hero: {
      title: "Welcome",
      subtitle: "Build amazing apps",
      cta: "Get Started",
    },
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Node Imbrication

You can without problem imbricate functions into other ones.

Example :

```javascript fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` returns `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        'en-GB': "Hi",
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Composite content imbricating condition, enumeration, and multilingual content
    // `getIntlayer('page','en').advancedContent(true)(10) returns 'Multiple items found'`
    advancedContent: cond({
      true: enu({
        "0": t({
          'en-GB': "No items found",
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        'en-GB': "No valid data available",
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          "en-GB": "Hi",
          "en": "Hi",
          "fr": "Salut",
          "es": "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                "en-GB": "No items found",
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                "en-GB": "One item found",
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                "en-GB": "Multiple items found",
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en-GB": "No valid data available",
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### Best Practices

1. **Naming Conventions**:
   - Use kebab-case for dictionary keys (`"about-page-meta"`)
   - Group related content under the same key prefix

2. **Content Organisation**:
   - Keep related content together in the same dictionary
   - Use nested objects to organise complex content structures
   - Leverage tags for categorisation
   - Use the `autoFill` to automatically fill the missing translations

- Use live dictionaries only when real-time updates are necessary, (e.g. A/B testing, etc.)
- Ensure the build transformation plugin (`@intlayer/swc`, or `@intlayer/babel`) is enabled to optimise the dictionary at build time

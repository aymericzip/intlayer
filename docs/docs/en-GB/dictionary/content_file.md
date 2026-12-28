---
createdAt: 2025-02-07
updatedAt: 2026-12-27
priority: 8
title: "Content Declaration Files (.content.ts)"
description: "Declare your multilingual content in .content files next to your components: supported formats, file extensions and how Intlayer discovers them."
keywords:
  - Content File
  - Documentation
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=21lyBmHzGnE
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

<iframe title="Plurals, gender, rich text: get the ifs out of your UI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/21lyBmHzGnE?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## What is a Content File?

A content file declares dictionaries: your application's text, translations and resources. Intlayer processes content files to generate these dictionaries.

Your application then imports them with the `useIntlayer` hook.

![A Home folder that holds the component Home.tsx and its content file home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

### Key Concepts

#### Dictionary

A dictionary is a structured collection of content organised by keys. Each one contains:

- Key: A unique identifier for the dictionary
- Content: The actual content values (text, numbers, objects, etc.)
- Metadata: Additional information like title, description, tags, etc.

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
  html,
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
  markdownContent: string;
  htmlContent: string;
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
      ">19": "Many cars",
      ">5": "Some cars",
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
    externalContent: () =>
      fetch("https://example.com").then((res) => res.json()),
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
        ">19": "Many cars",
        ">5": "Some cars",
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

Content nodes are the building blocks of dictionary content:

- Primitive values: strings, numbers, booleans, null, undefined
- Typed nodes: Special content types such as translations, conditions, markdown, etc.
- Functions: Dynamic content, executed at build time [see Function Fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/function_fetching.md)
- Nested content: References to other dictionaries

#### Content Types

Typed nodes cover these content types:

- Translation Content: Multilingual text with locale-specific values [see Translation Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/translation.md)
- Condition Content: Conditional content based on boolean expressions [see Condition Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/condition.md)
- Enumeration Content: Content that varies with a number [see Enumeration Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/enumeration.md)
- Plural Content: Content that varies based on plural rules [See Plural Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md)
- Insertion Content: Strings with `{{placeholders}}` filled at runtime [see Insertion Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md)
- Markdown Content: Rich text content in Markdown format [see Markdown Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md)
- HTML Content: Rich HTML content with optional custom components [see HTML Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/html.md)
- Nested Content: References to other dictionaries [see Nested Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/nesting.md)
- Gender Content: Content that varies based on gender [see Gender Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/gender.md)
- Select Content: Content that varies based on an arbitrary string value [see Select Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/select.md)
- File Content: References to external files [see File Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/file.md)

## Dictionary Structure

A dictionary is defined by the `Dictionary` type:

### Required Properties

#### `key` (string)

The identifier of the dictionary. Dictionaries with the same key are merged automatically.

> Use kebab-case naming convention (e.g., `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

The `content` property holds the dictionary data:

- Primitive values: strings, numbers, booleans, null, undefined
- Typed nodes: Special content types using Intlayer's helper functions
- Nested objects: Complex data structures
- Arrays: Collections of content
- Functions: Dynamic content, executed at build time

### Optional Properties

#### `title` (string)

Human-readable name that identifies the dictionary in editors and CMS systems, useful when you manage many of them.

**Example:**

```typescript
{
  key: "about-page-meta",
  title: "About Page Metadata",
  content: { /* ... */ }
}
```

#### `description` (string)

Explains the purpose of the dictionary, its usage guidelines and special cases. AI translation uses it as context, which keeps translations consistent.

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

Strings to categorise dictionaries. They add context, and let you filter, search and organise dictionaries in editors and CMS systems.

**Example:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

The formatter of the dictionary content, to use another message syntax.

- `'intlayer'`: The default Intlayer formatter.
- `'icu'`: Uses ICU message formatting.
- `'i18next'`: Uses i18next message formatting.
- `'vue-i18n'`: Uses vue-i18n message formatting.
- `'po'`: Uses GNU gettext PO formatting.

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

Makes this a per-locale dictionary, where each field of the content becomes a translation node:

- The dictionary is treated as a single-locale dictionary
- Each field becomes a translation node for that specific locale
- You should NOT use translation nodes (`t()`) in the content when using this property
- If missing, the dictionary will be treated as a multilingual dictionary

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

#### `location` ('remote' | 'local' | 'hybrid' | 'plugin')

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

#### `fill` (Fill)

Fills the dictionary content automatically. Set it per dictionary, or globally with the `fill` of a content rule in `intlayer.config.ts`. Supported values:

- `true`: Fill all locales
- `false`: Disable filling for all locales
- `string`: Path to a single file, or a template with variables
- `object`: Per-locale file paths

**Examples:**

```jsonc
// Disable filling
{
  "fill": false
}
// Single file
{
  "fill": "./translations/aboutPage.content.json"
}
// Template with variables
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Per-locale configuration
{
  "fill": {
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

- [Auto-Fill Configuration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/autoFill.md)

##### `priority` (number)

When dictionaries share a key, the one with the highest `priority` number wins. Use it for content hierarchies and overrides.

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

Used in conjunction with [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md), this field defines the item's position in a collection. It allows you to build ordered collections of localised items selectable by index at runtime. The value is a position (starting at 1) or a string id.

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

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md)

#### `variant` (string)

Used in conjunction with [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md), this field defines named content alternatives. It allows you to switch between different variations of the same dictionary key at runtime without code changes (e.g., for A/B testing, seasonal banners). If not provided, it is considered as the default variant. The value is a string, an object, or an array of them.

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

- [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md)

### Studio Properties

#### `version` (string)

Version of the remote dictionary currently in use. Useful to track it with a remote content management system.

#### `importMode` ('static' | 'dynamic' | 'fetch')

How your application imports the dictionary:

- `'static'`: The dictionary is imported statically at build time. This is the default mode.
- `'dynamic'`: The dictionary is imported dynamically at runtime using the suspense API.
- `'fetch'`: The dictionary is imported dynamically using the Live Content API.

If set, this property overrides the global `importMode` defined in `dictionary.importMode` (`intlayer.config.ts`).

### System Properties (Auto-generated)

Intlayer generates these properties. Do not edit them.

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

#### `filled` (true)

Indicates whether the dictionary has been filled from external sources. In case of conflicts, base dictionaries will override filled dictionaries.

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

- [Condition Content (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/condition.md)

### Plural Content (`plural`)

Content that varies based on plural rules:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

- [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md)

### Enumeration Content (`enu`)

Content that varies with a number:

```typescript
import { enu } from "intlayer";

itemCountContent: enu({
  "0": "No items",
  "1": "One item",
  ">1": "Several items",
});
```

- [Enumeration Content (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/enumeration.md)

### Insertion Content (`insert`)

Strings with `{{placeholders}}` filled at runtime:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Hello {{name}}!");
```

- [Insertion Content (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md)

### Nested Content (`nest`)

References to other dictionaries:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

- [Nested Content (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/nesting.md)

### Markdown Content (`md`)

Rich text content in Markdown format:

```typescript
import { md, file, t } from "intlayer";

markdownContent: md(
  "# Welcome\n\nThis is **bold** text with [links](https://example.com)"
);

localizedMarkdownContent: t({
  en: md(file("./content.en.md")),
  fr: md(file("./content.fr.md")),
});
```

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

Use it when the discriminant is not a quantity (`enu`), a boolean (`cond`) or a gender (`gender`). Prefer it to indexing a plain object with a runtime value: the Intlayer compiler cannot resolve a dynamic computed access statically.

- [Select Content (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/select.md)

### File Content (`file`)

References to external files:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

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

You can change the extension of your content files, for example to avoid conflicts with other modules.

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
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

The default extensions suit most projects. To use another one, such as `.i18n.ts`, declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) in the `content` field of your Intlayer configuration.

> On large projects, narrow what Intlayer reads with the `exclude` of a rule to improve build performance.

## Advanced Concepts

### Dictionary Merging

Dictionaries with the same key are merged automatically. Conflicts are resolved in this order:

- Auto-fill vs Base: Base dictionaries override auto-filled dictionaries
- Priority: Dictionaries with higher `priority` values override those with lower values
- Location: by default, local dictionaries override remote ones (see `studio.dictionaryPriorityStrategy`)

### Type Safety

Intlayer provides full TypeScript support for content files:

```typescript
import { type Dictionary } from "intlayer";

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
    features: [],
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Node Imbrication

You can nest functions into one another.

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` returns `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        "en-GB": "Hi",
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
          "en-GB": "No items found",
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
        "en-GB": "No valid data available",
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

1. Naming Conventions:
   - Use kebab-case for dictionary keys (`"about-page-meta"`)
   - Group related content under the same key prefix

2. Content Organisation:
   - Keep related content together in the same dictionary
   - Use nested objects to organise complex content structures
   - Leverage tags for categorisation
   - Use `fill` to automatically fill the missing translations

3. Performance:
   - Adjust the content configuration to limit the scope of watched files
   - Use `importMode: 'fetch'` only when you need real-time updates (e.g. A/B testing)
   - Ensure the build transformation plugin (`@intlayer/swc`, or `@intlayer/babel`) is enabled to optimise the dictionary at build time

## Frequently Asked Questions

<FAQ>

<Question title="Where should I put `.content` files in my project?">

Anywhere in your sources. By default Intlayer scans the project for the extensions listed above and skips folders such as `node_modules`, `dist` and `.next`, so most teams place `home.content.ts` next to `Home.tsx`. To read another folder or extension, declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) in your configuration.

</Question>

<Question title="Should I use `.content.ts` or `.content.json` for translations?">

Use TypeScript when you want imports, functions, type checking against a `Dictionary<Content>` interface, or JSX. Use JSON or YAML when a translation tool or a non-developer process writes the files, since they are plain data. Both produce the same dictionaries, with `$t`, `$plural` and the other `$` keys standing for the TypeScript functions, and you can mix them in one project.

</Question>

<Question title="Can I have one translation file per language instead of all languages in one file?">

Yes. Set the `locale` property on the dictionary and write plain values without `t()`. Then declare one file per language with the same `key`, such as `welcome-page.en.content.ts` and `welcome-page.fr.content.ts`, and Intlayer merges them into one multilingual dictionary. See [per-locale content declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md) to compare both layouts.

</Question>

</FAQ>

---
name: intlayer-usage
description: Provides general guidelines for using Intlayer in any project. Use when the user asks to "get started with Intlayer", "declare content files", or understand the "project structure" for internationalization.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: Apache-2.0
  mcp-server: "@intlayer/mcp"
  category: productivity
  tags: [i18n]
  documentation: https://intlayer.org/doc
  support: contact@intlayer.org
---

# Intlayer Usage

To use Intlayer effectively:

1.  **Retrieve Locales**: Check `intlayer.config.{ts,js,json,json5,jsonc,cjs,mjs}`, `.intlayerrc` to see the configured locales.

2.  **Declare Content**:
    We recommend creating one content declaration file per component or per section of your application, located alongside the component file. This keeps translations close to the code.

    **Example: `src/app.content.ts`**

    ```ts
    import { t, type Dictionary } from "intlayer";

    const appContent = {
      key: "app",
      content: {
        title: t({
          en: "Hello",
          fr: "Bonjour",
        }),
      },
    } satisfies Dictionary;

    export default appContent;
    ```

3.  **Consume Content**: Use the provided hooks and functions to access your content.
    - [Intlayer Exports](references/packages_intlayer_exports.md)
    - [React Intlayer Exports](references/packages_react-intlayer_exports.md)

    **Example:**

    ```ts
    import { getIntlayer } from "intlayer";

    // Sync: load multilingual dictionary in chunk
    const { title } = getIntlayer("app", "fr");
    console.log(title); // "Bonjour"

    // Async: load only needed locale using dyn import
    const { title: asyncTitle } = await getIntlayer("app", "fr");
    console.log(asyncTitle); // "Bonjour"
    ```

    **Common Packages:**
    - `intlayer`: Core package for content declaration and utility functions.
    - `intlayer/format`: Locale-aware formatters (`number`, `currency`, `percentage`, `date`, `relativeTime`, `units`, `compact`, `list`, cached `Intl`). Do not import them from `intlayer` (deprecated). In components, prefer the hooks of the framework package (e.g., `useCurrency` from `react-intlayer/format`).
    - `react-intlayer`: React components and hooks (e.g., `useIntlayer`).
    - `vite-intlayer`: Vite plugin for integration.

4.  **CLI Commands**:
    Useful commands for managing your content:
    - `npx intlayer build`: Build the dictionaries from your content declarations.

## References

- [Get Started](references/get-started.md)
- [How Intlayer Works](references/concept_how-works-intlayer.md)
- [Why Intlayer](references/why.md)
- [Per-locale File](references/concept_per-locale-file.md)
- [Formatters (number, currency, date, …)](references/formatters.md)
- [Website](https://intlayer.org)
- [Doc](https://intlayer.org/doc)

### Packages

- [intlayer comparePaths](references/packages_intlayer_comparePaths.md)
- [intlayer getCanonicalPath](references/packages_intlayer_getCanonicalPath.md)
- [intlayer getDictionary](references/packages_intlayer_getDictionary.md)
- [intlayer getDictionaryAsync](references/packages_intlayer_getDictionaryAsync.md)
- [intlayer getEnumeration](references/packages_intlayer_getEnumeration.md)
- [intlayer getHTMLTextDir](references/packages_intlayer_getHTMLTextDir.md)
- [intlayer getIntlayer](references/packages_intlayer_getIntlayer.md)
- [intlayer getLocale](references/packages_intlayer_getLocale.md)
- [intlayer getLocaleLang](references/packages_intlayer_getLocaleLang.md)
- [intlayer getLocaleName](references/packages_intlayer_getLocaleName.md)
- [intlayer getLocalizedPath](references/packages_intlayer_getLocalizedPath.md)
- [intlayer getLocalizedUrl](references/packages_intlayer_getLocalizedUrl.md)
- [intlayer getMultilingualUrls](references/packages_intlayer_getMultilingualUrls.md)
- [intlayer getPathWithoutLocale](references/packages_intlayer_getPathWithoutLocale.md)
- [intlayer getPrefix](references/packages_intlayer_getPrefix.md)
- [intlayer getTranslation](references/packages_intlayer_getTranslation.md)
- [intlayer validatePrefix](references/packages_intlayer_validatePrefix.md)

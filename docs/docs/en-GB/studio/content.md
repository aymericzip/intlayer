---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Manage Content in Intlayer Studio: Dictionaries and Translations"
description: "Create, edit, translate, merge and delete dictionaries in Intlayer Studio, edit content on your site, and organise it with tags, collections and variants."
keywords:
  - Dictionaries
  - Translations
  - Content management
  - Visual editor
  - Tags
  - Collections
  - Variants
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Manage Content in Intlayer Studio

Content lives in dictionaries. Edit them from a list, translate them side by side, or edit them directly on your site.

| Page                                                  | Use it to                                    |
| ----------------------------------------------------- | -------------------------------------------- |
| [/](https://studio.intlayer.org)                      | See translation progress and what is missing |
| [/dictionary](https://studio.intlayer.org/dictionary) | Find, create, edit and delete dictionaries   |
| [/translate](https://studio.intlayer.org/translate)   | Translate several dictionaries on one page   |
| [/editor](https://studio.intlayer.org/editor)         | Edit content on your running site            |

All four use the environment selected in the top bar. Check it before editing.

> Project members can create and edit dictionaries, but only admins can delete them. Reviewers edit translations, not the source locale. See [Members and roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/members.md#project-roles).

## Table of Contents

<TOC/>

## Add dictionaries

- **From your code**: run [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/push.md).
- **From Studio**: open [/dictionary](https://studio.intlayer.org/dictionary), click **Create** and enter a key. Your application reads the dictionary by this key.

<StudioView page="dictionary" highlight="create" />

## Reorder the columns of a list

Drag a column header left or right, or drag a line in the **Columns** menu when the list has one. With the keyboard, focus the header and press `Alt + Shift + ←` or `→`. Your browser remembers the order of each list.

## Import and export a list

Click **Export JSON** in the toolbar of a list to download its items. Choose what goes in the file:

| Choice                        | Exported items                                                                |
| ----------------------------- | ----------------------------------------------------------------------------- |
| **All data**                  | Every item, on every page of the list                                         |
| **Filters of the page**       | The items matching the search and the filters. Shown when one of them is used |
| **Selection**                 | The rows you checked. Shown when at least one row is checked                  |
| **Limit the number of items** | At most the number you enter                                                  |

**Import JSON** reads a file exported from the same page. Check the number of items, then click **Import**. An item that already exists is updated, the others are added, and nothing is deleted. At the end, the dialogue lists the items that could not be imported.

| List                                | An item is updated when it has the same       | Required to import                   |
| ----------------------------------- | --------------------------------------------- | ------------------------------------ |
| Dictionaries, collections, variants | ID, or key, item and variant                  | Edit content, without a locale limit |
| Tags                                | Key                                           | Edit tags                            |
| Glossary                            | Term. The terms of the configuration are kept | Edit the glossary                    |
| Funnels                             | Name                                          | Edit analytics                       |
| Records of a table                  | ID                                            | Edit records                         |

Tables, assets, feature flags and experiments can be exported, not imported. The export of the assets lists their details, not the image files.

## Edit a dictionary

Click a dictionary in [the list](https://studio.intlayer.org/dictionary), or open `/dictionary/<dictionary-key>`. The page has these tabs:

- **Content**: the fields and their translations.
- **Details**: title, description, tags, location and type.
- **Metadata**: extra data such as a slug or a date.

Edit the fields, then click **Save changes**. Hover the button to review each change before saving. **Discard changes** goes back to the saved version.

Your site shows the new content at the next build, or right away with [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md).

## Translate content

- **One dictionary**: in the **Content** tab, filter on **Missing**, then type the translations or use the AI buttons to fill a row or a column. Review the AI values before saving.
- **Several dictionaries**: open [/translate](https://studio.intlayer.org/translate), edit, then click **Save all**.
- **Automatically**: turn on [auto-fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/projects.md#set-up-ai-and-auto-fill). The **Translation Status** button then appears in the top bar and shows running jobs.

AI translation uses the [AI credits](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/organization.md#follow-ai-credits-and-storage) of your organization, unless the project has its own AI key.

<StudioView page="translate" />

## Set the glossary

Open [/glossary](https://studio.intlayer.org/glossary) to choose how the AI translates your product names and key terms. The page is hidden from the sidebar until you check **Glossary** in **Visible sections**.

Click **Add a term**, then enter its translation in each language. Check **Do not translate** for a term to keep as it is, such as a brand name. **Meaning** helps the AI when a word has several meanings.

| Source            | Where to edit it                                                                                                                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio**        | On this page                                                                                                                                                                                             |
| **Configuration** | In [`ai.glossary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md#ai-configuration) of `intlayer.config.ts`, then run `npx intlayer config push`. Read only in Studio |

If both declare the same term, the configuration wins.

- **Admins** add, edit and delete terms.
- **Members** add and edit terms. A member limited to some locales has the rights of a reviewer on these.
- **Reviewers** edit the translations of their languages, except the source locale. They can also add a term for these languages.

> The terms added in Studio apply to the translations made by Intlayer: auto-fill, and `intlayer fill` with your Intlayer account. If you run `fill` with `@intlayer/ai` and your own key, only the glossary of your configuration applies.

A new term does not change the existing translations.

## Edit content on your site

Open [/editor](https://studio.intlayer.org/editor). Studio displays your application: long press a text, or `Ctrl`/`⌘` + click it, to edit its dictionary.

The page needs the application URL in the [project configuration](https://studio.intlayer.org/projects#configuration), and the `@intlayer/editor` package in your application. See the [setup guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md#install-the-editor-and-analytics-packages).

<StudioView page="editor" />

## Delete dictionaries

- **One**: open it and click **Delete dictionary**, then hold the button to confirm.
- **Several**: check them in [the list](https://studio.intlayer.org/dictionary), click **Delete**, then hold the button to confirm.

Deleting a dictionary in Studio does not delete the `.content` file in your code.

## Merge duplicates

If two dictionaries share the same key, a **Merge** button appears above [the list](https://studio.intlayer.org/dictionary). Choose which one to keep: its values win, and the other one is deleted.

## Organise with tags, collections and variants

| Page                                                  | Use it to                                                                                                                                                      |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Group dictionaries and give the AI instructions, such as a tone                                                                                                |
| [/collection](https://studio.intlayer.org/collection) | Manage lists of items sharing one key. See [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Manage several versions of the same content. See [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md) |

These pages can be hidden from the sidebar. See [Show a hidden section](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/navigation.md#show-a-hidden-section).

## Upload images

Open [/assets](https://studio.intlayer.org/assets), click **Upload image**, then **Copy URL** to use the image in your content.

Use the search bar to find an image by name, and **Display mode** to switch between a grid and a list.

### Show a different image per language

In a multilingual project, **Languages** opens after each upload. For an existing image, click the **Languages** icon on its card. Click **Add image** next to a language to set its image.

Click **See larger** on an image to browse its versions: the default image first, then each language, which you can replace or remove from there.

The URL you use in your content does not change. The image is picked in this order:

1. The `locale` search param: `https://…/image.png?locale=fr`
2. The `INTLAYER_LOCALE` cookie of the visitor
3. The default image

`fr-CA` uses the image of `fr` if it has none. If the URL was already in use before you added a language, caches can serve the previous image for up to an hour.

> A browser only sends the cookie to the domain it was set for. If your site and the Intlayer API are on different domains (always true with the hosted version), add `?locale=` to the URL.

## Frequently Asked Questions

<FAQ>

<Question title="Why is my dictionary not in the list?">

Check the project and the environment in the top bar, then the filters of the list. If the dictionary only exists in your code, push it first.

</Question>
<Question title="Why can I not edit or save a dictionary?">

Creating and editing dictionaries needs the **Admin** or **Member** role on the project. Reviewers can only edit translations, not the source locale, and a member limited to some locales only edits these. Some fields are also read-only because they come from your code.

</Question>
<Question title="Should I use a dictionary or a database table?">

Use dictionaries for the texts of your interface, and [tables](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_database.md#dictionary-or-table?) for your data, such as products or articles.

</Question>

</FAQ>

## Useful links

- [Where to find everything in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/navigation.md)
- [Intlayer Studio setup](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/feature_flags.md)

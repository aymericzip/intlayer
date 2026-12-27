---
createdAt: 2024-12-24
updatedAt: 2026-12-26
priority: 8
title: SEO and Internationalization
description: Discover how to optimize your multilingual website for search engines and improve your SEO.
keywords:
  - SEO
  - Intlayer
  - Internationalization
  - Blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - SEO-and-i18n
author: aymericzip
---

# SEO & I18n: The Ultimate Guide to Making Your Website Multilingual

A multilingual website reaches more people and can rank in more markets. This post covers the basics of international SEO and **i18n** (short for "internationalization"): the decisions to make, how to use `hreflang`, and how **Intlayer** helps on Next.js projects.

## 1. What Does It Mean to Make Your Website Multilingual?

A multilingual website offers its content in more than one language, for example English at `example.com/en/`, French at `example.com/fr/` and Spanish at `example.com/es/`. Search engines can then show each user the version that matches their preferences or location.

Done well, it is easier to use for people who do not read English, which helps engagement, conversion and SEO in each region.

## 2. Choosing the Right URL Structure

Each language (or region) needs its own URL. There are three common ways to structure them:

1. Country-Code Top-Level Domains (ccTLDs)
   - Example: `example.fr`, `example.de`
   - **Pros:** A strong signal to search engines about the targeted country (`.fr` = France).
   - **Cons:** Several domains cost more and are harder to manage.

2. **Subdomains**
   - **Example:** `fr.example.com`, `de.example.com`
   - **Pros:** Each language has its own subdomain, so adding or removing one is fairly easy.
   - **Cons:** Search engines sometimes treat subdomains as separate sites, which can dilute your main domain's authority.

3. **Subdirectories (Subfolders)**
   - **Example:** `example.com/fr/`, `example.com/de/`
   - **Pros:** Simple to manage, and all traffic goes to one domain.
   - **Cons:** A weaker local SEO signal than ccTLDs, though still very effective if done properly.

> **Tip:** For a global brand that wants to stay simple, subdirectories often work best. If you target one or two main countries and want to emphasize each, ccTLDs may be the better choice.

## 3. Mastering Language Targeting with Hreflang

### 3.1. What Is Hreflang?

With the same or very similar content in several languages, Google can get confused about which version to show. **Hreflang** is an HTML attribute that states which language (and region) a page targets, and where the alternatives are.

### 3.2. Why Is This Important?

1. It prevents **duplicate content** issues (search engines thinking you publish the same content several times).
2. **French users see the French version**, **Spanish users the Spanish one**, and so on.
3. It improves user experience, engagement and ranking.

### 3.3. How to Use Hreflang in the `<head>` Tag

In your HTML, add:

```html
<link rel="alternate" hreflang="en" href="https://example.com/en" />
<link rel="alternate" hreflang="fr" href="https://example.com/fr" />
<link rel="alternate" hreflang="es" href="https://example.com/es" />
<link rel="alternate" hreflang="x-default" href="https://example.com/en" />
```

- **`hreflang="en"`**: the English version of the page.
- **`hreflang="fr"`**: the French version.
- **`hreflang="es"`**: the Spanish version.
- **`hreflang="x-default"`**: the fallback URL when no other language matches the user's preferences.

> **Quick Note:** These URLs must point directly to the final page, with **no** redirects.

## 4. Making Content Truly “Local” (Not Just Translated)

### 4.1. Localization vs. Translation

- **Translation** converts text from one language to another.
- **Localization** adapts format, currency, measurements and cultural references to a local audience. For France, you would use `€` instead of `$`, and maybe mention local holidays or regional details.

### 4.2. Avoiding Duplicate Content

Even with good translations, search engines can flag pages with very similar structure as duplicate content. Hreflang tells them these are language variations.

## 5. Technical SEO Must-Haves

### 5.1. Language Declarations (`lang` and `dir`)

Declare the language on the HTML tag:

```html
<html lang="en"></html>
```

- **`lang="en"`** tells browsers and assistive technologies the language.

For right-to-left languages (like Arabic or Hebrew), add:

```html
<html dir="rtl" lang="ar"></html>
```

- **`dir="rtl"`** sets right-to-left text direction.

### 5.2. Canonical Tags

Canonical tags tell search engines which page is the primary version among near-duplicates. On a multilingual site, each page usually has a **self-referencing** canonical.

```html
<link rel="canonical" href="https://example.com/fr/produits" />
```

## 6. On-Page SEO in Multiple Languages

### 6.1. Title & Meta Descriptions

- **Translate and optimize** them for each language.
- Do **keyword research** per market: people search differently in English, French or Spanish.

### 6.2. Headers (H1, H2, H3)

Use each region's **local phrases** or **keywords** in headings. Running the English heading through Google Translate is not enough.

### 6.3. Images & Media

- Localize alt text, captions and filenames if needed.
- Use visuals that fit the target culture.

## 7. Language Switching & User Experience

### 7.1. Auto-Redirect or a Language Selector?

- **Auto-redirect** (based on IP or browser settings) is convenient but can send travelers or VPN users to the wrong version.
- **A language selector** is often more transparent: users can change language if the detected one is wrong.

Here's a simplified React Router + Intlayer example:

```tsx
import { useLocation, useNavigate } from "react-router-dom";
import {
  Locales,
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
} from "intlayer";
import { useLocale } from "react-intlayer";
import { type FC } from "react";

const LocaleSwitcher: FC = () => {
  const { pathname, search } = useLocation(); // Get the current URL path. Example: /fr/about?foo=bar
  const navigate = useNavigate();

  const { locale, availableLocales, setLocale } = useLocale({
    onLocaleChange: (locale) => {
      // Construct the URL with the updated locale
      // Example: /es/about?foo=bar
      const pathWithLocale = getLocalizedUrl(`${pathname}${search}`, locale);

      // Update the URL path
      navigate(pathWithLocale);
    },
  });

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <a
            href={getLocalizedUrl(location.pathname, localeItem)}
            hrefLang={localeItem}
            aria-current={locale === localeItem ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              setLocale(localeItem);
            }}
          >
            <span>
              {/* Locale - e.g. FR */}
              {localeItem}
            </span>
            <span>
              {/* Language in current Locale - e.g. Francés with current locale set to Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Language in its own Locale - e.g. Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Language in English - e.g. French */}
              {getLocaleName(localeItem, Locales.ENGLISH)}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
};
```

### 7.2. Storing Preferences

- Save the user's language choice in a **cookie** or **session**.
- Load it automatically on their next visit.

## 8. Building Local Backlinks

**Backlinks** (links from other sites to yours) still matter for SEO. On a multilingual site:

- Reach out to local news sites, blogs or forums. A `.fr` domain linking to your French subdirectory, for example, can boost French SEO.
- Monitor backlinks per language to see which regions need more PR or marketing.

## 9. Monitoring & Maintaining Your Multilingual Site

### 9.1. Google Analytics & Search Console

- Segment data by language directory (`/en/`, `/fr/`, `/es/`).
- Watch **crawl errors**, **duplicate content flags** and **indexing issues** per language.

### 9.2. Regular Content Updates

- Keep translations current. If you change a product description in English, update French, Spanish, etc.
- Outdated translations confuse customers and hurt trust.

## 10. Common Pitfalls to Avoid

1. **Machine-Translated Content**
   Automated translations without human review can be full of errors.

2. **Incorrect or Missing `hreflang` Tags**
   With incomplete tags or wrong codes, search engines can't work out your language versions.

3. **Language Switching Only via JavaScript**
   If Google can't crawl a unique URL per language, your pages may not show up in local results.

4. **Ignoring Cultural Nuances**
   A joke or phrase that works in one country can be offensive or meaningless in another.

## Audit your website with the Intlayer SEO Scanner

The [Intlayer SEO Scanner](https://intlayer.org/i18n-seo-scanner) checks multilingual websites for missing hreflang tags, broken links and other SEO issues across all localized pages.

## Wrapping Up

A multilingual site takes more than translated text: a clear URL structure, `hreflang` tags so search engines serve the right version, localized visuals, a language selector and consistent navigation.

On Next.js (especially App Router, 13+), **Intlayer** covers much of this: localized sitemaps, `hreflang` URLs, language detection and more, so you can spend your time on the content.

**Ready to go global?** Apply these SEO and i18n practices and see visitors from other regions find your site.

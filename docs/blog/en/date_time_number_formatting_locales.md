---
createdAt: 2026-09-02
updatedAt: 2026-12-26
priority: 8
title: "Formatting dates and numbers by locale with Intl"
description: "Do you need a formatting library? How Intl formats dates, numbers, currency and lists per locale, its caching cost, and a timezone bug that only hits production."
keywords:
  - format date by locale
  - Intl.DateTimeFormat
  - Intl.NumberFormat
  - toLocaleDateString
  - locale currency format
  - relative time format
slugs:
  - blog
  - date-time-number-formatting-locales
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Formatting dates and numbers by locale with Intl

<iframe title="All About i18n: The Complete Guide to Web Internationalization" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Translating strings is the visible half of i18n. Formatting is the half that generates bug reports: a German user sees `1,234.56` instead of `1.234,56`, a Japanese user reads `08/02/2026` as August, or a date renders differently on server and client and breaks hydration.

None of this needs a library. `Intl` is in every runtime you target.

## Table of Contents

<TOC/>

## Start by deleting your date helper

Almost every codebase has a `formatDate` written before anyone thought about locales, with a hardcoded order, separator, and usually English month names.

```ts
// The thing to delete.
const formatDate = (d: Date) =>
  `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
```

`Intl.DateTimeFormat` replaces it and is correct in every locale:

```ts
new Intl.DateTimeFormat("de-DE", { dateStyle: "long" }).format(date);
// "2. August 2026"
new Intl.DateTimeFormat("ja-JP", { dateStyle: "long" }).format(date);
// "2026年8月2日"
```

The same applies to numbers. `toFixed(2)` produces `1234.56` everywhere, which is wrong in most of Europe.

## What `Intl` covers

| API                       | Use it for                                              |
| :------------------------ | :------------------------------------------------------ |
| `Intl.DateTimeFormat`     | Dates and times, with `dateStyle` / `timeStyle` presets |
| `Intl.NumberFormat`       | Decimals, currency, percent, units, compact notation    |
| `Intl.RelativeTimeFormat` | "3 days ago", "in 2 hours"                              |
| `Intl.ListFormat`         | "a, b, and c" versus "a, b et c"                        |
| `Intl.PluralRules`        | Which plural category a number falls into               |
| `Intl.Collator`           | Sorting strings correctly per language                  |

People forget `Intl.Collator`. `array.sort()` on strings uses code point order, so accented characters sort after `z` and Swedish `ö` lands in the wrong place. Sort user-visible lists with a collator.

```ts
["zebra", "édouard", "apple"].sort(new Intl.Collator("fr").compare);
// ["apple", "édouard", "zebra"]
```

## Prefer presets to hand-built options

`dateStyle` and `timeStyle` let the locale decide order and separators. Setting `year`, `month` and `day` yourself gives control you usually should not want: the correct order differs by locale, and you override CLDR data with your own assumption.

```ts
// Locale decides the shape.
new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(d);

// You decided the shape, and you are wrong somewhere.
new Intl.DateTimeFormat(locale, {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(d);
```

Use explicit components only when the design requires a fixed shape, such as a narrow table column.

## Constructing formatters is expensive

Building an `Intl.NumberFormat` loads locale data and costs far more than the `format()` call that follows. In a render or a loop over a thousand rows, that cost is measurable.

```ts
// Rebuilds the formatter on every row.
rows.map((r) => new Intl.NumberFormat(locale).format(r.total));

// Build once, reuse.
const nf = new Intl.NumberFormat(locale);
rows.map((r) => nf.format(r.total));
```

`toLocaleDateString()` and `toLocaleString()` hide the same problem: each call constructs a formatter. Fine for one value, wrong for a list.

Cache by locale and options, which together define a formatter:

```ts
const cache = new Map<string, Intl.NumberFormat>();

const getNumberFormat = (
  locale: string,
  options: Intl.NumberFormatOptions = {}
) => {
  const key = `${locale}:${JSON.stringify(options)}`;
  let formatter = cache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options);
    cache.set(key, formatter);
  }
  return formatter;
};
```

## The timezone bug that only appears in production

This one costs entire afternoons. The server renders a date, the browser hydrates it, and React throws a hydration mismatch because the texts differ.

`Intl.DateTimeFormat` uses the ambient timezone when you do not name one. Your production server runs in UTC, your laptop does not. So the bug is invisible locally and only reproduces in production.

```ts
// Server in UTC and a browser in UTC+9 disagree. Hydration mismatch.
new Intl.DateTimeFormat(locale, { dateStyle: "short" }).format(d);

// Both agree.
new Intl.DateTimeFormat(locale, { dateStyle: "short", timeZone: "UTC" }).format(
  d
);
```

Three workable approaches:

- **Pin a timezone** on the server and pass it explicitly. Deterministic, but everyone sees UTC.
- **Render on the client only**, with a stable placeholder on the server. Correct per user, costs a flash.
- **Store the user's timezone** and pass it on both sides. Best result, most work.

Either way, pass `timeZone` explicitly for any date rendered on both server and client. A date with no timezone has two values.

## Currency needs a currency, not a locale

Locale and currency are independent. `fr-FR` does not mean euros: a French user can be reading a USD invoice.

```ts
new Intl.NumberFormat("fr-FR", { style: "currency", currency: "USD" }).format(
  1234.5
);
// "1 234,50 $US"
```

The locale controls separators, digit grouping and symbol placement. The currency comes from your data. Deriving one from the other is a bug that reaches accounting.

Also note `currencyDisplay`. When several currencies coexist in an interface, `"code"` tells US, Canadian and Australian dollars apart.

## Relative time reads better than absolute time

For anything recent, "2 hours ago" beats a timestamp, and `Intl.RelativeTimeFormat` localizes it.

```ts
new Intl.RelativeTimeFormat("es", { numeric: "auto" }).format(-1, "day");
// "ayer"
```

`numeric: "auto"` produces "yesterday" instead of "1 day ago". Without it, every language gets the numeric form, which reads like a machine.

## What Intlayer adds

Intlayer wraps these in cached helpers, so you do not maintain the map above, and applies the active locale by default instead of asking for it at every call site.

```ts
import {
  number,
  currency,
  date,
  relativeTime,
  units,
  compact,
  list,
} from "intlayer/format";

number(1234.5); // "1,234.5"
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
date(new Date(), "short");
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
units(5, { unit: "kilometer", unitDisplay: "long" }); // "5 kilometers"
compact(1200); // "1.2K"
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
```

`date()` also accepts presets (`"short"`, `"long"`, `"dateOnly"`, `"timeOnly"`, `"full"`), so common cases need no options object. React and Vue have equivalent hooks and composables, which read the active locale from context.

It is only a caching layer and a locale default over the platform API. The formatting is `Intl`, and everything here applies with or without it. Full signatures are in the [formatters documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/formatters.md).

- [formatters documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/formatters.md)

## Common mistakes

- **`toLocaleDateString()` with no locale.** Uses the runtime's locale, which on a server is whatever the container was configured with.
- **Formatting in a loop.** Constructing the formatter dominates the cost. Build it once.
- **No `timeZone` on isomorphic dates.** A hydration mismatch that never reproduces on your machine.
- **Deriving currency from locale.** `fr-FR` is not euros.
- **`sort()` on user-visible strings.** Use `Intl.Collator`.
- **Hardcoding month or day names.** CLDR already has them, in every language.
- **`numeric: "always"` for relative time.** "1 day ago" in languages that have a word for yesterday.

## Going further

- [Formatters and locale utilities: `number`, `currency`, `date`, `relativeTime`, `list`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/formatters.md)
- [Configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)
- [Benchmark reports across frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/index.md)
- [Drop-in react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/react-intl.md)
- [ICU message format: plurals, select and number skeletons](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/icu_message_format.md)
- [How to test translations, including formatter and plural coverage](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_testing_strategies.md)
- [What internationalization actually covers](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/what_is_internationalization.md)

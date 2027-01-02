//! Package specifiers and generated-file conventions shared by the transforms.

/// Subdirectory of the compiled dictionaries holding the companion modules that
/// re-export a dictionary with its `nest()` targets attached. Mirrors
/// `NESTED_DICTIONARIES_SUBDIR` in `@intlayer/engine`.
pub const NESTED_DICTIONARIES_SUBDIR: &str = "nested";

/// Packages whose named imports (`useIntlayer` / `getIntlayer`) are rewritten.
pub const PACKAGE_LIST: &[&str] = &[
    "intlayer",
    "@intlayer/core",
    "@intlayer/core/interpreter",
    "react-intlayer",
    "react-intlayer/client",
    "react-intlayer/server",
    "next-intlayer",
    "next-intlayer/client",
    "next-intlayer/server",
    "svelte-intlayer",
    "vue-intlayer",
    "angular-intlayer",
    "preact-intlayer",
    "solid-intlayer",
    "lit-intlayer",
    "vanilla-intlayer",
    "astro-intlayer",
    "remix-intlayer",
];

/// Subset of [`PACKAGE_LIST`] that exports a `useDictionaryDynamic` helper.
pub const PACKAGE_LIST_DYNAMIC: &[&str] = &[
    "react-intlayer",
    "react-intlayer/client",
    "react-intlayer/server",
    "next-intlayer",
    "next-intlayer/client",
    "next-intlayer/server",
    "preact-intlayer",
    "vue-intlayer",
    "solid-intlayer",
    "svelte-intlayer",
    "angular-intlayer",
    "lit-intlayer",
    "vanilla-intlayer",
];

/// Native intlayer callers whose first argument is a dictionary key.
pub const NATIVE_CALLER_NAMES: &[&str] = &["useIntlayer", "getIntlayer"];

/// Methods the runtime attaches to a content root, handing the content to their
/// callback and returning it: `content.onChange(cb)`. Mirrors
/// `CHAINABLE_RUNTIME_METHOD_NAMES` in `@intlayer/babel`.
pub const CHAINABLE_RUNTIME_METHOD_NAMES: &[&str] = &["onChange", "observe"];

/// Caller whose result is read synchronously or awaited: an awaited call
/// (`await getIntlayer(…)`) reads a single locale chunk.
pub const GET_INTLAYER: &str = "getIntlayer";

/// Helper an awaited [`GET_INTLAYER`] call resolves to, imported from the
/// caller's package next to its `getDictionary`.
pub const ASYNC_READ_HELPER: &str = "getDictionaryAsync";

/// Packages serving `useIntlayer` to React Server Components, the only
/// components that can be async.
pub const ASYNC_COMPONENT_PACKAGE_LIST: &[&str] = &[
    "react-intlayer/server",
    "next-intlayer",
    "next-intlayer/server",
];

/// Helper a `useIntlayer` call of an async Server Component resolves to: React
/// cannot resume an async component that suspends, so its content is awaited.
pub const ASYNC_COMPONENT_HELPER: &str = "awaitDictionary";

/// Helper a static `useIntlayer` call resolves to when its package import was
/// renamed to `useDictionaryDynamic` for the file's dynamic or fetch calls.
pub const STATIC_READ_HELPER: &str = "useDictionary";

/// Packages exporting the `use` that reads a promise during render.
pub const REACT_USE_PACKAGE_LIST: &[&str] = &["react", "preact/compat"];

/// Hook of [`REACT_USE_PACKAGE_LIST`] reading a promise during render.
pub const REACT_USE: &str = "use";

/// Promise methods resolving with what their callback returns.
pub const PROMISE_CALLBACK_METHOD_NAMES: &[&str] = &["then", "catch"];

/// `Promise` combinators awaiting each element of their array argument.
pub const PROMISE_COMBINATOR_NAMES: &[&str] = &["all", "allSettled", "any", "race"];

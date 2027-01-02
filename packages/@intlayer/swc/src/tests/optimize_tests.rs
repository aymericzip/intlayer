//! Call-site and import rewriting for the native `useIntlayer` / `getIntlayer`
//! callers.

use crate::{
    tests::support::{
        assert_transform, field_rename_map_for, get_config, leaf, TestFolder, CAST_DICTIONARY_KEYS,
    },
    PluginConfig,
};
use std::collections::BTreeMap;

#[test]
fn static_import() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85 from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_FsHhNfuhm85);
        "#,
    );
}

#[test]
fn dynamic_import() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";
        import { useDictionaryDynamic as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_FsHhNfuhm85_dyn, "locale-switcher");
        "#,
    );
}

#[test]
fn fetch_import() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("fetch"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85_fetch from "../.intlayer/fetch_dictionaries/locale-switcher.mjs";
        import { useDictionaryDynamic as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_FsHhNfuhm85_fetch, "locale-switcher");
        "#,
    );
}

#[test]
fn svelte_static_import() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.svelte".to_string(),
        },
        r#"
        import { useIntlayer } from "svelte-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85 from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "svelte-intlayer";
        const t = useIntlayer(_FsHhNfuhm85);
        "#,
    );
}

#[test]
fn svelte_dynamic_import() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.svelte".to_string(),
        },
        r#"
        import { useIntlayer } from "svelte-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";
        import { useDictionaryDynamic as useIntlayer } from "svelte-intlayer";
        const t = useIntlayer(_FsHhNfuhm85_dyn, "locale-switcher");
        "#,
    );
}

#[test]
fn vue_static_import() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.vue".to_string(),
        },
        r#"
        import { useIntlayer } from "vue-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85 from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "vue-intlayer";
        const t = useIntlayer(_FsHhNfuhm85);
        "#,
    );
}

#[test]
fn vue_dynamic_import() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.vue".to_string(),
        },
        r#"
        import { useIntlayer } from "vue-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";
        import { useDictionaryDynamic as useIntlayer } from "vue-intlayer";
        const t = useIntlayer(_FsHhNfuhm85_dyn, "locale-switcher");
        "#,
    );
}

#[test]
fn nesting_dictionary_uses_companion_module() {
    let mut cfg = get_config("static");
    cfg.nesting_dictionary_keys = vec!["dashboard".to_string()];

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("dashboard");
        "#,
        r#"
        import _CmH1DEyhuop from "../.intlayer/dictionaries/nested/dashboard.mjs";
        import { useDictionary as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_CmH1DEyhuop);
        "#,
    );
}

#[test]
fn dictionaries_entry_is_emptied() {
    let mut cfg = get_config("static");
    cfg.replace_dictionary_entry = Some(true);

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/.intlayer/dictionaries.mjs".to_string(),
        },
        r#"
        import about from "./dictionaries/about.json";
        export default { about };
        export const getDictionaries = () => ({ about });
        "#,
        r#"
        export default {};
        export const getDictionaries = () => ({});
        "#,
    );
}

#[test]
fn dictionaries_entry_keeps_only_registry_keys() {
    let mut cfg = get_config("static");
    cfg.registry_dictionary_keys = Some(vec!["home".to_string()]);

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/.intlayer/dictionaries.mjs".to_string(),
        },
        r#"
        import _home from "./dictionaries/home.json";
        import _about from "./dictionaries/about.json";
        const dictionaries = { "home": _home, "about": _about };
        const getDictionaries = () => dictionaries;
        export { getDictionaries };
        export default dictionaries;
        "#,
        r#"
        import _home from "./dictionaries/home.json";
        const dictionaries = { "home": _home };
        const getDictionaries = () => dictionaries;
        export { getDictionaries };
        export default dictionaries;
        "#,
    );
}

#[test]
fn unmerged_dictionaries_entry_is_left_untouched() {
    let mut cfg = get_config("static");
    cfg.replace_dictionary_entry = Some(true);

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/.intlayer/unmerged_dictionaries.mjs".to_string(),
        },
        r#"
        import about from "./unmerged_dictionary/about.json";
        export default { about };
        export const getUnmergedDictionaries = () => ({ about });
        "#,
        r#"
        import about from "./unmerged_dictionary/about.json";
        export default { about };
        export const getUnmergedDictionaries = () => ({ about });
        "#,
    );
}

#[test]
fn file_outside_files_list_is_skipped() {
    let mut cfg = get_config("static");
    cfg.files_list = vec!["/app/src/other.tsx".to_string()];

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
    );
}

#[test]
fn per_dictionary_mode_overrides_global_static_mode() {
    let mut cfg = get_config("static");
    cfg.dictionary_mode_map = Some(
        [("locale-switcher".to_string(), "dynamic".to_string())]
            .into_iter()
            .collect(),
    );

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";
        import { useDictionaryDynamic as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_FsHhNfuhm85_dyn, "locale-switcher");
        "#,
    );
}

#[test]
fn static_dictionary_reads_use_dictionary_next_to_a_dynamic_override() {
    // The dynamic override renames the import to `useDictionaryDynamic`, which
    // cannot read a bundled dictionary: the static call gets `useDictionary`.
    let mut cfg = get_config("static");
    cfg.dictionary_mode_map = Some(
        [("locale-switcher".to_string(), "dynamic".to_string())]
            .into_iter()
            .collect(),
    );

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        const u = useIntlayer("app");
        "#,
        r#"
        import _4JGV3to5myG from "../.intlayer/dictionaries/app.json" with { type: "json" };
        import _FsHhNfuhm85_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";
        import { useDictionary as _useDictionary } from "react-intlayer";
        import { useDictionaryDynamic as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_FsHhNfuhm85_dyn, "locale-switcher");
        const u = _useDictionary(_4JGV3to5myG);
        "#,
    );
}

#[test]
fn dictionary_key_holding_a_dot_is_not_split() {
    // Native callers look the dictionary up by the exact key string, so
    // `nav.links` is one dictionary — not the `links` field of `nav`.
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("nav.links");
        "#,
        r#"
        import _Dqs1XYu9UEF from "../.intlayer/dictionaries/nav.links.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_Dqs1XYu9UEF);
        "#,
    );
}

#[test]
fn package_without_dynamic_helper_stays_static_in_dynamic_mode() {
    // `intlayer` exports no `useDictionaryDynamic`, so its calls keep the
    // static helper even though the sibling `react-intlayer` import goes
    // dynamic. The two decisions are taken per package, never per file.
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        import { useIntlayer as useCoreIntlayer } from "intlayer";
        const t = useIntlayer("locale-switcher");
        const c = useCoreIntlayer("about");
        "#,
        r#"
        import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
        import _FsHhNfuhm85_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";
        import { useDictionaryDynamic as useIntlayer } from "react-intlayer";
        import { useDictionary as useCoreIntlayer } from "intlayer";
        const t = useIntlayer(_FsHhNfuhm85_dyn, "locale-switcher");
        const c = useCoreIntlayer(_5sczV2UpZbQ);
        "#,
    );
}

#[test]
fn package_without_dynamic_helper_ignores_a_dynamic_dictionary_override() {
    // The build maps every dictionary to the global mode, so a dynamic project
    // overrides each key to `dynamic`: a package whose `useDictionary` cannot
    // read a loader map must still import the bundled dictionary.
    let mut cfg = get_config("dynamic");
    cfg.dictionary_mode_map = Some(
        [("about".to_string(), "dynamic".to_string())]
            .into_iter()
            .collect(),
    );

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "intlayer";
        const c = useIntlayer("about");
        "#,
        r#"
        import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "intlayer";
        const c = useIntlayer(_5sczV2UpZbQ);
        "#,
    );
}

#[test]
fn import_declared_after_the_call_still_drives_the_helper_choice() {
    // The helper family is resolved by the pre-pass, so a call preceding its
    // own import declaration is rewritten exactly like one following it.
    let mut cfg = get_config("static");
    cfg.dictionary_mode_map = Some(
        [("locale-switcher".to_string(), "dynamic".to_string())]
            .into_iter()
            .collect(),
    );

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        export const t = useIntlayer("locale-switcher");
        import { useIntlayer } from "react-intlayer";
        "#,
        r#"
        import _FsHhNfuhm85_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";
        export const t = useIntlayer(_FsHhNfuhm85_dyn, "locale-switcher");
        import { useDictionaryDynamic as useIntlayer } from "react-intlayer";
        "#,
    );
}

#[test]
fn use_client_directive_stays_first() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        "use client";
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        "use client";
        import _FsHhNfuhm85 from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_FsHhNfuhm85);
        "#,
    );
}

#[test]
fn whole_directive_prologue_stays_first() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        "use strict";
        "use client";
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        "#,
        r#"
        "use strict";
        "use client";
        import _FsHhNfuhm85 from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "react-intlayer";
        const t = useIntlayer(_FsHhNfuhm85);
        "#,
    );
}

#[test]
fn awaited_get_intlayer_reads_the_fetch_loader_for_a_fetch_dictionary() {
    let mut cfg = get_config("static");
    cfg.dictionary_mode_map = Some(
        [("about".to_string(), "fetch".to_string())]
            .into_iter()
            .collect(),
    );

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async (locale) => await getIntlayer("about", locale);
        "#,
        r#"
        import _5sczV2UpZbQ_fetch from "../.intlayer/fetch_dictionaries/about.mjs";
        import { getDictionaryAsync as _getDictionaryAsync } from "intlayer";
        import { getDictionary as getIntlayer } from "intlayer";
        export const load = async (locale) => await _getDictionaryAsync(_5sczV2UpZbQ_fetch, "about", locale);
        "#,
    );
}

#[test]
fn awaited_get_intlayer_reads_the_per_locale_loader_in_dynamic_mode() {
    // `await getIntlayer(…)` loads one locale chunk, while the `getIntlayer`
    // import keeps serving the synchronous calls.
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { getIntlayer } from "intlayer";
        const c = getIntlayer("locale-switcher");
        export const load = async (locale) => await getIntlayer("about", locale);
        "#,
        r#"
        import _FsHhNfuhm85 from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };
        import _5sczV2UpZbQ_dyn from "../.intlayer/dynamic_dictionaries/about.mjs";
        import { getDictionaryAsync as _getDictionaryAsync } from "intlayer";
        import { getDictionary as getIntlayer } from "intlayer";
        const c = getIntlayer(_FsHhNfuhm85);
        export const load = async (locale) => await _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about", locale);
        "#,
    );
}

#[test]
fn awaited_get_intlayer_passes_the_bundled_dictionary_in_static_mode() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { getIntlayer } from "react-intlayer";
        export const load = async (locale) => await (getIntlayer("about", locale));
        "#,
        r#"
        import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
        import { getDictionaryAsync as _getDictionaryAsync } from "react-intlayer";
        import { getDictionary as getIntlayer } from "react-intlayer";
        export const load = async (locale) => await _getDictionaryAsync(_5sczV2UpZbQ, "about", locale);
        "#,
    );
}

#[test]
fn get_intlayer_consumed_by_then_or_promise_all_is_an_async_read() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { getIntlayer } from "intlayer";
        export const load = () => Promise.all([getIntlayer("about"), getIntlayer("locale-switcher")]);
        export const title = () => getIntlayer("about").then((content) => content.title);
        "#,
        r#"
        import _FsHhNfuhm85_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";
        import _5sczV2UpZbQ_dyn from "../.intlayer/dynamic_dictionaries/about.mjs";
        import { getDictionaryAsync as _getDictionaryAsync } from "intlayer";
        import { getDictionary as getIntlayer } from "intlayer";
        export const load = () => Promise.all([_getDictionaryAsync(_5sczV2UpZbQ_dyn, "about"), _getDictionaryAsync(_FsHhNfuhm85_dyn, "locale-switcher")]);
        export const title = () => _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about").then((content) => content.title);
        "#,
    );
}

#[test]
fn get_intlayer_nested_in_a_promise_consumer_is_an_async_read() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import React, { use as usePromise } from "react";
        import { getIntlayer } from "react-intlayer";
        const Named = () => usePromise(getIntlayer("about"));
        const Namespace = () => React.use(getIntlayer("about"));
        const load = async () => getIntlayer("about");
        async function loadBlock(locale) { if (locale) { return getIntlayer("about", locale); } }
        ready.then(() => { return getIntlayer("about"); }).catch(function () { return getIntlayer("about"); });
        ready?.then(() => getIntlayer("about"));
        "#,
        r#"
        import _5sczV2UpZbQ_dyn from "../.intlayer/dynamic_dictionaries/about.mjs";
        import { getDictionaryAsync as _getDictionaryAsync } from "react-intlayer";
        import React, { use as usePromise } from "react";
        import { getDictionary as getIntlayer } from "react-intlayer";
        const Named = () => usePromise(_getDictionaryAsync(_5sczV2UpZbQ_dyn, "about"));
        const Namespace = () => React.use(_getDictionaryAsync(_5sczV2UpZbQ_dyn, "about"));
        const load = async () => _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about");
        async function loadBlock(locale) { if (locale) { return _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about", locale); } }
        ready.then(() => { return _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about"); }).catch(function () { return _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about"); });
        ready?.then(() => _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about"));
        "#,
    );
}

#[test]
fn get_intlayer_nested_in_any_other_function_is_a_synchronous_read() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { use } from "./use";
        import { getIntlayer, useIntlayer } from "react-intlayer";
        format(getIntlayer("about"));
        use(getIntlayer("about"));
        const load = async () => items.map(() => { return getIntlayer("about"); });
        const Component = () => format(useIntlayer("about"));
        "#,
        r#"
        import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
        import { use } from "./use";
        import { getDictionary as getIntlayer, useDictionary as useIntlayer } from "react-intlayer";
        format(getIntlayer(_5sczV2UpZbQ));
        use(getIntlayer(_5sczV2UpZbQ));
        const load = async () => items.map(() => { return getIntlayer(_5sczV2UpZbQ); });
        const Component = () => format(useIntlayer(_5sczV2UpZbQ));
        "#,
    );
}

#[test]
fn awaited_use_intlayer_is_not_an_async_read() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const t = await useIntlayer("locale-switcher");
        "#,
        r#"
        import _FsHhNfuhm85 from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "react-intlayer";
        const t = await useIntlayer(_FsHhNfuhm85);
        "#,
    );
}

#[test]
fn use_intlayer_in_an_async_server_component_is_awaited() {
    // React cannot resume an async component that suspends.
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "next-intlayer";
        const Page = async ({ params }) => {
            const { locale } = await params;
            const title = useIntlayer("about", locale).title;
            return title;
        };
        const Panel = () => useIntlayer("about");
        "#,
        r#"
        import _5sczV2UpZbQ_dyn from "../.intlayer/dynamic_dictionaries/about.mjs";
        import { awaitDictionary as _awaitDictionary } from "next-intlayer";
        import { useDictionaryDynamic as useIntlayer } from "next-intlayer";
        const Page = async ({ params }) => {
            const { locale } = await params;
            const title = (await _awaitDictionary(_5sczV2UpZbQ_dyn, "about", locale)).title;
            return title;
        };
        const Panel = () => useIntlayer(_5sczV2UpZbQ_dyn, "about");
        "#,
    );
}

#[test]
fn use_intlayer_in_an_async_server_component_is_awaited_in_static_mode() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "next-intlayer/server";
        const Page = async () => useIntlayer("about");
        "#,
        r#"
        import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
        import { awaitDictionary as _awaitDictionary } from "next-intlayer/server";
        import { useDictionary as useIntlayer } from "next-intlayer/server";
        const Page = async () => await _awaitDictionary(_5sczV2UpZbQ, "about");
        "#,
    );
}

#[test]
fn use_intlayer_outside_an_async_server_component_body_is_not_awaited() {
    // Nested callbacks, parameter defaults and class members cannot await, and
    // the components of the other packages are never async.
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "next-intlayer";
        import { useIntlayer as useVueIntlayer } from "vue-intlayer";
        const Page = async (content = useIntlayer("about")) => {
            const Nested = () => useIntlayer("about");
            class Reader { content = useIntlayer("about"); }
            useVueIntlayer("about");
        };
        "#,
        r#"
        import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "next-intlayer";
        import { useDictionary as useVueIntlayer } from "vue-intlayer";
        const Page = async (content = useIntlayer(_5sczV2UpZbQ)) => {
            const Nested = () => useIntlayer(_5sczV2UpZbQ);
            class Reader { content = useIntlayer(_5sczV2UpZbQ); }
            useVueIntlayer(_5sczV2UpZbQ);
        };
        "#,
    );
}

#[test]
fn use_intlayer_in_an_object_accessor_of_an_async_component_is_not_awaited() {
    // A getter is not async: an `await` there would be a syntax error.
    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "next-intlayer";
        const Page = async () => ({
            get content() { return useIntlayer("about"); },
            set content(value) { useIntlayer("about"); },
            title: useIntlayer("about"),
        });
        "#,
        r#"
        import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
        import { awaitDictionary as _awaitDictionary } from "next-intlayer";
        import { useDictionary as useIntlayer } from "next-intlayer";
        const Page = async () => ({
            get content() { return useIntlayer(_5sczV2UpZbQ); },
            set content(value) { useIntlayer(_5sczV2UpZbQ); },
            title: await _awaitDictionary(_5sczV2UpZbQ, "about"),
        });
        "#,
    );
}

#[test]
fn get_intlayer_consumed_by_an_optional_then_is_an_async_read() {
    assert_transform(
        |_| TestFolder {
            cfg: get_config("dynamic"),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { getIntlayer } from "intlayer";
        getIntlayer("about")?.then(render);
        getIntlayer("about").then?.(render);
        await (<any>getIntlayer("about"));
        "#,
        r#"
        import _5sczV2UpZbQ_dyn from "../.intlayer/dynamic_dictionaries/about.mjs";
        import { getDictionaryAsync as _getDictionaryAsync } from "intlayer";
        import { getDictionary as getIntlayer } from "intlayer";
        _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about")?.then(render);
        _getDictionaryAsync(_5sczV2UpZbQ_dyn, "about").then?.(render);
        await <any>_getDictionaryAsync(_5sczV2UpZbQ_dyn, "about");
        "#,
    );
}

/// Mirrors `readStaticString` of `@intlayer/babel`: the usage analyser counts
/// these reads, so the dictionary JSON is renamed for them.
#[test]
fn every_cast_of_the_dictionary_key_is_resolved() {
    for key in CAST_DICTIONARY_KEYS {
        assert_transform(
            |_| TestFolder {
                cfg: PluginConfig {
                    field_rename_map: field_rename_map_for("about", vec![("title", leaf("a"))]),
                    ..get_config("static")
                },
                filename: "/app/src/page.tsx".to_string(),
            },
            &format!(
                r#"
                import {{ getIntlayer }} from "intlayer";
                export const title = getIntlayer({key}).title;
                "#
            ),
            r#"
            import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
            import { getDictionary as getIntlayer } from "intlayer";
            export const title = getIntlayer(_5sczV2UpZbQ).a;
            "#,
        );
    }
}

#[test]
fn namespace_and_foreign_imports_are_left_untouched() {
    let input = r#"
        import * as intlayer from "react-intlayer";
        import { useIntlayer } from "./content";
        import { useLocale } from "react-intlayer";
        const a = intlayer.useIntlayer("about");
        const b = useIntlayer("about");
        "#;

    assert_transform(
        |_| TestFolder {
            cfg: get_config("static"),
            filename: "/app/src/page.tsx".to_string(),
        },
        input,
        input,
    );
}

#[test]
fn dictionaries_of_dynamic_and_fetch_modes_share_the_dynamic_helper() {
    let mut cfg = get_config("static");
    cfg.dictionary_mode_map = Some(BTreeMap::from([
        ("about".to_string(), "dynamic".to_string()),
        ("home".to_string(), "fetch".to_string()),
    ]));

    assert_transform(
        |_| TestFolder {
            cfg,
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const a = useIntlayer("about");
        const b = useIntlayer("home");
        "#,
        r#"
        import _9Wz1N8dLIVz_fetch from "../.intlayer/fetch_dictionaries/home.mjs";
        import _5sczV2UpZbQ_dyn from "../.intlayer/dynamic_dictionaries/about.mjs";
        import { useDictionaryDynamic as useIntlayer } from "react-intlayer";
        const a = useIntlayer(_5sczV2UpZbQ_dyn, "about");
        const b = useIntlayer(_9Wz1N8dLIVz_fetch, "home");
        "#,
    );
}

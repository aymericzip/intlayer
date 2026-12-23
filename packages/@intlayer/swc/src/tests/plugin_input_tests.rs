//! Per-file reading of the plugin options.

use crate::{plugin_input::read_plugin_config, tests::support::parse_program, PluginConfig};

/// Options of a project holding two minified dictionaries.
const RAW_CONFIG: &str = r#"{
    "dictionariesDir": "/app/.intlayer/dictionaries",
    "dictionariesEntryPath": "/app/.intlayer/dictionaries.mjs",
    "dynamicDictionariesDir": "/app/.intlayer/dynamic_dictionaries",
    "fetchDictionariesDir": "/app/.intlayer/fetch_dictionaries",
    "importMode": "static",
    "replaceDictionaryEntry": true,
    "extraCallers": [{
        "callerName": "useTranslation",
        "importSources": ["react-i18next"],
        "namespaceArgIndex": 0,
        "staticReplacement": "useDictionary",
        "dynamicReplacement": "useDictionaryDynamic"
    }],
    "fieldRenameMap": {
        "about": { "title": { "shortName": "a", "children": { "é}\"": { "shortName": "a" } } } },
        "home": { "title": { "shortName": "a", "children": {} } }
    },
    "logLevel": "off"
}"#;

/// Options read for `source`, compiled as `filename`.
fn read_config(raw_config: &str, source: &str, filename: &str) -> Option<PluginConfig> {
    let program = parse_program(source);
    read_plugin_config(raw_config, &program, filename)
}

#[test]
fn file_without_any_caller_import_is_skipped() {
    let sources = [
        "",
        r#"import { useState } from "react"; useState("about");"#,
        r#"import * as intlayer from "intlayer"; intlayer.getIntlayer("about");"#,
        r#"import { useTranslation } from "./hooks"; useTranslation("about");"#,
    ];

    for source in sources {
        assert!(read_config(RAW_CONFIG, source, "/app/src/page.tsx").is_none());
    }
}

#[test]
fn dictionaries_entry_is_never_skipped() {
    for filename in [
        "/app/.intlayer/dictionaries.mjs",
        "\\app\\.intlayer\\dictionaries.mjs",
        ".intlayer/dictionaries.mjs",
    ] {
        let config = read_config(RAW_CONFIG, "export default {};", filename);
        assert_eq!(config.unwrap().replace_dictionary_entry, Some(true));
    }
}

#[test]
fn only_the_rename_tables_of_the_named_dictionaries_are_read() {
    let config = read_config(
        RAW_CONFIG,
        r#"import { useIntlayer } from "./reexport"; useIntlayer("about" as const);"#,
        "/app/src/page.tsx",
    )
    .unwrap();

    assert_eq!(
        config.field_rename_map.keys().collect::<Vec<_>>(),
        ["about"]
    );
    assert_eq!(
        config.field_rename_map["about"]["title"].children["é}\""].short_name,
        "a"
    );
    // The options written after the tables are still read.
    assert_eq!(config.log_level.as_deref(), Some("off"));
}

#[test]
fn file_importing_a_compat_caller_only_reads_no_rename_table() {
    let config = read_config(
        RAW_CONFIG,
        r#"import { useTranslation } from "react-i18next"; useTranslation("about");"#,
        "/app/src/page.tsx",
    )
    .unwrap();

    assert_eq!(config.extra_callers.len(), 1);
    assert!(config.field_rename_map.is_empty());
}

#[test]
fn skipped_file_is_still_reported_when_logs_are_on() {
    let raw_config = RAW_CONFIG.replace(r#""off""#, r#""debug""#);

    assert!(read_config(&raw_config, "", "/app/src/page.tsx").is_some());
}

#[test]
fn malformed_or_incomplete_options_leave_the_file_as_is() {
    let source = r#"import { useIntlayer } from "intlayer"; useIntlayer("about");"#;

    for raw_config in ["", "{}", "null", &RAW_CONFIG[..400]] {
        assert!(read_config(raw_config, source, "/app/src/page.tsx").is_none());
    }
}

#[test]
fn rename_tables_are_optional() {
    let raw_config = r#"{
        "dictionariesDir": "/d", "dictionariesEntryPath": "/e.mjs",
        "dynamicDictionariesDir": "/y", "fetchDictionariesDir": "/f"
    }"#;
    let source = r#"import { useIntlayer } from "intlayer"; useIntlayer("about");"#;
    let config = read_config(raw_config, source, "/app/src/page.tsx").unwrap();

    assert!(config.field_rename_map.is_empty());
}

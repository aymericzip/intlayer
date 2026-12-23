//! Reads the JSON options the SWC host hands over with every file.
//!
//! The options describe the whole project (allowlist, import modes, rename
//! tables of every dictionary) and are parsed again for each compiled file, so
//! only the parts the file needs are deserialised: almost none for a file
//! importing no caller, and the rename tables of the dictionaries it names for
//! the others.

#[allow(unused_imports)] // only the `next-15.2` build resolves to it
use crate::ast::LossyText as _;
use crate::{
    ast::{imported_specifier_name, read_static_string},
    config::{ExtraCallerConfig, FieldRenameMap, LogLevel, PluginConfig},
    packages::NATIVE_CALLER_NAMES,
    paths::{is_same_file, normalize_path},
};
use serde::{
    de::{
        value::MapAccessDeserializer, DeserializeSeed, Deserializer, IgnoredAny, IntoDeserializer,
        MapAccess, Visitor,
    },
    Deserialize,
};
use std::{
    collections::{BTreeMap, HashSet},
    fmt,
};
use swc_core::ecma::{
    ast::*,
    visit::{Visit, VisitWith},
};

/// Wire name of the rename tables, by far the largest option.
const FIELD_RENAME_MAP_OPTION: &str = "fieldRenameMap";

/// The options deciding whether a file without native caller is transformed.
#[derive(Deserialize)]
struct PluginInputHead {
    #[serde(rename = "dictionariesEntryPath")]
    dictionaries_entry_path: String,
    #[serde(rename = "extraCallers", default)]
    extra_callers: Vec<ExtraCallerConfig>,
    #[serde(rename = "logLevel", default)]
    log_level: Option<String>,
}

/// Reads the options object, keeping the rename tables of `dictionary_keys`
/// alone.
struct PluginConfigVisitor<'a> {
    dictionary_keys: &'a HashSet<String>,
}

impl<'de> Visitor<'de> for PluginConfigVisitor<'_> {
    type Value = PluginConfig;

    fn expecting(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("the plugin options")
    }

    fn visit_map<A: MapAccess<'de>>(self, map: A) -> Result<Self::Value, A::Error> {
        let mut field_rename_map = BTreeMap::new();

        let config = PluginConfig::deserialize(MapAccessDeserializer::new(OptionsAccess {
            map,
            dictionary_keys: self.dictionary_keys,
            field_rename_map: &mut field_rename_map,
        }))?;

        Ok(PluginConfig {
            field_rename_map,
            ..config
        })
    }
}

/// The entries of the options object, minus the rename tables: these are read
/// on the way into `field_rename_map`.
struct OptionsAccess<'a, A> {
    map: A,
    dictionary_keys: &'a HashSet<String>,
    field_rename_map: &'a mut BTreeMap<String, FieldRenameMap>,
}

impl<'de, A: MapAccess<'de>> MapAccess<'de> for OptionsAccess<'_, A> {
    type Error = A::Error;

    fn next_key_seed<K: DeserializeSeed<'de>>(
        &mut self,
        seed: K,
    ) -> Result<Option<K::Value>, A::Error> {
        while let Some(option_name) = self.map.next_key::<&str>()? {
            if option_name != FIELD_RENAME_MAP_OPTION {
                return seed.deserialize(option_name.into_deserializer()).map(Some);
            }

            *self.field_rename_map = self.map.next_value_seed(FieldRenameMapSeed {
                dictionary_keys: self.dictionary_keys,
            })?;
        }

        Ok(None)
    }

    fn next_value_seed<V: DeserializeSeed<'de>>(&mut self, seed: V) -> Result<V::Value, A::Error> {
        self.map.next_value_seed(seed)
    }
}

/// Reads the rename tables of `dictionary_keys`, skipping the others.
struct FieldRenameMapSeed<'a> {
    dictionary_keys: &'a HashSet<String>,
}

impl<'de> DeserializeSeed<'de> for FieldRenameMapSeed<'_> {
    type Value = BTreeMap<String, FieldRenameMap>;

    fn deserialize<D: Deserializer<'de>>(self, deserializer: D) -> Result<Self::Value, D::Error> {
        deserializer.deserialize_map(self)
    }
}

impl<'de> Visitor<'de> for FieldRenameMapSeed<'_> {
    type Value = BTreeMap<String, FieldRenameMap>;

    fn expecting(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("the field rename tables")
    }

    fn visit_map<A: MapAccess<'de>>(self, mut map: A) -> Result<Self::Value, A::Error> {
        let mut field_rename_map = BTreeMap::new();

        while let Some(dictionary_key) = map.next_key::<String>()? {
            if self.dictionary_keys.contains(&dictionary_key) {
                field_rename_map.insert(dictionary_key, map.next_value()?);
            } else {
                map.next_value::<IgnoredAny>()?;
            }
        }

        Ok(field_rename_map)
    }
}

/// Whether `program` imports, by name, a caller `is_caller` recognises from
/// its package and exported name.
fn imports_caller(program: &Program, is_caller: impl Fn(&str, &str) -> bool) -> bool {
    let Program::Module(module) = program else {
        return false;
    };

    module.body.iter().any(|item| {
        let ModuleItem::ModuleDecl(ModuleDecl::Import(import)) = item else {
            return false;
        };
        let package_specifier = &*import.src.value.to_string_lossy();

        import.specifiers.iter().any(|specifier| {
            matches!(specifier, ImportSpecifier::Named(named)
                if is_caller(package_specifier, &imported_specifier_name(named)))
        })
    })
}

/// Collects the static first argument of every call: a superset of the
/// dictionary keys the file reads.
#[derive(Default)]
struct DictionaryKeyCollector {
    dictionary_keys: HashSet<String>,
}

impl Visit for DictionaryKeyCollector {
    fn visit_call_expr(&mut self, call: &CallExpr) {
        call.visit_children_with(self);

        if let Some(argument) = call.args.first() {
            self.dictionary_keys
                .extend(read_static_string(&argument.expr));
        }
    }
}

/// Whether a file importing no native caller can be left as is: it imports no
/// compat caller either, and is not the dictionaries entry. Skipped files are
/// still processed when logs are on, to be reported.
fn is_skipped(head: &PluginInputHead, program: &Program, filename_raw: &str) -> bool {
    LogLevel::from_option(head.log_level.as_deref()) == LogLevel::Off
        && !is_same_file(
            &normalize_path(filename_raw),
            &normalize_path(&head.dictionaries_entry_path),
        )
        && !imports_caller(program, |package_specifier, imported_name| {
            head.extra_callers.iter().any(|extra_caller| {
                extra_caller.caller_name == imported_name
                    && extra_caller.is_exported_by(package_specifier)
            })
        })
}

/// Parses the plugin options for one file.
///
/// Returns `None` when the file must be left as is: the options are malformed,
/// or the file is skipped.
pub fn read_plugin_config(
    raw_config: &str,
    program: &Program,
    filename_raw: &str,
) -> Option<PluginConfig> {
    // The package is not checked, since field renaming follows the native
    // callers a project re-exports.
    let imports_native_caller = imports_caller(program, |_, imported_name| {
        NATIVE_CALLER_NAMES.contains(&imported_name)
    });

    let mut collector = DictionaryKeyCollector::default();
    if imports_native_caller {
        program.visit_with(&mut collector);
    } else {
        let head: PluginInputHead = serde_json::from_str(raw_config).ok()?;
        if is_skipped(&head, program, filename_raw) {
            return None;
        }
    }

    serde_json::Deserializer::from_str(raw_config)
        .deserialize_map(PluginConfigVisitor {
            dictionary_keys: &collector.dictionary_keys,
        })
        .ok()
}

//! The dictionary imports one file needs, accumulated while its call sites are
//! rewritten and injected in one pass at the end.
//!
//! Both the native and the extra-caller rewrites allocate through this registry,
//! so a dictionary read through `useIntlayer("about")` and through
//! `useTranslation("about")` in the same file shares a single import.

use crate::{
    ast::{make_hashed_ident, make_ident},
    packages::{ASYNC_COMPONENT_HELPER, ASYNC_READ_HELPER, STATIC_READ_HELPER},
};
use std::collections::BTreeMap;
use swc_core::ecma::ast::Ident;

/// Per-call import mode. Dynamic and fetch resolve to the same helper but to
/// different generated loader directories.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ImportKind {
    Static,
    Dynamic,
    Fetch,
}

impl ImportKind {
    /// Parses the wire value of `importMode` / `dictionaryModeMap`.
    /// Unrecognised values are treated as `"static"` so a typo never silently
    /// promotes a dictionary to a dynamic loader.
    pub fn from_option(raw: Option<&str>) -> Option<Self> {
        match raw {
            Some("dynamic") => Some(ImportKind::Dynamic),
            Some("fetch") => Some(ImportKind::Fetch),
            Some(_) => Some(ImportKind::Static),
            None => None,
        }
    }

    /// Import mode `dictionary_mode_map` sets for `dictionary_key`, if any.
    pub fn override_for(
        dictionary_mode_map: &BTreeMap<String, String>,
        dictionary_key: &str,
    ) -> Option<Self> {
        Self::from_option(dictionary_mode_map.get(dictionary_key).map(String::as_str))
    }

    /// Suffix appended to the generated import identifier, which also tells the
    /// import-injection step which directory the loader lives in.
    fn ident_suffix(self) -> &'static str {
        match self {
            ImportKind::Static => "",
            ImportKind::Dynamic => "_dyn",
            ImportKind::Fetch => "_fetch",
        }
    }

    /// Whether the call site receives a loader plus its dictionary key rather
    /// than a plain dictionary object.
    pub fn is_dynamic_helper(self) -> bool {
        !matches!(self, ImportKind::Static)
    }
}

/// Dictionary imports the transform decided to inject, in insertion order.
#[derive(Default)]
pub struct InjectedImports {
    /// Dictionary key → identifier of the static JSON (or nested companion) import.
    pub static_imports: BTreeMap<String, Ident>,
    /// Dictionary key → identifier of the dynamic / fetch loader import.
    pub dynamic_imports: BTreeMap<String, Ident>,
    /// Package → local identifier of the `getDictionaryAsync` import serving
    /// that package's awaited `getIntlayer` calls.
    pub async_read_helpers: BTreeMap<String, Ident>,
    /// Package → local identifier of the `awaitDictionary` import serving that
    /// package's `useIntlayer` calls written in async Server Components.
    pub async_component_helpers: BTreeMap<String, Ident>,
    /// Package → local identifier of the `useDictionary` import serving the
    /// static `useIntlayer` calls of a file whose import was renamed to
    /// `useDictionaryDynamic`.
    pub static_read_helpers: BTreeMap<String, Ident>,
}

impl InjectedImports {
    /// Returns the identifier for `key` in the map matching `import_kind`,
    /// creating and registering it on first use. Dynamic and fetch identifiers
    /// share one map because they resolve to the same import slot,
    /// distinguished only by their `_dyn` / `_fetch` suffix.
    pub fn ident_for(&mut self, key: &str, import_kind: ImportKind) -> Ident {
        let map = match import_kind {
            ImportKind::Static => &mut self.static_imports,
            ImportKind::Dynamic | ImportKind::Fetch => &mut self.dynamic_imports,
        };

        if let Some(ident) = map.get(key) {
            return ident.clone();
        }

        let ident = make_hashed_ident(key, import_kind.ident_suffix());
        map.insert(key.to_string(), ident.clone());
        ident
    }

    /// Returns the local identifier of `package`'s `getDictionaryAsync`
    /// import, registering it on first use.
    pub fn async_read_helper_for(&mut self, package: &str) -> Ident {
        package_helper_ident(&mut self.async_read_helpers, ASYNC_READ_HELPER, package)
    }

    /// Returns the local identifier of `package`'s `awaitDictionary` import,
    /// registering it on first use.
    pub fn async_component_helper_for(&mut self, package: &str) -> Ident {
        package_helper_ident(
            &mut self.async_component_helpers,
            ASYNC_COMPONENT_HELPER,
            package,
        )
    }

    /// Returns the local identifier of `package`'s `useDictionary` import,
    /// registering it on first use.
    pub fn static_read_helper_for(&mut self, package: &str) -> Ident {
        package_helper_ident(&mut self.static_read_helpers, STATIC_READ_HELPER, package)
    }
}

/// Returns the identifier of `package` in `helpers`, registering it on first
/// use: `_<helper>`, then `_<helper>2`… in the order packages are met, like
/// Babel's generated identifiers.
fn package_helper_ident(
    helpers: &mut BTreeMap<String, Ident>,
    helper_name: &str,
    package: &str,
) -> Ident {
    if let Some(ident) = helpers.get(package) {
        return ident.clone();
    }

    let index = helpers.len();
    let ident = make_ident(&if index == 0 {
        format!("_{helper_name}")
    } else {
        format!("_{helper_name}{}", index + 1)
    });

    helpers.insert(package.to_string(), ident.clone());
    ident
}

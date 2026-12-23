//! Replacement of the generated dictionaries entry module.

use crate::ast::{make_ident, read_prop_name};
use std::collections::HashSet;
#[cfg(not(swc_ast_without_ctxt))]
use swc_core::common::SyntaxContext;
use swc_core::{common::DUMMY_SP, ecma::ast::*};

/// Name of the named export the entry module exposes alongside its default one.
const GET_DICTIONARIES_EXPORT_NAME: &str = "getDictionaries";

/// Builds the empty stand-in for the generated dictionaries entry module:
///
/// ```js
/// export default {};
/// export const getDictionaries = () => ({});
/// ```
///
/// Every `useIntlayer('key')` call has already been rewritten to read from a
/// direct import, so the global registry the entry module used to hold is dead
/// weight — emptying it lets the bundler drop every dictionary that is not
/// actually referenced.
pub fn build_empty_dictionaries_entry() -> Program {
    let empty_object = || {
        Box::new(Expr::Object(ObjectLit {
            span: DUMMY_SP,
            props: Vec::new(),
        }))
    };

    let default_export = ModuleItem::ModuleDecl(ModuleDecl::ExportDefaultExpr(ExportDefaultExpr {
        span: DUMMY_SP,
        expr: empty_object(),
    }));

    let named_export = ModuleItem::ModuleDecl(ModuleDecl::ExportDecl(ExportDecl {
        span: DUMMY_SP,
        decl: Decl::Var(Box::new(VarDecl {
            span: DUMMY_SP,
            #[cfg(not(swc_ast_without_ctxt))]
            ctxt: SyntaxContext::empty(),
            kind: VarDeclKind::Const,
            declare: false,
            decls: vec![VarDeclarator {
                span: DUMMY_SP,
                name: Pat::Ident(BindingIdent {
                    id: make_ident(GET_DICTIONARIES_EXPORT_NAME),
                    type_ann: None,
                }),
                init: Some(Box::new(Expr::Arrow(ArrowExpr {
                    span: DUMMY_SP,
                    #[cfg(not(swc_ast_without_ctxt))]
                    ctxt: SyntaxContext::empty(),
                    params: vec![],
                    is_async: false,
                    is_generator: false,
                    type_params: None,
                    return_type: None,
                    // The legacy build (`swc_core` 54) predates `ArrowFunctionBody`, so
                    // the deprecated alias is the one spelling both toolchains accept.
                    #[allow(deprecated)]
                    body: Box::new(BlockStmtOrExpr::Expr(empty_object())),
                }))),
                definite: false,
            }],
        })),
    }));

    Program::Module(Module {
        span: DUMMY_SP,
        body: vec![default_export, named_export],
        shebang: None,
    })
}

/// Keeps only `dictionary_keys` in the generated dictionaries entry module:
///
/// ```js
/// import _a from "../dictionary/home.json" with { type: "json" };
/// import _b from "../dictionary/about.json" with { type: "json" };
/// const dictionaries = { "home": _a, "about": _b };
/// ```
///
/// The properties of the other keys are dropped from the map, and so are the
/// imports only they used, so the bundler leaves those dictionaries out.
/// Mirrors `filterDictionariesEntry` of `@intlayer/babel`.
pub fn filter_dictionaries_entry(program: Program, dictionary_keys: &[String]) -> Program {
    let Program::Module(mut module) = program else {
        return program;
    };

    let kept_keys: HashSet<&str> = dictionary_keys.iter().map(String::as_str).collect();
    let mut removed_bindings: HashSet<String> = HashSet::new();

    for item in module.body.iter_mut() {
        let ModuleItem::Stmt(Stmt::Decl(Decl::Var(variable_declaration))) = item else {
            continue;
        };

        for declarator in variable_declaration.decls.iter_mut() {
            let Some(initializer) = declarator.init.as_mut() else {
                continue;
            };
            let Expr::Object(object_literal) = &mut **initializer else {
                continue;
            };

            object_literal.props.retain(|property| {
                let PropOrSpread::Prop(property) = property else {
                    return true;
                };
                let Prop::KeyValue(key_value) = &**property else {
                    return true;
                };
                let Some(property_key) = read_prop_name(&key_value.key) else {
                    return true;
                };
                if kept_keys.contains(property_key.as_str()) {
                    return true;
                }

                if let Expr::Ident(binding) = &*key_value.value {
                    removed_bindings.insert(binding.sym.to_string());
                }
                false
            });
        }
    }

    module.body.retain(|item| {
        let ModuleItem::ModuleDecl(ModuleDecl::Import(import_declaration)) = item else {
            return true;
        };
        if import_declaration.specifiers.is_empty() {
            return true;
        }

        !import_declaration.specifiers.iter().all(|specifier| {
            // The newest `swc_core` marks the enum non-exhaustive.
            #[allow(unreachable_patterns)]
            let local = match specifier {
                ImportSpecifier::Default(default_specifier) => &default_specifier.local,
                ImportSpecifier::Named(named_specifier) => &named_specifier.local,
                ImportSpecifier::Namespace(namespace_specifier) => &namespace_specifier.local,
                _ => return false,
            };
            removed_bindings.contains(local.sym.as_str())
        })
    });

    Program::Module(module)
}

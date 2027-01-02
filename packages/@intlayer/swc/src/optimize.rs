//! The optimize transform: replaces the dictionary-key argument of every
//! recognised caller with a pre-imported dictionary object and re-points the
//! import specifier at the matching `*Dictionary` helper.
//!
//! Only the native `useIntlayer` / `getIntlayer` rewrite lives here. A
//! `getIntlayer` call consumed as a promise (`await`, `.then`,
//! `Promise.all([…])`, React `use(…)`, returned by an async function) loads one locale chunk through the package's
//! `getDictionaryAsync`, and a `useIntlayer` call of an async Server Component
//! awaits its package's `awaitDictionary`. Compat adapters plug in through [`ExtraCallerContext`], held as
//! an `Option`: with no `extraCallers` configured it is `None`, every branch
//! guarded by it is skipped, and the native rewrite runs exactly as if the
//! adapters did not exist.

#[allow(unused_imports)] // only the `next-15.2` build resolves to it
use crate::ast::LossyText as _;
use crate::{
    ast::{
        callee_ident_name, imported_specifier_name, make_ident, make_ident_arg,
        read_member_prop_name, read_static_string, unwrap_expr_mut,
    },
    dictionary_imports::{ImportKind, InjectedImports},
    extra_caller::ExtraCallerContext,
    packages::{
        ASYNC_COMPONENT_PACKAGE_LIST, GET_INTLAYER, PACKAGE_LIST, PACKAGE_LIST_DYNAMIC,
        PROMISE_CALLBACK_METHOD_NAMES, PROMISE_COMBINATOR_NAMES, REACT_USE,
    },
    pre_pass::{CallerMap, ReactUseNames},
};
use std::collections::{BTreeMap, HashSet};
use swc_core::common::{util::take::Take, DUMMY_SP};
use swc_core::ecma::{
    ast::*,
    visit::{VisitMut, VisitMutWith},
};

pub struct TransformVisitor<'a> {
    import_mode: ImportKind,
    dictionary_mode_map: &'a BTreeMap<String, String>,
    caller_map: &'a CallerMap,
    /// Packages with at least one native call resolving a dictionary overridden
    /// to the `dynamic` import mode.
    packages_with_dynamic_call: &'a HashSet<String>,
    /// Packages with at least one native call resolving a dictionary overridden
    /// to the `fetch` import mode.
    packages_with_fetch_call: &'a HashSet<String>,
    /// Local names giving access to React's `use`.
    react_use_names: &'a ReactUseNames,
    /// Compat adapters, when any were configured for this build.
    extra: Option<ExtraCallerContext<'a>>,
    /// Whether the visited node sits directly in the body of an async function,
    /// where an `await` can be inserted.
    is_in_async_body: bool,
    /// Imports collected during the traversal, injected afterwards.
    pub injected_imports: InjectedImports,
}

impl<'a> TransformVisitor<'a> {
    pub fn new(
        import_mode: ImportKind,
        dictionary_mode_map: &'a BTreeMap<String, String>,
        caller_map: &'a CallerMap,
        packages_with_dynamic_call: &'a HashSet<String>,
        packages_with_fetch_call: &'a HashSet<String>,
        react_use_names: &'a ReactUseNames,
        extra: Option<ExtraCallerContext<'a>>,
    ) -> Self {
        Self {
            import_mode,
            dictionary_mode_map,
            caller_map,
            packages_with_dynamic_call,
            packages_with_fetch_call,
            react_use_names,
            extra,
            is_in_async_body: false,
            injected_imports: InjectedImports::default(),
        }
    }

    /// Helper family every native call importing from `package` resolves to.
    ///
    /// The decision is taken once per package and drives both the import
    /// rewrite and the call rewrite, so the emitted helper and its argument
    /// shape can never diverge. A package without a `useDictionaryDynamic`
    /// export always keeps the static helper, even when a sibling import in the
    /// same file goes dynamic.
    fn package_uses_dynamic_helpers(&self, package_specifier: &str) -> bool {
        if !PACKAGE_LIST_DYNAMIC.contains(&package_specifier) {
            return false;
        }

        self.import_mode.is_dynamic_helper()
            || self.packages_with_dynamic_call.contains(package_specifier)
            || self.packages_with_fetch_call.contains(package_specifier)
    }

    /// Per-dictionary import mode override, when one is configured.
    fn dictionary_override(&self, dictionary_key: &str) -> Option<ImportKind> {
        ImportKind::override_for(self.dictionary_mode_map, dictionary_key)
    }

    /// Rewrites a native `useIntlayer` / `getIntlayer` call site.
    ///
    /// `caller_package` is the package the callee was imported from; `None`
    /// keeps the static helper, matching the Babel pass for a caller reaching
    /// the file through a re-export.
    fn rewrite_native_call(
        &mut self,
        call: &mut CallExpr,
        caller_name: &str,
        caller_package: Option<&str>,
    ) {
        let Some(arg) = call.args.first() else {
            return;
        };

        // The dictionary key is the whole first argument: native callers look
        // the dictionary up in the registry by that exact key, so a key holding
        // a `.` must not be split the way a compat namespace is.
        let Some(dictionary_key) = read_static_string(&arg.expr) else {
            return;
        };

        let dictionary_override = self.dictionary_override(&dictionary_key);

        let uses_dynamic_helpers =
            caller_package.is_some_and(|package| self.package_uses_dynamic_helpers(package));

        let import_kind = if caller_name != "useIntlayer" {
            ImportKind::Static
        } else if uses_dynamic_helpers {
            dictionary_override.unwrap_or(self.import_mode)
        } else {
            // A dynamic override already makes a dynamic package use the
            // dynamic helpers, so only a package without `useDictionaryDynamic`
            // gets here: its `useDictionary` cannot read a loader map.
            ImportKind::Static
        };

        let ident = self
            .injected_imports
            .ident_for(&dictionary_key, import_kind);

        if import_kind.is_dynamic_helper() {
            // Dynamic helper: first argument is the loader, second the key.
            call.args.insert(0, make_ident_arg(ident));
        } else {
            if caller_name == "useIntlayer" && uses_dynamic_helpers {
                // The import now serves `useDictionaryDynamic`, which needs a
                // loader map: read this static dictionary with its own
                // `useDictionary` import instead.
                if let Some(package) = caller_package {
                    let helper = self.injected_imports.static_read_helper_for(package);
                    call.callee = Callee::Expr(Box::new(Expr::Ident(helper)));
                }
            }

            // Static helper (useDictionary / getDictionary): replace the key
            // argument with the imported dictionary object.
            let Some(first_arg) = call.args.first_mut() else {
                return;
            };
            first_arg.expr = Box::new(Expr::Ident(ident));
        }
    }

    /// Rewrites a `useIntlayer` call written directly in an async Server
    /// Component into a call to its package's `awaitDictionary`, to be awaited:
    /// React cannot resume an async component that suspends. Applies to static
    /// dictionaries too, since the request locale may have to be awaited.
    ///
    /// Returns whether the call was rewritten.
    fn rewrite_async_component_call(
        &mut self,
        call: &mut CallExpr,
        caller_name: &str,
        caller_package: Option<&str>,
    ) -> bool {
        if !self.is_in_async_body || caller_name != "useIntlayer" {
            return false;
        }

        let Some(package) =
            caller_package.filter(|package| ASYNC_COMPONENT_PACKAGE_LIST.contains(package))
        else {
            return false;
        };

        let Some(dictionary_key) = call
            .args
            .first()
            .and_then(|arg| read_static_string(&arg.expr))
        else {
            return false;
        };

        let import_kind = self
            .dictionary_override(&dictionary_key)
            .unwrap_or(self.import_mode);
        let dictionary = self
            .injected_imports
            .ident_for(&dictionary_key, import_kind);
        let helper = self.injected_imports.async_component_helper_for(package);

        call.callee = Callee::Expr(Box::new(Expr::Ident(helper)));
        call.args.insert(0, make_ident_arg(dictionary));

        true
    }

    /// Visits `node` with [`Self::is_in_async_body`] set to `is_async`.
    fn visit_in_body<Node: VisitMutWith<Self>>(&mut self, node: &mut Node, is_async: bool) {
        let was_in_async_body = std::mem::replace(&mut self.is_in_async_body, is_async);
        node.visit_mut_with(self);
        self.is_in_async_body = was_in_async_body;
    }

    /// Visits the children of `node`, where no `await` can be inserted.
    fn visit_children_outside_async_body<Node: VisitMutWith<Self>>(&mut self, node: &mut Node) {
        let was_in_async_body = std::mem::replace(&mut self.is_in_async_body, false);
        node.visit_mut_children_with(self);
        self.is_in_async_body = was_in_async_body;
    }

    /// Rewrites a native `getIntlayer` call consumed as a promise into a call to
    /// its package's `getDictionaryAsync`, reading the dictionary's per-locale
    /// loader (or the bundled dictionary in static mode).
    ///
    /// The callee is renamed before the children are visited, so the regular
    /// call rewrite no longer recognises it. The `getIntlayer` import keeps
    /// serving the synchronous calls.
    fn rewrite_promise_consumed_call(&mut self, call: &mut CallExpr) {
        let Some(callee_name) = callee_ident_name(&call.callee) else {
            return;
        };

        let caller_map = self.caller_map;
        let Some(meta) = caller_map.get(callee_name) else {
            return;
        };

        if meta.extra_index.is_some() || meta.original_name != GET_INTLAYER {
            return;
        }

        let Some(package) = meta.package.as_deref() else {
            return;
        };

        let Some(dictionary_key) = call
            .args
            .first()
            .and_then(|arg| read_static_string(&arg.expr))
        else {
            return;
        };

        // Follows the dictionary's import mode: static dictionaries have no
        // per-locale chunks, so the bundled one is passed instead.
        let import_kind = self
            .dictionary_override(&dictionary_key)
            .unwrap_or(self.import_mode);

        let loader = self
            .injected_imports
            .ident_for(&dictionary_key, import_kind);
        let helper = self.injected_imports.async_read_helper_for(package);

        call.callee = Callee::Expr(Box::new(Expr::Ident(helper)));
        call.args.insert(0, make_ident_arg(loader));
    }

    /// Finds the calls `expr` consumes as a promise and rewrites them:
    ///
    /// - `await getIntlayer('key')`
    /// - `getIntlayer('key').then(…)`, `getIntlayer('key')?.then(…)`
    /// - `Promise.all([getIntlayer('a'), …])`, and `allSettled` / `any` /
    ///   `race`
    /// - `use(getIntlayer('key'))`, with the `use` of React
    /// - returned by the callback of a `.then(…)` or `.catch(…)`
    ///
    /// Parentheses and TypeScript casts around the call are looked through.
    fn rewrite_promise_consumed_calls(&mut self, expr: &mut Expr) {
        match expr {
            Expr::Await(await_expr) => {
                if let Expr::Call(call) = unwrap_expr_mut(&mut await_expr.arg) {
                    self.rewrite_promise_consumed_call(call);
                }
            }
            Expr::OptChain(opt_chain) => {
                if let OptChainBase::Call(call) = &mut *opt_chain.base {
                    if is_promise_callback_method(&call.callee) {
                        self.rewrite_promise_callbacks(&mut call.args);
                    }
                    self.rewrite_then_target(&mut call.callee);
                }
            }
            Expr::Call(call) => {
                if is_promise_combinator_callee(&call.callee) {
                    let Some(first_argument) = call.args.first_mut() else {
                        return;
                    };
                    if first_argument.spread.is_some() {
                        return;
                    }
                    let Expr::Array(array) = unwrap_expr_mut(&mut first_argument.expr) else {
                        return;
                    };

                    for element in array.elems.iter_mut().flatten() {
                        if element.spread.is_some() {
                            continue;
                        }
                        if let Expr::Call(element_call) = unwrap_expr_mut(&mut element.expr) {
                            self.rewrite_promise_consumed_call(element_call);
                        }
                    }
                    return;
                }

                if let Callee::Expr(callee) = &mut call.callee {
                    if self.is_react_use(callee) {
                        if let Some(argument) = call.args.first_mut() {
                            if argument.spread.is_none() {
                                self.rewrite_promise_consumed_value(&mut argument.expr);
                            }
                        }
                        return;
                    }

                    if is_promise_callback_method(callee) {
                        self.rewrite_promise_callbacks(&mut call.args);
                    }
                    self.rewrite_then_target(callee);
                }
            }
            _ => {}
        }
    }

    /// Returns `true` for React's `use` or `React.use`.
    fn is_react_use(&self, callee: &Expr) -> bool {
        match callee {
            Expr::Ident(ident) => self.react_use_names.functions.contains(ident.sym.as_ref()),
            Expr::Member(member) => {
                matches!(&*member.obj, Expr::Ident(object) if self.react_use_names.namespaces.contains(object.sym.as_ref()))
                    && matches!(&member.prop, MemberProp::Ident(property) if property.sym.as_ref() == REACT_USE)
            }
            _ => false,
        }
    }

    /// Rewrites `value` when it is a call, its consumer resolving it as a
    /// promise.
    fn rewrite_promise_consumed_value(&mut self, value: &mut Expr) {
        if let Expr::Call(call) = unwrap_expr_mut(value) {
            self.rewrite_promise_consumed_call(call);
        }
    }

    /// Rewrites the calls returned by the inline callbacks of a promise method.
    fn rewrite_promise_callbacks(&mut self, arguments: &mut [ExprOrSpread]) {
        for argument in arguments {
            match unwrap_expr_mut(&mut argument.expr) {
                Expr::Arrow(arrow) if !arrow.is_async => {
                    self.rewrite_arrow_returned_calls(arrow);
                }
                Expr::Fn(function)
                    if !function.function.is_async && !function.function.is_generator =>
                {
                    if let Some(body) = &mut function.function.body {
                        body.visit_mut_with(&mut ReturnedCallVisitor { transform: self });
                    }
                }
                _ => {}
            }
        }
    }

    /// Rewrites the calls returned by an arrow function whose result is
    /// resolved as a promise.
    fn rewrite_arrow_returned_calls(&mut self, arrow: &mut ArrowExpr) {
        if let Some(value) = arrow.body.as_mut_expr() {
            self.rewrite_promise_consumed_value(value);
        } else {
            arrow
                .body
                .visit_mut_with(&mut ReturnedCallVisitor { transform: self });
        }
    }

    /// Rewrites the call whose `.then` (or `?.then`) is the invoked `callee`.
    fn rewrite_then_target(&mut self, callee: &mut Expr) {
        let member = match callee {
            Expr::Member(member) => member,
            Expr::OptChain(opt_chain) => match &mut *opt_chain.base {
                OptChainBase::Member(member) => member,
                _ => return,
            },
            _ => return,
        };

        if read_member_prop_name(&member.prop).as_deref() != Some("then") {
            return;
        }
        if let Expr::Call(then_target) = unwrap_expr_mut(&mut member.obj) {
            self.rewrite_promise_consumed_call(then_target);
        }
    }

    /// Re-points the native caller specifiers of one import declaration at
    /// their `*Dictionary` helper, keeping the local alias intact.
    fn rewrite_native_import_specifier(
        &self,
        named: &mut ImportNamedSpecifier,
        should_use_dynamic_helpers: bool,
    ) {
        let imported_name = imported_specifier_name(named);

        let replacement = match imported_name.as_str() {
            "useIntlayer" if should_use_dynamic_helpers => "useDictionaryDynamic",
            "useIntlayer" => "useDictionary",
            "getIntlayer" => "getDictionary",
            _ => return,
        };

        named.imported = Some(ModuleExportName::Ident(make_ident(replacement)));
    }
}

/// Rewrites the calls returned by one function body. Nested functions sit in
/// expressions or declarations, which are not entered: their `return` is theirs.
struct ReturnedCallVisitor<'visitor, 'a> {
    transform: &'visitor mut TransformVisitor<'a>,
}

impl VisitMut for ReturnedCallVisitor<'_, '_> {
    fn visit_mut_return_stmt(&mut self, statement: &mut ReturnStmt) {
        if let Some(value) = &mut statement.arg {
            self.transform.rewrite_promise_consumed_value(value);
        }
    }

    fn visit_mut_expr(&mut self, _: &mut Expr) {}

    fn visit_mut_decl(&mut self, _: &mut Decl) {}
}

/// Returns `true` for a `.then` / `.catch` callee, optional or not.
fn is_promise_callback_method(callee: &Expr) -> bool {
    let member = match callee {
        Expr::Member(member) => member,
        Expr::OptChain(opt_chain) => match &*opt_chain.base {
            OptChainBase::Member(member) => member,
            _ => return false,
        },
        _ => return false,
    };

    matches!(&member.prop, MemberProp::Ident(property) if PROMISE_CALLBACK_METHOD_NAMES.contains(&property.sym.as_ref()))
}

/// Returns `true` for a `Promise.all` / `allSettled` / `any` / `race` callee.
fn is_promise_combinator_callee(callee: &Callee) -> bool {
    let Callee::Expr(callee_expr) = callee else {
        return false;
    };
    let Expr::Member(member) = &**callee_expr else {
        return false;
    };
    let Expr::Ident(object) = &*member.obj else {
        return false;
    };

    object.sym.as_ref() == "Promise"
        && matches!(&member.prop, MemberProp::Ident(property) if PROMISE_COMBINATOR_NAMES.contains(&property.sym.as_ref()))
}

impl VisitMut for TransformVisitor<'_> {
    fn visit_mut_expr(&mut self, expr: &mut Expr) {
        // Before the children: once its callee is renamed, a promise-consumed
        // call is skipped by the synchronous rewrite below.
        self.rewrite_promise_consumed_calls(expr);

        expr.visit_mut_children_with(self);

        let Expr::Call(call) = expr else {
            return;
        };

        // Owned so the immutable borrow of `call.callee` ends before the
        // rewrites below take it mutably.
        let Some(callee_name) = callee_ident_name(&call.callee).map(str::to_string) else {
            return;
        };

        let Some(meta) = self.caller_map.get(&callee_name) else {
            return;
        };
        let extra_index = meta.extra_index;
        let caller_name = meta.original_name.clone();
        let caller_package = meta.package.clone();

        match extra_index {
            Some(extra_index) => {
                if let Some(extra) = self.extra.as_ref() {
                    extra.rewrite_call(call, extra_index, &mut self.injected_imports);
                }
            }
            None => {
                if self.rewrite_async_component_call(call, &caller_name, caller_package.as_deref())
                {
                    let awaited_call = Expr::Await(AwaitExpr {
                        span: DUMMY_SP,
                        arg: Box::new(expr.take()),
                    });
                    *expr = Expr::Paren(ParenExpr {
                        span: DUMMY_SP,
                        expr: Box::new(awaited_call),
                    });
                } else {
                    self.rewrite_native_call(call, &caller_name, caller_package.as_deref());
                }
            }
        }
    }

    fn visit_mut_function(&mut self, function: &mut Function) {
        if function.is_async {
            if let Some(body) = &mut function.body {
                body.visit_mut_with(&mut ReturnedCallVisitor { transform: self });
            }
        }

        self.visit_in_body(&mut function.params, false);
        self.visit_in_body(&mut function.decorators, false);
        self.visit_in_body(&mut function.body, function.is_async);
    }

    fn visit_mut_arrow_expr(&mut self, arrow: &mut ArrowExpr) {
        if arrow.is_async {
            self.rewrite_arrow_returned_calls(arrow);
        }

        self.visit_in_body(&mut arrow.params, false);
        self.visit_in_body(&mut arrow.body, arrow.is_async);
    }

    // The older `swc_core` schemas hold the body of an accessor directly instead
    // of in a `Function`.
    fn visit_mut_getter_prop(&mut self, getter: &mut GetterProp) {
        self.visit_children_outside_async_body(getter);
    }

    fn visit_mut_setter_prop(&mut self, setter: &mut SetterProp) {
        self.visit_children_outside_async_body(setter);
    }

    fn visit_mut_class(&mut self, class: &mut Class) {
        self.visit_children_outside_async_body(class);
    }

    fn visit_mut_import_decl(&mut self, import: &mut ImportDecl) {
        import.visit_mut_children_with(self);

        let package_specifier = import.src.value.to_string_lossy().into_owned();

        let is_native_package = PACKAGE_LIST.contains(&package_specifier.as_str());
        let is_extra_package = self
            .extra
            .as_ref()
            .is_some_and(|extra| extra.owns_import_source(&package_specifier));

        if !is_native_package && !is_extra_package {
            return;
        }

        let should_use_dynamic_helpers =
            is_native_package && self.package_uses_dynamic_helpers(&package_specifier);

        for specifier in &mut import.specifiers {
            let ImportSpecifier::Named(named) = specifier else {
                continue;
            };

            if is_native_package {
                self.rewrite_native_import_specifier(named, should_use_dynamic_helpers);
            }

            if let Some(extra) = self.extra.as_ref() {
                extra.rewrite_import_specifier(named, self.caller_map);
            }
        }
    }
}

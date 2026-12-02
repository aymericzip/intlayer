/// Flags the oldest schema the shared sources compile against: its AST nodes
/// carry no `SyntaxContext` field and its test harness has no `Pass` trait.
fn main() {
    println!("cargo::rustc-cfg=swc_ast_without_ctxt");
}

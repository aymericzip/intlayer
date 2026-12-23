//! Source-side content field renaming (the `build.minify` counterpart).

use crate::{
    config::FieldRenameMap,
    tests::support::{
        assert_transform, branch, field_rename_map_for, get_config, leaf, FieldRenameFolder,
        TestFolder,
    },
};
use std::collections::BTreeMap;

/// Rename table of a dictionary named `about`, shaped like one the JavaScript
/// minify pipeline produces: fields sorted alphabetically, aliases assigned in
/// that order, arrays and leaves carrying no children.
fn about_rename_map() -> BTreeMap<String, FieldRenameMap> {
    field_rename_map_for(
        "about",
        vec![
            ("list", leaf("a")),
            (
                "section",
                branch("b", vec![("subtitle", leaf("a")), ("title", leaf("b"))]),
            ),
            ("subtitle", leaf("c")),
            ("title", leaf("d")),
        ],
    )
}

/// Runs only the field-rename pass, so expectations stay free of the optimize
/// transform's injected imports.
fn test_rename(input: &str, expected: &str) {
    assert_transform(
        |_| FieldRenameFolder {
            field_rename_map: about_rename_map(),
        },
        input,
        expected,
    );
}

#[test]
fn renames_destructured_fields() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const { title, subtitle } = useIntlayer("about");
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const { d: title, c: subtitle } = useIntlayer("about");
        "#,
    );
}

#[test]
fn renames_destructured_field_with_local_alias_and_default() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const { title: heading, subtitle = "none" } = useIntlayer("about");
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const { d: heading, c: subtitle = "none" } = useIntlayer("about");
        "#,
    );
}

#[test]
fn renames_direct_member_access_on_the_call() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const heading = useIntlayer("about").title;
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const heading = useIntlayer("about").d;
        "#,
    );
}

#[test]
fn renames_accesses_through_a_plain_variable() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content.title, content.section.subtitle);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content.d, content.b.a);
        "#,
    );
}

#[test]
fn renames_accesses_through_a_signal_accessor() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content().title);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content().d);
        "#,
    );
}

#[test]
fn renames_secondary_destructuring() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const { section } = useIntlayer("about");
        const { title } = section;
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const { b: section } = useIntlayer("about");
        const { b: title } = section;
        "#,
    );
}

#[test]
fn renames_nested_destructuring_pattern() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const { section: { title, subtitle } } = useIntlayer("about");
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const { b: { b: title, a: subtitle } } = useIntlayer("about");
        "#,
    );
}

#[test]
fn renames_through_an_intermediate_member_binding() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        const section = content.section;
        console.log(section.title);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        const section = content.b;
        console.log(section.b);
        "#,
    );
}

#[test]
fn numeric_index_access_is_transparent() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content.list[0]);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content.a[0]);
        "#,
    );
}

#[test]
fn renames_static_computed_string_access() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content["title"]);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content["d"]);
        "#,
    );
}

#[test]
fn renames_optional_chain_access() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content?.section?.title);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content?.b?.b);
        "#,
    );
}

#[test]
fn renames_through_an_aliased_caller_import() {
    test_rename(
        r#"
        import { useIntlayer as useContent } from "react-intlayer";
        const { title } = useContent("about");
        "#,
        r#"
        import { useIntlayer as useContent } from "react-intlayer";
        const { d: title } = useContent("about");
        "#,
    );
}

#[test]
fn renames_get_intlayer_call_sites() {
    test_rename(
        r#"
        import { getIntlayer } from "intlayer";
        const { title } = getIntlayer("about");
        "#,
        r#"
        import { getIntlayer } from "intlayer";
        const { d: title } = getIntlayer("about");
        "#,
    );
}

#[test]
fn dynamic_computed_access_stops_the_chain() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content[fieldName].title);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content[fieldName].title);
        "#,
    );
}

#[test]
fn unknown_fields_are_left_untouched() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content.unknownField, content.title);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content.unknownField, content.d);
        "#,
    );
}

#[test]
fn dictionary_absent_from_the_rename_map_is_left_untouched() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const { title } = useIntlayer("contact");
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const { title } = useIntlayer("contact");
        "#,
    );
}

#[test]
fn unrelated_objects_are_left_untouched() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const other = { title: "kept" };
        console.log(other.title);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const other = { title: "kept" };
        console.log(other.title);
        "#,
    );
}

#[test]
fn field_rename_runs_before_the_optimize_transform() {
    let cfg = crate::PluginConfig {
        field_rename_map: about_rename_map(),
        ..get_config("static")
    };

    assert_transform(
        |_| TestFolder {
            cfg: cfg.clone(),
            filename: "/app/src/page.tsx".to_string(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const content = useIntlayer("about");
        console.log(content.title);
        "#,
        r#"
        import _5sczV2UpZbQ from "../.intlayer/dictionaries/about.json" with { type: "json" };
        import { useDictionary as useIntlayer } from "react-intlayer";
        const content = useIntlayer(_5sczV2UpZbQ);
        console.log(content.d);
        "#,
    );
}

#[test]
fn renames_fields_read_through_an_awaited_getter() {
    // `getIntlayer` hands its content back through an `await`, which the
    // rename walk must look through exactly like a parenthesis.
    test_rename(
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async (locale) => {
            const { title, subtitle } = await getIntlayer("about", locale);
            return title + subtitle;
        };
        "#,
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async (locale) => {
            const { d: title, c: subtitle } = await getIntlayer("about", locale);
            return title + subtitle;
        };
        "#,
    );
}

#[test]
fn renames_member_access_on_an_awaited_getter() {
    test_rename(
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async (locale) => (await getIntlayer("about", locale)).section.title;
        "#,
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async (locale) => (await getIntlayer("about", locale)).b.b;
        "#,
    );
}

#[test]
fn renames_elements_destructured_from_promise_all() {
    // Each element of the array pattern is renamed with the table of the value
    // at the same index; `fetchData()` and the hole keep their positions.
    test_rename(
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async (locale) => {
            const [data, , about, { section: { title } }] = await Promise.all([
                fetchData(),
                getIntlayer("about", locale),
                getIntlayer("about", locale),
                getIntlayer("about", locale),
            ]);
            return [data, about.subtitle, title];
        };
        "#,
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async (locale) => {
            const [data, , about, { b: { b: title } }] = await Promise.all([
                fetchData(),
                getIntlayer("about", locale),
                getIntlayer("about", locale),
                getIntlayer("about", locale),
            ]);
            return [data, about.c, title];
        };
        "#,
    );
}

#[test]
fn leaves_promise_all_elements_after_a_rest_element_untouched() {
    test_rename(
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async () => {
            const [...contents] = await Promise.all([getIntlayer("about")]);
            return contents[0].title;
        };
        "#,
        r#"
        import { getIntlayer } from "intlayer";
        export const load = async () => {
            const [...contents] = await Promise.all([getIntlayer("about")]);
            return contents[0].title;
        };
        "#,
    );
}

#[test]
fn renames_through_an_angle_bracket_type_assertion() {
    assert_transform(
        |_| FieldRenameFolder {
            field_rename_map: about_rename_map(),
        },
        r#"
        import { useIntlayer } from "react-intlayer";
        const about = useIntlayer("about");
        const heading = (<any>about.section).title;
        "#,
        // The harness's fixer drops the parentheses around `<any>…`; once the
        // type is erased both forms are the same `about.b.b`.
        r#"
        import { useIntlayer } from "react-intlayer";
        const about = useIntlayer("about");
        const heading = <any>about.b.b;
        "#,
    );
}

#[test]
fn renames_through_an_accessor_function() {
    // The compiler turns module-scope dictionaries into these accessors.
    test_rename(
        r#"
        import { getIntlayer } from "intlayer";
        const content = () => getIntlayer("about");
        const load = async () => (await content()).title;
        export const labels = () => [content().title, content().section?.subtitle];
        "#,
        r#"
        import { getIntlayer } from "intlayer";
        const content = () => getIntlayer("about");
        const load = async () => (await content()).d;
        export const labels = () => [content().d, content().b?.a];
        "#,
    );
}

#[test]
fn leaves_a_function_with_parameters_or_a_block_body_untouched() {
    // The usage analyser does not follow these, so their fields keep their names.
    test_rename(
        r#"
        import { getIntlayer } from "intlayer";
        const byLocale = (locale) => getIntlayer("about", locale);
        const block = () => { return getIntlayer("about"); };
        export const labels = [byLocale("en").title, block().title];
        "#,
        r#"
        import { getIntlayer } from "intlayer";
        const byLocale = (locale) => getIntlayer("about", locale);
        const block = () => { return getIntlayer("about"); };
        export const labels = [byLocale("en").title, block().title];
        "#,
    );
}

#[test]
fn reads_the_dictionary_key_of_a_template_literal() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const { subtitle } = useIntlayer(`about`);
        const { list } = useIntlayer(`\x61bout`);
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const { c: subtitle } = useIntlayer(`about`);
        const { a: list } = useIntlayer(`\x61bout`);
        "#,
    );
}

#[test]
fn renames_computed_string_keys_and_leaves_dynamic_ones() {
    test_rename(
        r#"
        import { useIntlayer } from "react-intlayer";
        const { ["title"]: heading, [name]: other } = useIntlayer("about");
        "#,
        r#"
        import { useIntlayer } from "react-intlayer";
        const { ["d"]: heading, [name]: other } = useIntlayer("about");
        "#,
    );
}

#[test]
fn renames_the_content_handed_to_a_runtime_method_callback() {
    test_rename(
        r#"
        import { useIntlayer } from "vanilla-intlayer";
        const about = useIntlayer("about").onChange((next) => render(next.title));
        about?.onChange?.(function ({ section: { title } }) { render(title); });
        about.observe(host).onChange(({ subtitle }) => render(subtitle));
        other.onChange((event) => render(event.title));
        render(about.title);
        "#,
        r#"
        import { useIntlayer } from "vanilla-intlayer";
        const about = useIntlayer("about").onChange((next) => render(next.d));
        about?.onChange?.(function ({ b: { b: title } }) { render(title); });
        about.observe(host).onChange(({ c: subtitle }) => render(subtitle));
        other.onChange((event) => render(event.title));
        render(about.d);
        "#,
    );
}

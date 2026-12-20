declare module 'intlayer' {
  interface __DictionaryRegistry {
    test: {};
  }

  interface __DeclaredLocalesRegistry {
    en: 1;
  }

  interface __RequiredLocalesRegistry {}

  interface __StrictModeRegistry {
    mode: 'inclusive';
  }

  interface __SchemaRegistry {
    test: {};
  }

  // Left empty so the database types exercise their untyped fallback.
  interface __DatabaseRegistry {}

  interface __DatabaseFunctionsRegistry {}

  interface __EditorRegistry {
    enabled: false;
  }

  // Left empty so the `Resolved*` routing types exercise their fallback
  // branches, the way an ungenerated project sees them.
  interface __RoutingRegistry {}

  // Left empty so the flag types exercise their untyped fallback.
  interface __FlagRegistry {}
}

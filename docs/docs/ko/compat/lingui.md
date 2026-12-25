---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Lingui에서 Intlayer로 마이그레이션"
description: "compat adapter를 사용하여 애플리케이션을 Lingui에서 Intlayer로 마이그레이션하는 방법을 알아보세요."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Lingui에서 Intlayer로 마이그레이션

Lingui에서 Intlayer로 전환해도 macro workflow는 그대로입니다. macros는 유지되고 메시지는 Intlayer의 JSON 컴파일이 제공합니다.

## 해야 할 일

프로젝트에서 Intlayer를 초기화하여 시작하세요:

```bash
npx intlayer init --interactive
```

`intlayer.config.ts`가 생성됩니다. `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin`은 build에 유지하여 Intlayer compiler _이전에_ 실행되도록 하세요. 그런 다음 `@intlayer/lingui/plugin`의 `lingui()`를 Vite 설정에 추가하세요. `@lingui/core`와 `@lingui/react`를 `@intlayer/lingui`로 alias합니다.

## 내부적으로 어떻게 작동하는지

Lingui는 macros (`` t`Hello ${name}` ``과 `<Trans>` 같은)를 사용하며, 이는 `i18n._(id, values)` 같은 runtime 호출로 컴파일됩니다.

내부적으로:

- **Macros:** 이전과 동일하게 컴파일되므로 소스 코드는 바뀌지 않습니다.
- **Runtime translation:** alias된 `i18n._()`는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)이 카탈로그로부터 만든 Intlayer dictionaries를 읽습니다. 명시적인 메시지 id를 사용하세요. 소스 텍스트에서 생성된 id는 카탈로그에서 해석되지 않습니다.
- **ICU capabilities:** Intlayer의 ICU parser가 plural, select 및 기타 ICU 변형을 처리하며 렌더링 결과는 동일합니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

단계별 설정은 [Lingui 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_lingui_to_intlayer.md)를 참고하세요.

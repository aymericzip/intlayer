---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: i18next 호환 어댑터"
description: "i18next 코드를 그대로 두고 Intlayer로 제공하세요. @intlayer/i18next를 설치하고 import에 별칭을 지정한 뒤, 어댑터가 내부적으로 무엇을 바꾸는지 확인하세요."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - 마이그레이션
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Astro 설정 추가"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next: i18next 호환 어댑터

상세한 단계별 튜토리얼은 [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)를 참고하세요.

- [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next`는 `i18next`의 핵심 런타임 동작을 재현합니다. vanilla 애플리케이션과 내부 모듈은 같은 문법을 그대로 사용합니다.

## 수행할 작업

먼저 프로젝트에서 Intlayer를 초기화하세요:

```bash
npx intlayer init --interactive
```

Vite를 사용 중인 경우 Intlayer plugin을 포함하여 import를 `@intlayer/i18next`로 라우팅하세요:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer`는 이미 Intlayer Vite 플러그인을 추가하고 설치된 `@intlayer/i18next`를 감지합니다. `i18nextVitePlugin()`은 추가하지 마세요. 별칭을 사용하면 코드의 `i18next` import를 그대로 유지할 수 있습니다:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## 내부 동작 원리

`i18nextVitePlugin`은 `i18next` import를 `@intlayer/i18next`로 별칭 지정하여 JSON 파일 포함으로 인한 bundle 팽창을 방지합니다.

- **Instance 구성:** `createInstance`는 namespace fallback을 올바르게 파싱하고 적용하며 dictionary 검색을 위해 Intlayer의 컴파일 파이프라인을 활용합니다.
- **Interpolation:** `{{name}}` 대체 및 `$t(key)` nesting 재귀에 대한 기본 지원.
- **Context & Plurals:** `key_male` 및 `key_one`/`key_other` 같은 접미사 형식을 식별하고 해결하며 표준 `Intl.PluralRules`에 대해 평가합니다.
- **Return objects:** `returnObjects: true` 모드는 Intlayer dictionary에서 트리를 안전하게 추출합니다.
- **타입:** `getFixedT`의 key와 반환 타입은 Intlayer dictionary에서 가져옵니다. i18next의 `CustomTypeOptions['fallbackNS']`에 선언한 namespace의 key도 타입 검사를 통과합니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 자주 묻는 질문

<FAQ>

<Question title="`@intlayer/i18next`로 전환한 후 `t()`가 키를 그대로 반환하는 이유는 무엇인가요?">

어댑터가 컴파일된 dictionary에서 일치하는 항목을 찾지 못한 것입니다. 각 i18next namespace는 dictionary 키이므로, 해당 이름의 dictionary가 존재하고 그 안에 키가 있는지 확인하세요. 기본 `translation` namespace의 경우 어댑터는 locale당 단일 파일로 만든 `index` dictionary로 fallback합니다. `resources` 옵션은 무시되므로 `init()`에 전달한 메시지는 읽지 않습니다.

</Question>

<Question title="i18next backend와 language detector 플러그인은 Intlayer에서 동작하나요?">

어댑터는 이를 사용해 로드하거나 감지하지 않습니다. 메시지는 빌드 타임에 컴파일된 dictionary에서 가져오므로 `i18next-http-backend`는 가져올 것이 없어 제거해도 됩니다. language detector의 `detect()`는 호출되지 않습니다. `lng` 옵션이나 `i18next.changeLanguage()`로 언어를 설정하세요. `use()`로 등록한 logger 플러그인은 계속 적용됩니다.

</Question>

<Question title="Intlayer를 사용하면서 기존 i18next JSON 번역 파일을 유지할 수 있나요?">

네. `format: "i18next"`를 지정한 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)로 해당 파일을 가리키면 `{{name}}` placeholder가 파싱됩니다. Intlayer는 빌드 타임에 파일을 읽고 개발 중에는 변경 사항을 감시합니다.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>

---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: next-intl 호환 어댑터"
description: "next-intl 코드를 그대로 두고 Intlayer로 제공하세요. @intlayer/next-intl를 설치하고 import에 별칭을 지정한 뒤, 어댑터가 내부적으로 무엇을 바꾸는지 확인하세요."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "플러그인 이름을 `createNextIntl()`로 변경"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: next-intl 호환 어댑터

완전하고 상세한 단계별 튜토리얼을 보려면 전체 [next-intl 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-intl_to_intlayer.md)를 참조하세요.

- [next-intl 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-intl_to_intlayer.md)

`next-intl`에서 Intlayer로 옮겨도 애플리케이션의 라우팅과 문법은 그대로 유지됩니다.

## 해야 할 일

리포지토리에서 다음 명령을 실행하세요:

```bash
npx intlayer init --interactive
```

이렇게 하면 `intlayer.config.ts`가 생성됩니다. `next.config.ts`에서 plugin wrapper를 사용하여 `next-intl` aliases를 `@intlayer/next-intl`로 완벽하게 주입합니다.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## 내부적으로 어떻게 작동하는지

bundler wrapper는 `next-intl`, `/server`, `/routing`, `/navigation`, `/middleware`를 `@intlayer/next-intl`로 별칭 지정하므로 `Link`, `redirect`, `usePathname`도 어댑터에서 제공됩니다. `next-intl`로 남겨 둔 import는 원래 타입을 유지합니다. 사전 기준으로 키 타입을 지정하려면 `@intlayer/next-intl`로 바꾸세요.

- **ICU runtime:** 복수형(`=0`, `one`, `other`), select/selectordinal, `#`, 서식 인수(`{ts, date, long}`)가 동작합니다. 콘텐츠 규칙이 빌드 시점에 변환하고 어댑터가 평가합니다.
- **`useTranslations()` & `getTranslations()`:** namespace가 없으면 키의 첫 번째 세그먼트가 사전 이름입니다. 중첩 namespace(`about.counter`)는 사전과 키 접두사로 나뉩니다.
- **Rich formatting:** `t.rich()`는 React 노드를, `t.markup()`은 문자열을 반환하며 둘 다 `<tag>chunks</tag>` 마크업에서 만듭니다.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` 및 기타 포매터는 네이티브 `Intl`을 사용합니다. 이름 있는 포맷은 next-intl 설정이 아니라 `createFormatter`에 전달한 `formats`에서 읽습니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 자주 묻는 질문

<FAQ>

<Question title="next-intl middleware는 Intlayer에서도 동작하나요?">

네. 어댑터의 `createMiddleware`는 Intlayer의 프록시를 실행하고 `NEXT_LOCALE` 쿠키도 기록합니다. `routing` 인자는 받지만 무시됩니다. locale, 기본 locale, URL 모드는 `intlayer.config.ts`에서 가져오므로 그곳에 선언하세요. `routing.storage`를 직접 설정하면 플러그인의 `NEXT_LOCALE` 기본값을 대체합니다.

</Question>

<Question title="next-intl의 `messages/en.json` 파일을 그대로 사용할 수 있나요?">

네. `format: "next-intl"`을 지정한 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요. `{count, plural, one {# item} other {# items}}` 같은 ICU placeholder를 파싱합니다. locale당 파일 하나를 사용하면 최상위 키가 각각 namespace가 됩니다.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="next-intl에서 마이그레이션한 후 `useTranslations` 키의 타입 검사가 되지 않는 이유는 무엇인가요?">

플러그인은 빌드 타임에만 `next-intl`을 `@intlayer/next-intl`로 alias하며, TypeScript는 번들러 alias를 따라가지 않습니다. 여전히 `next-intl`에서 import하는 파일은 원본 타입을 유지합니다. namespace와 키를 Intlayer dictionary 기준으로 검사하려면 import를 `@intlayer/next-intl`(또는 `@intlayer/next-intl/server`)로 바꾸세요.

</Question>

</FAQ>

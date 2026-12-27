---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: next-i18next 호환 어댑터"
description: "next-i18next 코드를 그대로 두고 Intlayer로 제공하세요. @intlayer/next-i18next를 설치하고 import에 별칭을 지정한 뒤, 어댑터가 내부적으로 무엇을 바꾸는지 확인하세요."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "플러그인 이름을 `createNextI18n()`로 변경"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Next.js 14와 15에서 `getT`의 언어 감지, 그리고 `getT`, `useT`, `<Trans>`의 빌드 caller 문서화"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next: next-i18next 호환 어댑터

완전하고 상세한 단계별 튜토리얼을 보려면 전체 [next-i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-i18next_to_intlayer.md)를 참고하세요.

- [next-i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-i18next_to_intlayer.md)

adapter는 Pages Router와 App Router를 모두 지원하며, `next-i18next` 코드는 그대로 둡니다.

## 해야 할 일

시작하려면 다음을 실행하세요:

```bash
npx intlayer init --interactive
```

필요한 Intlayer 설정 파일을 만듭니다. 백그라운드에서 Intlayer로 변경하려면 `next.config.ts`를 업데이트하세요:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## 내부적으로 어떻게 작동하는지

`createNextI18n`은 Next.js의 네이티브 동작과 core `next-intlayer` plugin을 구성하여 `next-i18next`, `react-i18next`, `i18next`에 대한 모든 필요한 Webpack/Turbopack aliases를 주입합니다.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation`은 `App`을 `IntlayerProvider`로 감쌉니다. dictionary는 빌드 시점에 컴파일되므로 `serverSideTranslations`는 페이지 props에 JSON을 불러오지 않습니다. 페이지가 기대하는 `_nextI18Next` 형태만 반환합니다.
- **Client hooks:** 즉시 `@intlayer/react-i18next`로 위임하여 모든 formatting, plurals, nested namespace 기능을 유지합니다.
- **`getT` (App Router):** 언어는 `lng` 옵션, 그다음 `localeParamName` root param, `headerName` 헤더, `cookieName` 쿠키, `next-intlayer`가 결정한 로케일(`x-intlayer-locale` 헤더, 로케일 쿠키, `Accept-Language`), 마지막으로 `fallbackLng` 순서로 정해집니다. 플러그인은 Next.js가 `next/root-params`를 제공하는 경우에만 root params를 켭니다: Next.js 16, 또는 `experimental.rootParams` / `cacheComponents`를 켠 Next.js 15. Next.js 14와 이 플래그가 없는 15에서는 `getT`가 이 모듈을 import하지 않으므로 빌드에 우회 방법이 필요 없습니다: `lng`를 전달하거나 proxy가 로케일 헤더를 설정하게 하세요.
- **빌드 최적화:** 빌드는 `next-i18next/server`와 `next-i18next/client`의 `getT`, `useT`, `<Trans>`를 인식하고, `useIntlayer`처럼 해당 딕셔너리를 유지하고 정리합니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer를 사용해도 `public/locales`와 `next-i18next.config.js`가 필요한가요?">

둘 다 유지할 수 있습니다. `format: "i18next"`를 지정한 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)이 빌드 타임에 `public/locales`의 JSON 파일을 읽습니다. 플러그인은 `next-i18next.config.js`에서 `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator`, `interpolation.escapeValue`를 읽어 인라인하므로, 페이지는 해당 설정을 그대로 유지합니다.

</Question>

<Question title="`@intlayer/next-i18next`를 사용하는 App Router에서 언어를 어떻게 변경하나요?">

이전처럼 `next-i18next/client`의 `useChangeLanguage`를 사용하세요. 언어 쿠키(기본값 `i18next`)를 기록하고, 클라이언트 언어를 전환한 뒤 `router.refresh()`를 호출해 Server Components가 다시 렌더링되도록 합니다. URL은 바뀌지 않습니다.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="`next-i18next` 어댑터는 Turbopack과 webpack에서 동작하나요?">

네. `createNextI18n()`은 `next-i18next`, `react-i18next`, `i18next`의 alias를 `turbopack.resolveAlias`와 webpack `resolve.alias` 모두에 등록하고, 이 패키지들을 `transpilePackages`에 추가합니다. Pages Router에는 마지막 단계가 필요합니다. 그렇지 않으면 Node가 서버에서 원본 라이브러리를 로드합니다. 기존 `webpack` 함수도 계속 실행됩니다.

</Question>

</FAQ>

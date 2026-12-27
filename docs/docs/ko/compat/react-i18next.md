---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: react-i18next 호환 어댑터"
description: "react-i18next 코드를 그대로 두고 Intlayer로 제공하세요. @intlayer/react-i18next를 설치하고 import에 별칭을 지정한 뒤, 어댑터가 내부적으로 무엇을 바꾸는지 확인하세요."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - 마이그레이션
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "플러그인 이름을 `reactI18next()`로 변경"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next: react-i18next 호환 어댑터

완전하고 상세한 단계별 튜토리얼은 [react-i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)를 참고하세요.

- [react-i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)

Intlayer의 compat adapter를 사용하면 소스 코드 import에 변경 없이 `react-i18next`에서 마이그레이션할 수 있습니다.

## 수행할 작업

프로젝트를 초기화하려면 다음을 실행하세요:

```bash
npx intlayer init --interactive
```

초기화 중에 Intlayer는 `@intlayer/react-i18next`를 설치하고 `intlayer.config.ts`를 생성합니다. bundler(예: Vite)에서 Intlayer plugin을 적용하세요:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Astro에서는 `astro-intlayer/compat`의 통합을 사용하세요. `intlayer()`와 Vite 플러그인을 대체하며, `react-i18next` import는 그대로 유지됩니다:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## 내부 동작 원리

`reactI18next()`은 핵심 `vite-intlayer` plugin을 래핑하고 `react-i18next` 및 `i18next`에 대한 resolve alias를 주입하여 `@intlayer/react-i18next` 및 `@intlayer/i18next`로 리디렉션합니다.

- **`useTranslation` & `withTranslation`:** Intlayer의 기본 hook을 기반으로 다시 작성되었으며, dictionary key에 TypeScript 자동 완성을 제공합니다. namespace(예: `t('namespace:key')`)와 `initReactI18next`로 등록한 i18next instance의 `fallbackNS`를 지원합니다. i18next의 `CustomTypeOptions['fallbackNS']`에 선언한 namespace의 key도 타입 검사를 통과합니다. React가 렌더링된 텍스트를 이스케이프하므로 보간 값은 HTML 이스케이프하지 않습니다.
- **복수형 & Context:** 네이티브 `Intl.PluralRules` 및 context 접미사(`key_male`)를 사용하여 i18next의 접미사 기반 복수화(`key_one`, `key_other`)를 처리합니다.
- **`<Trans>` Component:** `components` prop, 객체 및 배열 형식, React 노드에 직접 매핑되는 번호 태그 `<1>...</1>`(중첩 태그 `<1>a <1>b</1></1>` 포함)를 지원하도록 다시 구현되었습니다. `defaults`가 없으면 children이 기본 메시지가 되고, `i18nKey`가 없으면 key로도 사용됩니다. `values`로 전달한 값은 텍스트로 렌더링됩니다. react-i18next와 마찬가지로 값 안의 마크업은 element가 되지 않습니다.
- **`i18n` instance:** 대규모 JSON 파일을 가져오지 않고 Intlayer에서 직접 key를 해석하므로 번들 크기가 훨씬 작아집니다. `initReactI18next`로 등록했거나 `I18nextProvider`에 전달한 instance의 언어가 컴포넌트를 결정합니다. `init({ lng })`와 `i18n.changeLanguage()`가 locale을 전환하며, Intlayer provider의 locale(라우팅, 저장소)도 함께 동기화됩니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer에서 `initReactI18next`와 `I18nextProvider`를 계속 사용할 수 있나요?">

네. `initReactI18next`로 등록하거나 `I18nextProvider`에 전달한 인스턴스의 언어가 컴포넌트를 제어하며, `i18n.changeLanguage()`로 locale을 전환합니다. Intlayer provider는 이 인스턴스와 동기화됩니다. `resources` 옵션과 그 JSON import는 제거하세요. 어댑터는 이를 무시하고 컴파일된 dictionary를 읽습니다.

</Question>

<Question title="`useTranslation`에서 번역 값이 HTML-escape되지 않는 이유는 무엇인가요?">

`useTranslation`과 `<Trans>`는 React가 렌더링하는 텍스트를 이미 escape하므로 보간된 값을 escape하지 않습니다. 두 번 escape하면 화면에 `&amp;` 같은 entity가 표시됩니다. `values`를 통해 `<Trans>`에 전달한 값도 텍스트로 렌더링되므로, 사용자가 입력한 값 안의 마크업은 element가 되지 않습니다.

</Question>

<Question title="`react-i18next`와 `i18next`용 커스텀 Vite alias가 필요한가요?">

아니요. `@intlayer/react-i18next/plugin`의 `reactI18next()`이 두 alias를 추가하고 Intlayer 빌드를 실행하므로 import는 그대로 둘 수 있습니다. TypeScript는 번들러 alias를 따라가지 않으므로, 키를 dictionary 기준으로 검사하려면 `@intlayer/react-i18next`에서 import하세요.

</Question>

</FAQ>

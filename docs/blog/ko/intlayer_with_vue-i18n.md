---
createdAt: 2025-08-23
updatedAt: 2026-12-19
priority: 8
title: "Intlayer로 vue-i18n JSON 번역 자동화하기"
description: 포괄적인 Vue.js 국제화 솔루션을 위해 Intlayer를 vue-i18n과 통합하기
keywords:
  - vue-i18n
  - Intlayer
  - 국제화
  - 블로그
  - Vue.js
  - Nuxt
  - JavaScript
  - Vue
slugs:
  - blog
  - intlayer-with-vue-i18n
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: loadJSON 플러그인 추가
  - version: 7.0.0
    date: 2025-10-29
    changes: syncJSON 플러그인으로 변경 및 전면 개편
author: aymericzip
---

# vue-i18n과 Intlayer를 활용한 Vue.js 국제화(i18n)

<iframe title="Intlayer를 사용하여 vue-i18n JSON 번역 자동화하는 방법" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 목차

<TOC/>

## Intlayer란 무엇인가?

**Intlayer**는 전통적인 i18n 솔루션의 한계를 극복하기 위해 설계된 혁신적이고 오픈 소스인 국제화 라이브러리입니다. Vue.js 및 Nuxt 애플리케이션에서 콘텐츠 관리를 위한 현대적인 접근 방식을 제공합니다.

vue-i18n과의 구체적인 비교는 저희 [vue-i18n vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/vue-i18n_vs_intlayer.md) 블로그 게시물을 참고하세요.

- [vue-i18n vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/vue-i18n_vs_intlayer.md)

## 왜 Intlayer를 vue-i18n과 결합해야 할까요?

Intlayer는 훌륭한 독립형 i18n 솔루션을 제공하지만(자세한 내용은 저희 [Vue.js 통합 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+vue.md)를 참조), 다음과 같은 여러 이유로 vue-i18n과 결합하여 사용할 수 있습니다:

- [Vue.js 통합 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+vue.md)

1. **기존 코드베이스**: 이미 구축된 vue-i18n 구현이 있으며 Intlayer의 향상된 개발자 경험으로 점진적으로 마이그레이션하고자 합니다.
2. **레거시 요구사항**: 프로젝트가 기존 vue-i18n 플러그인 또는 워크플로우와의 호환성을 필요로 합니다.
3. **팀 친숙도**: 팀이 vue-i18n에 익숙하지만 더 나은 콘텐츠 관리를 원합니다.
4. **Intlayer 기능 사용**: 콘텐츠 선언, 번역 자동화, 번역 테스트 등 Intlayer의 기능을 사용하고자 합니다.

**이를 위해 Intlayer는 vue-i18n의 어댑터로 구현되어 CLI 또는 CI/CD 파이프라인에서 JSON 번역 자동화, 번역 테스트 등을 지원할 수 있습니다.**

이 가이드는 vue-i18n과의 호환성을 유지하면서 Intlayer의 우수한 콘텐츠 선언 시스템을 활용하는 방법을 보여줍니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## vue-i18n과 함께 Intlayer 설정 단계별 가이드

<Steps>
<Step number={1} title="의존성 설치">

선호하는 패키지 관리자를 사용하여 필요한 패키지를 설치하세요:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

> `--interactive` 플래그는 선택 사항입니다. AI 에이전트인 경우 `npx intlayer init`를 사용하세요.

> 이 명령은 환경을 감지하고 필요한 패키지를 설치합니다. 예를 들어:

```bash packageManager="npm"
npm install intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer --dev
```

```bash packageManager="bun"
bun add intlayer --dev
```

**패키지 설명:**

- **intlayer**: 콘텐츠 선언 및 관리를 위한 핵심 라이브러리

</Step>
<Step number={2} title="Intlayer가 JSON 파일을 가리키게 하기">

지원하는 로케일을 정의하기 위해 Intlayer 구성 파일을 만듭니다:

vue-i18n JSON 파일을 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 선언하세요:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH], // 지원하는 로케일 목록
    defaultLocale: Locales.ENGLISH, // 기본 로케일 설정
  },
  content: [
    {
      format: "vue-i18n",
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Intlayer는 이 JSON 파일을 구조를 바꾸지 않고 라이브러리 형식 그대로 읽고 씁니다.

만약 JSON을 intlayer 콘텐츠 선언 파일(`.content` 파일)과 공존시키고 싶다면, Intlayer는 다음과 같이 처리합니다:

1. JSON과 콘텐츠 선언 파일을 모두 로드하여 intlayer 사전으로 변환합니다.
2. JSON과 콘텐츠 선언 파일 사이에 충돌이 있으면, Intlayer는 규칙과 콘텐츠 선언 파일의 `priority`에 따라 모든 딕셔너리를 병합합니다.

CLI를 사용하여 JSON을 번역하거나 CMS를 통해 변경이 이루어지면, Intlayer는 새로운 번역으로 JSON 파일을 업데이트합니다.

[콘텐츠 규칙 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)를 참고하세요.

- [콘텐츠 규칙 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)

</Step>

</Steps>

## Git 설정

생성된 파일을 버전 관리에서 제외하세요:

```plaintext fileName=".gitignore"
# Intlayer에서 생성된 파일 무시
.intlayer
```

이 파일들은 빌드 과정에서 자동으로 다시 생성되므로 저장소에 커밋할 필요가 없습니다.

### VS Code 확장 프로그램

개발자 경험 향상을 위해 공식 **Intlayer VS Code 확장 프로그램**을 설치하세요:

- [VS Code 마켓플레이스에서 설치하기](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

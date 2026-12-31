---
createdAt: 2024-08-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer 설정 (intlayer.config.ts)"
description: 애플리케이션에 Intlayer를 구성하는 방법을 알아보세요. 필요에 따라 Intlayer를 맞춤설정하는 데 사용할 수 있는 다양한 설정과 옵션을 이해하세요.
keywords:
  - 구성
  - 설정
  - 맞춤설정
  - Intlayer
  - 옵션
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "`analytics.deviceSignature`, `analytics.auth` 추가"
  - version: 10.0.0
    date: 2026-12-30
    changes: "AI provider `claude-code`, `codex`, `opencode` 추가. `studio.backendURL`을 `auth.backendURL`로 이동, 이전 키도 계속 동작"
  - version: 10.0.0
    date: 2026-12-21
    changes: "`system` 폴더(`dictionariesDir`, `mainDir`, `cacheDir`…)를 `system.dir`로 대체: 생성되는 모든 폴더가 여기서 파생됩니다. 설정 파일을 업데이트하려면 `npx intlayer config migrate`를 실행하세요. `system.codeDir`와 `system.excludedPath`를 콘텐츠 규칙의 `code`와 `exclude`로 대체. `codeDir`, `excludedPath`, `outputFormat`을 `system`으로 이동하고 `liveSync`를 `liveContent`로 이름 변경. `excludedPath`는 기본적으로 `out`과 다른 빌드 출력을 제외하고, `.gitignore`처럼 이름을 해석하며 추출에도 적용됩니다. `flags`, `experiments`, `database` 문서화. `content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` 및 sync 플러그인을 콘텐츠 규칙으로 교체. `codeDir`와 `excludedPath`는 `system`으로, `watch`와 `formatCommand`는 `build`로 이동. `editor`가 `auth`, `editor`, `studio`, `liveContent`로 나뉩니다: 인증 정보와 `applicationURL`은 `auth`로, `cmsURL`과 `backendURL`은 `studio`로, `liveSync*` 필드는 `liveContent`로 이동하며, `editorURL`은 `editor.url`이 됩니다. 설정 파일을 업데이트하려면 `npx intlayer config migrate`를 실행하세요. `liveSyncURL`은 선택 사항이며 origin만 받습니다. live 라우트는 `/_intlayer` 아래에 있으며, 설정하지 않으면 페이지의 origin에 있습니다. `liveSyncPort`의 기본값은 `liveSyncURL`의 포트입니다"
  - version: 9.11.0
    date: 2026-12-08
    changes: "`excludedPath`에서 test 및 spec 파일을 기본으로 제외"
  - version: 9.10.0
    date: 2026-12-04
    changes: "구성 파일을 상속하는 `preset` 필드 추가"
  - version: 9.9.7
    date: 2026-12-02
    changes: "기본적으로 `description` 추출, `compiler.extractAttributes`, `compiler.extractComponentProps` 및 `compiler.cache` 옵션 추가"
  - version: 9.3.3
    date: 2026-08-22
    changes: "`@intlayer/analytics`가 설치되면 애널리틱스를 기본적으로 활성화"
  - version: 9.1.3
    date: 2026-08-06
    changes: "`routing.enableProxy`를 3상태로 변경: 미설정(auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "`analytics` 구성 추가. Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "사전 구성에 `format` 옵션 추가"
  - version: 8.9.4
    date: 2026-05-12
    changes: "LM Studio 공급자 지원 추가"
  - version: 8.7.0
    date: 2026-04-08
    changes: "빌드 구성에 `prune` 및 `minify` 옵션 추가. `currentDomain` 옵션 추가"
  - version: 8.4.0
    date: 2026-03-20
    changes: "'compiler.output' 및 'dictionary.fill'에 대해 로케일별 객체 표기법 지원 추가"
  - version: 8.3.0
    date: 2026-03-11
    changes: "'content' 구성에서 'system' 구성으로 'baseDir' 이동"
  - version: 8.2.0
    date: 2026-03-09
    changes: "컴파일러 옵션 업데이트, 'output' 및 'noMetadata' 지원 추가"
  - version: 8.1.7
    date: 2026-02-25
    changes: "컴파일러 옵션 업데이트"
  - version: 8.1.5
    date: 2026-02-23
    changes: "컴파일러 'build-only' 옵션 및 딕셔너리 키 접두사 추가"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face 및 Together AI 프로바이더 지원 추가"
  - version: 8.0.5
    date: 2026-02-06
    changes: "AI 구성에 `dataSerialization` 추가"
  - version: 8.0.0
    date: 2026-01-24
    changes: "기본 메커니즘을 더 잘 설명하기 위해 `live` 임포트 모드를 `fetch`로 변경. 빌드 구성 `importMode`를 `dictionary` 구성으로 이동. 라우팅 구성에 `rewrite` 옵션 추가. 콘텐츠 구성에서 시스템 구성을 분리함. 내부 경로를 `system` 속성으로 이동. 콘텐츠 파일과 코드 변환을 분리하기 위해 `codeDir` 추가. 딕셔너리 옵션 `location` 및 `schema` 추가"
  - version: 7.5.1
    date: 2026-01-10
    changes: "JSON5 및 JSONC 파일 형식 지원 추가"
  - version: 7.5.0
    date: 2025-12-17
    changes: "`buildMode` 옵션 추가"
  - version: 7.0.0
    date: 2025-10-25
    changes: "`dictionary` 구성 추가. `middleware`를 `routing` 구성으로 교체. `formatCommand` 옵션 추가"
  - version: 6.2.0
    date: 2025-10-12
    changes: "`excludedPath` 옵션 업데이트"
  - version: 6.0.2
    date: 2025-09-23
    changes: "`outputFormat` 옵션 추가"
  - version: 6.0.0
    date: 2025-09-21
    changes: "`dictionaryOutput` 필드 및 `i18nextResourcesDir` 필드 제거. `live` 임포트 모드 추가. `hotReload` 필드를 `liveSync`로 교체하고 `liveSyncPort`, `liveSyncURL` 필드 추가"
  - version: 5.6.1
    date: 2025-07-25
    changes: "`activateDynamicImport`를 `importMode` 옵션으로 교체"
  - version: 5.6.0
    date: 2025-07-13
    changes: "기본 `contentDir`를 `['src']`에서 `['.']`로 변경"
  - version: 5.5.11
    date: 2025-06-29
    changes: "`docs` 명령 추가"
author: aymericzip
---

# 설정

## 개요

Intlayer 구성 파일은 국제화, 라우팅, 콘텐츠 처리, 빌드를 제어합니다. 이 페이지에서는 모든 속성을 설명합니다.

## 목차

<TOC/>

## 구성 파일 지원

Intlayer는 JSON, JS, MJS 및 TS 구성 파일 형식을 허용합니다:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## 구성 파일 예시

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * 사용 가능한 모든 옵션을 보여주는 Intlayer 구성 파일 예시입니다.
 */
const config: IntlayerConfig = {
  /**
   * 다른 Intlayer 구성 파일을 기반으로 구성을 만듭니다.
   * 경로는 이를 선언한 파일을 기준으로 해석됩니다
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * 국제화 설정 구성.
   */
  internationalization: {
    /**
     * 애플리케이션에서 지원하는 로케일 목록.
     * 기본값: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * 각 딕셔너리에 정의되어야 하는 필수 로케일 목록.
     * 비어 있는 경우 `strict` 모드에서는 모든 로케일이 필수입니다.
     * 기본값: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * 국제화된 콘텐츠의 엄격도 수준.
     * - "strict": 선언된 로케일이 누락되거나 선언되지 않은 로케일이 사용된 경우 오류.
     * - "inclusive": 선언된 로케일이 누락된 경우 경고.
     * - "loose": 존재하는 모든 로케일을 수용.
     * 기본값: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * 요청된 로케일을 찾을 수 없을 때 폴백으로 사용되는 기본 로케일.
     * 기본값: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * 딕셔너리 작업 및 폴백 동작을 제어하는 설정.
   */
  dictionary: {
    /**
     * 딕셔너리 임포트 방법을 제어합니다.
     * - "static": 빌드 시 정적으로 임포트됩니다.
     * - "dynamic": Suspense를 사용하여 동적으로 임포트됩니다.
     * - "fetch": 런타임에 Live Content에서 가져옵니다.
     * 기본값: "static"
     */
    importMode: "static",

    /**
     * 딕셔너리의 기본 메시지 형식.
     * - "intlayer": 네이티브 Intlayer 형식.
     * - "icu": ICU 메시지 형식 (next-intl, react-intl…).
     * - "i18next": i18next 보간 형식.
     * - "vue-i18n": vue-i18n 형식.
     * - "po": GNU gettext 형식.
     * 기본값: "intlayer"
     */
    format: "intlayer",

    /**
     * 딕셔너리 파일의 물리적 위치.
     * - "local": 로컬 파일 시스템에 저장됩니다.
     * - "remote": Intlayer Studio에 저장됩니다.
     * - "hybrid": 로컬 및 Intlayer Studio 모두에 저장됩니다.
     * - "plugin" (또는 임의의 문자열): 플러그인이나 사용자 정의 소스에서 제공됩니다.
     * 기본값: "hybrid"
     */
    location: "hybrid",

    /**
     * 콘텐츠를 자동으로 변환할지 여부(예: Markdown을 HTML로).
     * 기본값: false
     */
    contentAutoTransformation: false,
  },

  /**
   * 라우팅 및 미들웨어 구성.
   */
  routing: {
    /**
     * 로케일 라우팅 전략.
     * - "prefix-no-default": 기본 언어를 제외한 모든 언어에 접두사 사용(예: /dashboard, /fr/dashboard).
     * - "prefix-all": 모든 언어에 접두사 사용(예: /en/dashboard, /fr/dashboard).
     * - "no-prefix": URL에 로케일을 표시하지 않음.
     * - "search-params": ?locale=... 사용
     * 기본값: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Intlayer 로케일 라우팅 프록시(미들웨어)를 활성화합니다.
     * dev, preview, SSR에서 로케일 감지, 리디렉션, 리라이트를 처리합니다.
     * - 미설정(auto): dev 및 preview 서버는 쿠키와 헤더에 저장된 로케일을 무시하여
     *   라우팅을 URL 기반으로 유지합니다. 접두사 해석, 로케일 저장,
     *   Accept-Language 감지는 계속 동작합니다.
     *   프로덕션에서는 `true`와 동일하게 동작합니다.
     * - true: 모든 환경에서 완전한 동작.
     * - false: 로케일 라우팅 없음.
     * 기본값: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * 사용자가 선택한 로케일 저장 위치.
     * 옵션: 'cookie', 'localStorage', 'sessionStorage', 'header' 또는 이들의 배열.
     * 기본값: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * 애플리케이션 URL의 기본 경로.
     * 기본값: ""
     */
    basePath: "",

    /**
     * 특정 로케일 경로에 대한 사용자 정의 URL 재작성 규칙.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * 도메인 기반 라우팅을 위해 로케일을 도메인 호스트 이름에 매핑합니다.
     * 이 로케일의 URL은 절대 URL이 됩니다(예: https://intlayer.cn/).
     * 도메인이 로케일을 의미하므로 경로에 로케일 접두사가 추가되지 않습니다.
     * 기본값: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * 콘텐츠 위치: `.content` 파일, 라이브러리의 메시지 파일,
   * 추출 대상과 AI 번역 대상.
   * 기본값: 프로젝트의 모든 `.content.*` 파일.
   */
  content: [
    {
      // 컴포넌트에서 추출된 콘텐츠는 컴포넌트 옆으로
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // 기존 라이브러리의 메시지 파일
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
      // 제외할 경로. 설정하면 기본 목록을 대체합니다
      exclude: ["**/node_modules/**", "**/*.stories.*"],
    },
    {
      // 프로젝트 밖의 코드, 예: 디자인 시스템
      code: "../../packages/design-system/src/**",
    },
  ],

  /**
   * 프로젝트를 Intlayer 플랫폼에 연결하는 인증 정보.
   */
  auth: {
    /**
     * 프로젝트의 액세스 키 (Intlayer Studio에서 발급).
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * 오리진 검증을 위한 애플리케이션 URL.
     * 기본값: undefined
     */
    applicationURL: "http://localhost:3000",

    /**
     * 백엔드 API 서버 URL.
     * 기본값: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",
  },

  /**
   * 비주얼 에디터 구성.
   */
  editor: {
    /**
     * 비주얼 에디터 활성화 여부.
     * 기본값: false
     */
    enabled: true,

    /**
     * 로컬 에디터 서버 포트.
     * 기본값: 8000
     */
    port: 8000,

    /**
     * 에디터 공개 URL.
     * 기본값: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Intlayer Studio 구성.
   */
  studio: {
    /**
     * 빌드 시 Intlayer Studio의 딕셔너리를 불러옵니다.
     * 기본값: true
     */
    enabled: true,

    /**
     * Intlayer Studio URL.
     * 기본값: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * 딕셔너리가 로컬과 Studio에 모두 있을 때 우선하는 쪽.
     * 기본값: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Live Content 설정.
   *
   * 프로덕션 애플리케이션의 콘텐츠를
   * 재빌드나 재배포 없이 업데이트합니다.
   */
  liveContent: {
    /**
     * 런타임 콘텐츠 업데이트를 활성화할지 여부.
     * 기본값: false
     */
    enabled: true,
  },

  /**
   * 애널리틱스(analytics) 구성.
   */
  analytics: {
    /**
     * 애널리틱스 수집 활성화 여부(페이지 뷰, 콘텐츠 노출, A/B 이벤트).
     * `@intlayer/analytics`가 설치되어 있고 귀속(attribution)을 위해 `auth.clientId`가 설정되어 있어야 합니다.
     * 기본값: true
     */
    enabled: true,

    /**
     * 백엔드로 자동 일괄 전송하는 간격(밀리초).
     * 기본값: 20000
     */
    flushInterval: 20000,

    /**
     * 기록할 세션의 비율, 0(없음)에서 1(전체) 사이.
     * 기본값: 1
     */
    sampleRate: 1,

    /**
     * 프로젝트 멤버를 인식하기 위해 기기의 특성(화면, 프로세서 코어, 플랫폼 등)을 읽을지 여부.
     * Intlayer provider의 `isCookieEnabled`가 `false`인 동안에는 읽지 않습니다.
     * 기본값: false
     */
    deviceSignature: false,

    /**
     * `INTLAYER_SESSION` 쿠키로 서브도메인 간에 같은 방문을 유지합니다.
     * Intlayer provider의 `isCookieEnabled`가 `false`인 동안에는 쓰지 않습니다.
     * 기본값: false
     */
    crossDomain: false,

    /**
     * `identify()`에 전달되는 앱의 로그인한 사용자.
     */
    auth: {
      /**
       * 사용자 JWT의 신뢰할 수 있는 발급자.
       * 기본값: `database.auth.jwt`의 발급자
       */
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },

  /**
   * AI 기반 번역 및 생성 설정.
   */
  ai: {
    /**
     * 사용할 AI 프로바이더.
     * 옵션: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'googlegenerativeai', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai', 'claude-code', 'codex', 'opencode'
     * 기본값: 'openai'
     */
    provider: "openai",

    /**
     * 선택한 프로바이더에 사용할 모델.
     */
    model: "gpt-5.6-terra",

    /**
     * 프로바이더의 API 키.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * AI의 번역 생성을 돕기 위한 글로벌 컨텍스트.
     */
    applicationContext: "이것은 여행 예약 애플리케이션입니다.",

    /**
     * AI API의 기본 URL.
     */
    baseURL: "http://localhost:3000",

    /**
     * 데이터 직렬화 (Data Serialization)
     *
     * 옵션:
     * - "json": 기본값, 안정적임; 더 많은 토큰 소비.
     * - "toon": 더 빠르고 토큰 소모가 적지만 JSON보다 일관성이 낮음.
     *
     * 기본값: "json"
     */
    dataSerialization: "json",
  },

  /**
   * 빌드 및 최적화 설정.
   */
  build: {
    /**
     * 빌드 실행 모드.
     * - "auto": 애플리케이션 빌드 중 자동 빌드.
     * - "manual": 명시적인 빌드 명령 필요.
     * 기본값: "auto"
     */
    mode: "auto",

    /**
     * 개발 중 변경 사항을 감시하고 딕셔너리를 재생성할지 여부.
     * 기본값: 개발 모드에서 true
     */
    watch: true,

    /**
     * Intlayer가 작성하는 콘텐츠 파일을 포맷하는 명령.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * 사용되지 않는 딕셔너리를 제거하여 최종 번들을 최적화할지 여부.
     * 기본값: 프로덕션 환경에서 true
     */
    optimize: true,

    /**
     * 번들 크기를 줄이기 위해 딕셔너리를 압축(Minify)합니다.
     * 기본값: false
     *
     * 주의:
     * - `optimize`가 비활성화된 경우 이 옵션은 무시됩니다.
     * - `editor.enabled`가 true인 경우 이 옵션은 무시됩니다.
     */
    minify: false,

    /**
     * 딕셔너리에서 사용하지 않는 키를 제거합니다.
     * 기본값: false
     *
     * 주의:
     * - `optimize`가 비활성화된 경우 이 옵션은 무시됩니다.
     */
    purge: false,

    /**
     * 로케일별 사전 청크를 해당 청크를 사용하는 코드 분할 경계 단위로 그룹화하여, 지연 로딩된 페이지가 한 번의 요청으로 콘텐츠를 가져오도록
     * 합니다.
     * 기본값: true
     *
     * 주의:
     * - `importMode: 'dynamic'`을 사용하는 사전에만 적용됩니다.
     */
    chunkGrouping: true,

    /**
     * 청크가 렌더링된 후 가져오는 대신, 해당 청크를 사용하는 사전을 함께 로드합니다. 읽기는 지연되지 않고 동기적으로 렌더링되므로 탐색 시
     * 로딩 상태가 더 이상 깜박이지 않습니다.
     * 기본값: true
     *
     * 주의:
     * - 해결된 로케일만 대기하므로 페이지는 표시하는 언어만 다운로드합니다.
     */
    dictionariesPreload: true,

    /**
     * 빌드 중에 TypeScript 타입 체크를 수행할지 여부.
     * 기본값: false
     */
    checkTypes: false,
  },

  /**
   * 로거 구성.
   */
  log: {
    /**
     * 로깅 모드.
     * - "default": 표준 로깅.
     * - "verbose": 디버깅을 위한 상세 로깅.
     * - "disabled": 로깅 비활성화.
     * 기본값: "default"
     */
    mode: "default",

    /**
     * 모든 로그 메시지의 접두사.
     * 기본값: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * 시스템 구성 (고급 용도)
   */
  system: {
    /**
     * 생성되는 딕셔너리 엔트리 포인트의 형식.
     * 기본값: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Intlayer가 생성하는 모든 파일의 디렉터리, `baseDir` 기준 상대 경로.
     * 기본값: ".intlayer"
     */
    dir: ".intlayer",
  },

  /**
   * 컴파일러 구성 (고급 용도)
   */
  compiler: {
    /**
     * 컴파일러 활성화 여부.
     *
     * - false: 컴파일러 비활성화.
     * - true: 컴파일러 활성화.
     * - "build-only": 빠른 시작을 위해 개발 단계에서는 컴파일러 건너뜀.
     *
     * 기본값: false
     */
    enabled: true,

    /**
     * 변환 후 컴포넌트를 저장할지 여부.
     * 이렇게 하면 컴파일러를 한 번 실행하여 앱을 변환한 다음 나중에 제거할 수 있습니다.
     */
    saveComponents: false,
  },

  /**
   * 이름별 Zod 스키마.
   * - 딕셔너리의 콘텐츠를 검증합니다 (`schema` 필드).
   * - Intlayer Database의 테이블을 정의합니다 (`database` 참고).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: 테이블이 되는 스키마와 그 옵션.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * 키별 feature flag. `useFlag` 또는 `getFlag`로 읽습니다.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * 플래그에 대한 실험: 누가 어떤 값을 받는지,
   * 그리고 플래그를 따르는 딕셔너리와 테이블.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## 구성 참조

### 국제화 구성 (Internationalization)

사용 가능한 로케일과 애플리케이션의 기본 로케일을 포함하여 국제화와 관련된 설정을 정의합니다.

| 필드              | 설명                                                              | 타입       | 기본값              | 예시                 | 참고                                                                                                                                                                                                                                                                                 |
| ----------------- | ----------------------------------------------------------------- | ---------- | ------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `locales`         | 애플리케이션에서 지원하는 로케일 목록.                            | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                      |
| `requiredLocales` | 애플리케이션에서 필수적인 로케일 목록.                            | `string[]` | `[]`                | `[]`                 | • 비어 있는 경우 `strict` 모드에서는 모든 로케일이 필수입니다.<br/>• 필수 로케일이 `locales` 필드에도 정의되어 있는지 확인하세요.                                                                                                                                                    |
| `strictMode`      | TypeScript를 사용하여 국제화된 콘텐츠의 강력한 구현을 보장합니다. | `string`   | `'inclusive'`       |                      | • `"strict"`인 경우: `t` 함수는 선언된 모든 로케일이 정의되어야 하며, 누락되거나 선언되지 않은 경우 오류를 발생시킵니다.<br/>• `"inclusive"`인 경우: 로케일 누락 시 경고를 표시하지만, 선언되지 않은 로케일도 수용합니다.<br/>• `"loose"`인 경우: 존재하는 모든 로케일을 수용합니다. |
| `defaultLocale`   | 요청된 로케일을 찾을 수 없을 때 폴백으로 사용되는 기본 로케일.    | `string`   | `Locales.ENGLISH`   | `'en'`               | URL, 쿠키 또는 헤더에 로케일이 지정되지 않은 경우 로케일을 결정하는 데 사용됩니다.                                                                                                                                                                                                   |

### 인증 구성 (Auth)

프로젝트를 Intlayer 플랫폼(Studio, Live Content, Intlayer Database, feature flag, analytics)에 연결하는 자격 증명과 애플리케이션의 URL을 정의합니다.

| 필드             | 설명                                                                                                                                                             | 타입                              | 기본값                      | 예시                                                    | 참고                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clientId`       | oAuth2를 통해 백엔드에서 intlayer 패키지가 인증할 수 있도록 합니다. 액세스 토큰을 받으려면 [Intlayer Studio](https://studio.intlayer.org/projects)로 이동하세요. | `string` &#124; <br/> `undefined` | `undefined`                 |                                                         | 비밀로 유지해야 하며 환경 변수를 사용하세요.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `clientSecret`   | oAuth2를 통해 백엔드에서 intlayer 패키지가 인증할 수 있도록 합니다. 액세스 토큰을 받으려면 [Intlayer Studio](https://studio.intlayer.org/projects)로 이동하세요. | `string` &#124; <br/> `undefined` | `undefined`                 |                                                         | 비밀로 유지해야 하며 환경 변수를 사용하세요.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `applicationURL` | 애플리케이션의 URL. 비주얼 에디터와 Studio가 이 URL을 엽니다.                                                                                                    | `string`                          | `undefined`                 | `'http://localhost:3000'` <br/> `'https://example.com'` | • `clientId`와 함께 필수입니다. 이 도메인과 하위 도메인의 페이지만 공개 키를 사용할 수 있습니다: 애널리틱스, 다른 origin의 Live Content, Intlayer Database. 변경한 뒤 `npx intlayer config push`를 실행하세요.<br/>• [환경](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md#use-environments)마다 어떤 도메인이든 자체 URL을 가질 수 있습니다: `npx intlayer config push --env staging`.<br/>• 애플리케이션마다 프로젝트를 하나씩 사용하세요. 프로젝트끼리 [사전을 공유](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#projectids-string)할 수 있습니다. |
| `backendURL`     | 백엔드 서버 URL.                                                                                                                                                 | `string`                          | `https://back.intlayer.org` | `http://localhost:4000`                                 |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

### 에디터 구성 (Editor)

서버 포트 및 활성화 상태를 포함하여 시각적 에디터 설정을 정의합니다.

| 필드      | 설명                                                     | 타입      | 기본값                    | 예시                                                                                            | 참고                                                                                                                                                                                                         |
| --------- | -------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled` | 애플리케이션이 시각적 에디터와 상호작용해야 하는지 여부. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • `false`인 경우 에디터가 애플리케이션과 상호작용할 수 없습니다.<br/>• 특정 환경에서 이를 비활성화하면 보안이 강화됩니다.                                                                                    |
| `port`    | 시각적 에디터 서버에서 사용되는 포트.                    | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                              |
| `url`     | 에디터 서버의 URL.                                       | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • 애플리케이션과 상호작용할 수 있는 오리진을 제한하는 데 사용됩니다.<br/>• `'*'`로 설정하면 모든 오리진에서 접근 가능합니다.<br/>• 포트가 변경되거나 에디터가 다른 도메인에 호스팅되는 경우 설정해야 합니다. |

### Studio 구성 (Studio)

Intlayer Studio가 실행되는 위치와 그 사전이 로컬 사전과 병합되는 방식을 정의합니다.

| 필드                         | 설명                                                         | 타입      | 기본값                          | 예시                            | 참고                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------ | --------- | ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | build 시 Studio의 사전을 불러옵니다.                         | `boolean` | `true`                          | `false`                         | `auth.clientId`와 `auth.clientSecret`이 필요합니다.                                                                   |
| `url`                        | Intlayer Studio URL.                                         | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                       |
| `dictionaryPriorityStrategy` | 로컬 및 원격 딕셔너리가 모두 있을 때 딕셔너리 우선순위 전략. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: 원격 딕셔너리가 로컬보다 우선합니다.<br/>• `'local_first'`: 로컬 딕셔너리가 원격보다 우선합니다. |

### Live Content 구성 (Live Content)

Live Content는 실행 중인 애플리케이션의 콘텐츠를 프로덕션에서도 재빌드나 재배포 없이 업데이트합니다. Intlayer Studio나 비주얼 에디터에서 한 편집이 열려 있는 페이지에 반영됩니다. [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)를 참고하세요.

| 필드      | 설명                                                                                     | 타입      | 기본값                        | 예시                      | 참고                                                                                                                                                      |
| --------- | ---------------------------------------------------------------------------------------- | --------- | ----------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Studio, 비주얼 에디터 또는 백엔드에서 콘텐츠가 바뀌면 열려 있는 페이지를 업데이트합니다. | `boolean` | `false`                       | `true`                    | • Live Content 없이 빌드하면 해당 코드가 번들에서 제외됩니다.<br/>• 페이지는 `intlayer live`에서 콘텐츠를 읽습니다. 애플리케이션 가까이에서 호스팅하세요. |
| `port`    | 포트 없이 시작할 때(프록시 없음) `intlayer live`가 수신하는 포트.                        | `number`  | `url`의 포트, 없으면 `4000`   | `4000`                    |                                                                                                                                                           |
| `url`     | `intlayer live`의 origin(경로 없음). live 라우트는 항상 `/_intlayer` 아래에 있습니다.    | `string`  | `undefined` (페이지의 origin) | `'http://localhost:4000'` | • 프록시 모드(`intlayer live 3000:4143`)에서는 설정하지 마세요.<br/>• `intlayer live`가 자체 포트에서 실행될 때와 React Native에서는 설정하세요.          |

### 애널리틱스 구성 (Analytics)

Intlayer 애널리틱스와 관련된 설정을 정의합니다: 사용자에게 실제로 표시되는 콘텐츠(페이지 뷰, 콘텐츠 노출)를 수집하고 콘텐츠에 대한 A/B 테스트를 지원합니다.

애널리틱스는 옵트아웃 방식입니다: 기본적으로 활성화되어 있으며, [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md) 패키지가 설치되고 **그리고** 귀속을 위한 프로젝트 키(`auth.clientId`)가 구성되는 즉시 수집을 시작합니다. `analytics.enabled`를 `false`로 설정하거나 패키지를 설치하지 않으면, 전체 애널리틱스 통합이 애플리케이션 번들에서 데드 코드 제거(dead-code elimination)됩니다.

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md)

| 필드              | 설명                                                                                                                                                                                                                                            | 타입                                                                 | 기본값                       | 예시             | 참고                                                                                                                                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`         | 애널리틱스 수집을 활성화합니다(페이지 뷰, 콘텐츠 노출, A/B 이벤트).                                                                                                                                                                             | `boolean`                                                            | `true`                       | `false`          | `@intlayer/analytics`가 설치되어 있고 귀속을 위해 `auth.clientId`가 설정되어 있어야 합니다. 그렇지 않으면 `enabled`가 `true`여도 애널리틱스는 비활성 상태로 유지됩니다. |
| `flushInterval`   | 백엔드로 자동 일괄 전송하는 간격(밀리초).                                                                                                                                                                                                       | `number`                                                             | `20000`                      | `10000`          |                                                                                                                                                                         |
| `sampleRate`      | 기록할 세션의 비율, `0`(없음)에서 `1`(전체) 사이.                                                                                                                                                                                               | `number`                                                             | `1`                          | `0.5`            | 샘플링은 세션별로 결정적이므로, 기록된 세션은 자신의 모든 이벤트를 보고합니다(부분 퍼널 없음).                                                                          |
| `deviceSignature` | [프로젝트 멤버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md#내-팀)를 인식하기 위해 기기의 특성(화면, 프로세서 코어, 플랫폼, 터치 포인트, 시간대, 언어)을 읽습니다.                                               | `boolean`                                                            | `false`                      | `true`           | Intlayer provider의 `isCookieEnabled` 옵션이 `false`인 동안에는 읽지 않습니다.                                                                                          |
| `crossDomain`     | `INTLAYER_SESSION` 쿠키(30분)로 사이트의 [서브도메인 간에 같은 방문](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md#서브도메인-간-방문)을 유지합니다.                                                               | `boolean`                                                            | `false`                      | `true`           | 각 애플리케이션에서 켜세요. Intlayer provider의 `isCookieEnabled` 옵션이 `false`인 동안에는 쓰지 않습니다.                                                              |
| `domains`         | 앱이 제공되며 방문이 같은 보고서에 합산되는 [다른 도메인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md#여러-도메인의-사이트). `auth.applicationURL`의 도메인, 그 서브도메인, `routing.domains`는 항상 허용됩니다. | `string[]`                                                           | `undefined`                  | `['example.cn']` | 변경 후 `npx intlayer config push`를 실행하세요. 브라우저 번들에는 포함되지 않습니다.                                                                                   |
| `auth.jwt`        | `identify()`에 전달되는 JWT의 신뢰할 수 있는 발급자.                                                                                                                                                                                            | `{ jwksURL: string; issuer: string; audience: string }` 또는 그 배열 | `database.auth.jwt`의 발급자 |                  | 변경 후 `npx intlayer config push`를 실행하세요. 브라우저 번들에는 포함되지 않습니다.                                                                                   |

### 라우팅 구성 (Routing)

URL 구조, 로케일 저장 및 미들웨어 처리를 포함하여 라우팅 동작을 제어하기 위한 설정입니다.

| 필드          | 설명                                                                                                                                                                               | 타입                                                                                                                                                                                                         | 기본값                 | 예시                                                                                                                                                                                         | 참고                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | 로케일 처리를 위한 URL 라우팅 모드.                                                                                                                                                | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) 또는 `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: 로케일이 다른 수단으로 관리됨. `'search-params'`: `/dashboard?locale=fr` | 쿠키나 로컬 스토리지 관리에는 영향을 주지 않습니다.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `enableProxy` | Intlayer 로케일 라우팅 프록시(미들웨어)를 활성화합니다.                                                                                                                            | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                       | • 미설정(auto): dev 및 preview 서버는 쿠키/헤더에 저장된 로케일을 리디렉션 소스로 무시합니다. 접두사, 저장, `Accept-Language` 감지는 계속 동작합니다. 프로덕션에서는 `true`와 동일합니다.<br/>• `true`: 어디서나 완전한 동작.<br/>• `false`: 로케일 라우팅 없음. Next.js에서는 `intlayerProxy` 미들웨어가 패스스루가 됩니다.                                                                                                                                |
| `storage`     | 클라이언트에서 로케일을 저장하기 위한 구성.                                                                                                                                        | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                           | 아래의 저장소 옵션 표를 참조하세요.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `basePath`    | 애플리케이션 URL의 기본 경로.                                                                                                                                                      | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                  | • 앱이 `https://example.com/my-app`에 있으면 `basePath`는 `'/my-app'`이고 URL은 `https://example.com/my-app/en`이 됩니다.<br/>• 프레임워크에도 같은 값을 설정하세요(Next.js의 `basePath`, Vite의 `base`, TanStack Router의 `basepath` 등).<br/>• `usePathname()`은 기본 경로와 로케일을 제외한 경로를 반환합니다.<br/>• `getLocalizedUrl()`은 기본 경로가 있는 URL에서는 이를 유지하고, 상대 경로에는 추가하지 않습니다. 라우터가 직접 추가하기 때문입니다. |
| `rewrite`     | 특정 로케일 경로에 대해 기본 라우팅 모드를 재정의하기 위한 사용자 정의 URL 재작성 규칙. 동적 `[param]` 매개변수를 지원합니다.                                                      | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | 아래 예시 참조                                                                                                                                                                               | • Rewrite 규칙은 `mode`보다 우선순위가 높습니다.<br/>• Next.js 및 Vite와 함께 작동합니다.<br/>• `getLocalizedUrl()`은 일치하는 규칙을 자동으로 적용합니다.<br/>• [사용자 정의 URL 재작성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_url_rewrites.md)을 참조하세요.                                                                                                                                                               |
| `domains`     | 도메인 기반 라우팅을 위해 로케일을 도메인 호스트 이름에 매핑합니다. 설정된 경우 로케일의 URL은 해당 도메인을 베이스(절대 URL)로 사용하며 경로에 로케일 접두사가 추가되지 않습니다. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                  | • 호스트 이름에 포함되지 않은 경우 기본 프로토콜은 `https://`입니다.<br/>• 도메인 자체가 로케일을 식별하므로 `/zh/` 접두사가 추가되지 않습니다.<br/>• `getLocalizedUrl('/', 'zh')`는 `https://intlayer.zh/`를 반환합니다.                                                                                                                                                                                                                                   |

**`rewrite` 예시**:

```typescript
routing: {
  mode: "prefix-no-default", // 폴백 전략
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### 저장소 옵션 (Storage Options)

| 값                 | 참고                                                                                                                                                                                            | 설명                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `'cookie'`         | • GDPR 준수를 위해 적절한 사용자 동의를 확인하세요.<br/>• `CookiesAttributes`를 통해 맞춤설정 가능 (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`).                | 로케일을 쿠키에 저장하며 클라이언트와 서버 측 모두에서 접근 가능합니다. |
| `'localStorage'`   | • 명시적으로 삭제하지 않는 한 만료되지 않습니다.<br/>• Intlayer Proxy는 접근할 수 없습니다.<br/>• `StorageAttributes`를 통해 맞춤설정 가능 (`{ type: 'localStorage', name: 'custom-locale' }`). | 만료 없이 브라우저에 로케일을 저장합니다(클라이언트 측 전용).           |
| `'sessionStorage'` | • 탭/창이 닫히면 삭제됩니다.<br/>• Intlayer Proxy는 접근할 수 없습니다.<br/>• `StorageAttributes`를 통해 맞춤설정 가능 (`{ type: 'sessionStorage', name: 'custom-locale' }`).                   | 페이지 세션 기간 동안 로케일을 저장합니다(클라이언트 측 전용).          |
| `'header'`         | • API 호출 시 유용합니다.<br/>• 클라이언트 측에서는 접근할 수 없습니다.<br/>• `StorageAttributes`를 통해 맞춤설정 가능 (`{ type: 'header', name: 'custom-locale' }`).                           | HTTP 헤더를 통해 로케일을 전송하거나 유지합니다(서버 측 전용).          |

#### 쿠키 속성 (Cookies Attributes)

쿠키 저장소를 사용하는 경우 추가 쿠키 속성을 구성할 수 있습니다:

| 필드       | 설명                                                                                                   | 타입                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `name`     | 쿠키 이름. 기본값: `'INTLAYER_LOCALE'`                                                                 | `string`                                              |
| `domain`   | 쿠키 도메인. 기본값: `undefined`                                                                       | `string`                                              |
| `path`     | 쿠키 경로. 기본값: `'/'`                                                                               | `string`                                              |
| `secure`   | HTTPS 필요 여부. 기본값: `undefined`                                                                   | `boolean`                                             |
| `httpOnly` | HTTP-only 플래그. 기본값: `undefined`                                                                  | `boolean`                                             |
| `sameSite` | SameSite 정책.                                                                                         | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | 숫자는 생성 후 일수를 나타내고, 날짜(또는 ISO 날짜 문자열)는 절대 만료 날짜입니다. 기본값: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | 생성 후 초 단위의 수명. `expires`보다 우선합니다. 기본값: `undefined`                                  | `number`                                              |

#### 저장소 속성 (Storage Attributes)

localStorage 또는 sessionStorage 사용 시:

| 필드   | 설명                                          | 타입                                             |
| ------ | --------------------------------------------- | ------------------------------------------------ |
| `type` | 저장소 유형.                                  | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | 스토리지 키 이름. 기본값: `'INTLAYER_LOCALE'` | `string`                                         |

#### 구성 예시

자주 사용하는 구성:

**기본 구성 (Standard)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**GDPR 준수 구성**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**검색 매개변수 모드 (Search Params)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**사용자 정의 저장소를 사용한 접두사 없는 모드 (No-Prefix)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**동적 경로를 포함한 사용자 정의 URL 재작성**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // 재작성되지 않은 경로에 대한 폴백
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### 콘텐츠 구성 (Content)

`content`는 콘텐츠 규칙 목록입니다: `.content` 파일과 메시지 파일의 위치, 컴파일러가 추출된 콘텐츠를 작성하는 위치, AI 번역이 갈 위치를 정합니다. 없으면 프로젝트의 모든 `.content.*` 파일을 읽습니다.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

프로젝트 밖에 있는 디자인 시스템을 기본 동작을 유지한 채 사용하려면 해당 코드를 지정하세요: `content: [{ code: "../../packages/design-system/src/**" }]`. `exclude`는 규칙과 그 코드, 콘텐츠에서 제외할 경로를 지정합니다.

모든 필드, 경로 변수, 형식, 레시피는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 참고하세요.

### 시스템 구성

Intlayer가 읽고 쓰는 경로. 내부용이며 거의 바꾸지 않습니다. 프로젝트 밖의 코드를 읽거나 폴더를 제외하려면 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)의 `code`와 `exclude`를 사용하세요.

| Field          | Description                                                                | Type                     | Default          | Example              | Note                                                  |
| -------------- | -------------------------------------------------------------------------- | ------------------------ | ---------------- | -------------------- | ----------------------------------------------------- |
| `baseDir`      | 프로젝트의 기본 디렉토리입니다.                                            | `string`                 | `process.cwd()`  | `'/path/to/project'` | 모든 Intlayer 관련 디렉토리를 해석하는 데 사용됩니다. |
| `dir`          | Intlayer가 생성하는 모든 파일의 디렉터리: 사전, 타입, 엔트리 포인트, 캐시. | `string`                 | `'.intlayer'`    | `'build/intlayer'`   | `.gitignore`에 추가하세요. 내부 폴더는 고정입니다.    |
| `outputFormat` | 생성되는 딕셔너리 엔트리 포인트의 형식.                                    | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']` | `['esm']`            | 더 적은 파일을 쓰려면 번들러가 읽는 형식만 남기세요.  |

### 딕셔너리 구성 (Dictionary)

딕셔너리 작업과 콘텐츠 생성을 제어하는 설정입니다. AI 번역이 갈 위치는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)의 `fill` 필드로 설정합니다.

자동 채우기 동작 및 콘텐츠 생성을 포함하여 딕셔너리 작업을 제어하기 위한 옵션입니다.

1. **기본값**: 콘텐츠 선언 파일을 생성할 때 기본값 정의
2. **폴백 동작**: 특정 필드가 정의되지 않을 때 폴백 값을 제공하여 사전 작업 동작을 전역적으로 정의할 수 있음

content declaration 파일 및 configuration 값이 어떻게 적용되는지에 대한 자세한 내용은 [Content File Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)을 참조하세요.

- [Content File Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)

| 필드                        | 설명                                                                                                                                                   | 타입                                                                                                     | 기본값       | 예시                     | 참고                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `description`               | 에디터 및 Studio가 딕셔너리의 목적을 이해하는 데 도움이 됩니다. AI 번역 생성을 위한 컨텍스트로도 사용됩니다.                                           | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `locale`                    | 딕셔너리를 특정 로케일 전용 형식으로 전환합니다. 선언된 모든 필드가 번역 노드가 됩니다. 누락된 경우 딕셔너리는 다국어 번역을 포함할 것으로 간주됩니다. | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | 여러 번역이 포함된 형식이 아닌 특정 언어 전용 딕셔너리인 경우 사용하세요.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `contentAutoTransformation` | 콘텐츠 문자열을 타입화된 노드(Markdown, HTML 또는 삽입(insertion))로 자동 변환할지 여부.                                                               | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')` .<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')` .<br/>• Insertion : `Hello {{name}}` → `insert('Hello {{name}}')` .                                                                                                                                                                                                                                                                                                            |
| `location`                  | 딕셔너리 파일이 저장되는 위치와 Studio와의 동기화 방식을 지정합니다.                                                                                   | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: 로컬 관리만 해당.<br/>• `'remote'`: 원격 관리(Studio)만 해당.<br/>• `'hybrid'`: 로컬 및 원격 관리 모두 해당.<br/>• `'plugin'` 또는 사용자 정의 문자열: 플러그인이나 사용자 정의 소스를 통해 관리.                                                                                                                                                                                                                                                                             |
| `importMode`                | 딕셔너리 임포트 방법을 제어합니다.                                                                                                                     | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: 정적 임포트 (`useIntlayer` → `useDictionary`).<br/>• `'dynamic'`: Suspense를 통한 동적 임포트 (`useIntlayer` → `useDictionaryDynamic`).<br/>• `'fetch'`: 런타임에 Live Content에서 가져오며, 실패하면 `'dynamic'`으로 대체됩니다.<br/>• `@intlayer/babel` 및 `@intlayer/swc` 플러그인이 필요합니다.<br/>• 키가 정적으로 선언되어야 합니다.<br/>• `optimize`가 비활성화된 경우 무시됩니다.<br/>• `getIntlayer`, `getDictionary`, `useDictionary` 등에는 영향을 주지 않습니다. |
| `format`                    | 프로젝트의 모든 사전에 대한 기본 메시지 형식입니다.                                                                                                    | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: 기본 intlayer 형식.<br/>• `'icu'`: ICU 메시지 형식.<br/>• `'i18next'`: i18next 형식.<br/>• `'vue-i18n'`: Vue I18n 형식.<br/>• `'po'`: GNU Gettext PO 형식.                                                                                                                                                                                                                                                                                                                 |
| `priority`                  | 딕셔너리의 우선순위. 딕셔너리 간의 충돌 해결 시 더 높은 값이 낮은 값보다 우선합니다.                                                                   | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `title`                     | 에디터 및 Studio에서 딕셔너리를 식별하는 데 도움이 됩니다.                                                                                             | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tags`                      | 딕셔너리를 분류하고 에디터 및 AI에게 컨텍스트나 지침을 제공합니다.                                                                                     | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

### 로거 구성 (Log)

Intlayer 로그 출력 맞춤설정을 위한 설정입니다.

| 필드     | 설명                       | 타입                                                           | 기본값          | 예시             | 참고                                                                                                    |
| -------- | -------------------------- | -------------------------------------------------------------- | --------------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| `mode`   | 로거 모드를 지정합니다.    | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`      | • `'verbose'`: 디버깅을 위해 더 많은 정보를 기록합니다.<br/>• `'disabled'`: 모든 로깅을 비활성화합니다. |
| `prefix` | 모든 로그 메시지의 접두사. | `string`                                                       | `'[intlayer] '` | `'[my prefix] '` |                                                                                                         |

### AI 구성 (AI)

프로바이더, 모델 및 API 키를 포함하여 Intlayer 내의 AI 기능을 관리하기 위한 설정입니다.

[Intlayer Studio](https://studio.intlayer.org/projects)에서 액세스 키를 등록한 경우 이 구성은 선택 사항입니다. Intlayer는 사용자의 필요에 따라 가장 비용 효율적이고 효율적인 AI 솔루션을 자동으로 관리합니다. 기본 설정을 사용하면 Intlayer가 최신 모델을 사용하도록 지속적으로 업데이트되므로 가장 장기적인 지원이 보장됩니다.

자체 API 키나 특정 모델을 선호하는 경우 고유한 AI 구성을 정의할 수 있습니다.
이 AI 구성은 Intlayer 환경에서 전역적으로 사용됩니다. `fill`과 같은 CLI 명령은 이 설정을 기본값으로 사용하며 SDK, 시각적 에디터 및 Studio도 마찬가지입니다. 명령 매개변수를 사용하여 특정 사용 사례에 대해 이러한 기본값을 재정의할 수 있습니다.

지원하는 제공자:

- **OpenAI**
- **Anthropic Claude** (Default)
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**
- **Moonshot AI**
- **[Claude Code, Codex, OpenCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)** (CLI 전용)

| 필드                 | 설명                                                                                                             | 타입                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 기본값      | 예시                                                          | 참고                                                                                                                                                                                       |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `provider`           | Intlayer AI 기능에 사용할 프로바이더.                                                                            | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googlegenerativeai'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` &#124; <br/> `'claude-code'` &#124; <br/> `'codex'` &#124; <br/> `'opencode'` | `undefined` | `'anthropic'`                                                 | 여러 프로바이더는 서로 다른 API 키가 필요하며 가격 구조도 다릅니다.                                                                                                                        |
| `model`              | AI 기능에 사용할 AI 모델.                                                                                        | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 없음        | `'gpt-5.6-terra'`                                             | 특정 모델은 프로바이더에 따라 다릅니다.                                                                                                                                                    |
| `temperature`        | AI 응답의 무작위성을 제어합니다.                                                                                 | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 없음        | `0.1`                                                         | 온도가 높을수록 창의적이지만 신뢰성이 낮아집니다.                                                                                                                                          |
| `apiKey`             | 선택한 프로바이더의 API 키.                                                                                      | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 없음        | `process.env.OPENAI_API_KEY`                                  | 비밀로 유지해야 하며 환경 변수를 사용하세요.                                                                                                                                               |
| `applicationContext` | AI가 더 정확한 번역을 생성할 수 있도록 돕는 애플리케이션에 대한 추가 컨텍스트(도메인, 대상 고객, 어조, 용어 등). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 없음        | `'my custom app context'`                                     | 규칙을 추가하는 데 사용할 수 있습니다 (예: `"URL은 번역하지 마세요"` ).                                                                                                                    |
| `baseURL`            | AI API에 대한 기본 URL.                                                                                          | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 없음        | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | 로컬 또는 맞춤형 AI API 엔드포인트를 가리킬 수 있습니다.                                                                                                                                   |
| `dataSerialization`  | AI 기능에 대한 데이터 직렬화 형식.                                                                               | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `undefined` | `'toon'`                                                      | • `'json'`: 기본값, 안정적임; 더 많은 토큰 소비.<br/>• `'toon'`: 더 적은 토큰 소모, 덜 안정적임.<br/>• 모델에 로직 실행을 위한 추가 파라미터(추론 노력(reasoning effort) 등)를 전달합니다. |

### 빌드 구성 (Build)

Intlayer가 애플리케이션의 국제화를 최적화하고 컴파일하는 방법을 제어하기 위한 설정입니다.

빌드 설정은 `@intlayer/babel` 및 `@intlayer/swc` 플러그인에 적용됩니다.

> 개발 모드에서 Intlayer는 개발 프로세스를 용이하게 하기 위해 정적 딕셔너리 임포트를 사용합니다.

> 최적화 시 Intlayer는 딕셔너리 호출을 코드 분할(chunking) 최적화로 대체하여 실제 사용되는 딕셔너리만 임포트되도록 합니다.

| 필드                  | 설명                                                                                                | 타입                             | 기본값                                                                                                                                                                                                           | 예시                                                                                                                                                                                                                                                   | 참고                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | 빌드 실행 모드를 제어합니다.                                                                        | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                                                         | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: 애플리케이션 빌드 중 자동으로 빌드가 트리거됩니다.<br/>• `'manual'`: 명시적인 빌드 명령을 통해서만 실행됩니다.<br/>• 딕셔너리 빌드를 원치 않을 때 유용할 수 있습니다(예: Node.js 환경에서 실행하지 않으려는 경우).                                                                                                                                                                                                                                          |
| `optimize`            | 빌드 최적화 수행 여부를 제어합니다.                                                                 | `boolean`                        | `undefined`                                                                                                                                                                                                      | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • 정의되지 않은 경우 프레임워크 빌드(Vite/Next.js) 중에 트리거됩니다.<br/>• `true`인 경우 개발 모드에서도 최적화를 강제합니다.<br/>• `false`인 경우 비활성화합니다.<br/>• 활성화된 경우 딕셔너리 호출을 chunking 최적화로 대체합니다.<br/>• `@intlayer/babel` 및 `@intlayer/swc` 플래그인이 필요합니다.<br/>• 키는 정적으로 선언해야 합니다.                                                                                                                            |
| `minify`              | 번들 크기를 줄이기 위해 딕셔너리를 압축(Minify)합니다.                                              | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | • `optimize`가 비활성화된 경우 이 옵션은 무시됩니다.<br/>• `editor.enabled`가 true인 경우 이 옵션은 무시됩니다.                                                                                                                                                                                                                                                                                                                                                         |
| `purge`               | 딕셔너리에서 사용하지 않는 키를 제거합니다.                                                         | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | • `optimize`가 비활성화된 경우 이 옵션은 무시됩니다.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `cache`               | 실행 사이에 빌드 캐시를 디스크(`.intlayer/cache`)에 유지합니다.                                     | `boolean`                        | `true`                                                                                                                                                                                                           | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `checkTypes`          | 빌드 시 TypeScript 타입 체크를 수행하고 오류를 기록할지 여부를 지정합니다.                          | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | 빌드 속도가 느려질 수 있습니다.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `chunkGrouping`       | 로케일별 사전 청크를 해당 청크를 사용하는 코드 분할 경계 단위로 그룹화할지 여부를 지정합니다.       | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • 그룹화하지 않으면 여러 컴포넌트로 구성된 페이지가 사전마다 하나씩 요청을 보냅니다.<br/>• 여러 경계에서 도달하는 사전은 공유 청크로 이동하므로 어떤 페이지도 다른 페이지의 콘텐츠를 포함하지 않습니다.<br/>• `importMode: 'dynamic'`을 사용하는 사전에만 적용됩니다.<br/>• 클라이언트 빌드에만, 그리고 번들링 시에만 적용됩니다(개발 모드 제외).                                                                                                                       |
| `dictionariesPreload` | 사전을 해당 청크가 렌더링된 후 가져오는 대신, 그 청크와 함께 로드할지 여부를 지정합니다.            | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • 생성된 진입점이 최상위에서 브라우징 로케일을 대기하므로, 지연 로딩된 라우트는 콘텐츠가 준비될 때까지 로드된 것으로 간주되지 않습니다.<br/>• 읽기는 지연되지 않고 동기적으로 렌더링되므로 탐색 시 로딩 상태가 더 이상 깜박이지 않습니다.<br/>• 해결된 로케일만 대기하므로 페이지는 표시하는 언어만 다운로드합니다.<br/>• 클라이언트 빌드에서 `importMode: 'dynamic'`을 사용하는 사전에만 적용됩니다.<br/>• 최상위 await를 지원하는 번들러(Vite, esbuild)가 필요합니다. |
| `traversePattern`     | 최적화 중에 스캔할 파일 패턴.                                                                       | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,astro}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', …, '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*', '!**/*.d.ts', '!**/*.map']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • 최적화를 관련 파일로 제한하여 빌드 성능을 향상시킵니다.<br/>• `optimize`가 비활성화된 경우 무시됩니다.<br/>• glob 패턴을 사용합니다.                                                                                                                                                                                                                                                                                                                                  |
| `watch`               | Intlayer가 딕셔너리 재생성을 위해 콘텐츠 선언 파일의 변경 사항을 감시해야 하는지 여부를 지정합니다. | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `formatCommand`       | Intlayer가 파일 내용을 로컬에 작성할 때 콘텐츠 파일을 포맷팅하는 명령.                              | `string`                         | `undefined`                                                                                                                                                                                                      | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}`은 파일 경로로 대체됩니다.<br/>• 정의되지 않은 경우 `package.json`(또는 워크스페이스 루트의 것)에 선언되고 `node_modules/.bin`에 설치된 첫 번째 포매터를 사용합니다: oxfmt, Prettier, Biome, Vite+(`vp fmt`), ESLint 순입니다.<br/>• 설치되지 않은 포매터는 건너뛰므로 파일이 포맷 없이 작성됩니다.                                                                                                                                                         |

### 컴파일러 구성 (Compiler)

컴포넌트에서 직접 딕셔너리를 수집하는 Intlayer 컴파일러의 설정을 제어합니다.
추출된 콘텐츠가 작성되는 위치는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)(`code`와 `content`)으로, 딕셔너리 키는 그 `key` 필드로 설정합니다.

| 필드                    | 설명                                                                                                                            | 타입                                  | 기본값      | 예시                      | 참고                                                                                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | 딕셔너리 수집을 위해 컴파일러 활성화 여부를 나타냅니다.                                                                         | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'`는 개발 중 빠른 시작을 위해 컴파일러를 건너뛰며 빌드 명령 중에만 실행됩니다.                                                                                                                                                    |
| `saveComponents`        | 변환 후 컴포넌트를 저장할지 여부.                                                                                               | `boolean`                             | `false`     |                           | • `true`이면 컴파일러가 디스크의 컴포넌트 파일을 다시 씁니다. 변환이 영구적으로 적용되며 이후 컴파일러를 제거할 수 있습니다.<br/>• `false`이면 컴파일러가 빌드 출력 코드에만 `useIntlayer()` 호출을 주입하고 원본 코드베이스는 그대로 둡니다. |
| `extractAttributes`     | 내장된 `title`, `description`, `placeholder`, `alt`, `aria-label`, `label` 외에 모든 요소에서 추출할 속성입니다.                | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • React, Vue, Svelte 컴포넌트에 적용됩니다.                                                                                                                                                                                                   |
| `extractComponentProps` | 컴포넌트의 문장형 문자열 props도 추출합니다(`<SettingsRow hint="Shown in the sidebar" />`).                                     | `boolean`                             | `false`     | `true`                    | • 대문자로 시작하는 요소에서, 두 단어 이상의 값에만 적용됩니다.<br/>• 식별자 및 스타일 props는 절대 추출되지 않습니다: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                                                                |
| `cache`                 | 마지막 빌드 이후 컴포넌트의 소스, 컴파일러 설정, 콘텐츠 선언이 모두 변경되지 않았다면 해당 컴포넌트의 추출 결과를 재사용합니다. | `boolean`                             | `true`      | `false`                   | • 결과는 `.intlayer/cache/compiler`에 저장됩니다.<br/>• 컴포넌트나 그 콘텐츠 파일을 수정하면 해당 컴포넌트만 다시 추출됩니다.                                                                                                                 |

### 사용자 정의 스키마 (Custom Schemas)

| 필드      | 설명                                                                                                                                       | 타입                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| `schemas` | 이름이 있는 Zod 스키마. 딕셔너리의 `schema` 필드로 연결하면 모든 로케일의 콘텐츠를 검증하고, `database.tables`에 나열하면 테이블이 됩니다. | `Record<string, ZodSchema>` |

같은 스키마가 딕셔너리를 검증하고 Intlayer Database 테이블의 필드를 정의하므로, 콘텐츠와 레코드가 하나의 신뢰할 수 있는 원천을 공유합니다. [스키마로 딕셔너리 검증하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/schema.md)와 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md)를 참고하세요.

### 데이터베이스 설정 (Database Configuration)

`database`는 스키마를 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md) 테이블로 바꿉니다. Studio에서 관리하는 다국어 레코드를 `@intlayer/db`로 읽고 씁니다. `database.tables`의 각 키는 `schemas`에 있는 스키마의 이름입니다. `npx intlayer config push`를 실행해 테이블을 만들거나 업데이트하세요.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| 필드              | 설명                                                                                                  | 타입                                  | 기본값              | 참고                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | --------------------------------------------------------------------------------- |
| `tables`          | 생성할 테이블. `schemas`의 스키마 이름을 키로 사용합니다.                                             | `Record<string, DatabaseTableConfig>` | `undefined`         | 아래의 테이블 옵션을 참고하세요.                                                  |
| `auth`            | 최종 사용자 토큰의 발급자(`{ jwt: { jwksURL, issuer, audience } }`). `owner` 규칙용.                  | `DatabaseAuthConfig`                  | `undefined`         | 인증 공급자를 바꾸는 동안에는 배열로 여러 발급자를 지정할 수 있습니다.            |
| `migrationsDir`   | 마이그레이션 파일의 디렉터리. 프로젝트 루트 기준 상대 경로.                                           | `string`                              | `'./db/migrations'` |                                                                                   |
| `functions`       | `query`와 `mutation` 함수를 export하는 파일. 프로젝트 루트 기준 경로 또는 glob. `[]`는 감지를 끕니다. | `string \| string[]`                  | `'**/*.db.*'`       | `comment.addComment()`처럼 `key`로 호출하며, 서버와 브라우저에서 모두 동작합니다. |
| `exposeFunctions` | 브라우저가 `intlayer live`를 통해 함수를 호출할 수 있게 합니다(`liveContent` 필요).                   | `boolean`                             | `false`             | 모든 방문자가 호출할 수 있으므로 각 핸들러에서 세션을 확인하세요.                 |

테이블 옵션 (`database.tables.<name>`):

| 필드         | 설명                                                                                                   | 타입                                                           | 기본값      |
| ------------ | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ----------- |
| `indexes`    | 테이블의 인덱스.                                                                                       | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | 쓰기 후마다 다국어 필드를 AI로 번역합니다.                                                             | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | 브라우저가 공개 토큰으로 테이블을 읽을 수 있게 합니다. 객체 형태로 레코드와 필드를 제한할 수 있습니다. | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | 최종 사용자가 자신의 레코드를 읽고 쓸 수 있게 합니다 (`{ field, allow, writableFields? }`).            | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | `include`가 불러올 수 있는 이름 있는 관계.                                                             | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | 레코드 변형 (A/B 테스트, 캠페인, 테넌트별 재정의).                                                     | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Studio에서 테이블을 그룹화하는 태그.                                                                   | `string[]`                                                     | `undefined` |

### Feature Flag 설정 (Feature Flags Configuration)

`flags`는 프로젝트의 [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md)를 키별로 선언합니다. `useFlag`(`react-intlayer/flags` 등) 또는 `getFlag`(`intlayer/flags`)로 읽고, Live Content가 켜져 있으면 재빌드 없이 Studio에서 전환할 수 있습니다. 현재 값은 `.intlayer/flag/flags.json`에 있습니다.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| 필드          | 설명                                           | 타입                          | 기본값                             |
| ------------- | ---------------------------------------------- | ----------------------------- | ---------------------------------- |
| `type`        | 값의 타입.                                     | `'boolean'` &#124; `'string'` |                                    |
| `values`      | string 플래그에 허용되는 값.                   | `string[]`                    | `type: 'string'`에서 필수          |
| `default`     | 다른 곳에서 값을 정하지 않았을 때 제공되는 값. | `boolean` &#124; `string`     | `false` 또는 `values`의 첫 번째 값 |
| `description` | 플래그의 목적. Studio에 표시됩니다.            | `string`                      | `undefined`                        |

### 실험 설정 (Experiments Configuration)

`experiments`는 방문자별로 플래그의 어떤 값을 제공하고 어떤 콘텐츠가 그를 따를지 결정합니다. 타기팅, 점진적 롤아웃, [A/B 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md)를 지원합니다. 규칙은 순서대로 평가되며 처음 적용되는 규칙이 우선합니다.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| 필드           | 설명                                                                                                                                           | 타입       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | 실험이 설정하는 플래그의 키(`flags.<key>`).                                                                                                    | `string`   |
| `dictionaries` | 변형이 플래그를 따르는 딕셔너리. string 플래그는 값과 이름이 같은 변형을, boolean 플래그는 `true`일 때 플래그와 이름이 같은 변형을 제공합니다. | `string[]` |
| `database`     | 레코드 변형이 플래그를 따르는 데이터베이스 테이블.                                                                                             | `string[]` |
| `rules`        | 방문자별 규칙: `target`(오디언스), `rollout`(방문자의 고정 비율), `experiment`(analytics에서 비교되는 arm).                                    | `Rule[]`   |
| `description`  | 실험의 목적.                                                                                                                                   | `string`   |

오디언스(`when`)는 `locales`, `countries`, `urlPatterns`(`/blog/*`), `devices`와 일치시킬 수 있습니다. `experiment` 규칙은 `arms`(`{ value, weight? }`, 첫 번째가 대조군)와 0에서 100 사이의 `allocation`을 받습니다.

### 플러그인 (Plugins)

| 필드      | 설명                                                                              | 타입               |
| --------- | --------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Intlayer 빌드 전후에 다른 소스에서 딕셔너리를 가져오거나 다른 곳에 쓰는 플러그인. | `IntlayerPlugin[]` |

플러그인은 번역 플랫폼 같은 외부 시스템에 Intlayer를 연결합니다. 라이브러리의 메시지 파일(JSON, PO, Lingui 카탈로그 등)을 읽고 쓰려면 대신 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 사용하세요. 프로젝트에는 `content: { format: "next-intl" }`이면 충분합니다. [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)과 [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md) 플러그인도 계속 동작하며 v9 동작을 유지합니다.

## 자주 묻는 질문

<FAQ>

<Question title="intlayer.config.ts 파일은 어디에 위치해야 하나요?">

프로젝트 루트의 `package.json` 바로 옆에 위치해야 합니다. Intlayer는 `intlayer.config.js`, `intlayer.config.mjs`, `intlayer.config.cjs` 및 JSON도 허용하므로 프로젝트에서 사용하는 모듈 시스템에 맞춰 자유롭게 선택할 수 있습니다.

</Question>
<Question title="모노레포의 여러 앱이 하나의 구성을 공유할 수 있나요?">

네. 공통 설정(로케일, AI 제공자 등)을 하나의 파일에 두고, 각 앱의 `preset` 필드가 그 파일을 가리키게 하세요: `preset: "../../packages/i18n/intlayer.config.ts"`. 각 앱은 다른 부분만 선언하며, 앱의 값이 우선합니다.

</Question>
<Question title="i18n이 번들 크기에 얼마나 영향을 미치나요?">

네임스페이스 기반 설정보다 훨씬 적습니다. 페이지는 렌더링하지 않는 언어의 카탈로그를 절대 다운로드하지 않기 때문입니다. 서버 렌더링 마크업은 서버에서 콘텐츠를 확인하고, 빌드 타임 컴파일러는 `useIntlayer` 호출을 컴포넌트가 사용하는 정확한 사전 항목으로 대체하므로 사용되지 않는 키와 언어는 제거됩니다. [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)을 통해 로케일별로 분할됩니다. 일반적인 대안들과 비교했을 때 Intlayer는 번들 및 페이지 크기를 최대 50%까지 줄여줍니다. [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)와 [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)를 참조하세요.

- [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)
- [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)
- [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)

</Question>
<Question title="컴포넌트를 다시 작성하지 않고 i18next, next-intl 또는 react-i18next에서 마이그레이션할 수 있나요?">

네, 두 가지 방법이 있습니다. [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md) 또는 [next-intl 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-intl_to_intlayer.md)를 따라 점진적으로 이전할 수 있습니다. 또는 현재 API를 완전히 유지할 수도 있습니다: [호환 어댑터(compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` 및 `Lingui`와 완전히 동일한 API를 노출하면서 Intlayer 사전에서 데이터를 제공하므로, import 구문만 변경하고 컴포넌트 코드는 그대로 유지할 수 있습니다.

- [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)
- [next-intl 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-intl_to_intlayer.md)
- [호환 어댑터(compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

</Question>
<Question title="기존 JSON 번역 파일을 유지할 수 있나요?">

네. [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)이 파일이 있는 곳에서 그대로 읽습니다. `/messages/{locale}.json`에는 `content: { format: "next-intl" }`을 사용하고, `i18next`, `react-intl`, `vue-i18n`, `lingui` 카탈로그(JSON과 PO)도 마찬가지입니다. 파일이 계속 신뢰할 수 있는 원천이며, 컴파일러가 추출한 콘텐츠와 `fill`의 AI 번역은 그 파일에 다시 기록됩니다. [로케일별 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)을 사용하면 `.content` 파일을 언어별로 나눌 수도 있습니다.

- [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)
- [로케일별 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)

</Question>
<Question title="콘텐츠를 키 단위로 하나씩 옮겨야 하나요?">

아닙니다. `npx intlayer extract`를 실행하면 Intlayer가 소스 파일을 읽고 사용자 대면 문자열을 추출하여 각 컴포넌트 옆에 `.content` 파일을 생성하므로 카탈로그에 일일이 복사할 필요 없이 diff만 검토하면 됩니다. [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)을 참조하세요.

- [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

완전 자동화된 파이프라인을 위해 [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)는 빌드 타임에 JSX, TSX, Vue 및 Svelte 소스에서 동일한 작업을 수행하여 변경될 때마다 사전을 생성하고 HMR을 통해 동기화하므로 수동으로 키를 관리할 필요가 없습니다. 정적 분석으로 작동하므로 런타임에만 존재하는 문자열은 제외되며, 사용자 텍스트와 애플리케이션 로직을 구분하기 위해 몇 가지 주석이 필요합니다.

- [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)

</Question>
<Question title="사용 가능한 에디터 및 AI 에이전트 도구는 무엇이 있나요?">

5가지 도구가 모두 선택 사항으로 제공됩니다:

- **[VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)**: `useIntlayer` 키에서 이를 선언한 콘텐츠 파일로 바로 이동하고, 컴포넌트에서 콘텐츠를 추출하며, 명령 팔레트나 전용 Intlayer 탭에서 build, fill, test, push, pull을 실행할 수 있습니다.
- **[LSP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**: LSP를 지원하는 모든 에디터에서 정의로 이동, 모든 참조 찾기, 번역 값 마우스 오버 미리보기, 키 및 필드 자동 완성, 선언되지 않은 키에 대한 경고 등 동일한 기능을 제공합니다. 또한 `i18next`, `react-i18next`, `next-intl`, `use-intl` 호출도 해석하므로 마이그레이션 시 유용합니다.
- **[MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code, ChatGPT에 Intlayer 문서와 CLI를 노출하여 AI 어시스턴트가 최신 문서를 기반으로 정확히 답변하고 `intlayer fill` 등의 명령을 직접 실행할 수 있게 합니다.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**: `intlayer-config`, `intlayer-cli`, `intlayer-content` 및 각 프레임워크 전용 스킬을 통해 AI 에이전트에게 라우팅 설정과 콘텐츠 노드 타입을 학습시킵니다.
- **[ESLint 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)**: `no-raw-text` 규칙으로 하드코딩된 문자열을 표시하고, 정적 사전 키 및 사용되지 않는 콘텐츠에 대한 추가 규칙을 제공합니다.

</Question>
<Question title="앱에 새로운 언어를 어떻게 추가하나요?">

`internationalization.locales`에 새 로케일을 추가한 다음 `npx intlayer fill`을 실행하여 기존 콘텐츠를 번역하세요. 생성된 타입이 동시에 업데이트되므로 새 로케일이 누락된 콘텐츠 파일은 조용한 폴백 대신 컴파일 타입 오류가 되어 즉시 감지할 수 있습니다.

</Question>
<Question title="URL에서 로케일 접두사를 어떻게 제거하나요?">

`routing.mode`를 설정하세요. 기본값 `"prefix-no-default"`는 기본 로케일에 대해 `/about`을, 다른 로케일에 대해 `/ko/about`을 제공합니다. `"prefix-all"`은 모든 로케일에 접두사를 붙입니다. `"no-prefix"`는 경로에서 로케일을 완전히 제거하고 쿠키, 헤더 또는 도메인에서 로케일을 확인합니다. `"search-params"`는 쿼리 문자열에 `/about?locale=ko`와 같이 추가합니다.

</Question>
<Question title="각 언어를 자체 도메인에서 제공할 수 있나요?">

네. `routing.domains`를 통해 로케일을 호스트 이름에 매핑할 수 있습니다(예: `{ ko: 'example.co.kr', en: 'example.com' }`). 도메인이 로케일을 식별하므로 경로에 접두사가 추가되지 않으며, `getLocalizedUrl`은 올바른 도메인의 절대 URL을 반환합니다.

</Question>
<Question title="사용자의 언어는 어떻게 감지되나요?">

`routing.storage`를 통해 확인하며, 일반적으로 URL, 쿠키, `Accept-Language` 헤더 순으로 읽을 소스 목록을 지정합니다. 사용자가 명시적으로 선택한 언어는 저장되므로 다음 방문 시 우선 적용됩니다.

</Question>
<Question title="routing.enableProxy는 어떤 역할을 하나요?">

접두사를 확인하고 리디렉션하는 미들웨어인 로케일 라우팅 프록시를 제어합니다. 설정하지 않은 경우 프록시가 실행되지만 개발 및 미리보기 서버는 리디렉션 소스로서 저장된 로케일을 무시하여 테스트하지 않는 언어로 튕겨 나가는 현상을 방지합니다. 프로덕션 환경은 `true`인 것처럼 작동합니다. 로케일 라우팅을 직접 처리하려면 `false`로 설정하세요.

</Question>
<Question title="importMode static, dynamic, fetch의 차이점은 무엇인가요?">

URL의 로케일이 우선합니다. 없으면 `routing.storage`의 소스(쿠키, 헤더 등)에 저장된 로케일, 그다음 `Accept-Language` 헤더를 읽고, 마지막으로 `defaultLocale`을 사용합니다. 사용자가 명시적으로 선택한 로케일은 저장되어 다음 방문 시 우선 적용됩니다.

</Question>
<Question title="자동 번역을 위한 AI 제공업체 및 API 키는 어디에 설정하나요?">

구성 파일 내에서 설정하거나 커맨드라인에서 `--provider`, `--model`, `--api-key` 플래그로 지정할 수 있습니다. 키는 완전히 사용자 소유로 유지됩니다. 번역 호출은 로컬 머신 또는 CI 러너에서 선택한 제공업체로 직접 전송되므로 어떠한 제3자도 거치지 않습니다. [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)을 참조하세요.

- [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)

</Question>
<Question title="구성을 변경한 후 개발 서버를 다시 시작해야 하나요?">

대부분 필요하지 않습니다. Intlayer watcher가 `intlayer.config.ts`를 감시하다가 저장 시 구성을 다시 로드하고 사전을 다시 준비하므로, 새 로케일이나 라우팅 모드는 콘텐츠 변경처럼 반영됩니다. 다른 도구가 구성을 캐시할 수 있으니 변경 사항이 보이지 않으면 앱을 다시 시작하세요.

</Question>

</FAQ>

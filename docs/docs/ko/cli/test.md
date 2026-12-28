---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: 누락된 번역 테스트
description: 사전에서 누락된 번역을 테스트하고 식별하는 방법을 알아보세요.
keywords:
  - 테스트
  - 누락된 번역
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# 누락된 번역 테스트

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="AI가 검사하고 채워 주는 i18n JSON 파일" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 별칭:

- `npx intlayer test`

설정된 각 로케일에서 누락된 번역을 딕셔너리 키별로 나열합니다. 필수 로케일이 누락되면 코드 1로 종료합니다.

## 예시 출력:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Required locales: en
Missing locales: pl, tr, es
Missing required locales: -
Total missing locales: 3
Total missing required locales: 0
```

## 인수:

**구성 옵션:**

- **`--env`**: 환경을 지정합니다 (예: `development`, `production`).
- **`--env-file [envFile]`**: 변수 로드를 위한 사용자 지정 환경 파일을 제공합니다.
- **`--base-dir`**: 프로젝트의 기본 디렉터리를 지정합니다.

  > 예시: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: 캐시를 비활성화합니다.

  > 예시: `npx intlayer test --no-cache`

- **`--ci`**: 모노레포의 모든 Intlayer 프로젝트에서 명령어를 실행합니다(프로젝트 디렉터리 안에서 실행하면 해당 프로젝트만). 프로젝트별 자격 증명은 프로젝트 경로를 `{ "clientId", "clientSecret" }`에 매핑하는 JSON 객체인 `INTLAYER_PROJECT_CREDENTIALS`를 통해 주입할 수 있습니다.

  > 예시: `npx intlayer test --ci`

**준비 옵션:**

- **`--build`**: 테스트 전에 사전을 빌드하여 콘텐츠가 최신 상태인지 확인합니다. true는 빌드를 강제하고, false는 빌드를 건너뛰며, undefined는 빌드 캐시를 사용하도록 허용합니다.

**로그 옵션:**

- **`--verbose`**: 디버깅을 위한 상세 로그를 활성화합니다. (CLI에서 기본값은 true)

  > 예시: `npx intlayer content test --verbose`

## 예시:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

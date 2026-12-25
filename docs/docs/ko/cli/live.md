---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: 런타임에 Studio 콘텐츠 동기화"
description: "Intlayer Live Content로 Studio에서 변경한 내용을 재빌드나 재배포 없이 실행 중인 애플리케이션에 반영합니다."
keywords:
  - 라이브 싱크
  - Studio
  - 런타임
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Live Content 명령어

Live Content는 다시 빌드하거나 배포하지 않고 Studio의 콘텐츠 변경 사항을 런타임에 앱에 반영합니다. 업데이트는 Live Content 서버로 스트리밍되고, 서버가 앱이 읽는 딕셔너리를 갱신합니다. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)를 참조하세요.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live`는 앱 앞단(`npx intlayer live 3000:4143 --with 'next start'`) 또는 자체 포트(`npx intlayer live --with 'next start'`)에서 실행됩니다. [두 구성의 도식](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)과 [동작 확인 방법](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)을 참조하세요.

## 인자:

- **`[ports]`**: 공개 포트와 앱의 포트(예: `3000:4143`). `intlayer live`는 첫 번째 포트에서 앱과 live 라우트를 제공합니다. [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)를 참조하세요.

- **`--with`**: 앱을 시작하는 명령. 앱이 종료되면 `intlayer live`도 같은 종료 코드로 종료됩니다.

  > 예시: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: 실행 사이에 Studio 콘텐츠를 보관하는 파일. Studio에 연결할 수 없는 동안 시작 시 제공되며, 빌드보다 오래되면 무시됩니다.

  > 예시: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**설정 옵션:**

- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다. intlayer 구성을 가져오기 위해 명령어는 기본 디렉토리에서 `intlayer.config.{ts,js,json,cjs,mjs}` 파일을 찾습니다.

- **`--no-cache`**: 캐시를 비활성화합니다.

  > 예시: `npx intlayer live --no-cache`

- **`--ci`**: 모노레포의 모든 Intlayer 프로젝트에서 명령어를 실행합니다(프로젝트 디렉터리 안에서 실행하면 해당 프로젝트만). 프로젝트별 자격 증명은 프로젝트 경로를 `{ "clientId", "clientSecret" }`에 매핑하는 JSON 객체인 `INTLAYER_PROJECT_CREDENTIALS`를 통해 주입할 수 있습니다.

  > 예시: `npx intlayer live --ci`

**로그 옵션:**

- **`--verbose`**: 디버깅을 위해 상세 로그를 활성화합니다. (CLI에서 기본값은 true)

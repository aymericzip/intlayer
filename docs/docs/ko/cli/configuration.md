---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: 설정 조회와 푸시"
description: "Intlayer CLI로 해석된 설정을 출력하고 Intlayer Studio에 푸시하여 대시보드와 프로젝트를 동기화합니다."
keywords:
  - 구성
  - 설정
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "`system` 폴더를 대체하는 `system.dir` 문서화. `configuration migrate`에서 `codeDir`와 `excludedPath`를 콘텐츠 규칙의 `code`와 `exclude`로 변환. `configuration migrate`에서 `content`, `compiler`, `dictionary.fill`, sync 플러그인을 콘텐츠 규칙으로 변환하고 `configuration explain` 추가. `configuration migrate` 명령 추가"
author: aymericzip
---

# 구성 관리

## 구성 가져오기

`configuration get` 명령어는 로케일 설정을 포함해 해석된 Intlayer 구성을 출력합니다. 설정을 확인할 때 사용하세요.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## 별칭:

- `npx intlayer config get`
- `npx intlayer conf get`

## 인수:

- **`--env`**: 환경을 지정합니다 (예: `development`, `production`).
- **`--env-file`**: 변수 로드를 위한 사용자 정의 환경 파일을 제공합니다.
- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.
- **`--verbose`**: 디버깅을 위한 자세한 로깅을 활성화합니다. (CLI에서 기본값은 true)
- **`--no-cache`**: 캐시를 비활성화합니다.
- **`--ci`**: 모노레포의 모든 Intlayer 프로젝트에서 명령어를 실행합니다(프로젝트 디렉터리 안에서 실행하면 해당 프로젝트만). 프로젝트별 자격 증명은 프로젝트 경로를 `{ "clientId", "clientSecret" }`에 매핑하는 JSON 객체인 `INTLAYER_PROJECT_CREDENTIALS`를 통해 주입할 수 있습니다.

## 구성 푸시

`configuration push` 명령어는 구성을 Intlayer Studio와 에디터에 업로드하며, feature flags와 데이터베이스 테이블이 있으면 함께 업로드합니다. Intlayer Visual Editor에서 원격 사전을 사용하려면 필요합니다.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## 별칭:

- `npx intlayer config push`
- `npx intlayer conf push`

## 인수:

- **`--env`**: 환경을 지정합니다 (예: `development`, `production`). `--env staging`을 사용하면 구성이 `staging` [환경](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments)에만 저장됩니다. 기본적으로는 프로젝트 자체가 업데이트됩니다.
- **`--env-file`**: 변수 로드를 위한 사용자 정의 환경 파일을 제공합니다.
- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.
- **`--verbose`**: 디버깅을 위해 자세한 로깅을 활성화합니다. (CLI에서 기본값은 true입니다)
- **`--no-cache`**: 캐시를 비활성화합니다.
- **`--ci`**: 모노레포의 모든 Intlayer 프로젝트에서 명령어를 실행합니다(프로젝트 디렉터리 안에서 실행하면 해당 프로젝트만). 프로젝트별 자격 증명은 프로젝트 경로를 `{ "clientId", "clientSecret" }`에 매핑하는 JSON 객체인 `INTLAYER_PROJECT_CREDENTIALS`를 통해 주입할 수 있습니다.
- **`--dry-run`**: 데이터베이스 테이블 변경 사항을 적용하지 않고 보고합니다. 구성과 feature flags는 푸시되지 않습니다.
- **`--force`**: 호환되지 않는 테이블 변경을 적용합니다. 새 스키마를 충족하지 않는 레코드는 유효하지 않음으로 표시됩니다.

푸시하고 나면 프로젝트가 Intlayer Studio에 연결되어 팀이 프로젝트의 사전을 관리할 수 있습니다.

## 구성 마이그레이션

`configuration migrate` 명령은 설정 파일의 v9 키를 v10 위치로 옮깁니다. 파일을 제자리에서 수정하며, `process.env` 참조와 주석을 포함해 각 값을 작성된 그대로 유지합니다. TypeScript, JavaScript, JSON 파일(`.json`, `.jsonc`, `.json5`, `.intlayerrc`)을 읽고, 프로젝트 아래 workspace의 파일도 마이그레이션합니다.

v9에서 올라온다면 대신 `npx intlayer@latest upgrade`를 실행하세요: 패키지를 업그레이드한 뒤 이 마이그레이션을 실행합니다.

- 마이그레이션은 `cms`를 `studio`로, `liveSync`를 `liveContent`로 이름을 바꿉니다. 두 섹션이 모두 있으면 직접 병합할 수 있도록 그대로 둡니다.
- `build.outputFormat`은 `system`으로 이동합니다. `content`, `build`, `system`의 `codeDir`와 `excludedPath`는 콘텐츠 규칙의 `code`와 `exclude`가 됩니다: 프로젝트 밖의 코드 디렉터리만 규칙이 되고, 나머지는 프로젝트가 항상 읽히므로 삭제됩니다.
- `system` 폴더(`dictionariesDir`, `mainDir`, `cacheDir`…)는 같은 상위 폴더를 공유하면 `system.dir`이 되고, 기본값 그대로이면 제거됩니다.
- `editor` 키는 `auth`, `studio`, `liveContent`로 이동합니다.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix`, `dictionary.fill`은 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)이 됩니다. `watch`와 `formatCommand`는 `build`로 이동합니다.
- `syncJSON`, `syncPO`, `loadJSON`, `loadPO` 플러그인은 콘텐츠 규칙이 되고, 해당 import는 제거되며, 제거할 패키지 목록이 표시됩니다. `format: 'icu'`는 `next-intl`, `react-intl`, `lingui` 중 하나만 설치된 경우 그것으로 바뀝니다.
- 런타임에 계산되는 `contentDir`처럼 변환할 수 없는 항목은 그대로 두고 이유와 함께 보고합니다.

`content`가 없는 설정에는 아무것도 추가되지 않습니다: 기본적으로 모든 `.content.*` 파일을 읽습니다. 명령을 다시 실행해도 아무것도 바뀌지 않습니다.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## 별칭:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## 인수:

- **`--file`**: 마이그레이션할 설정 파일. 기본 디렉터리 기준 상대 경로이며, preset일 수도 있습니다(기본값: 프로젝트와 그 workspace의 설정 파일).
- **`--dry-run`**: 파일을 쓰지 않고 변경 사항을 나열합니다.
- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.

## 파일 설명

`configuration explain` 명령은 컴포넌트나 콘텐츠 파일에 어떤 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)이 적용되는지, 제외된 규칙과 그 이유, 콘텐츠가 어디로 가는지를 보여줍니다. 규칙은 순서가 아니라 정밀도로 선택됩니다: 두 규칙이 겹칠 때 사용하세요.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

메시지 파일의 경우 규칙, 메시지 구문, 각 최상위 키가 딕셔너리인지를 출력합니다.

## 인수:

- **`<file>`**: 컴포넌트 또는 콘텐츠 파일. 기본 디렉터리 기준 상대 경로.
- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.

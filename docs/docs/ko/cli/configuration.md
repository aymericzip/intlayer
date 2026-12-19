---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: 설정 조회와 푸시"
description: "Intlayer CLI로 해석된 설정을 출력하고 Intlayer CMS에 푸시하여 대시보드와 프로젝트를 동기화합니다."
keywords:
  - 구성
  - 설정
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`configuration migrate` 명령 추가"
author: aymericzip
---

# 구성 관리

## 구성 가져오기

`configuration get` 명령어는 Intlayer의 현재 구성을, 특히 로케일 설정을 가져옵니다. 이는 설정을 확인하는 데 유용합니다.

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

`configuration push` 명령어는 구성을 Intlayer CMS 및 에디터에 업로드합니다. 이 단계는 Intlayer Visual Editor에서 원격 사전을 사용할 수 있도록 하는 데 필요합니다.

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

- **`--env`**: 환경을 지정합니다 (예: `development`, `production`).
- **`--env-file`**: 변수 로드를 위한 사용자 정의 환경 파일을 제공합니다.
- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.
- **`--verbose`**: 디버깅을 위해 자세한 로깅을 활성화합니다. (CLI에서 기본값은 true입니다)
- **`--no-cache`**: 캐시를 비활성화합니다.
- **`--ci`**: 모노레포의 모든 Intlayer 프로젝트에서 명령어를 실행합니다(프로젝트 디렉터리 안에서 실행하면 해당 프로젝트만). 프로젝트별 자격 증명은 프로젝트 경로를 `{ "clientId", "clientSecret" }`에 매핑하는 JSON 객체인 `INTLAYER_PROJECT_CREDENTIALS`를 통해 주입할 수 있습니다.

구성을 푸시하면 프로젝트가 Intlayer CMS와 완전히 통합되어 팀 간 원활한 사전 관리를 가능하게 합니다.

## 구성 마이그레이션

`configuration migrate` 명령은 설정 파일의 v9 키를 v10 위치로 옮깁니다: `editor`에서 `auth`, `cms`, `liveSync`로. 파일을 직접 수정하며 `process.env` 참조를 포함해 각 값을 작성된 그대로 유지합니다. `npx intlayer upgrade`가 이 명령을 대신 실행합니다.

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

- **`--file`**: 마이그레이션할 설정 파일로, 기본 디렉터리 기준 상대 경로입니다. 예: preset (기본값: `intlayer.config.*`).
- **`--dry-run`**: 파일을 쓰지 않고 옮길 키를 나열합니다.
- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.

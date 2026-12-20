---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "@intlayer/cli 패키지 문서"
description: Intlayer용 CLI 도구로, 딕셔너리 빌드 및 감사 명령을 제공합니다.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` 제거, CLI는 `@intlayer/cli`에서 제공"
  - version: 8.0.0
    date: 2026-01-21
    changes: "모든 exports에 대한 문서 통합"
author: aymericzip
---

# @intlayer/cli 패키지

`@intlayer/cli` 패키지는 Intlayer 딕셔너리 및 구성을 관리하기 위한 일련의 명령을 제공합니다.

## 설치

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> `intlayer` 패키지가 이미 설치되어 있다면 CLI가 자동으로 설치됩니다. 이 단계는 건너뛸 수 있습니다.

## 내보내기

### CLI 명령 (함수)

이 패키지는 CLI 명령을 구동하는 함수를 내보내며, 이를 통해 프로그래밍 방식으로 Intlayer 작업을 트리거할 수 있습니다.

가져오기:

```tsx
import { build } from "@intlayer/cli";
```

| 함수                      | 설명                                                |
| ------------------------- | --------------------------------------------------- |
| `build`                   | Intlayer 사전을 빌드합니다.                         |
| `liveContent`             | 사전을 실시간으로 동기화합니다.                     |
| `pull`                    | 원격 소스에서 사전을 가져옵니다.                    |
| `push`                    | 사전을 원격 소스로 푸시합니다.                      |
| `testMissingTranslations` | 사전에 대한 테스트를 실행합니다.                    |
| `fill`                    | AI를 사용하여 누락된 번역을 채워 사전을 완성합니다. |
| `reviewDoc`               | 국제화 문서를 검토합니다.                           |
| `translateDoc`            | AI를 사용하여 문서를 번역합니다.                    |
